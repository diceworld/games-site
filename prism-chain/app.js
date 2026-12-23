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

  // Active nav link highlight on scroll (only internal hash anchors)
  const navLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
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

  // Screenshot Lightbox
  const triggers = Array.from(document.querySelectorAll('.screenshot-trigger'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const prevBtn = lightbox?.querySelector('.lightbox-prev');
  const nextBtn = lightbox?.querySelector('.lightbox-next');

  if (lightbox && lightboxImg && triggers.length > 0) {
    let currentIndex = 0;

    function showSlide(index) {
      currentIndex = (index + triggers.length) % triggers.length;
      const trigger = triggers[currentIndex];
      lightboxImg.src = trigger.dataset.lightboxSrc || '';
      lightboxImg.alt = trigger.dataset.lightboxTitle || '';
      if (lightboxTitle) lightboxTitle.textContent = trigger.dataset.lightboxTitle || '';
      if (lightboxDesc) lightboxDesc.textContent = trigger.dataset.lightboxCaption || '';
    }

    function openLightbox(index) {
      showSlide(index);
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.style.overflow = '';
    }

    triggers.forEach((trigger, idx) => {
      trigger.addEventListener('click', () => openLightbox(idx));
    });

    lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => {
      el.addEventListener('click', closeLightbox);
    });

    prevBtn?.addEventListener('click', () => showSlide(currentIndex - 1));
    nextBtn?.addEventListener('click', () => showSlide(currentIndex + 1));

    document.addEventListener('keydown', (event) => {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') closeLightbox();
      else if (event.key === 'ArrowLeft') showSlide(currentIndex - 1);
      else if (event.key === 'ArrowRight') showSlide(currentIndex + 1);
    });
  }
})();
