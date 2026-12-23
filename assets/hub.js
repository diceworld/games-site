(() => {
  'use strict';

  const config = window.HUB_CONFIG || {};
  const games = Array.isArray(window.GAMES_CATALOG) ? window.GAMES_CATALOG : [];

  const STATUS_LABELS = {
    live: null,
    new: { text: 'NEW', cls: 'is-new' },
    updating: { text: '업데이트 중', cls: 'is-new' },
    'coming-soon': { text: '준비 중', cls: 'is-coming-soon' }
  };

  const state = {
    category: 'all',
    query: ''
  };

  let syncUrlTimer = null;

  const els = {
    brandEmblem: document.getElementById('brandEmblem'),
    brandTitle: document.getElementById('brandTitle'),
    brandSub: document.getElementById('brandSub'),
    heroBg: document.getElementById('heroBg'),
    heroEyebrowText: document.getElementById('heroEyebrowText'),
    heroTitle: document.getElementById('heroTitle'),
    heroLead: document.getElementById('heroLead'),
    statGames: document.getElementById('statGames'),
    statPages: document.getElementById('statPages'),
    statEntries: document.getElementById('statEntries'),
    filterChips: document.getElementById('filterChips'),
    searchInput: document.getElementById('searchInput'),
    searchClear: document.getElementById('searchClear'),
    resultCount: document.getElementById('resultCount'),
    gamesGrid: document.getElementById('gamesGrid'),
    directoryGrid: document.getElementById('directoryGrid'),
    footerTitle: document.getElementById('footerTitle'),
    footerSub: document.getElementById('footerSub'),
    footerMeta: document.getElementById('footerMeta'),
    backToTop: document.getElementById('backToTop')
  };

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    const trimmed = String(url ?? '').trim();
    if (!trimmed) return '';
    if (/^(?:javascript|data|vbscript):/i.test(trimmed)) return '';
    return trimmed;
  }

  function safeColor(color, fallback) {
    const trimmed = String(color ?? '').trim();
    if (/^(?:#[0-9a-fA-F]{3,8}|(?:rgb|hsl)a?\([\d\s.,%+-]+\))$/.test(trimmed)) {
      return trimmed;
    }
    return fallback;
  }

  function safeObjectPosition(pos) {
    const trimmed = String(pos ?? '').trim();
    if (/^[a-z0-9%\s.-]{1,32}$/i.test(trimmed)) {
      return trimmed;
    }
    return 'center';
  }

  function initFromUrl() {
    try {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('q');
      const cat = params.get('category');
      if (q) state.query = q.trim();
      if (cat) state.category = cat;
    } catch (_) {
      // Ignore malformed query strings
    }
  }

  function syncUrl(immediate = false) {
    const commit = () => {
      try {
        const params = new URLSearchParams();
        if (state.category !== 'all') params.set('category', state.category);
        if (state.query) params.set('q', state.query);
        const queryStr = params.toString();
        const hash = window.location.hash || '';
        const nextUrl = queryStr
          ? `${window.location.pathname}?${queryStr}${hash}`
          : `${window.location.pathname}${hash}`;
        window.history.replaceState(null, '', nextUrl);
      } catch (_) {
        // Ignore history API restrictions on file://
      }
    };

    if (syncUrlTimer) clearTimeout(syncUrlTimer);
    if (immediate) {
      commit();
    } else {
      syncUrlTimer = setTimeout(commit, 220);
    }
  }

  function renderHeroAndFooter() {
    if (els.brandTitle && config.siteName) els.brandTitle.textContent = config.siteName;
    if (els.brandSub && config.siteSub) els.brandSub.textContent = config.siteSub;
    if (els.brandEmblem && safeUrl(config.emblem)) els.brandEmblem.src = safeUrl(config.emblem);

    if (els.heroBg && safeUrl(config.heroBg)) {
      els.heroBg.style.backgroundImage = `url("${safeUrl(config.heroBg)}")`;
    }
    if (els.heroEyebrowText && config.heroEyebrow) els.heroEyebrowText.textContent = config.heroEyebrow;
    if (els.heroTitle && config.heroTitle) els.heroTitle.textContent = config.heroTitle;
    if (els.heroLead && config.heroLead) els.heroLead.textContent = config.heroLead;

    if (els.footerTitle && config.siteName) els.footerTitle.textContent = config.siteName;
    if (els.footerSub && config.siteSub) els.footerSub.textContent = config.siteSub;

    const liveGames = games.filter((g) => g.status !== 'coming-soon');
    const totalGames = liveGames.length;
    const totalPages = liveGames.reduce((sum, g) => sum + (Array.isArray(g.links) ? g.links.length : 1), 0);
    const totalEntries = liveGames.reduce((sum, g) => sum + (Number(g.catalogEntries) || 0), 0);

    if (els.statGames) els.statGames.textContent = `${totalGames}종`;
    if (els.statPages) els.statPages.textContent = `${totalPages}개`;
    if (els.statEntries) els.statEntries.textContent = `${totalEntries.toLocaleString('ko-KR')}+`;

    if (els.footerMeta) {
      els.footerMeta.innerHTML = `
        <span>서비스 게임 ${totalGames}종</span>
        <span>·</span>
        <span>가이드 페이지 ${totalPages}개</span>
      `;
    }
  }

  function getCategories() {
    const counts = new Map();
    games.forEach((g) => {
      const cat = g.category || '기타';
      counts.set(cat, (counts.get(cat) || 0) + 1);
    });
    return Array.from(counts.entries());
  }

  function buildFilterChips() {
    if (!els.filterChips) return;
    const categories = getCategories();

    if (state.category !== 'all' && !categories.some(([cat]) => cat === state.category)) {
      state.category = 'all';
    }

    const chips = [
      { key: 'all', label: '전체', count: games.length },
      ...categories.map(([cat, count]) => ({ key: cat, label: cat, count }))
    ];

    els.filterChips.innerHTML = chips
      .map(
        (chip) => `
          <button
            type="button"
            class="filter-chip${state.category === chip.key ? ' is-active' : ''}"
            data-category="${escapeHtml(chip.key)}"
            aria-pressed="${state.category === chip.key ? 'true' : 'false'}"
          >
            <span>${escapeHtml(chip.label)}</span>
            <span class="filter-chip-count">${chip.count}</span>
          </button>
        `
      )
      .join('');
  }

  function updateActiveFilterChip() {
    if (!els.filterChips) return;
    els.filterChips.querySelectorAll('.filter-chip').forEach((btn) => {
      const isActive = (btn.dataset.category || 'all') === state.category;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  function matchesQuery(game, rawQuery) {
    if (!rawQuery) return true;
    const tokens = rawQuery.toLowerCase().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return true;

    const haystack = [
      game.title,
      game.subtitle,
      game.genre,
      game.category,
      game.tagline,
      game.description,
      ...(game.highlights || []),
      ...(game.links || []).map((l) => l.label)
    ]
      .join(' ')
      .toLowerCase();

    const haystackCompact = haystack.replace(/\s+/g, '');

    return tokens.every((token) => haystack.includes(token) || haystackCompact.includes(token));
  }

  function getFilteredGames() {
    return games.filter((g) => {
      const catOk = state.category === 'all' || (g.category || '기타') === state.category;
      return catOk && matchesQuery(g, state.query);
    });
  }

  function renderGameCard(game, index) {
    const title = String(game.title || '게임 가이드');
    const statusInfo = Object.prototype.hasOwnProperty.call(STATUS_LABELS, game.status)
      ? STATUS_LABELS[game.status]
      : null;
    const statusPillHtml = statusInfo
      ? `<span class="status-pill ${statusInfo.cls}">${escapeHtml(statusInfo.text)}</span>`
      : '';
    const isComingSoon = game.status === 'coming-soon';
    const accent = safeColor(game.accent, '#eab958');
    const accentSoft = safeColor(game.accentSoft, 'rgba(234, 185, 88, 0.16)');
    const coverSrc = safeUrl(game.cover);
    const coverPos = safeObjectPosition(game.coverPosition);
    const badgeIconSrc = safeUrl(game.badgeIcon);
    const gameUrl = safeUrl(game.url) || '#';
    const loadingAttr = index < 3 ? 'eager' : 'lazy';

    const badgeInner = badgeIconSrc
      ? `<img src="${escapeHtml(badgeIconSrc)}" alt="${escapeHtml(title)} 아이콘" loading="${loadingAttr}" />`
      : `<span>${escapeHtml(game.badgeText || title.slice(0, 2))}</span>`;

    const highlightsHtml = (game.highlights || [])
      .map((item) => `<li>${escapeHtml(item)}</li>`)
      .join('');

    const statsHtml = (game.stats || [])
      .slice(0, 3)
      .map(
        (s) => `
          <div class="game-stat">
            <strong>${escapeHtml(s.value)}</strong>
            <span>${escapeHtml(s.label)}</span>
          </div>
        `
      )
      .join('');

    const linksHtml = isComingSoon
      ? ''
      : (game.links || [])
          .filter((link) => safeUrl(link.href))
          .map(
            (link) => `
              <a class="quick-pill" href="${escapeHtml(safeUrl(link.href))}">
                <span>${escapeHtml(link.label)}</span>
                ${link.badge ? `<span class="quick-pill-badge">${escapeHtml(link.badge)}</span>` : ''}
              </a>
            `
          )
          .join('');

    const coverTagOpen = isComingSoon
      ? `<div class="game-cover-link">`
      : `<a class="game-cover-link" href="${escapeHtml(gameUrl)}" aria-label="${escapeHtml(title)} 공식 가이드 이동">`;
    const coverTagClose = isComingSoon ? `</div>` : `</a>`;

    const coverImgHtml = coverSrc
      ? `<img
            class="game-cover-img"
            src="${escapeHtml(coverSrc)}"
            alt="${escapeHtml(title)} 대표 일러스트"
            style="object-position: ${escapeHtml(coverPos)};"
            loading="${loadingAttr}"
          />`
      : '';

    const ctaHtml = isComingSoon
      ? `<span class="game-cta" aria-disabled="true"><span>가이드 준비 중</span><span aria-hidden="true">⏳</span></span>`
      : `<a class="game-cta" href="${escapeHtml(gameUrl)}"><span>${escapeHtml(title)} 가이드 열기</span><span class="game-cta-arrow" aria-hidden="true">→</span></a>`;

    const storeUrl = !isComingSoon ? safeUrl(game.storeUrl) : '';
    const storeCtaHtml = storeUrl
      ? `<a class="game-store-cta" href="${escapeHtml(storeUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(title)} 원스토어에서 다운로드">
          <span class="game-store-cta-label">
            <img class="store-logo" src="assets/store-onestore.png" alt="" width="18" height="18" loading="lazy" />
            <span>원스토어에서 다운로드</span>
          </span>
          <span class="game-cta-arrow" aria-hidden="true">↗</span>
        </a>`
      : '';

    return `
      <article class="game-card${isComingSoon ? ' is-coming-soon' : ''}" style="--card-accent: ${accent}; --card-accent-soft: ${accentSoft};">
        ${coverTagOpen}
          ${coverImgHtml}
          <div class="game-cover-scrim" aria-hidden="true"></div>
          <div class="game-cover-top">
            <span class="genre-pill">${escapeHtml(game.genre || game.category || '')}</span>
            ${statusPillHtml}
          </div>
          <div class="game-cover-identity">
            <div class="game-badge">${badgeInner}</div>
            <div class="game-title-wrap">
              <h3 class="game-title">${escapeHtml(title)}</h3>
              <p class="game-subtitle">${escapeHtml(game.subtitle || '')}</p>
            </div>
          </div>
        ${coverTagClose}

        <div class="game-body">
          ${game.tagline ? `<p class="game-tagline">${escapeHtml(game.tagline)}</p>` : ''}
          ${game.description ? `<p class="game-desc">${escapeHtml(game.description)}</p>` : ''}
          ${highlightsHtml ? `<ul class="game-highlights">${highlightsHtml}</ul>` : ''}
          ${statsHtml ? `<div class="game-stats">${statsHtml}</div>` : ''}

          <div class="game-links-block">
            ${
              linksHtml
                ? `<span class="game-links-label">바로가기 메뉴</span><div class="game-quick-links">${linksHtml}</div>`
                : ''
            }
            <div class="game-cta-group">
              ${ctaHtml}
              ${storeCtaHtml}
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderGames() {
    if (!els.gamesGrid) return;

    if (games.length === 0) {
      if (els.resultCount) els.resultCount.textContent = '등록된 게임 0개';
      els.gamesGrid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <h3>등록된 게임 가이드가 아직 없습니다</h3>
          <p>assets/games-data.js에 게임 정보를 추가하면 이곳에 자동으로 표시됩니다.</p>
        </div>
      `;
      return;
    }

    const filtered = getFilteredGames();

    if (els.resultCount) {
      els.resultCount.innerHTML = `총 <strong>${filtered.length}</strong> / ${games.length}개 게임 표시 중`;
    }

    if (filtered.length === 0) {
      els.gamesGrid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <h3>조건에 맞는 게임 가이드를 찾지 못했습니다</h3>
          <p>다른 검색어를 입력하거나 필터를 초기화해 보세요.</p>
          <button type="button" class="btn btn-secondary" id="resetFilterBtn">필터 초기화</button>
        </div>
      `;
      const resetBtn = document.getElementById('resetFilterBtn');
      if (resetBtn) {
        resetBtn.addEventListener('click', resetFilters);
      }
      return;
    }

    els.gamesGrid.innerHTML = filtered.map((game, idx) => renderGameCard(game, idx)).join('');
  }

  function renderDirectory() {
    if (!els.directoryGrid) return;
    const liveGames = games.filter((g) => g.status !== 'coming-soon');
    els.directoryGrid.innerHTML = liveGames
      .map((game) => {
        const accent = safeColor(game.accent, '#eab958');
        const gameUrl = safeUrl(game.url) || '#';
        const listItems = (game.links || [])
          .filter((link) => safeUrl(link.href))
          .map(
            (link) => `
              <li>
                <a href="${escapeHtml(safeUrl(link.href))}">
                  <span>${escapeHtml(link.label)}</span>
                  <span class="dir-meta">
                    ${link.badge ? `<span class="dir-badge">${escapeHtml(link.badge)}</span>` : ''}
                    <span aria-hidden="true">→</span>
                  </span>
                </a>
              </li>
            `
          )
          .join('');

        return `
          <section class="directory-card" style="--card-accent: ${accent};">
            <div class="directory-head">
              <a class="directory-title" href="${escapeHtml(gameUrl)}">${escapeHtml(game.title || '')}</a>
              <span class="directory-genre">${escapeHtml(game.category || game.genre || '')}</span>
            </div>
            <ul class="directory-list">${listItems}</ul>
          </section>
        `;
      })
      .join('');
  }

  function resetFilters() {
    state.category = 'all';
    state.query = '';
    if (els.searchInput) els.searchInput.value = '';
    updateSearchClear();
    updateActiveFilterChip();
    renderGames();
    syncUrl(true);
  }

  function updateSearchClear() {
    if (!els.searchClear) return;
    els.searchClear.classList.toggle('is-visible', Boolean(state.query));
  }

  function bindEvents() {
    if (els.filterChips) {
      els.filterChips.addEventListener('click', (e) => {
        const btn = e.target.closest('.filter-chip');
        if (!btn) return;
        state.category = btn.dataset.category || 'all';
        updateActiveFilterChip();
        renderGames();
        syncUrl(true);
      });
    }

    if (els.searchInput) {
      els.searchInput.value = state.query;
      updateSearchClear();
      els.searchInput.addEventListener('input', (e) => {
        state.query = e.target.value.trim();
        updateSearchClear();
        renderGames();
        syncUrl(false);
      });
      els.searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          if (state.query) {
            state.query = '';
            els.searchInput.value = '';
            updateSearchClear();
            renderGames();
            syncUrl(true);
          } else {
            els.searchInput.blur();
          }
        }
      });
    }

    // Keyboard shortcut: press '/' outside inputs to jump to search
    document.addEventListener('keydown', (e) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = document.activeElement && document.activeElement.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (els.searchInput) {
        e.preventDefault();
        els.searchInput.focus();
      }
    });

    if (els.searchClear) {
      els.searchClear.addEventListener('click', () => {
        state.query = '';
        if (els.searchInput) {
          els.searchInput.value = '';
          els.searchInput.focus();
        }
        updateSearchClear();
        renderGames();
        syncUrl(true);
      });
    }

    if (els.backToTop) {
      window.addEventListener(
        'scroll',
        () => {
          els.backToTop.classList.toggle('is-visible', window.scrollY > 360);
        },
        { passive: true }
      );
      els.backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  initFromUrl();
  renderHeroAndFooter();
  buildFilterChips();
  renderGames();
  renderDirectory();
  bindEvents();
})();
