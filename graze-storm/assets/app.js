document.addEventListener('DOMContentLoaded', () => {
  // Mobile nav toggle
  const menuBtn = document.querySelector('[data-menu-toggle]');
  const nav = document.querySelector('[data-main-nav]');
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // Lightbox for screenshots
  const lightbox = document.querySelector('[data-lightbox]');
  if (lightbox) {
    const lbImg = lightbox.querySelector('[data-lightbox-img]');
    const lbCap = lightbox.querySelector('[data-lightbox-caption]');
    const lbClose = lightbox.querySelector('[data-lightbox-close]');

    document.querySelectorAll('[data-gallery-item]').forEach((btn) => {
      btn.addEventListener('click', () => {
        lbImg.src = btn.dataset.src || '';
        lbImg.alt = btn.dataset.caption || '';
        lbCap.textContent = btn.dataset.caption || '';
        lightbox.classList.add('open');
      });
    });

    const closeLightbox = () => lightbox.classList.remove('open');
    lbClose?.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeLightbox();
    });
  }

  // Ships page filtering + Max Lv.20 stat toggle
  const shipsContainer = document.querySelector('[data-ships-page]');
  if (shipsContainer) {
    const cards = Array.from(shipsContainer.querySelectorAll('[data-ship-card]'));
    const filterBtns = Array.from(shipsContainer.querySelectorAll('[data-ship-filter]'));
    const searchInput = shipsContainer.querySelector('[data-ship-search]');
    const maxToggle = shipsContainer.querySelector('[data-max-upgrade-toggle]');
    const countEl = shipsContainer.querySelector('[data-result-count]');
    const emptyEl = shipsContainer.querySelector('[data-empty-state]');
    let currentFilter = 'all';

    const updateShipFilter = () => {
      const q = (searchInput?.value || '').trim().toLowerCase();
      let visible = 0;
      cards.forEach((card) => {
        const type = card.dataset.buyType;
        const search = card.dataset.search || '';
        const matchFilter = currentFilter === 'all' || type === currentFilter;
        const matchQuery = !q || search.includes(q);
        const show = matchFilter && matchQuery;
        card.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      if (countEl) countEl.textContent = `표시 중인 기체: ${visible} / ${cards.length}종`;
      if (emptyEl) emptyEl.style.display = visible === 0 ? 'block' : 'none';
    };

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentFilter = btn.dataset.shipFilter;
        filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
        updateShipFilter();
      });
    });

    searchInput?.addEventListener('input', updateShipFilter);

    const updateShipStats = () => {
      const useMax = Boolean(maxToggle?.checked);
      cards.forEach((card) => {
        card.querySelectorAll('[data-stat-row]').forEach((row) => {
          const val = useMax ? row.dataset.maxVal : row.dataset.baseVal;
          const pct = useMax ? row.dataset.maxPct : row.dataset.basePct;
          const valEl = row.querySelector('[data-stat-val]');
          const barEl = row.querySelector('[data-stat-bar]');
          if (valEl) valEl.textContent = val;
          if (barEl) barEl.style.width = `${pct}%`;
        });
      });
    };

    maxToggle?.addEventListener('change', updateShipStats);
    updateShipFilter();
  }

  // Skills page filtering + Rank preview slider
  const skillsContainer = document.querySelector('[data-skills-page]');
  if (skillsContainer) {
    const cards = Array.from(skillsContainer.querySelectorAll('[data-skill-card]'));
    const rarityBtns = Array.from(skillsContainer.querySelectorAll('[data-rarity-filter]'));
    const catBtns = Array.from(skillsContainer.querySelectorAll('[data-cat-filter]'));
    const searchInput = skillsContainer.querySelector('[data-skill-search]');
    const countEl = skillsContainer.querySelector('[data-result-count]');
    const emptyEl = skillsContainer.querySelector('[data-empty-state]');

    let currentRarity = 'all';
    let currentCat = 'all';

    const updateSkillFilter = () => {
      const q = (searchInput?.value || '').trim().toLowerCase();
      let visible = 0;
      cards.forEach((card) => {
        const matchRarity = currentRarity === 'all' || card.dataset.rarity === currentRarity;
        const matchCat = currentCat === 'all' || card.dataset.category === currentCat;
        const matchQuery = !q || (card.dataset.search || '').includes(q);
        const show = matchRarity && matchCat && matchQuery;
        card.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      if (countEl) countEl.textContent = `표시 중인 스킬: ${visible} / ${cards.length}종`;
      if (emptyEl) emptyEl.style.display = visible === 0 ? 'block' : 'none';
    };

    rarityBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentRarity = btn.dataset.rarityFilter;
        rarityBtns.forEach((b) => b.classList.toggle('active', b === btn));
        updateSkillFilter();
      });
    });

    catBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentCat = btn.dataset.catFilter;
        catBtns.forEach((b) => b.classList.toggle('active', b === btn));
        updateSkillFilter();
      });
    });

    searchInput?.addEventListener('input', updateSkillFilter);

    cards.forEach((card) => {
      const slider = card.querySelector('[data-rank-slider]');
      const label = card.querySelector('[data-rank-label]');
      const text = card.querySelector('[data-rank-text]');
      if (!slider || !text) return;
      const effects = JSON.parse(card.dataset.rankEffects || '[]');
      const syncRank = () => {
        const r = Number(slider.value);
        const found = effects.find((e) => e.rank === r) || effects[0];
        if (label) label.textContent = `Lv.${r} / ${slider.max}`;
        if (found) text.textContent = found.text;
      };
      slider.addEventListener('input', syncRank);
      syncRank();
    });

    updateSkillFilter();
  }

  // Stages & Bosses page filtering
  const stagesContainer = document.querySelector('[data-stages-page]');
  if (stagesContainer) {
    const rangeBtns = Array.from(stagesContainer.querySelectorAll('[data-stage-range]'));
    const rows = Array.from(stagesContainer.querySelectorAll('[data-stage-row]'));
    let currentRange = '1-10';

    const updateStageRange = () => {
      const [min, max] = currentRange.split('-').map(Number);
      rows.forEach((row) => {
        const s = Number(row.dataset.stageNum);
        row.style.display = s >= min && s <= max ? '' : 'none';
      });
    };

    rangeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentRange = btn.dataset.stageRange;
        rangeBtns.forEach((b) => b.classList.toggle('active', b === btn));
        updateStageRange();
      });
    });
    updateStageRange();

    // Boss filter
    const bossBtns = Array.from(stagesContainer.querySelectorAll('[data-boss-filter]'));
    const bossCards = Array.from(stagesContainer.querySelectorAll('[data-boss-card]'));
    const bossSearch = stagesContainer.querySelector('[data-boss-search]');
    let currentBossType = 'all';

    const updateBossFilter = () => {
      const q = (bossSearch?.value || '').trim().toLowerCase();
      bossCards.forEach((card) => {
        const matchType = currentBossType === 'all' || card.dataset.bossType === currentBossType;
        const matchQ = !q || (card.dataset.search || '').includes(q);
        card.style.display = matchType && matchQ ? '' : 'none';
      });
    };

    bossBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        currentBossType = btn.dataset.bossFilter;
        bossBtns.forEach((b) => b.classList.toggle('active', b === btn));
        updateBossFilter();
      });
    });
    bossSearch?.addEventListener('input', updateBossFilter);
  }
});
