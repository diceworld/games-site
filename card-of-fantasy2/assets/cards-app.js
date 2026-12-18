(function () {
  var data = window.COF2_DATA;
  if (!data || !Array.isArray(data.cards)) return;

  var cards = data.cards;
  var gradeMeta = data.gradeMeta;
  var cardById = new Map();
  cards.forEach(function (c) {
    cardById.set(c.id, c);
  });

  var PAGE_SIZE = 40;
  var state = {
    query: '',
    mode: 'base', // 'base' | 'all'
    grade: '',
    lv: '',
    skill: '',
    sort: 'id-asc',
    visibleCount: PAGE_SIZE,
  };

  var searchInput = document.getElementById('cardSearch');
  var modeButtons = document.querySelectorAll('.segmented .seg-btn[data-mode]');
  var gradeButtons = document.querySelectorAll('#gradeFilters .chip');
  var lvButtons = document.querySelectorAll('#lvFilters .chip');
  var skillSelect = document.getElementById('skillFilter');
  var sortSelect = document.getElementById('sortSelect');
  var resultCount = document.getElementById('resultCount');
  var resetBtn = document.getElementById('resetFilters');
  var emptyResetBtn = document.getElementById('emptyResetBtn');
  var cardGrid = document.getElementById('cardGrid');
  var loadMoreWrap = document.getElementById('loadMoreWrap');
  var loadMoreBtn = document.getElementById('loadMoreBtn');
  var emptyState = document.getElementById('emptyState');

  var modal = document.getElementById('cardModal');
  var modalBody = document.getElementById('modalBody');
  var modalClose = document.getElementById('modalClose');

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function applyQueryParams() {
    var params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'all') state.mode = 'all';
    if (params.get('mode') === 'base') state.mode = 'base';
    if (params.get('grade')) state.grade = params.get('grade');
    if (params.get('lv')) state.lv = params.get('lv');
    if (params.get('skill')) {
      state.skill = params.get('skill');
      if (!params.get('mode')) state.mode = 'all';
    }
    if (params.get('q')) state.query = params.get('q');

    syncControlsFromState();

    var cardParam = Number(params.get('card'));
    if (cardParam && cardById.has(cardParam)) {
      openModal(cardParam);
    }
  }

  function syncControlsFromState() {
    searchInput.value = state.query;
    skillSelect.value = state.skill;
    sortSelect.value = state.sort;

    modeButtons.forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.mode === state.mode);
    });
    gradeButtons.forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.grade === state.grade);
    });
    lvButtons.forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.lv === state.lv);
    });
  }

  function getFilteredCards() {
    var q = state.query.trim().toLowerCase();
    var filtered = cards.filter(function (c) {
      if (state.mode === 'base' && c.isEvolved) return false;
      if (state.grade && String(c.baseGrade) !== state.grade) return false;
      if (state.lv && String(c.lv) !== state.lv) return false;
      if (state.skill && c.skillName !== state.skill && c.skill2Name !== state.skill) return false;
      if (q) {
        var idStr = '#' + c.id;
        var hay = (c.name + ' ' + c.nameEn + ' ' + c.skillName + ' ' + c.skillDesc + ' ' + idStr + ' ' + c.id).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    filtered.sort(function (a, b) {
      switch (state.sort) {
        case 'grade-asc':
          return a.baseGrade - b.baseGrade || a.id - b.id;
        case 'lv-asc':
          return a.lv - b.lv || a.id - b.id;
        case 'lv-desc':
          return b.lv - a.lv || a.id - b.id;
        case 'ap-desc':
          return b.ap - a.ap || b.hp - a.hp || a.id - b.id;
        case 'dp-desc':
          return b.dp - a.dp || b.hp - a.hp || a.id - b.id;
        case 'hp-desc':
          return b.hp - a.hp || b.ap - a.ap || a.id - b.id;
        case 'id-asc':
        default:
          return a.id - b.id;
      }
    });

    return filtered;
  }

  function renderCardTile(c) {
    var g = gradeMeta[c.baseGrade] || gradeMeta[5];
    var evoBadge =
      c.isEvolved
        ? '<span class="evo-stage-badge">' + c.evolutionStage + '단계 진화</span>'
        : c.evolutionTotal > 1
          ? '<span class="evo-stage-badge">진화 ' + c.evolutionTotal + '단계</span>'
          : '';

    return (
      '<button type="button" class="card-tile grade-border-' + c.baseGrade + '" data-card-id="' + c.id + '">' +
        '<div class="card-thumb">' +
          '<img src="assets/images/card/' + esc(c.img) + '" alt="' + esc(c.name) + '" loading="lazy" />' +
          '<span class="grade-chip grade-bg-' + c.baseGrade + '">' + g.code + ' ' + g.name + '</span>' +
          '<span class="lv-chip">Lv ' + c.lv + '</span>' +
          evoBadge +
        '</div>' +
        '<div class="card-body">' +
          '<div class="card-name-row">' +
            '<h3>' + esc(c.name) + '</h3>' +
            '<span class="muted" style="font-size:0.72rem">#' + c.id + '</span>' +
          '</div>' +
          '<p class="card-en">' + esc(c.nameEn) + '</p>' +
          '<div class="mini-stats">' +
            '<span class="st-ap">공 ' + c.ap + '</span>' +
            '<span class="st-dp">방 ' + c.dp + '</span>' +
            '<span class="st-hp">체 ' + c.hp + '</span>' +
            (c.exp > 0 ? '<span class="st-exp">EXP ' + c.exp + '</span>' : '') +
          '</div>' +
          '<span class="skill-tag">' + esc(c.skillName) + '</span>' +
        '</div>' +
      '</button>'
    );
  }

  var currentFiltered = [];

  function render() {
    currentFiltered = getFilteredCards();
    var total = currentFiltered.length;
    var slice = currentFiltered.slice(0, state.visibleCount);

    resultCount.innerHTML =
      '검색 결과 <strong>' + total + '종</strong>' +
      (state.mode === 'base' ? ' (기본 카드 기준)' : ' (진화체 포함)');

    if (total === 0) {
      cardGrid.innerHTML = '';
      emptyState.hidden = false;
      loadMoreWrap.hidden = true;
      return;
    }

    emptyState.hidden = true;
    cardGrid.innerHTML = slice.map(renderCardTile).join('');

    if (total > slice.length) {
      var remaining = total - slice.length;
      loadMoreBtn.textContent = '더 보기 (' + remaining + '종 남음)';
      loadMoreWrap.hidden = false;
    } else {
      loadMoreWrap.hidden = true;
    }
  }

  function openModal(cardId) {
    var c = cardById.get(cardId);
    if (!c) return;
    var g = gradeMeta[c.baseGrade] || gradeMeta[5];

    var evoHtml = '';
    if (c.evolutionChain && c.evolutionChain.length > 1) {
      var nodes = c.evolutionChain
        .map(function (cid, idx) {
          var node = cardById.get(cid);
          if (!node) return '';
          var isCur = cid === c.id ? ' is-current' : '';
          var arrow = idx < c.evolutionChain.length - 1 ? '<span class="evo-arrow">→</span>' : '';
          return (
            '<button type="button" class="evo-node' + isCur + '" data-evo-id="' + node.id + '">' +
              '<img src="assets/images/card/' + esc(node.img) + '" alt="' + esc(node.name) + '" />' +
              '<div class="evo-node-info">' +
                '<strong>' + (idx + 1) + '단계 · ' + esc(node.name) + '</strong>' +
                '<span>Lv' + node.lv + ' · 공' + node.ap + ' 방' + node.dp + ' 체' + node.hp + ' · ' + esc(node.skillName) + '</span>' +
              '</div>' +
            '</button>' +
            arrow
          );
        })
        .join('');

      evoHtml =
        '<div class="modal-evo-section">' +
          '<h4>진화 계통도 (' + c.evolutionChain.length + '단계) — 클릭하여 각 단계 비교</h4>' +
          '<div class="evo-chain">' + nodes + '</div>' +
        '</div>';
    }

    modalBody.innerHTML =
      '<div class="modal-top">' +
        '<div class="modal-art">' +
          '<img src="assets/images/card/' + esc(c.img) + '" alt="' + esc(c.name) + '" />' +
        '</div>' +
        '<div>' +
          '<div class="modal-meta-badges">' +
            '<span class="grade-chip grade-bg-' + c.baseGrade + '">' + g.code + ' ' + g.name + ' (' + g.nameEn + ')</span>' +
            '<span class="evo-pill">#' + c.id + '</span>' +
            (c.isEvolved ? '<span class="evo-pill">' + c.evolutionStage + '단계 진화 형태</span>' : '<span class="evo-pill">기본 수집 카드</span>') +
          '</div>' +
          '<h2 class="modal-title" id="modalCardTitle">' + esc(c.name) + '</h2>' +
          '<p class="modal-en">' + esc(c.nameEn) + '</p>' +
          '<div class="modal-stats-grid">' +
            '<div class="modal-stat-box"><small>LV (EN)</small><strong style="color:var(--gold)">' + c.lv + '</strong></div>' +
            '<div class="modal-stat-box"><small>공격력 AP</small><strong class="st-ap">' + c.ap + '</strong></div>' +
            '<div class="modal-stat-box"><small>방어력 DP</small><strong class="st-dp">' + c.dp + '</strong></div>' +
            '<div class="modal-stat-box"><small>체력 HP</small><strong class="st-hp">' + c.hp + '</strong></div>' +
            '<div class="modal-stat-box"><small>진화 EXP</small><strong class="st-exp">' + (c.exp > 0 ? c.exp : '-') + '</strong></div>' +
          '</div>' +
          '<div class="modal-skill-box">' +
            '<div class="modal-skill-head">' +
              '<strong>스킬: ' + esc(c.skillName) + (c.skillNameEn ? ' (' + esc(c.skillNameEn) + ')' : '') + '</strong>' +
              '<button type="button" class="btn-reset" data-filter-skill="' + esc(c.skillName) + '">같은 스킬 카드</button>' +
            '</div>' +
            '<p>' + esc(c.skillDesc || '추가 특수 효과 없음') + '</p>' +
          '</div>' +
        '</div>' +
      '</div>' +
      evoHtml;

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  function resetAll() {
    state.query = '';
    state.mode = 'base';
    state.grade = '';
    state.lv = '';
    state.skill = '';
    state.sort = 'id-asc';
    state.visibleCount = PAGE_SIZE;
    syncControlsFromState();
    render();
  }

  // Events
  searchInput.addEventListener('input', function () {
    state.query = searchInput.value;
    state.visibleCount = PAGE_SIZE;
    render();
  });

  modeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.mode = btn.dataset.mode;
      state.visibleCount = PAGE_SIZE;
      syncControlsFromState();
      render();
    });
  });

  gradeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.grade = btn.dataset.grade;
      state.visibleCount = PAGE_SIZE;
      syncControlsFromState();
      render();
    });
  });

  lvButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.lv = btn.dataset.lv;
      state.visibleCount = PAGE_SIZE;
      syncControlsFromState();
      render();
    });
  });

  skillSelect.addEventListener('change', function () {
    state.skill = skillSelect.value;
    if (state.skill) state.mode = 'all';
    state.visibleCount = PAGE_SIZE;
    syncControlsFromState();
    render();
  });

  sortSelect.addEventListener('change', function () {
    state.sort = sortSelect.value;
    state.visibleCount = PAGE_SIZE;
    render();
  });

  resetBtn.addEventListener('click', resetAll);
  emptyResetBtn.addEventListener('click', resetAll);

  loadMoreBtn.addEventListener('click', function () {
    state.visibleCount += PAGE_SIZE;
    render();
  });

  cardGrid.addEventListener('click', function (e) {
    var tile = e.target.closest('.card-tile');
    if (!tile) return;
    openModal(Number(tile.dataset.cardId));
  });

  modalBody.addEventListener('click', function (e) {
    var evoBtn = e.target.closest('[data-evo-id]');
    if (evoBtn) {
      openModal(Number(evoBtn.dataset.evoId));
      return;
    }
    var skillBtn = e.target.closest('[data-filter-skill]');
    if (skillBtn) {
      state.skill = skillBtn.dataset.filterSkill;
      state.mode = 'all';
      state.visibleCount = PAGE_SIZE;
      closeModal();
      syncControlsFromState();
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });

  applyQueryParams();
  render();
})();
