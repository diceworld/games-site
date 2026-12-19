(function () {
  const buttons = document.querySelectorAll('.tab-btn[data-tab]');
  const panels = document.querySelectorAll('.tab-panel');
  if (!buttons.length) return;

  function activate(tabId) {
    buttons.forEach((btn) => {
      const isMatch = btn.getAttribute('data-tab') === tabId;
      btn.classList.toggle('active', isMatch);
      btn.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });
    panels.forEach((panel) => {
      panel.classList.toggle('active', panel.id === `tab-${tabId}`);
    });
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tabId = btn.getAttribute('data-tab');
      activate(tabId);
      if (history.replaceState) {
        history.replaceState(null, '', `#${tabId}`);
      }
    });
  });

  const hash = (window.location.hash || '').replace('#', '');
  if (hash && document.getElementById(`tab-${hash}`)) {
    activate(hash);
  }
})();
