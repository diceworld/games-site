(function () {
  'use strict';

  const CHUNK_SIZE = 60;

  function esc(str) {
    return String(str === undefined || str === null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function norm(str) {
    return String(str || '').toLowerCase().trim();
  }

  // Mobile nav toggle
  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.querySelector('.site-nav');
  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const open = siteNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
  }

  // Modal helpers
  const modal = document.getElementById('detail-modal');
  const modalContent = document.getElementById('modal-content');

  function openModal(html) {
    if (!modal || !modalContent) return;
    modalContent.innerHTML = html;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target.closest('[data-close-modal]')) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });
  }

  function rarityTagClass(rarity) {
    if (rarity === 'rare' || rarity === 'boss') return 'tag-rare';
    if (rarity === 'uncommon') return 'tag-uncommon';
    if (rarity === 'special') return 'tag-special';
    return '';
  }

  function openCardModal(card) {
    if (!card) return;
    const baseFlags = (card.flags || []).map((f) => `<span class="tag-pill">${esc(f)}</span>`).join('');
    const up = card.upgrade;
    const upHtml = up
      ? `
        <div class="compare-box upgraded">
          <h4>강화 (+) · 비용 ${up.cost === -1 ? '-' : esc(up.cost)}</h4>
          <p class="card-desc">${esc(up.desc)}</p>
          ${up.flags && up.flags.length ? `<div class="card-flags">${up.flags.map((f) => `<span class="tag-pill">${esc(f)}</span>`).join('')}</div>` : ''}
        </div>`
      : `
        <div class="compare-box">
          <h4>강화 (+)</h4>
          <p class="muted">강화할 수 없는 카드입니다.</p>
        </div>`;

    openModal(`
      <div class="modal-header">
        <div class="modal-thumb">
          ${card.img ? `<img src="${esc(card.img)}" alt="${esc(card.name)}">` : '🃏'}
        </div>
        <div>
          <h3 id="modal-title" style="margin:0 0 6px;">${esc(card.name)}</h3>
          <div class="card-sub">
            <span class="tag-pill" style="color:${esc(card.classColor)}">${esc(card.className)}</span>
            <span class="tag-pill">${esc(card.typeLabel)}</span>
            <span class="tag-pill ${rarityTagClass(card.rarity)}">${esc(card.rarityLabel)}</span>
          </div>
        </div>
      </div>
      <div class="modal-compare">
        <div class="compare-box">
          <h4>기본 · 비용 ${esc(card.costText)}</h4>
          <p class="card-desc">${esc(card.desc)}</p>
          ${baseFlags ? `<div class="card-flags">${baseFlags}</div>` : ''}
        </div>
        ${upHtml}
      </div>
    `);
  }

  function openRelicModal(relic) {
    if (!relic) return;
    openModal(`
      <div class="modal-header">
        <div class="modal-thumb">${esc(relic.icon || '💎')}</div>
        <div>
          <h3 id="modal-title" style="margin:0 0 6px;">${esc(relic.name)}</h3>
          <div class="card-sub">
            <span class="tag-pill ${rarityTagClass(relic.rarity)}">${esc(relic.rarityLabel)}</span>
            <span class="tag-pill">${esc(relic.className)}</span>
          </div>
        </div>
      </div>
      <p style="margin:0 0 10px; color:#e5eaf5;">${esc(relic.desc)}</p>
      ${relic.flavor ? `<p class="item-flavor" style="font-size:0.88rem;">${esc(relic.flavor)}</p>` : ''}
    `);
  }

  function openMonsterModal(m) {
    if (!m) return;
    const movesHtml = (m.moves || []).length
      ? m.moves.map((mv) => `
          <div class="move-row" style="padding:8px 10px; background:var(--bg-alt); border-radius:8px; border:1px solid var(--border);">
            <span title="${esc(mv.intentLabel)}">${esc(mv.intentIcon)}</span>
            <span class="move-name">${esc(mv.name)}</span>
            <span class="tag-pill">${esc(mv.intentLabel)}</span>
            <span class="move-summary">${esc(mv.summary || '특수 행동')}</span>
          </div>`).join('')
      : '<p class="muted">등록된 행동 패턴이 없습니다.</p>';

    openModal(`
      <div class="modal-header">
        <div class="modal-thumb">
          ${m.img ? `<img src="${esc(m.img)}" alt="${esc(m.name)}">` : esc(m.icon)}
        </div>
        <div>
          <h3 id="modal-title" style="margin:0 0 6px;">${esc(m.name)}</h3>
          <div class="monster-badges">
            <span class="tag-pill">Act ${m.act} · ${esc(m.actName)}</span>
            <span class="tag-pill ${m.tier === 'boss' ? 'tag-boss' : m.tier === 'elite' ? 'tag-elite' : ''}">${esc(m.tierLabel)}</span>
          </div>
          <div class="monster-hp">❤️ HP ${esc(m.hpText)}</div>
        </div>
      </div>
      ${m.flavor ? `<p class="monster-flavor" style="padding:0 0 12px;">${esc(m.flavor)}</p>` : ''}
      <h4 style="margin:0 0 10px; color:var(--gold); font-size:0.95rem;">행동 패턴 (${(m.moves || []).length})</h4>
      <div style="display:flex; flex-direction:column; gap:8px;">${movesHtml}</div>
    `);
  }

  const page = document.body.dataset.page;
  const params = new URLSearchParams(window.location.search);

  // ------------------------------------------------------------------
  // Characters page: clickable starter deck & guide card/relic chips
  // ------------------------------------------------------------------
  if (page === 'characters') {
    const cardsById = new Map(((window.DR_CARDS || [])).map((c) => [c.id, c]));
    const relicsById = new Map((((window.DR_RELICS_BUNDLE && window.DR_RELICS_BUNDLE.relics) || [])).map((r) => [r.id, r]));

    document.addEventListener('click', (e) => {
      const cardBtn = e.target.closest('[data-card-id]');
      if (cardBtn) {
        const c = cardsById.get(cardBtn.dataset.cardId);
        if (c) openCardModal(c);
        return;
      }
      const relicBtn = e.target.closest('[data-relic-id]');
      if (relicBtn) {
        const r = relicsById.get(relicBtn.dataset.relicId);
        if (r) openRelicModal(r);
      }
    });
  }

  // ------------------------------------------------------------------
  // Monsters page
  // ------------------------------------------------------------------
  if (page === 'monsters') {
    const all = window.DR_MONSTERS || [];
    const byId = new Map(all.map((m) => [m.id, m]));
    const searchEl = document.getElementById('monster-search');
    const actEl = document.getElementById('monster-act');
    const tierEl = document.getElementById('monster-tier');
    const resetEl = document.getElementById('monster-reset');
    const countEl = document.getElementById('monster-count');
    const gridEl = document.getElementById('monster-grid');
    const moreEl = document.getElementById('monster-more');

    if (params.get('act')) actEl.value = params.get('act');
    if (params.get('tier')) tierEl.value = params.get('tier');
    if (params.get('q')) searchEl.value = params.get('q');

    let filtered = [];
    let shown = 0;

    function renderCardHtml(m) {
      const tierCls = m.tier === 'boss' ? 'tag-boss' : m.tier === 'elite' ? 'tag-elite' : '';
      const movesPreview = (m.moves || []).slice(0, 3).map((mv) => `
        <div class="move-row">
          <span>${esc(mv.intentIcon)}</span>
          <span class="move-name">${esc(mv.name)}</span>
          <span class="move-summary">${esc(mv.summary || mv.intentLabel)}</span>
        </div>`).join('');
      const extraMoves = (m.moves || []).length > 3
        ? `<div class="muted" style="font-size:0.76rem;">+ ${m.moves.length - 3}개 행동 더 보기</div>`
        : '';

      return `
        <article class="monster-card tier-${esc(m.tier)}" data-monster-id="${esc(m.id)}">
          <div class="monster-head">
            <div class="monster-thumb">
              ${m.img ? `<img src="${esc(m.img)}" alt="${esc(m.name)}" loading="lazy">` : `<span>${esc(m.icon)}</span>`}
            </div>
            <div class="monster-meta">
              <div class="monster-badges">
                <span class="tag-pill">Act ${m.act}</span>
                <span class="tag-pill ${tierCls}">${esc(m.tierLabel)}</span>
              </div>
              <h3 class="monster-name">${esc(m.name)}</h3>
              <div class="monster-hp">❤️ HP ${esc(m.hpText)}</div>
            </div>
          </div>
          ${m.flavor ? `<p class="monster-flavor">${esc(m.flavor)}</p>` : ''}
          <div class="monster-moves">${movesPreview}${extraMoves}</div>
        </article>`;
    }

    function appendChunk() {
      const slice = filtered.slice(shown, shown + CHUNK_SIZE);
      if (shown === 0 && slice.length === 0) {
        gridEl.innerHTML = '<div class="empty-state">조건에 맞는 몬스터가 없습니다.</div>';
        moreEl.hidden = true;
        return;
      }
      gridEl.insertAdjacentHTML('beforeend', slice.map(renderCardHtml).join(''));
      shown += slice.length;
      moreEl.hidden = shown >= filtered.length;
      if (!moreEl.hidden) {
        moreEl.textContent = `더 보기 (${shown} / ${filtered.length})`;
      }
    }

    function applyFilter() {
      const q = norm(searchEl.value);
      const act = actEl.value;
      const tier = tierEl.value;

      filtered = all.filter((m) => {
        if (act !== 'all' && String(m.act) !== act) return false;
        if (tier !== 'all' && m.tier !== tier) return false;
        if (q) {
          const hay = norm(m.name + ' ' + m.flavor + ' ' + m.actName + ' ' + (m.moves || []).map((mv) => mv.name + ' ' + mv.summary).join(' '));
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      countEl.textContent = `총 ${filtered.length.toLocaleString('ko-KR')}종의 몬스터가 검색되었습니다.`;
      gridEl.innerHTML = '';
      shown = 0;
      appendChunk();
    }

    searchEl.addEventListener('input', applyFilter);
    actEl.addEventListener('change', applyFilter);
    tierEl.addEventListener('change', applyFilter);
    moreEl.addEventListener('click', appendChunk);
    resetEl.addEventListener('click', () => {
      searchEl.value = '';
      actEl.value = 'all';
      tierEl.value = 'all';
      applyFilter();
    });
    gridEl.addEventListener('click', (e) => {
      const el = e.target.closest('[data-monster-id]');
      if (el) openMonsterModal(byId.get(el.dataset.monsterId));
    });

    applyFilter();
  }

  // ------------------------------------------------------------------
  // Cards page
  // ------------------------------------------------------------------
  if (page === 'cards') {
    const all = window.DR_CARDS || [];
    const byId = new Map(all.map((c) => [c.id, c]));
    const searchEl = document.getElementById('card-search');
    const classEl = document.getElementById('card-class');
    const typeEl = document.getElementById('card-type');
    const rarityEl = document.getElementById('card-rarity');
    const costEl = document.getElementById('card-cost');
    const upEl = document.getElementById('card-upgraded');
    const resetEl = document.getElementById('card-reset');
    const countEl = document.getElementById('card-count');
    const gridEl = document.getElementById('card-grid');
    const moreEl = document.getElementById('card-more');

    if (params.get('class')) classEl.value = params.get('class');
    if (params.get('type')) typeEl.value = params.get('type');
    if (params.get('rarity')) rarityEl.value = params.get('rarity');
    if (params.get('q')) searchEl.value = params.get('q');

    let filtered = [];
    let shown = 0;

    function renderCardHtml(c) {
      const showUp = upEl.checked && c.upgrade;
      const costText = showUp ? (c.upgrade.cost === -1 ? '-' : String(c.upgrade.cost)) : c.costText;
      const desc = showUp ? c.upgrade.desc : c.desc;
      const flags = showUp ? c.upgrade.flags : c.flags;

      return `
        <article class="game-card rarity-${esc(c.rarity)}" data-card-id="${esc(c.id)}" style="--cls-color:${esc(c.classColor)}">
          <div class="card-art-wrap">
            ${c.img ? `<img src="${esc(c.img)}" alt="${esc(c.name)}" loading="lazy">` : ''}
            <span class="card-cost-orb${showUp ? ' upgraded' : ''}">${esc(costText)}</span>
            <span class="card-type-pill">${esc(c.typeLabel)}</span>
          </div>
          <div class="card-body">
            <div class="card-title-row">
              <h3 class="card-name${showUp ? ' is-upgraded' : ''}">${esc(c.name)}${showUp ? '+' : ''}</h3>
            </div>
            <div class="card-sub">
              <span class="tag-pill" style="color:${esc(c.classColor)}">${esc(c.className)}</span>
              <span class="tag-pill ${rarityTagClass(c.rarity)}">${esc(c.rarityLabel)}</span>
            </div>
            <p class="card-desc">${esc(desc)}</p>
            ${flags && flags.length ? `<div class="card-flags">${flags.map((f) => `<span class="tag-pill">${esc(f)}</span>`).join('')}</div>` : ''}
          </div>
        </article>`;
    }

    function appendChunk() {
      const slice = filtered.slice(shown, shown + CHUNK_SIZE);
      if (shown === 0 && slice.length === 0) {
        gridEl.innerHTML = '<div class="empty-state">조건에 맞는 카드가 없습니다.</div>';
        moreEl.hidden = true;
        return;
      }
      gridEl.insertAdjacentHTML('beforeend', slice.map(renderCardHtml).join(''));
      shown += slice.length;
      moreEl.hidden = shown >= filtered.length;
      if (!moreEl.hidden) {
        moreEl.textContent = `더 보기 (${shown} / ${filtered.length})`;
      }
    }

    function applyFilter() {
      const q = norm(searchEl.value);
      const cls = classEl.value;
      const type = typeEl.value;
      const rarity = rarityEl.value;
      const cost = costEl.value;

      filtered = all.filter((c) => {
        if (cls !== 'all' && c.class !== cls) return false;
        if (type !== 'all' && c.type !== type) return false;
        if (rarity !== 'all' && c.rarity !== rarity) return false;
        if (cost !== 'all') {
          if (cost === '3+') {
            if (typeof c.cost !== 'number' || c.cost < 3) return false;
          } else if (String(c.cost) !== cost) {
            return false;
          }
        }
        if (q) {
          const hay = norm(c.name + ' ' + c.desc + ' ' + (c.upgrade ? c.upgrade.desc : '') + ' ' + c.className + ' ' + (c.flags || []).join(' '));
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      countEl.textContent = `총 ${filtered.length.toLocaleString('ko-KR')}장의 카드가 검색되었습니다. (카드를 클릭하면 기본/강화 효과를 비교할 수 있습니다)`;
      gridEl.innerHTML = '';
      shown = 0;
      appendChunk();
    }

    searchEl.addEventListener('input', applyFilter);
    classEl.addEventListener('change', applyFilter);
    typeEl.addEventListener('change', applyFilter);
    rarityEl.addEventListener('change', applyFilter);
    costEl.addEventListener('change', applyFilter);
    upEl.addEventListener('change', applyFilter);
    moreEl.addEventListener('click', appendChunk);
    resetEl.addEventListener('click', () => {
      searchEl.value = '';
      classEl.value = 'all';
      typeEl.value = 'all';
      rarityEl.value = 'all';
      costEl.value = 'all';
      upEl.checked = false;
      applyFilter();
    });
    gridEl.addEventListener('click', (e) => {
      const el = e.target.closest('[data-card-id]');
      if (el) openCardModal(byId.get(el.dataset.cardId));
    });

    applyFilter();
  }

  // ------------------------------------------------------------------
  // Statuses page
  // ------------------------------------------------------------------
  if (page === 'statuses') {
    const all = window.DR_STATUSES || [];
    const searchEl = document.getElementById('status-search');
    const typeEl = document.getElementById('status-type');
    const scopeEl = document.getElementById('status-scope');
    const resetEl = document.getElementById('status-reset');
    const countEl = document.getElementById('status-count');
    const gridEl = document.getElementById('status-grid');
    const moreEl = document.getElementById('status-more');

    let filtered = [];
    let shown = 0;

    function renderStatusHtml(s) {
      const typeCls = s.type === 'debuff' ? 'tag-debuff' : 'tag-buff';
      return `
        <article class="status-card type-${esc(s.type)}">
          <div class="status-icon-box">
            ${s.img ? `<img src="${esc(s.img)}" alt="${esc(s.name)}" loading="lazy">` : `<span>${esc(s.icon)}</span>`}
          </div>
          <div class="status-body">
            <div class="status-head">
              <span class="status-name">${esc(s.name)}</span>
              <span class="tag-pill ${typeCls}">${esc(s.typeLabel)}</span>
              ${s.isCore ? '<span class="tag-pill tag-core">핵심</span>' : ''}
            </div>
            <p class="status-desc">${esc(s.desc)}</p>
            ${s.behavior && s.behavior.length ? `<div class="behavior-row">${s.behavior.map((b) => `<span class="tag-pill">${esc(b)}</span>`).join('')}</div>` : ''}
          </div>
        </article>`;
    }

    function appendChunk() {
      const slice = filtered.slice(shown, shown + CHUNK_SIZE);
      if (shown === 0 && slice.length === 0) {
        gridEl.innerHTML = '<div class="empty-state">조건에 맞는 상태이상이 없습니다.</div>';
        moreEl.hidden = true;
        return;
      }
      gridEl.insertAdjacentHTML('beforeend', slice.map(renderStatusHtml).join(''));
      shown += slice.length;
      moreEl.hidden = shown >= filtered.length;
      if (!moreEl.hidden) {
        moreEl.textContent = `더 보기 (${shown} / ${filtered.length})`;
      }
    }

    function applyFilter() {
      const q = norm(searchEl.value);
      const type = typeEl.value;
      const scope = scopeEl.value;

      filtered = all.filter((s) => {
        if (type !== 'all' && s.type !== type) return false;
        if (scope === 'core' && !s.isCore) return false;
        if (scope === 'special' && s.isCore) return false;
        if (q) {
          const hay = norm(s.name + ' ' + s.desc + ' ' + (s.behavior || []).join(' '));
          if (!hay.includes(q)) return false;
        }
        return true;
      });

      countEl.textContent = `총 ${filtered.length.toLocaleString('ko-KR')}종의 상태이상이 검색되었습니다.`;
      gridEl.innerHTML = '';
      shown = 0;
      appendChunk();
    }

    searchEl.addEventListener('input', applyFilter);
    typeEl.addEventListener('change', applyFilter);
    scopeEl.addEventListener('change', applyFilter);
    moreEl.addEventListener('click', appendChunk);
    resetEl.addEventListener('click', () => {
      searchEl.value = '';
      typeEl.value = 'all';
      scopeEl.value = 'all';
      applyFilter();
    });

    applyFilter();
  }

  // ------------------------------------------------------------------
  // Relics / Potions / Trials page
  // ------------------------------------------------------------------
  if (page === 'relics') {
    const bundle = window.DR_RELICS_BUNDLE || { relics: [], potions: [], trials: [] };

    // Tabs
    const tabBtns = document.querySelectorAll('.tab-btn');
    const panels = {
      relics: document.getElementById('panel-relics'),
      potions: document.getElementById('panel-potions'),
      trials: document.getElementById('panel-trials'),
    };
    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach((b) => {
          const active = b.dataset.tab === target;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', String(active));
        });
        Object.keys(panels).forEach((k) => {
          panels[k].hidden = k !== target;
        });
      });
    });

    // Relics
    const rSearch = document.getElementById('relic-search');
    const rRarity = document.getElementById('relic-rarity');
    const rClass = document.getElementById('relic-class');
    const rReset = document.getElementById('relic-reset');
    const rCount = document.getElementById('relic-count');
    const rGrid = document.getElementById('relic-grid');
    const rMore = document.getElementById('relic-more');
    let rFiltered = [];
    let rShown = 0;

    function renderRelicHtml(r) {
      return `
        <article class="item-card">
          <div class="item-icon-box">${esc(r.icon)}</div>
          <div class="item-body">
            <div class="item-head">
              <span class="item-name">${esc(r.name)}</span>
              <span class="tag-pill ${rarityTagClass(r.rarity)}">${esc(r.rarityLabel)}</span>
              <span class="tag-pill" style="color:${esc(r.classColor)}">${esc(r.className)}</span>
            </div>
            <p class="item-desc">${esc(r.desc)}</p>
            ${r.flavor ? `<p class="item-flavor">${esc(r.flavor)}</p>` : ''}
          </div>
        </article>`;
    }

    function appendRelics() {
      const slice = rFiltered.slice(rShown, rShown + CHUNK_SIZE);
      if (rShown === 0 && slice.length === 0) {
        rGrid.innerHTML = '<div class="empty-state">조건에 맞는 유물이 없습니다.</div>';
        rMore.hidden = true;
        return;
      }
      rGrid.insertAdjacentHTML('beforeend', slice.map(renderRelicHtml).join(''));
      rShown += slice.length;
      rMore.hidden = rShown >= rFiltered.length;
      if (!rMore.hidden) rMore.textContent = `더 보기 (${rShown} / ${rFiltered.length})`;
    }

    function filterRelics() {
      const q = norm(rSearch.value);
      const rar = rRarity.value;
      const cls = rClass.value;
      rFiltered = bundle.relics.filter((r) => {
        if (rar !== 'all' && r.rarity !== rar) return false;
        if (cls === 'common_only' && r.class !== 'all') return false;
        if (cls !== 'all' && cls !== 'common_only' && r.class !== cls) return false;
        if (q && !norm(r.name + ' ' + r.desc + ' ' + r.flavor + ' ' + r.className).includes(q)) return false;
        return true;
      });
      rCount.textContent = `총 ${rFiltered.length.toLocaleString('ko-KR')}종의 유물이 검색되었습니다.`;
      rGrid.innerHTML = '';
      rShown = 0;
      appendRelics();
    }
    rSearch.addEventListener('input', filterRelics);
    rRarity.addEventListener('change', filterRelics);
    rClass.addEventListener('change', filterRelics);
    rMore.addEventListener('click', appendRelics);
    rReset.addEventListener('click', () => {
      rSearch.value = '';
      rRarity.value = 'all';
      rClass.value = 'all';
      filterRelics();
    });
    filterRelics();

    // Potions
    const pSearch = document.getElementById('potion-search');
    const pRarity = document.getElementById('potion-rarity');
    const pReset = document.getElementById('potion-reset');
    const pCount = document.getElementById('potion-count');
    const pGrid = document.getElementById('potion-grid');

    function filterPotions() {
      const q = norm(pSearch.value);
      const rar = pRarity.value;
      const list = bundle.potions.filter((p) => {
        if (rar !== 'all' && p.rarity !== rar) return false;
        if (q && !norm(p.name + ' ' + p.desc).includes(q)) return false;
        return true;
      });
      pCount.textContent = `총 ${list.length.toLocaleString('ko-KR')}종의 포션이 검색되었습니다.`;
      pGrid.innerHTML = list.length
        ? list.map((p) => `
            <article class="item-card">
              <div class="item-icon-box">
                ${p.img ? `<img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy">` : `<span>${esc(p.icon)}</span>`}
              </div>
              <div class="item-body">
                <div class="item-head">
                  <span class="item-name">${esc(p.name)}</span>
                  <span class="tag-pill ${rarityTagClass(p.rarity)}">${esc(p.rarityLabel)}</span>
                </div>
                <p class="item-desc">${esc(p.desc)}</p>
              </div>
            </article>`).join('')
        : '<div class="empty-state">조건에 맞는 포션이 없습니다.</div>';
    }
    pSearch.addEventListener('input', filterPotions);
    pRarity.addEventListener('change', filterPotions);
    pReset.addEventListener('click', () => {
      pSearch.value = '';
      pRarity.value = 'all';
      filterPotions();
    });
    filterPotions();

    // Trials
    const tSearch = document.getElementById('trial-search');
    const tKind = document.getElementById('trial-kind');
    const tCount = document.getElementById('trial-count');
    const tGrid = document.getElementById('trial-grid');

    function filterTrials() {
      const q = norm(tSearch.value);
      const kind = tKind.value;
      const list = bundle.trials.filter((t) => {
        if (kind !== 'all' && t.kind !== kind) return false;
        if (q && !norm(t.name + ' ' + t.desc + ' ' + t.flavor).includes(q)) return false;
        return true;
      });
      tCount.textContent = `총 ${list.length.toLocaleString('ko-KR')}종의 시련이 검색되었습니다.`;
      tGrid.innerHTML = list.length
        ? list.map((t) => `
            <article class="item-card">
              <div class="item-icon-box">${esc(t.icon)}</div>
              <div class="item-body">
                <div class="item-head">
                  <span class="item-name">${esc(t.name)}</span>
                  <span class="tag-pill ${t.kind === 'handicap' ? 'tag-debuff' : 'tag-buff'}">${esc(t.kindLabel)} ${t.score > 0 ? '+' : ''}${t.score}%</span>
                </div>
                <p class="item-desc">${esc(t.desc)}</p>
                ${t.flavor ? `<p class="item-flavor">${esc(t.flavor)}</p>` : ''}
              </div>
            </article>`).join('')
        : '<div class="empty-state">조건에 맞는 시련이 없습니다.</div>';
    }
    tSearch.addEventListener('input', filterTrials);
    tKind.addEventListener('change', filterTrials);
    filterTrials();
  }
})();
