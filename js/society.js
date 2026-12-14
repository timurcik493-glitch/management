/* MANAGEMENT. — Раздел 02: карта общества, классификатор, слои,
   двойная структура, коммуникация, симуляция, матрица, практикум. */
import { $, $$, hasGsap, motionOK } from './lib.js';
import { initPage } from './page.js';

window.__mgmtBooted = true;
if (window.__mgmtBoot) clearTimeout(window.__mgmtBoot);
initPage();
const G = () => window.gsap;
const anim = (el, from, to) => { if (hasGsap() && motionOK()) G().fromTo(el, from, to); };

/* ══════════ Карта общества ══════════ */
(function () {
  const svg = $('#map-svg'), panel = $('#map-panel'); if (!svg) return;
  const nodes = $$('.map-node', svg), links = $$('.map-link', svg);
  const linksG = $('.map-links', svg), nodesG = $('.map-nodes', svg);
  const DATA = {
    city: { name: 'Мэрия', type: 'Политическая · формальная', role: 'Управляет территорией: бюджет, правила, инфраструктура, согласование общественных процессов.', depends: 'Зависит от налогов (предприятия), обратной связи жителей и исполнения служб.' },
    school: { name: 'Школа', type: 'Социальная · формальная', role: 'Обучает и социализирует; готовит людей к участию в общественной и экономической жизни.', depends: 'Зависит от бюджета, подготовки учителей, транспорта и семейной среды.' },
    hospital: { name: 'Больница', type: 'Социальная · формальная', role: 'Сохраняет здоровье; обеспечивает способность людей работать и учиться.', depends: 'Зависит от транспорта, поставок, кадров и финансирования.' },
    transport: { name: 'Транспорт', type: 'Экономическая · формальная', role: 'Связывает организации и людей; обеспечивает мобильность труда и услуг.', depends: 'Зависит от инфраструктуры, топлива, расписаний и решений мэрии.' },
    factory: { name: 'Предприятие', type: 'Экономическая · формальная', role: 'Производит блага, создаёт рабочие места и налоги.', depends: 'Зависит от школы (кадры), транспорта, спроса и правил.' },
    museum: { name: 'Музей', type: 'Культурная · формальная', role: 'Сохраняет и передаёт культуру, формирует идентичность и досуг.', depends: 'Зависит от финансирования, посетителей и образовательных организаций.' },
    ngo: { name: 'Волонтёрский штаб', type: 'Социальная · формальная/неформальная', role: 'Закрывает ниши, которые не покрывают рынок и государство; мобилизует участие.', depends: 'Зависит от доверия, пожертвований, согласования с мэрией и службами.' }
  };
  function select(key) {
    nodes.forEach(n => { const on = n.dataset.key === key; n.classList.toggle('is-active', on); n.setAttribute('aria-pressed', String(on)); });
    const idx = nodes.findIndex(n => n.dataset.key === key);
    const hot = new Set([idx]);
    links.forEach(l => {
      const a = +l.dataset.a, b = +l.dataset.b, on = a === idx || b === idx;
      l.classList.toggle('is-hot', on);
      if (on) { hot.add(a); hot.add(b); }
    });
    nodes.forEach((n, i) => n.classList.toggle('is-hot', hot.has(i)));
    linksG.classList.add('is-focus'); nodesG.classList.add('is-focus');
    const d = DATA[key];
    panel.innerHTML = `<p class="scheme-panel__tag mono">${d.type}</p><h3 class="scheme-panel__title">${d.name}</h3><div class="scheme-panel__body"><p>${d.role}</p><p class="ex">${d.depends}</p></div>`;
    anim($('.scheme-panel__body', panel), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .35 });
  }
  nodes.forEach(n => {
    n.addEventListener('click', () => select(n.dataset.key));
    n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(n.dataset.key); } });
  });
  select('city');
})();

/* ══════════ Классификатор ══════════ */
(function () {
  const list = $('#cls-list'); if (!list) return;
  const items = $$('li', list), count = $('#cls-count'), empty = $('#cls-empty');
  const state = { goal: 'all', form: 'all', size: 'all' };
  function apply() {
    let n = 0;
    items.forEach(li => {
      const ok = Object.keys(state).every(k => state[k] === 'all' || li.dataset[k] === state[k]);
      li.hidden = !ok; if (ok) n++;
    });
    count.textContent = `${n} ${n === 1 ? 'пример' : n < 5 ? 'примера' : 'примеров'}`;
    empty.hidden = n !== 0;
  }
  $$('.cls-group').forEach(group => {
    const dim = group.dataset.dim;
    $$('.cls-chip', group).forEach(chip => chip.addEventListener('click', () => {
      state[dim] = chip.dataset.val;
      $$('.cls-chip', group).forEach(c => { const on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
      apply();
    }));
  });
  apply();
})();

/* ══════════ Слои организации ══════════ */
(function () {
  const svg = $('#layers-svg'), panel = $('#layers-panel'); if (!svg) return;
  const layers = $$('.layer', svg);
  const DATA = {
    goal: { tag: 'Ядро', title: 'Цель', body: '<p>Цель — признаваемый участниками результат, ради которого существует организация. Она задаёт направление всем остальным слоям. Изменение цели требует перестройки структуры, ролей и норм.</p><p class="ex">Пример: школа меняет цель с «дать знания» на «развить самостоятельность» — меняются методы и расписание.</p>' },
    structure: { tag: 'Слой 2', title: 'Структура', body: '<p>Устойчивые связи: кто с кем взаимодействует, кто за что отвечает, как распределены полномочия. Структура превращает цель в исполнимую организацию работы.</p><p class="ex">Пример: появление проектной недели требует новых связей между учителями и расписанием.</p>' },
    roles: { tag: 'Слой 3', title: 'Роли', body: '<p>Роли распределяют работу и ожидания: что должен делать участник на своей позиции. Роли могут конфликтовать, если требования разных позиций противоречат друг другу.</p><p class="ex">Пример: ученик-организатор и друг — две роли с разными ожиданиями.</p>' },
    norms: { tag: 'Слой 4', title: 'Нормы', body: '<p>Формальные и неформальные правила регулируют поведение: сроки, порядок, справедливость, допустимые способы действия. Нормы делают поведение предсказуемым.</p><p class="ex">Пример: единый срок сдачи материалов и понятный порядок хранения файлов.</p>' },
    culture: { tag: 'Внешний слой', title: 'Культура', body: '<p>Разделяемые ценности и привычки удерживают смысл и целостность. Культура определяет, как люди относятся к правилам, друг к другу и к цели — сверх формальных инструкций.</p><p class="ex">Пример: культура, в которой за сообщение о проблеме помогают, а не наказывают.</p>' }
  };
  function select(key) {
    layers.forEach(l => { const on = l.dataset.key === key; l.classList.toggle('is-active', on); l.setAttribute('aria-pressed', String(on)); });
    const d = DATA[key];
    panel.innerHTML = `<p class="scheme-panel__tag mono">${d.tag}</p><h3 class="scheme-panel__title">${d.title}</h3><div class="scheme-panel__body">${d.body}</div>`;
    anim($('.scheme-panel__body', panel), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .35 });
  }
  layers.forEach(l => {
    l.addEventListener('click', () => select(l.dataset.key));
    l.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(l.dataset.key); } });
  });
  select('goal');
})();

/* ══════════ Двойная структура ══════════ */
(function () {
  const svg = $('#dual-svg'), panel = $('#dual-panel'), toggle = $('#dual-toggle'), label = $('#dual-label'); if (!svg) return;
  const nodes = $$('.dual-node', svg);
  const DATA = {
    lead: { role: 'Руководитель', formal: 'Задаёт цели, распределяет ресурсы, несёт ответственность за результат.', informal: 'Влияет через авторитет и доверие; может быть неформальным лидером.' },
    a: { role: 'Координатор А', formal: 'Руководит группой 1, получает задачи от руководителя.', informal: 'Связан доверием с координатором В — ускоряет согласование.' },
    b: { role: 'Координатор Б', formal: 'Руководит группой 2, формально не связан с группой 1.', informal: 'Через неформальные связи получает информацию быстрее формальных каналов.' },
    c: { role: 'Координатор В', formal: 'Руководит группой 3.', informal: 'Неформально влияет на координатора А и участников группы 1.' },
    p1: { role: 'Участник 1', formal: 'Подчиняется координатору А.', informal: 'Доверяет участнику 4 и делится информацией напрямую.' },
    p2: { role: 'Участник 2', formal: 'Подчиняется координатору А.', informal: 'Связан с участником 3 — неформальный мост между группами.' },
    p3: { role: 'Участник 3', formal: 'Подчиняется координатору В.', informal: 'Неформально влияет на участника 2 и координатора Б.' },
    p4: { role: 'Участник 4', formal: 'Подчиняется координатору В.', informal: 'Доверяет участнику 1; неформальный канал через всю организацию.' }
  };
  function render(key) {
    const d = DATA[key];
    const informal = toggle.checked;
    panel.innerHTML = `<p class="scheme-panel__tag mono">${informal ? 'Неформальная структура' : 'Формальная структура'} · ${d.role}</p><h3 class="scheme-panel__title">${d.role}</h3><div class="scheme-panel__body"><p>${informal ? d.informal : d.formal}</p><p class="ex">${informal ? 'Неформальные связи могут ускорять работу, но иногда искажают информацию или подрывают правила.' : 'Формальная структура обеспечивает предсказуемость и ответственность, но может быть медленной.'}</p></div>`;
    anim($('.scheme-panel__body', panel), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .35 });
  }
  let current = 'lead';
  nodes.forEach(n => {
    n.addEventListener('click', () => { current = n.dataset.key; nodes.forEach(x => { const on = x === n; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', String(on)); }); render(current); });
    n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); n.click(); } });
  });
  toggle.addEventListener('change', () => {
    svg.classList.toggle('show-informal', toggle.checked);
    label.textContent = toggle.checked ? 'Неформальные связи' : 'Формальная структура';
    render(current);
  });
  render(current);
})();

/* ══════════ Коммуникация ══════════ */
(function () {
  const svg = $('#comm-svg'), panel = $('#comm-panel'); if (!svg) return;
  const nodes = $$('.node', svg);
  const DATA = {
    down: { tag: 'Нисходящая', title: 'Вниз · директивы', body: '<p>Передача целей, задач и правил от руководителя к исполнителям. Риск — искажение и потеря смысла при прохождении уровней. Снижается ясностью формулировок и обратной связью.</p>' },
    up: { tag: 'Восходящая', title: 'Вверх · отчёты', body: '<p>Информация о состоянии и проблемах снизу вверх. Риск — фильтрация плохих новостей из страха. Снижается культурой, в которой за проблему не наказывают.</p>' },
    horiz: { tag: 'Горизонтальная', title: 'Горизонтальная · согласование', body: '<p>Обмен между равными по уровню для координации задач и ресурсов. Ускоряет работу, но требует ясных полномочий, чтобы не подменять руководителя.</p>' },
    informal: { tag: 'Неформальная', title: 'Неформальная · доверие', body: '<p>Быстрые договорённости через личные связи. Полезна для скорости, но может распространять слухи и искажать факты. Важна проверка информации.</p>' }
  };
  function select(key) {
    nodes.forEach(n => { const on = n.dataset.key === key; n.classList.toggle('is-active', on); n.setAttribute('aria-pressed', String(on)); });
    const d = DATA[key];
    panel.innerHTML = `<p class="scheme-panel__tag mono">${d.tag}</p><h3 class="scheme-panel__title">${d.title}</h3><div class="scheme-panel__body">${d.body}</div>`;
    anim($('.scheme-panel__body', panel), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .35 });
  }
  nodes.forEach(n => {
    n.addEventListener('click', () => select(n.dataset.key));
    n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(n.dataset.key); } });
  });
  select('down');
})();

/* ══════════ Симуляция координации ══════════ */
(function () {
  const range = $('#sim-range'); if (!range) return;
  const ripple = $('#sim-ripple'), value = $('#sim-value'), note = $('#sim-note');
  const set = (id, v, max, unit, invert) => {
    const bar = $('#' + id), val = $('#v-' + id.slice(2));
    const pct = Math.min(100, Math.max(0, (v / max) * 100));
    bar.style.width = pct + '%';
    bar.style.background = invert ? (pct > 60 ? 'var(--ok)' : pct > 30 ? 'var(--warn)' : 'var(--danger)') : (pct > 60 ? 'var(--danger)' : pct > 30 ? 'var(--warn)' : 'var(--ok)');
    val.textContent = Math.round(v) + unit;
  };
  function update(v) {
    const q = v / 100;
    ripple.style.setProperty('--q', q.toFixed(2));
    value.textContent = `Качество координации: ${v}`;
    const delay = 48 - 0.42 * v, dis = 78 - 0.6 * v, cost = 120 - 0.7 * v, trust = 20 + 0.65 * v;
    set('m-delay', delay, 48, ' мин', false);
    set('m-dis', dis, 78, '%', false);
    set('m-cost', cost, 120, ' у.е.', false);
    set('m-trust', trust, 100, '%', true);
    note.textContent = v < 35
      ? 'Низкая координация: решение полезно само по себе, но вызывает каскад сбоев — транспорт, службы и жители не согласованы. Издержки превышают выгоду.'
      : v < 65
        ? 'Частичная координация: часть интересов учтена, но остаются несогласованные группы. Возможны локальные сбои и рост недовольства.'
        : 'Согласованный процесс: объезды, расписание, ответственные и предупреждение жителей снижают издержки. Решение остаётся полезным, а доверие сохраняется.';
  }
  range.addEventListener('input', () => update(+range.value));
  $$('[data-sim]').forEach(b => b.addEventListener('click', () => { range.value = b.dataset.sim; update(+range.value); }));
  update(+range.value);
})();

/* ══════════ Матрица решения ══════════ */
(function () {
  const plane = $('#matrix-plane'), point = $('#matrix-point'), read = $('#matrix-read'), note = $('#matrix-note'); if (!plane) return;
  let x = 62, y = 68, dragging = false;
  function render() {
    point.style.left = x + '%';
    point.style.top = (100 - y) + '%';
    read.textContent = `Эффективность ${Math.round(x)} · Приемлемость ${Math.round(y)}`;
    point.setAttribute('aria-label', `Точка решения: эффективность ${Math.round(x)}, приемлемость ${Math.round(y)}. Стрелки для перемещения.`);
    let text;
    if (x >= 50 && y >= 50) text = 'Сбалансированное решение: результативность сочетается с социальной приемлемостью. Такое решение устойчиво в долгосрочной перспективе, хотя требует больше согласования.';
    else if (x >= 50 && y < 50) text = 'Эффективно, но конфликтно: краткосрочная выгода достигнута ценой доверия и доходов. Риск сопротивления, текучести и потери устойчивости.';
    else if (x < 50 && y >= 50) text = 'Справедливо, но дорого: социальные отношения сохранены, но ресурсов может не хватить. Нужно искать способ повысить эффективность без разрушения доверия.';
    else text = 'Слабое решение: ни результата, ни приемлемости. Обычно означает, что проблема не диагностирована, а интересы не согласованы.';
    note.textContent = text;
  }
  function fromEvent(e) {
    const r = plane.getBoundingClientRect();
    x = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100));
    y = Math.min(100, Math.max(0, 100 - ((e.clientY - r.top) / r.height) * 100));
    render();
  }
  plane.addEventListener('pointerdown', e => { dragging = true; plane.setPointerCapture(e.pointerId); fromEvent(e); });
  plane.addEventListener('pointermove', e => { if (dragging) fromEvent(e); });
  const up = () => { dragging = false; };
  plane.addEventListener('pointerup', up); plane.addEventListener('pointercancel', up);
  point.addEventListener('keydown', e => {
    const step = e.shiftKey ? 10 : 4;
    if (e.key === 'ArrowRight') { x = Math.min(100, x + step); e.preventDefault(); }
    if (e.key === 'ArrowLeft') { x = Math.max(0, x - step); e.preventDefault(); }
    if (e.key === 'ArrowUp') { y = Math.min(100, y + step); e.preventDefault(); }
    if (e.key === 'ArrowDown') { y = Math.max(0, y - step); e.preventDefault(); }
    render();
  });
  $$('[data-mx]').forEach(b => b.addEventListener('click', () => { const [a, c] = b.dataset.mx.split(',').map(Number); x = a; y = c; render(); }));
  render();
})();

/* ══════════ Практикум ══════════ */
(function () {
  const stepEl = $('#case-step'), qEl = $('#case-question'), optsEl = $('#case-options'), verdict = $('#case-verdict'), reset = $('#case-reset'); if (!optsEl) return;
  const BASE = { safety: 55, sat: 50, cost: 40, trust: 50 };
  let state, step;
  const STEPS = [
    { q: 'Как организовать перекрытие улицы?', opts: [
      { t: 'Согласовать с транспортом и службами заранее', d: 'Объезды, расписание, ответственные за связь.', fx: { safety: 18, sat: 12, cost: 10, trust: 14 } },
      { t: 'Перекрыть внезапно ради экономии времени', d: 'Быстро, но без согласования.', fx: { safety: -20, sat: -18, cost: -6, trust: -16 } },
      { t: 'Ограничиться предупреждением в соцсетях', d: 'Информирование без согласования со службами.', fx: { safety: -4, sat: 2, cost: 2, trust: -2 } }
    ]},
    { q: 'Как обеспечить безопасность на площадке?', opts: [
      { t: 'Дежурство служб и понятные эвакуационные пути', d: 'Затраты выше, но риск управляем.', fx: { safety: 20, sat: 8, cost: 12, trust: 10 } },
      { t: 'Ограничиться волонтёрами без инструктажа', d: 'Дёшево, но ответственность размыта.', fx: { safety: -14, sat: -2, cost: -4, trust: -6 } },
      { t: 'Перенести часть активностей в зал', d: 'Снижает плотность и риск погоды.', fx: { safety: 10, sat: 4, cost: 6, trust: 6 } }
    ]},
    { q: 'Как работать с недовольством жителей?', opts: [
      { t: 'Горячая линия и оперативные изменения', d: 'Обратная связь влияет на решения.', fx: { sat: 16, trust: 16, cost: 6, safety: 4 } },
      { t: 'Игнорировать жалобы до конца события', d: 'Экономия внимания, но потеря доверия.', fx: { sat: -18, trust: -18, cost: -2, safety: -4 } },
      { t: 'Компенсировать неудобства бесплатным входом', d: 'Жест доброй воли, но не решает причину.', fx: { sat: 8, trust: 6, cost: 8, safety: 0 } }
    ]}
  ];
  const clamp = v => Math.min(100, Math.max(0, v));
  function meters() {
    const map = [['c-safety', 'safety', ''], ['c-sat', 'sat', ''], ['c-cost', 'cost', ''], ['c-trust', 'trust', '']];
    map.forEach(([id, key]) => {
      const bar = $('#' + id), val = $('#cv-' + id.slice(2));
      const v = state[key];
      bar.style.width = v + '%';
      bar.style.background = key === 'cost' ? (v > 65 ? 'var(--danger)' : v > 45 ? 'var(--warn)' : 'var(--ok)') : (v > 65 ? 'var(--ok)' : v > 40 ? 'var(--warn)' : 'var(--danger)');
      val.textContent = v;
    });
  }
  function renderStep() {
    verdict.hidden = true; reset.hidden = true;
    stepEl.textContent = `Решение ${step + 1} / ${STEPS.length}`;
    const s = STEPS[step];
    qEl.textContent = s.q;
    optsEl.innerHTML = '';
    s.opts.forEach(o => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'case__opt';
      b.innerHTML = `<strong>${o.t}</strong><span>${o.d}</span>`;
      b.addEventListener('click', () => {
        Object.keys(o.fx).forEach(k => state[k] = clamp(state[k] + o.fx[k]));
        meters();
        step++;
        if (step < STEPS.length) renderStep(); else finish();
      });
      optsEl.appendChild(b);
    });
  }
  function finish() {
    stepEl.textContent = 'Итог';
    qEl.textContent = 'Решения приняты. Оцените результат.';
    optsEl.innerHTML = '';
    const score = state.safety + state.sat + state.trust - state.cost * .5;
    let title, text;
    if (state.safety < 40) { title = 'Небезопасный сценарий'; text = 'Экономия и скорость не компенсируют риск для людей. В общественном процессе безопасность — обязательное условие, а не переменная для торга.'; }
    else if (score >= 170) { title = 'Сбалансированное управление'; text = 'Интересы согласованы, безопасность обеспечена, доверие сохранено. Затраты выше, но они предотвращают более дорогие сбои и потерю доверия.'; }
    else if (state.trust < 40) { title = 'Эффективно, но конфликтно'; text = 'Событие проведено, но доверие подорвано. В следующий раз согласование будет труднее, а сопротивление — выше.'; }
    else { title = 'Частичный успех'; text = 'Базовые задачи решены, но часть интересов не учтена. Стоит усилить обратную связь и предварительную координацию.'; }
    verdict.innerHTML = `<h4>${title}</h4><p>${text}</p>`;
    verdict.hidden = false; reset.hidden = false;
    anim(verdict, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .4 });
  }
  reset.addEventListener('click', () => { state = { ...BASE }; step = 0; meters(); renderStep(); });
  state = { ...BASE }; step = 0; meters(); renderStep();
})();

/* ══════════ Анимации формирования ══════════ */
(function () {
  if (!hasGsap() || !motionOK() || !window.ScrollTrigger) return;
  const g = G();
  const prep = el => { const L = el.getTotalLength(); el.style.strokeDasharray = L; el.style.strokeDashoffset = L; };
  const drawIn = (sel, trigger, d = 1, s = .08) => {
    const els = $$(sel); if (!els.length) return;
    els.forEach(prep);
    g.to(els, { strokeDashoffset: 0, duration: d, stagger: s, ease: 'power2.inOut', scrollTrigger: { trigger, start: 'top 82%', once: true } });
  };
  drawIn('#soc-hero .draw', '#soc-hero', 1.2, .1);
  g.fromTo('#soc-hero .soc-hero-nodes circle', { autoAlpha: 0, scale: .6, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: .6, stagger: .08, delay: .4, scrollTrigger: { trigger: '#soc-hero', start: 'top 85%', once: true } });
  drawIn('#map-svg .draw', '#map-svg', 1, .06);
  g.fromTo('#map-svg .map-node', { autoAlpha: 0, scale: .8, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: .6, stagger: .06, ease: 'power3.out', scrollTrigger: { trigger: '#map-svg', start: 'top 82%', once: true } });
  drawIn('#layers-svg .layer__ring', '#layers-svg', 1.2, .1);
  drawIn('#dual-svg .draw', '#dual-svg', 1, .05);
  drawIn('#comm-svg .draw', '#comm-svg', .8, .1);
  g.fromTo('.ladder__list li', { autoAlpha: 0, x: -18 }, { autoAlpha: 1, x: 0, duration: .6, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '.ladder', start: 'top 85%', once: true } });
  g.to('.ph--society .ph__ghost', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.ph--society', start: 'top top', end: 'bottom top', scrub: .5 } });
})();