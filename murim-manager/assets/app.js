/**
 * 무림 매니저 (Murim Manager) 공식 안내 사이트 인터랙티브 스크립트
 * - 모바일 네비게이션 토글
 * - 무공 도감 실시간 검색/계열/등급 필터
 * - 문파 백과 시대 전환 + 검색/리그/특성 필터
 * - 3대 포지션 상성 시뮬레이터 (1.5배 피해 계산)
 * - 무림인 이적료(시장 가치) 실시간 계산기
 */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initSkillDirectory();
  initGuildDirectory();
  initPositionSimulator();
  initTransferCalculator();
});

function initMobileNav() {
  const toggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-site-nav]');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });
}

function initSkillDirectory() {
  const tableBody = document.querySelector('[data-skill-tbody]');
  if (!tableBody) return;

  const searchInput = document.querySelector('[data-skill-search]');
  const effectSelect = document.querySelector('[data-skill-effect]');
  const gradeSelect = document.querySelector('[data-skill-grade]');
  const countEl = document.querySelector('[data-skill-count]');
  const effectChips = document.querySelectorAll('[data-effect-chip]');
  const rows = Array.from(tableBody.querySelectorAll('tr'));

  const applyFilter = () => {
    const q = (searchInput?.value || '').trim().toLowerCase();
    const effect = effectSelect?.value || 'all';
    const grade = gradeSelect?.value || 'all';

    let visible = 0;
    for (const row of rows) {
      const name = (row.dataset.name || '').toLowerCase();
      const rowEffect = row.dataset.effect || '';
      const rowGrade = row.dataset.grade || '';

      const matchQ = !q || name.includes(q) || rowEffect.toLowerCase().includes(q);
      const matchEffect = effect === 'all' || rowEffect === effect;
      const matchGrade = grade === 'all' || rowGrade === grade;

      const show = matchQ && matchEffect && matchGrade;
      row.style.display = show ? '' : 'none';
      if (show) visible++;
    }

    if (countEl) {
      countEl.textContent = `총 ${visible}종 표시 중 (전체 ${rows.length}종)`;
    }
  };

  searchInput?.addEventListener('input', applyFilter);
  effectSelect?.addEventListener('change', () => {
    effectChips.forEach((c) => {
      c.classList.toggle('active', c.dataset.effectChip === effectSelect.value);
    });
    applyFilter();
  });
  gradeSelect?.addEventListener('change', applyFilter);

  effectChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const val = chip.dataset.effectChip || 'all';
      if (effectSelect) effectSelect.value = val;
      effectChips.forEach((c) => c.classList.toggle('active', c === chip));
      applyFilter();
    });
  });

  applyFilter();
}

function initGuildDirectory() {
  const container = document.querySelector('[data-guild-directory]');
  if (!container) return;

  const eraChips = container.querySelectorAll('[data-era-chip]');
  const eraDesc = container.querySelector('[data-era-desc]');
  const searchInput = container.querySelector('[data-guild-search]');
  const statusSelect = container.querySelector('[data-guild-status]');
  const countEl = container.querySelector('[data-guild-count]');
  const tbody = container.querySelector('[data-guild-tbody]');
  const rows = Array.from(tbody?.querySelectorAll('tr') || []);

  let activeEra = 'era2';

  const applyFilter = () => {
    const q = (searchInput?.value || '').trim().toLowerCase();
    const status = statusSelect?.value || 'all';

    let visible = 0;
    let totalInEra = 0;

    for (const row of rows) {
      const rowEra = row.dataset.era || '';
      if (rowEra !== activeEra) {
        row.style.display = 'none';
        continue;
      }
      totalInEra++;
      const name = (row.dataset.name || '').toLowerCase();
      const league = (row.dataset.league || '').toLowerCase();
      const skills = (row.dataset.skills || '').toLowerCase();
      const rowStatus = row.dataset.status || '없음';

      const matchQ = !q || name.includes(q) || league.includes(q) || skills.includes(q);
      const matchStatus = status === 'all' || rowStatus === status;
      const show = matchQ && matchStatus;
      row.style.display = show ? '' : 'none';
      if (show) visible++;
    }

    if (countEl) {
      countEl.textContent = `총 ${visible}개 문파 표시 중 (해당 시대 ${totalInEra}개)`;
    }
  };

  eraChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      activeEra = chip.dataset.eraChip || 'era2';
      eraChips.forEach((c) => c.classList.toggle('active', c === chip));
      if (eraDesc && chip.dataset.eraDesc) {
        eraDesc.textContent = chip.dataset.eraDesc;
      }
      applyFilter();
    });
  });

  searchInput?.addEventListener('input', applyFilter);
  statusSelect?.addEventListener('change', applyFilter);

  applyFilter();
}

function initPositionSimulator() {
  const sim = document.querySelector('[data-pos-sim]');
  if (!sim) return;

  const atkSelect = sim.querySelector('[data-pos-atk]');
  const defSelect = sim.querySelector('[data-pos-def]');
  const resultTitle = sim.querySelector('[data-pos-result-title]');
  const resultDesc = sim.querySelector('[data-pos-result-desc]');
  const multEl = sim.querySelector('[data-pos-mult]');

  // 그룹: attack(공격/돌격), balance(균형), defense(방어/사수)
  const groupOf = (val) => {
    if (val === '공격' || val === '돌격') return 'attack';
    if (val === '균형') return 'balance';
    return 'defense';
  };

  const evaluate = () => {
    const atk = atkSelect.value;
    const def = defSelect.value;
    const gA = groupOf(atk);
    const gD = groupOf(def);

    const wins =
      (gA === 'attack' && gD === 'balance') ||
      (gA === 'balance' && gD === 'defense') ||
      (gA === 'defense' && gD === 'attack');

    const loses =
      (gD === 'attack' && gA === 'balance') ||
      (gD === 'balance' && gA === 'defense') ||
      (gD === 'defense' && gA === 'attack');

    if (wins) {
      multEl.textContent = '1.5배 피해 우세!';
      multEl.style.color = '#f5d179';
      resultTitle.textContent = `[${atk}] 포지션이 [${def}] 포지션을 압도합니다.`;
      resultDesc.textContent = '전투 중계에서 황금색(20sp) 강조 텍스트와 함께 공격력이 1.5배 증폭됩니다.';
    } else if (loses) {
      multEl.textContent = '1.0배 (상대 반격 시 1.5배 주의)';
      multEl.style.color = '#f08e84';
      resultTitle.textContent = `[${atk}] 포지션은 [${def}] 포지션에게 상성 열세입니다.`;
      resultDesc.textContent = '내 공격은 기본 배율이지만, 상대가 반격할 때 1.5배 피해를 입을 수 있습니다.';
    } else {
      multEl.textContent = '1.0배 (동일 상성)';
      multEl.style.color = '#c9bca5';
      resultTitle.textContent = `[${atk}] vs [${def}] — 상성 호각`;
      resultDesc.textContent = '상성 보정 없이 순수 무림인 스탯, 무공 계수, 문파 특성으로 승부합니다.';
    }
  };

  atkSelect?.addEventListener('change', evaluate);
  defSelect?.addEventListener('change', evaluate);
  evaluate();
}

function initTransferCalculator() {
  const calc = document.querySelector('[data-transfer-calc]');
  if (!calc) return;

  const inputs = {
    age: calc.querySelector('[data-calc="age"]'),
    contract: calc.querySelector('[data-calc="contract"]'),
    talent: calc.querySelector('[data-calc="talent"]'),
    statSum: calc.querySelector('[data-calc="statSum"]'),
    skillGrade: calc.querySelector('[data-calc="skillGrade"]')
  };

  const outFee = calc.querySelector('[data-calc-fee]');
  const outDetail = calc.querySelector('[data-calc-detail]');

  const update = () => {
    const age = Number(inputs.age.value);
    const contract = Number(inputs.contract.value);
    const talent = Number(inputs.talent.value);
    const statSum = Number(inputs.statSum.value);
    const skillGrade = Number(inputs.skillGrade.value);

    // 라벨 업데이트
    Object.entries(inputs).forEach(([k, el]) => {
      const labelSpan = calc.querySelector(`[data-calc-val="${k}"]`);
      if (labelSpan) labelSpan.textContent = el.value;
    });

    // GAME_SYSTEM.md 실제 SQL 공식 적용
    const ageFactor = 220.0 / Math.pow(age - 5, 2);
    const contractFactor = (2.0 + contract) / 2.5;
    const skillBonus = skillGrade * skillGrade;
    const totalScore = statSum + talent * ageFactor + skillBonus;
    const fee = Math.floor((ageFactor * contractFactor * totalScore * totalScore) / 2);

    outFee.textContent = `${fee.toLocaleString('ko-KR')} 은자`;
    outDetail.textContent = `나이계수 ${ageFactor.toFixed(2)} × 계약계수 ${contractFactor.toFixed(2)} × 종합점수 ${totalScore.toFixed(1)}² ÷ 2`;
  };

  Object.values(inputs).forEach((el) => el?.addEventListener('input', update));
  update();
}
