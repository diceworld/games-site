(function () {
  var searchInput = document.getElementById('skillSearch');
  var typeButtons = document.querySelectorAll('.segmented .seg-btn[data-type]');
  var catButtons = document.querySelectorAll('#catFilters .chip');
  var resetBtn = document.getElementById('resetSkillFilters');
  var resultCount = document.getElementById('skillResultCount');
  var emptyState = document.getElementById('skillEmpty');
  var items = Array.from(document.querySelectorAll('#skillGrid .skill-item'));

  if (!searchInput || items.length === 0) return;

  var state = {
    query: '',
    type: '',
    category: '',
  };

  function sync() {
    typeButtons.forEach(function (b) {
      b.classList.toggle('is-active', b.dataset.type === state.type);
    });
    catButtons.forEach(function (b) {
      b.classList.toggle('is-active', b.dataset.category === state.category);
    });
  }

  function render() {
    var q = state.query.trim().toLowerCase();
    var visible = 0;

    items.forEach(function (el) {
      var matchType = !state.type || el.dataset.type === state.type;
      var matchCat = !state.category || el.dataset.category === state.category;
      var matchQuery = !q || el.dataset.search.indexOf(q) !== -1;
      var show = matchType && matchCat && matchQuery;
      el.hidden = !show;
      if (show) visible += 1;
    });

    resultCount.innerHTML = '총 <strong>' + visible + '개</strong> 스킬 표시 중';
    emptyState.hidden = visible > 0;
  }

  searchInput.addEventListener('input', function () {
    state.query = searchInput.value;
    render();
  });

  typeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.type = btn.dataset.type;
      sync();
      render();
    });
  });

  catButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.category = btn.dataset.category;
      sync();
      render();
    });
  });

  resetBtn.addEventListener('click', function () {
    state.query = '';
    state.type = '';
    state.category = '';
    searchInput.value = '';
    sync();
    render();
  });
})();
