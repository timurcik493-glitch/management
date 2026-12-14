/* MANAGEMENT. — Раздел 04: структуры, Такман, RACI, сети коммуникации, кооперация, конфликт. */
import { $, $$, hasGsap, motionOK } from './lib.js';
import { initPage } from './page.js';

window.__mgmtBooted = true;
if (window.__mgmtBoot) clearTimeout(window.__mgmtBoot);
initPage();

const G = () => window.gsap;
const anim = (el, from, to) => { if (hasGsap() && motionOK() && el) G().fromTo(el, from, to); };
function fillPanel(el, tag, title, body) {
  if (!el) return;
  el.innerHTML = `<p class="scheme-panel__tag mono">${tag}</p><h3 class="scheme-panel__title">${title}</h3><div class="scheme-panel__body">${body}</div>`;
  anim($('.scheme-panel__body', el), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .35, ease: 'power2.out' });
}
function bindChips(selector, onPick) {
  const list = $$(selector);
  list.forEach(btn => btn.addEventListener('click', () => {
    list.forEach(x => { const on = x === btn; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
    onPick(btn.dataset, btn);
  }));
  return list;
}
function setMeter(id, value, tone) {
  const bar = $('#' + id), val = $('#' + id + '-v');
  if (!bar || !val) return;
  bar.style.width = Math.max(0, Math.min(100, value)) + '%';
  bar.style.background = tone === 'good' ? (value > 65 ? 'var(--ok)' : value > 35 ? 'var(--warn)' : 'var(--danger)')
    : (value > 65 ? 'var(--danger)' : value > 35 ? 'var(--warn)' : 'var(--ok)');
  val.textContent = Math.round(value);
}
function showGroup(svgSel, groupSel, key) {
  const groups = $$(groupSel);
  groups.forEach(g => {
    const on = g.dataset.key === key;
    g.classList.toggle('is-on', on);
    if (on) {
      $$('.draw', g).forEach(p => { p.style.strokeDasharray = 'none'; p.style.strokeDashoffset = '0'; });
      if (hasGsap() && motionOK()) G().fromTo(g, { opacity: 0 }, { opacity: 1, duration: .35, ease: 'power2.out' });
    }
  });
  return $(`${svgSel} ${groupSel}.is-on`);
}

/* ── 01 · Структуры ── */
(function () {
  const panel = $('#struct-panel'); if (!panel) return;
  const DATA = {
    line: { tag: 'Тип 01', title: 'Линейная структура', body: '<p>Каждый подчиняется одному руководителю, распоряжения идут по одной вертикали. Простая, дешёвая, с ясной ответственностью.</p><ul><li><strong>Плюс:</strong> единоначалие, скорость, понятность.</li><li><strong>Минус:</strong> руководитель должен разбираться во всём; перегрузка при росте.</li></ul><p class="ex">Пример: небольшая мастерская, школьная столовая.</p>' },
    func: { tag: 'Тип 02', title: 'Функциональная структура', body: '<p>Исполнитель получает указания от нескольких специализированных служб по их профилю. Высокая экспертиза, но нарушается единоначалие.</p><ul><li><strong>Плюс:</strong> профессиональные решения.</li><li><strong>Минус:</strong> противоречивые указания, размывание ответственности.</li></ul><p class="ex">Пример: цех, где технологи, снабжение и контроль дают распоряжения напрямую.</p>' },
    linefunc: { tag: 'Тип 03', title: 'Линейно-функциональная структура', body: '<p>Сочетает единоначалие с экспертизой: линейный руководитель решает, штабные службы готовят данные и рекомендации, но не приказывают исполнителям.</p><ul><li><strong>Плюс:</strong> баланс ответственности и компетентности.</li><li><strong>Минус:</strong> медленнее, растёт бюрократия.</li></ul><p class="ex">Пример: школа — директор решает, методический совет готовит предложения.</p>' },
    div: { tag: 'Тип 04', title: 'Дивизиональная структура', body: '<p>Организация делится на относительно самостоятельные отделения по продукту, региону или клиенту; каждое имеет свои службы.</p><ul><li><strong>Плюс:</strong> близость к задаче, гибкость, ясный результат отделения.</li><li><strong>Минус:</strong> дублирование функций, рост затрат.</li></ul><p class="ex">Пример: сеть школ с самостоятельными филиалами.</p>' },
    matrix: { tag: 'Тип 05', title: 'Матричная структура', body: '<p>Сотрудник подчиняется функциональному руководителю и руководителю проекта одновременно. Гибкая мобилизация специалистов под задачу.</p><ul><li><strong>Плюс:</strong> обмен экспертизой, скорость проектов.</li><li><strong>Минус:</strong> двойное подчинение, ролевые конфликты, нужна культура согласования.</li></ul><p class="ex">Пример: проектная неделя, где учителя работают и в кафедрах, и в проектных командах.</p>' }
  };
  bindChips('#struct-tabs .cls-chip', d => {
    showGroup('#struct-svg', '.struct-g', d.struct);
    const x = DATA[d.struct]; fillPanel(panel, x.tag, x.title, x.body);
  });
  const x = DATA.line; fillPanel(panel, x.tag, x.title, x.body);
})();

/* ── 02 · Такман ── */
(function () {
  const panel = $('#tuckman-panel'); if (!panel) return;
  const DATA = {
    forming: { tag: 'Стадия 01', title: 'Формирование (forming)', body: '<p>Люди присматриваются, вежливы, избегают споров. Цели и роли ещё неясны, участники ориентируются на руководителя.</p><p><strong>Задача управления:</strong> задать цель, познакомить, обозначить правила и ожидания.</p>' },
    storming: { tag: 'Стадия 02', title: 'Бурление (storming)', body: '<p>Проявляются различия: споры о влиянии, ролях и подходах. Возможны обиды и сопротивление. Это нормальный этап распределения влияния.</p><p><strong>Задача управления:</strong> не подавлять спор, а перевести его в договорённости о правилах и ролях.</p>' },
    norming: { tag: 'Стадия 03', title: 'Нормирование (norming)', body: '<p>Складываются нормы, распределяются роли, растёт доверие и сплочённость. Появляется «мы» и предсказуемость взаимодействия.</p><p><strong>Задача управления:</strong> закрепить правила, поддержать обратную связь и справедливость.</p>' },
    performing: { tag: 'Стадия 04', title: 'Функционирование (performing)', body: '<p>Группа работает результативно и самостоятельно: роли гибкие, конфликты решаются по существу, ответственность взаимная. Это стадия коллектива.</p><p><strong>Задача управления:</strong> задавать рамки и ресурсы, не мешая самоуправлению.</p>' }
  };
  $$('#tuckman-steps .tuckman__step').forEach(b => b.addEventListener('click', () => {
    $$('#tuckman-steps .tuckman__step').forEach(x => { const on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', String(on)); });
    const d = DATA[b.dataset.stage]; fillPanel(panel, d.tag, d.title, d.body);
  }));
  const d = DATA.forming; fillPanel(panel, d.tag, d.title, d.body);
})();

/* ── 03 · RACI ── */
(function () {
  const table = $('#raci-table'), status = $('#raci-status'), hint = $('#raci-hint'); if (!table) return;
  const TASKS = ['Сценарий праздника', 'Помещение и расписание', 'Техника и звук', 'Афиша и объявления'];
  const ROLES = ['Координатор', 'Сценарист', 'Техник', 'Дизайнер'];
  const CYCLE = ['', 'R', 'A', 'C', 'I'];
  const EXAMPLE = [
    ['A', 'R', 'C', 'I'],
    ['A', 'I', 'R', 'I'],
    ['A', 'C', 'R', 'I'],
    ['A', 'C', 'I', 'R']
  ];
  let grid = TASKS.map(() => ROLES.map(() => ''));

  function render() {
    let head = '<thead><tr><th scope="col">Задача</th>';
    ROLES.forEach(r => head += `<th scope="col">${r}</th>`);
    head += '<th scope="col">Проверка</th></tr></thead>';
    let body = '<tbody>';
    let allOk = true;
    TASKS.forEach((t, ri) => {
      const row = grid[ri];
      const a = row.filter(v => v === 'A').length;
      const r = row.filter(v => v === 'R').length;
      const ok = a === 1 && r >= 1;
      if (!ok) allOk = false;
      body += `<tr><th scope="row">${t}</th>`;
      ROLES.forEach((role, ci) => {
        const v = row[ci];
        body += `<td><button class="raci__cell" type="button" data-r="${ri}" data-c="${ci}" data-v="${v}" aria-label="${t} — ${role}: ${v || 'не назначено'}">${v || '·'}</button></td>`;
      });
      const msg = ok ? 'OK' : (a === 0 ? 'нет A' : a > 1 ? 'несколько A' : 'нет R');
      body += `<td><span class="raci__rowstate ${ok ? 'is-ok' : 'is-bad'}">${msg}</span></td></tr>`;
    });
    body += '</tbody>';
    table.innerHTML = head + body;
    $$('.raci__cell', table).forEach(btn => btn.addEventListener('click', () => {
      const ri = +btn.dataset.r, ci = +btn.dataset.c;
      const next = CYCLE[(CYCLE.indexOf(grid[ri][ci]) + 1) % CYCLE.length];
      grid[ri][ci] = next;
      render();
    }));
    status.textContent = allOk
      ? 'Матрица корректна: у каждой задачи ровно один ответственный и есть исполнитель.'
      : 'Есть ошибки распределения: у каждой задачи должен быть ровно один A и хотя бы один R.';
    fillPanel(hint, allOk ? 'Проверка пройдена' : 'Подсказка',
      allOk ? 'Ответственность закреплена' : 'Как исправить',
      allOk
        ? '<p>Каждая задача имеет одного ответственного (A) и исполнителей (R). Консультанты (C) и информируемые (I) не размывают ответственность.</p><p class="ex">Такая матрица снимает главный вопрос исполнителя: «с кого спрашивать результат».</p>'
        : '<p>Нажмите на ячейки, чтобы назначить роли. Строка «несколько A» означает размывание ответственности; «нет R» — работу некому делать; «нет A» — не с кого спрашивать результат.</p>');
  }
  $('#raci-example').addEventListener('click', () => { grid = EXAMPLE.map(r => r.slice()); render(); });
  $('#raci-clear').addEventListener('click', () => { grid = TASKS.map(() => ROLES.map(() => '')); render(); });
  grid = EXAMPLE.map(r => r.slice());
  render();
})();

/* ── 04 · Сети коммуникации ── */
(function () {
  const panel = $('#comm-panel'); if (!panel) return;
  const DATA = {
    chain: { s: 45, a: 55, sat: 40, tag: 'Сеть 01', title: 'Цепь', body: '<p>Информация идёт последовательно по уровням. Соответствует строгой иерархии.</p><p><strong>Риск:</strong> на каждом звене смысл теряется и искажается; обратная связь идёт долго.</p><p class="ex">Пример: директор → завуч → учитель → ученик.</p>' },
    wheel: { s: 90, a: 80, sat: 35, tag: 'Сеть 02', title: 'Колесо (звезда)', body: '<p>Вся информация проходит через центрального участника. Быстро и точно для простых задач.</p><p><strong>Риск:</strong> перегрузка центра, периферия не взаимодействует и чувствует себя исключённой.</p><p class="ex">Пример: оперативный штаб с одним координатором.</p>' },
    circle: { s: 50, a: 60, sat: 70, tag: 'Сеть 03', title: 'Круг', body: '<p>Каждый общается с двумя соседями. Нет выраженного центра, участники более вовлечены.</p><p><strong>Риск:</strong> медленное распространение информации, возможны локальные искажения.</p><p class="ex">Пример: передача договорённостей по цепочке классов.</p>' },
    all: { s: 40, a: 75, sat: 92, tag: 'Сеть 04', title: 'Все каналы', body: '<p>Все взаимодействуют со всеми. Максимальная вовлечённость и качество сложных, нестандартных решений.</p><p><strong>Риск:</strong> медленно, шумно, требует правил обсуждения и фиксации договорённостей.</p><p class="ex">Пример: проектная команда на этапе поиска идеи.</p>' }
  };
  bindChips('#comm-tabs .cls-chip', d => {
    showGroup('#comm-net', '.net-g', d.net);
    const x = DATA[d.net];
    setMeter('net-speed', x.s, 'good'); setMeter('net-acc', x.a, 'good'); setMeter('net-sat', x.sat, 'good');
    fillPanel(panel, x.tag, x.title, x.body);
  });
  const x = DATA.chain;
  setMeter('net-speed', x.s, 'good'); setMeter('net-acc', x.a, 'good'); setMeter('net-sat', x.sat, 'good');
  fillPanel(panel, x.tag, x.title, x.body);
})();

/* ── 04 · Искажение ── */
(function () {
  const range = $('#dist-range'), msg = $('#dist-msg'), meta = $('#dist-meta'); if (!range) return;
  const MSG = [
    '«Сбор в пятницу в 15:00 в актовом зале, принести макеты и клей.»',
    '«Сбор в пятницу в 15:00 в актовом зале, принести макеты.»',
    '«Сбор в пятницу после уроков в актовом зале, что-то принести.»',
    '«В пятницу после уроков собрание в зале, материалы у кого-то есть.»',
    '«Кажется, в пятницу что-то в зале после уроков.»',
    '«Вроде в четверг или пятницу сбор, детали уточните у кого-нибудь.»'
  ];
  function update() {
    const n = +range.value;
    const keep = Math.round(100 * Math.pow(0.78, n - 1));
    msg.textContent = MSG[n - 1];
    meta.textContent = `Передач: ${n} · сохранено смысла ≈ ${keep}%`;
    anim(msg, { autoAlpha: .3, y: 6 }, { autoAlpha: 1, y: 0, duration: .3, ease: 'power2.out' });
  }
  range.addEventListener('input', update);
  update();
})();

/* ── 05 · Кооперация ── */
(function () {
  const note = $('#coop-note'); if (!note) return;
  const state = { a: 'coop', b: 'coop' };
  const OUT = {
    'coop-coop': 'Обе группы делятся информацией и ресурсами. Проект получает максимальный результат, доверие растёт — это устойчивый выигрыш для всех.',
    'coop-rival': 'Группа Б забирает ресурсы и признание, группа А несёт потери. Краткосрочно Б выигрывает, но в следующий раз А не станет делиться — сотрудничество распадается.',
    'rival-coop': 'Группа А получает преимущество за счёт открытости Б. Итог проекта средний, доверие подорвано: открытость без взаимности наказуема.',
    'rival-rival': 'Обе группы тратят силы на борьбу вместо задачи. Каждая получает немного, общий результат минимален — классический проигрыш от взаимного соперничества.'
  };
  function render() {
    const key = `${state.a}-${state.b}`;
    $$('#coop-matrix .coop__cell').forEach(c => c.classList.toggle('is-on', c.dataset.cell === key));
    note.textContent = OUT[key];
  }
  $$('.coop__chips').forEach(group => {
    const side = group.dataset.side;
    bindChips(`.coop__chips[data-side="${side}"] .cls-chip`, d => { state[side] = d.strategy; render(); });
  });
  render();
})();

/* ── 06 · Конфликт ── */
(function () {
  const panel = $('#conf-panel'); if (!panel) return;
  const DATA = {
    compete: { tag: 'Высокая напористость · низкая кооперативность', title: 'Соперничество', body: '<p>Отстаивание своей позиции за счёт другой стороны. Оправдано при угрозе безопасности, дефиците времени, необходимости непопулярного, но обязательного решения.</p><p><strong>Риск:</strong> проигравшая сторона саботирует решение; отношения ухудшаются.</p>' },
    collab: { tag: 'Высокая напористость · высокая кооперативность', title: 'Сотрудничество', body: '<p>Поиск решения, удовлетворяющего интересы обеих сторон. Требует времени и готовности обсуждать интересы, а не позиции.</p><p><strong>Плюс:</strong> устойчивое решение и сохранённые отношения. Лучший выбор для значимых вопросов.</p>' },
    compromise: { tag: 'Средняя напористость · средняя кооперативность', title: 'Компромисс', body: '<p>Взаимные уступки: каждая сторона получает часть желаемого. Быстрее сотрудничества, но обе стороны чем-то жертвуют.</p><p><strong>Когда:</strong> силы равны, время ограничено, интересы частично совместимы.</p>' },
    avoid: { tag: 'Низкая напористость · низкая кооперативность', title: 'Избегание', body: '<p>Уход от обсуждения. Оправдано при незначительном предмете спора, накалённых эмоциях (нужна пауза) или когда вопрос вне вашей компетенции.</p><p><strong>Риск:</strong> значимая проблема не решается и накапливается.</p>' },
    accommodate: { tag: 'Низкая напористость · высокая кооперативность', title: 'Приспособление', body: '<p>Уступка ради сохранения отношений. Уместно, когда предмет важнее для другой стороны, а для вас незначителен, или когда важнее сохранить сотрудничество.</p><p><strong>Риск:</strong> постоянные уступки обесценивают ваши интересы.</p>' }
  };
  const RECO = {
    fire: { key: 'compete', text: 'Пожар и дефицит времени: нужна скорость и единая команда — соперничество (жёсткое единоличное решение) оправдано безопасностью.' },
    roles: { key: 'collab', text: 'Спор о ролях в проекте значим для всех и для результата — сотрудничество: выяснить интересы и закрепить роли договорённостью.' },
    trifle: { key: 'accommodate', text: 'Мелочь, отношения важнее — приспособление: уступить, сохранив сотрудничество и доверие.' }
  };
  function select(key) {
    $$('#conf-map .conflict__pt').forEach(p => { const on = p.dataset.strat === key; p.classList.toggle('is-active', on); p.setAttribute('aria-pressed', String(on)); });
    const d = DATA[key]; fillPanel(panel, d.tag, d.title, d.body);
  }
  $$('#conf-map .conflict__pt').forEach(p => p.addEventListener('click', () => {
    $$('#conf-map .conflict__pt').forEach(x => x.classList.remove('is-reco'));
    select(p.dataset.strat);
  }));
  bindChips('#conf-scenarios .cls-chip', d => {
    const r = RECO[d.sc];
    $$('#conf-map .conflict__pt').forEach(x => x.classList.toggle('is-reco', x.dataset.strat === r.key));
    select(r.key);
    const body = $('.scheme-panel__body', panel);
    if (body) body.insertAdjacentHTML('beforeend', `<p class="ex"><strong>Рекомендация по ситуации:</strong> ${r.text}</p>`);
  });
  select('compete');
})();

/* ── Анимации формирования ── */
(function () {
  if (!hasGsap() || !motionOK() || !window.ScrollTrigger) return;
  const g = G();
  const drawActive = (svgSel, groupSel) => {
    const active = $(`${svgSel} ${groupSel}.is-on`);
    if (!active) return;
    const paths = $$('.draw', active);
    paths.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
    g.to(paths, { strokeDashoffset: 0, duration: 1, stagger: .06, ease: 'power2.inOut',
      scrollTrigger: { trigger: svgSel, start: 'top 85%', once: true } });
  };
  const heroPaths = $$('#team-hero .draw');
  heroPaths.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
  g.to(heroPaths, { strokeDashoffset: 0, duration: 1.2, stagger: .07, ease: 'power2.inOut', scrollTrigger: { trigger: '#team-hero', start: 'top 88%', once: true } });
  drawActive('#struct-svg', '.struct-g');
  drawActive('#comm-net', '.net-g');
  g.from('#tuckman-steps .tuckman__step', { y: 18, opacity: 0, duration: .55, stagger: .07, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '#tuckman-steps', start: 'top 88%', once: true } });
  g.from('#coop-matrix .coop__cell', { y: 18, duration: .55, stagger: .06, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: '#coop-matrix', start: 'top 88%', once: true } });
  g.from('#conf-map .conflict__pt', { opacity: 0, duration: .5, stagger: .07, ease: 'power3.out', clearProps: 'opacity', scrollTrigger: { trigger: '#conf-map', start: 'top 85%', once: true } });
  g.to('.ph--team .ph__ghost', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.ph--team', start: 'top top', end: 'bottom top', scrub: .5 } });
})();