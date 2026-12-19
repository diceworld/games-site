(function () {
  const payload = window.MONSTERS_DATA;
  if (!payload || !Array.isArray(payload.monsters)) return;

  const { monsters, meta } = payload;
  const rankOrder = { Legendary: 0, Epic: 1, Rare: 2, Uncommon: 3, Common: 4 };

  // 최대 성장률은 번들 데이터에서 동적으로 계산 (몬스터별 growth.hp/atk/def/agi 중 최댓값)
  const maxGrowth = monsters.reduce(
    (acc, m) => ({
      hp: Math.max(acc.hp, m.growth?.hp || 0),
      atk: Math.max(acc.atk, m.growth?.atk || 0),
      def: Math.max(acc.def, m.growth?.def || 0),
      agi: Math.max(acc.agi, m.growth?.agi || 0),
    }),
    { hp: 0, atk: 0, def: 0, agi: 0 }
  );

  const state = {
    query: '',
    rank: 'all',
    element: 'all',
    role: 'all',
    tag: 'all',
    sort: 'default',
    onlyEx: false,
    onlyLeader: false,
  };

  // DOM references
  const searchInput = document.getElementById('monsterSearch');
  const tagSelect = document.getElementById('tagFilter');
  const sortSelect = document.getElementById('sortSelect');
  const toggleExBtn = document.getElementById('toggleExBtn');
  const toggleLeaderBtn = document.getElementById('toggleLeaderBtn');
  const resetFilterBtn = document.getElementById('resetFilterBtn');
  const resultCountEl = document.getElementById('resultCount');
  const gridEl = document.getElementById('monsterGrid');

  const modalEl = document.getElementById('monsterModal');
  const modalTitleEl = document.getElementById('modalTitle');
  const modalSubtitleEl = document.getElementById('modalSubtitle');
  const modalBodyEl = document.getElementById('modalBody');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function applyQueryParams() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('rank')) state.rank = params.get('rank');
    if (params.get('element')) state.element = params.get('element');
    if (params.get('role')) state.role = params.get('role');
    if (params.get('tag')) state.tag = params.get('tag');
    if (params.get('q')) state.query = params.get('q');

    syncControlsUI();

    const targetMonster = params.get('monster');
    if (targetMonster) {
      const found = monsters.find((m) => m.type === targetMonster);
      if (found) openModal(found);
    }
  }

  function syncControlsUI() {
    if (searchInput) searchInput.value = state.query;
    if (tagSelect) tagSelect.value = state.tag;
    if (sortSelect) sortSelect.value = state.sort;
    if (toggleExBtn) toggleExBtn.classList.toggle('active', state.onlyEx);
    if (toggleLeaderBtn) toggleLeaderBtn.classList.toggle('active', state.onlyLeader);

    document.querySelectorAll('.chip[data-filter]').forEach((btn) => {
      const f = btn.getAttribute('data-filter');
      const v = btn.getAttribute('data-value');
      btn.classList.toggle('active', state[f] === v);
    });
  }

  function getFilteredMonsters() {
    const q = state.query.trim().toLowerCase();

    const filtered = monsters.filter((m) => {
      if (state.rank !== 'all' && m.rank !== state.rank) return false;
      if (state.element !== 'all' && m.element !== state.element) return false;
      if (state.role !== 'all' && m.role !== state.role) return false;
      if (state.tag !== 'all' && !(m.tags || []).includes(state.tag)) return false;
      if (state.onlyEx && !m.hasEx) return false;
      if (state.onlyLeader && !m.leaderSkill) return false;

      if (q) {
        const hay = m.searchIndex || '';
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      switch (state.sort) {
        case 'name':
          return a.primaryName.localeCompare(b.primaryName, 'ko');
        case 'growthTotal':
          return b.growthTotal - a.growthTotal;
        case 'baseTotal':
          return b.baseTotal - a.baseTotal;
        case 'atkGrowth':
          return b.growth.atk - a.growth.atk;
        case 'hpGrowth':
          return b.growth.hp - a.growth.hp;
        case 'agiGrowth':
          return b.growth.agi - a.growth.agi;
        default: {
          const rDiff = (rankOrder[a.rank] ?? 99) - (rankOrder[b.rank] ?? 99);
          if (rDiff !== 0) return rDiff;
          return a.primaryName.localeCompare(b.primaryName, 'ko');
        }
      }
    });

    return filtered;
  }

  function renderGrid() {
    const list = getFilteredMonsters();
    if (resultCountEl) resultCountEl.textContent = String(list.length);

    if (list.length === 0) {
      gridEl.innerHTML =
        '<div class="empty-state" style="grid-column: 1 / -1;">조건에 맞는 몬스터가 없습니다. 검색어나 필터를 초기화해 보세요.</div>';
      return;
    }

    const html = list
      .map((m) => {
        const rankInfo = meta.ranks[m.rank] || { en: m.rank, cls: '' };
        const elemInfo = meta.elements[m.element] || { label: m.element, icon: '', cls: '' };
        const roleInfo = meta.roles[m.role] || { label: m.role, cls: '' };
        const finalEvo = m.evolutions[m.evolutions.length - 1] || {};
        const tagBadges = (m.tags || [])
          .slice(0, 3)
          .map((t) => `<span class="badge">#${esc(meta.tags[t] || t)}</span>`)
          .join('');

        return `
          <button type="button" class="monster-card${m.rank === 'Legendary' ? ' card-legendary' : ''}" data-monster="${esc(m.type)}">
            <div class="monster-card-thumb">
              <div class="thumb-top-left">
                <span class="badge ${rankInfo.cls}">${esc(rankInfo.en)}</span>
                ${m.hasEx ? '<span class="badge badge-ex">EX</span>' : ''}
              </div>
              <div class="thumb-top-right">
                <span class="badge ${elemInfo.cls}">${elemInfo.icon} ${esc(elemInfo.label)}</span>
              </div>
              <img src="assets/monsters/${esc(finalEvo.img)}" alt="${esc(m.primaryName)}" loading="lazy" />
            </div>
            <div class="monster-card-body">
              <div class="monster-name-row">
                <span class="monster-name">${esc(m.primaryName)}</span>
                <span class="monster-evo-count">${m.evolutions.length}단 진화</span>
              </div>
              ${m.finalName !== m.primaryName ? `<div class="monster-final-name">최종: ${esc(m.finalName)}</div>` : ''}
              <div class="monster-badges">
                <span class="badge ${roleInfo.cls}">${esc(roleInfo.label)}</span>
                ${m.leaderSkill ? '<span class="badge badge-leader">리더스킬</span>' : ''}
                ${tagBadges}
              </div>
              <div class="monster-mini-stats" title="레벨당 성장률 (HP / ATK / DEF / AGI)">
                <div class="mini-stat"><span>HP+</span><strong>${m.growth.hp}</strong></div>
                <div class="mini-stat"><span>ATK+</span><strong>${m.growth.atk}</strong></div>
                <div class="mini-stat"><span>DEF+</span><strong>${m.growth.def}</strong></div>
                <div class="mini-stat"><span>AGI+</span><strong>${m.growth.agi}</strong></div>
              </div>
            </div>
          </button>`;
      })
      .join('');

    gridEl.innerHTML = html;
  }

  function openModal(m, activeEvoIdx = null) {
    const evoIdx = activeEvoIdx === null ? m.evolutions.length - 1 : activeEvoIdx;
    const currentEvo = m.evolutions[evoIdx] || m.evolutions[0];
    const rankInfo = meta.ranks[m.rank] || { en: m.rank, cls: '' };
    const elemInfo = meta.elements[m.element] || { label: m.element, icon: '', cls: '' };
    const roleInfo = meta.roles[m.role] || { label: m.role, cls: '' };

    modalTitleEl.textContent = m.primaryName;
    modalSubtitleEl.textContent = `ID: ${m.type}`;

    const statRows = [
      { key: 'hp', label: 'HP', cls: 'bar-hp' },
      { key: 'atk', label: 'ATK', cls: 'bar-atk' },
      { key: 'def', label: 'DEF', cls: 'bar-def' },
      { key: 'agi', label: 'AGI', cls: 'bar-agi' },
    ]
      .map((s) => {
        const pct = maxGrowth[s.key] > 0 ? Math.round((m.growth[s.key] / maxGrowth[s.key]) * 100) : 0;
        return `
          <div class="stat-row">
            <strong>${s.label}</strong>
            <div class="stat-bar-track"><div class="stat-bar-fill ${s.cls}" style="width:${pct}%"></div></div>
            <span style="text-align:right; font-variant-numeric:tabular-nums;">기본 ${m.baseStats[s.key]} <small style="color:#fde68a;">(+${m.growth[s.key]}/Lv)</small></span>
          </div>`;
      })
      .join('');

    const evoTimelineHtml = m.evolutions
      .map((e, i) => {
        const reqText =
          e.reqRank > 0
            ? `Lv.${e.reqLv} & ★${e.reqRank} (EX)`
            : e.reqLv <= 1
            ? '기본 형태'
            : `Lv.${e.reqLv} 진화`;
        return `
          <div class="evo-step${i === evoIdx ? ' active' : ''}" data-evo-idx="${i}">
            <img src="assets/monsters/${esc(e.img)}" alt="${esc(e.name)}" />
            <div class="evo-step-name">${esc(e.name)}</div>
            <div class="evo-step-req">${esc(reqText)}</div>
          </div>`;
      })
      .join('');

    const skillsHtml = (m.skillEvos || [])
      .map(
        (sk, idx) => `
          <div class="skill-box">
            <div class="skill-box-head">
              <strong>${esc(sk.name)}</strong>
              <span class="badge">${sk.isGroup ? '전체' : '단일'} · CD ${sk.cd}턴</span>
            </div>
            <p>${esc(sk.desc)}</p>
            <div style="font-size:0.73rem; color:var(--text-muted); margin-top:4px;">진화 ${idx + 1}단계 스킬</div>
          </div>`
      )
      .join('');

    const tagsHtml = (m.tags || [])
      .map((t) => {
        const label = meta.tags[t] || t;
        return `<button type="button" class="chip" data-pick-tag="${esc(t)}">#${esc(label)}</button>`;
      })
      .join(' ');

    const spawnHtml = (m.spawnTexts || [])
      .map((txt) => `<span class="badge">${esc(txt)}</span>`)
      .join(' ');

    const leaderHtml = m.leaderSkill
      ? `<div class="skill-box" style="border-color: rgba(56, 189, 248, 0.4); background: rgba(56, 189, 248, 0.08);">
          <div class="skill-box-head">
            <strong style="color:#7dd3fc;">👑 ${esc(m.leaderSkill.name)}</strong>
            <span class="badge badge-leader">1번 리더 자리 배치 시 발동</span>
          </div>
          <p>${esc(m.leaderSkill.desc)}</p>
        </div>`
      : '';

    modalBodyEl.innerHTML = `
      <div class="modal-hero">
        <div class="modal-art-box">
          <img id="modalMainImg" src="assets/monsters/${esc(currentEvo.img)}" alt="${esc(currentEvo.name)}" />
          <div id="modalEvoName" style="font-weight:800; font-size:0.98rem;">${esc(currentEvo.name)}</div>
          <div style="font-size:0.78rem; color:var(--text-muted); margin-top:2px;">
            ${currentEvo.reqRank > 0 ? `Lv.${currentEvo.reqLv} · 도감 ★${currentEvo.reqRank} 필요` : currentEvo.reqLv <= 1 ? '1단계 기본 형태' : `Lv.${currentEvo.reqLv} 진화`}
          </div>
        </div>

        <div>
          <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px;">
            <span class="badge ${rankInfo.cls}">${esc(rankInfo.en)}</span>
            <span class="badge ${elemInfo.cls}">${elemInfo.icon} ${esc(elemInfo.fullLabel)}</span>
            <span class="badge ${roleInfo.cls}">${esc(roleInfo.label)}</span>
            ${m.hasEx ? '<span class="badge badge-ex">✨ EX 진화 보유</span>' : ''}
          </div>
          <div style="font-size:0.82rem; color:var(--text-muted);">기본 스탯 합계: <strong>${m.baseTotal}</strong> · 레벨당 성장률 합계: <strong style="color:#fde68a;">+${m.growthTotal}</strong></div>
          <div class="stat-bars">${statRows}</div>
        </div>
      </div>

      ${leaderHtml}

      <div>
        <h3 class="modal-section-title">🐉 진화 단계 (클릭하여 외형 전환)</h3>
        <div class="evo-timeline">${evoTimelineHtml}</div>
      </div>

      <div>
        <h3 class="modal-section-title">⚡ 스킬 진화</h3>
        <div class="skill-list">${skillsHtml}</div>
      </div>

      <div>
        <h3 class="modal-section-title">🧩 보유 태그 (클릭 시 해당 태그 필터링)</h3>
        <div style="display:flex; flex-wrap:wrap; gap:6px;">${tagsHtml || '<span style="color:var(--text-muted)">태그 없음</span>'}</div>
      </div>

      <div>
        <h3 class="modal-section-title">📍 주요 출현 구간</h3>
        <div style="display:flex; flex-wrap:wrap; gap:6px;">${spawnHtml}</div>
      </div>
    `;

    // Bind evolution step switch
    modalBodyEl.querySelectorAll('.evo-step[data-evo-idx]').forEach((el) => {
      el.addEventListener('click', () => {
        const nextIdx = Number(el.getAttribute('data-evo-idx'));
        openModal(m, nextIdx);
      });
    });

    // Bind tag jump
    modalBodyEl.querySelectorAll('[data-pick-tag]').forEach((el) => {
      el.addEventListener('click', () => {
        state.tag = el.getAttribute('data-pick-tag');
        syncControlsUI();
        renderGrid();
        closeModal();
      });
    });

    modalEl.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modalEl.classList.remove('open');
    document.body.style.overflow = '';
  }

  // Event listeners
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      state.query = e.target.value;
      renderGrid();
    });
  }

  if (tagSelect) {
    tagSelect.addEventListener('change', (e) => {
      state.tag = e.target.value;
      renderGrid();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderGrid();
    });
  }

  document.querySelectorAll('.chip[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.getAttribute('data-filter');
      const v = btn.getAttribute('data-value');
      state[f] = v;
      syncControlsUI();
      renderGrid();
    });
  });

  if (toggleExBtn) {
    toggleExBtn.addEventListener('click', () => {
      state.onlyEx = !state.onlyEx;
      syncControlsUI();
      renderGrid();
    });
  }

  if (toggleLeaderBtn) {
    toggleLeaderBtn.addEventListener('click', () => {
      state.onlyLeader = !state.onlyLeader;
      syncControlsUI();
      renderGrid();
    });
  }

  if (resetFilterBtn) {
    resetFilterBtn.addEventListener('click', () => {
      state.query = '';
      state.rank = 'all';
      state.element = 'all';
      state.role = 'all';
      state.tag = 'all';
      state.sort = 'default';
      state.onlyEx = false;
      state.onlyLeader = false;
      syncControlsUI();
      renderGrid();
    });
  }

  gridEl.addEventListener('click', (e) => {
    const card = e.target.closest('.monster-card[data-monster]');
    if (!card) return;
    const type = card.getAttribute('data-monster');
    const found = monsters.find((m) => m.type === type);
    if (found) openModal(found);
  });

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modalEl) {
    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) closeModal();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalEl.classList.contains('open')) closeModal();
  });

  // Init
  applyQueryParams();
  renderGrid();
})();
