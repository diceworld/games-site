(() => {
  // Mobile navigation toggle
  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.getElementById('site-nav');

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = siteNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        siteNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Relic level preview toggle (Lv.1 / Lv.3 / Lv.5)
  const levelButtons = document.querySelectorAll('.level-btn');
  const relicCards = Array.from(document.querySelectorAll('.relic-card'));

  function applyRelicLevel(level) {
    relicCards.forEach((card) => {
      const tag = card.querySelector('.relic-level-tag');
      const summary = card.querySelector('.relic-level-summary');
      const value = card.dataset[`lv${level}`];
      if (tag) tag.textContent = `Lv.${level} 효과`;
      if (summary && value) summary.textContent = value;
    });
  }

  levelButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const level = btn.dataset.level || '1';
      levelButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      applyRelicLevel(level);
    });
  });

  // Relic search filter
  const searchInput = document.getElementById('relic-search');
  const emptyState = document.getElementById('relic-empty');

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const query = searchInput.value.trim().toLowerCase();
      let visibleCount = 0;

      relicCards.forEach((card) => {
        const haystack = card.dataset.relicSearch || '';
        const matches = !query || haystack.includes(query);
        card.hidden = !matches;
        if (matches) visibleCount++;
      });

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
    });
  }

  // Active nav link highlight on scroll
  const navLinks = Array.from(document.querySelectorAll('.site-nav a'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-25% 0px -60% 0px' }
    );

    sections.forEach((section) => observer.observe(section));
  }
})();
