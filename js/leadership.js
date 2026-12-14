/* MANAGEMENT. — Раздел 03: лидерство, авторитет, мотивация, коллектив, ответственность. */
import { $, $$, hasGsap, motionOK } from './lib.js';
import { initPage } from './page.js';

window.__mgmtBooted = true;
if (window.__mgmtBoot) clearTimeout(window.__mgmtBoot);
initPage();
const G = () => window.gsap;
const anim = (el, from, to) => { if (hasGsap() && motionOK() && el) G().fromTo(el, from, to); };
const panel = (el, tag, title, body) => {
  if (!el) return;
  el.innerHTML = `<p class="scheme-panel__tag mono">${tag}</p><h3 class="scheme-panel__title">${title}</h3><div class="scheme-panel__body">${body}</div>`;
  anim($('.scheme-panel__body', el), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .35 });
};
const chips = (sel, cb) => {
  const list = $$(sel);
  list.forEach(b => b.addEventListener('click', () => {
    list.forEach(x => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-pressed', String(on)); });
    cb(b.dataset);
  }));
};

/* Кто ведёт */
(function () {
  const note = $('#who-note'); if (!note) return;
  const DATA = {
    routine: { f: 78, i: 40, t: 'В штатной задаче правила и полномочия ясны, поэтому формальный руководитель эффективнее: он распределяет ресурсы и несёт ответственность. Неформальный лидер поддерживает, но не подменяет структуру.' },
    crisis: { f: 62, i: 74, t: 'В кризис группа ищет того, кто берёт на себя решение и ответственность. Если формальный руководитель медлит, неформальный лидер перехватывает инициативу. Важно, чтобы влияние оставалось ответственным.' },
    creative: { f: 42, i: 82, t: 'В творческом проекте идеи и доверие важнее должности. Неформальный лидер, генерирующий смыслы и объединяющий людей, обычно ведёт группу; руководитель обеспечивает ресурсы и рамки.' }
  };
  function set(k) {
    const d = DATA[k];
    $('#who-formal').style.width = d.f + '%'; $('#who-formal-v').textContent = d.f;
    $('#who-informal').style.width = d.i + '%'; $('#who-informal-v').textContent = d.i;
    $('#who-formal').style.background = 'var(--teal)'; $('#who-informal').style.background = 'var(--sage)';
    note.textContent = d.t;
  }
  chips('#who-situations .cls-chip', d => set(d.who));
  set('routine');
})();

/* Квадранты */
(function () {
  const el = $('#quad-panel'); if (!el) return;
  const DATA = {
    both: { tag: 'Оптимально', title: 'Руководитель + лидер', body: '<p>Полномочия подкреплены признанием. Решения принимаются быстрее, информация точнее, ответственность ясна. Это наиболее устойчивая конфигурация для организации.</p><p class="ex">Пример: директор, которому доверяют и за которым идут добровольно.</p>' },
    manager: { tag: 'Риск', title: 'Руководитель без лидерства', body: '<p>Есть должность, но нет доверия. Группа подчиняется формально, а реально следует неформальному лидеру. Возникают саботаж, искажение информации и двойная структура.</p><p class="ex">Пример: назначенный староста, чьи указания игнорируют.</p>' },
    leader: { tag: 'Потенциал', title: 'Лидер без должности', body: '<p>Есть признание, но нет полномочий и ресурсов. Лидер может направлять группу, но не несёт формальной ответственности. Важно сотрудничество с руководителем, иначе влияние становится неконтролируемым.</p><p class="ex">Пример: ученик, который фактически ведёт проект.</p>' },
    none: { tag: 'Вакуум', title: 'Ни руководства, ни лидерства', body: '<p>Группа без направления: цели размыты, ответственность размыта, решения не принимаются. Требуется либо назначение ответственного, либо признание лидера, иначе совместная деятельность распадается.</p><p class="ex">Пример: группа, где никто не берёт инициативу.</p>' }
  };
  $$('#quad-grid .quad__cell').forEach(c => c.addEventListener('click', () => {
    $$('#quad-grid .quad__cell').forEach(x => { const on = x === c; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', String(on)); });
    const d = DATA[c.dataset.quad]; panel(el, d.tag, d.title, d.body);
  }));
  const d = DATA.both; panel(el, d.tag, d.title, d.body);
})();

/* Авторитет */
(function () {
  const ids = ['a-comp', 'a-fair', 'a-cons', 'a-resp'];
  const dial = $('#a-dial'), score = $('#a-score'), note = $('#a-note'); if (!dial) return;
  function update() {
    const v = ids.map(id => +$('#' + id).value);
    const s = Math.round(v.reduce((a, b) => a + b, 0) / v.length);
    dial.style.setProperty('--a', s);
    score.textContent = s;
    note.textContent = s >= 75 ? 'Высокий авторитет: люди следуют не из страха, а из уважения. Такой руководитель устойчив к кризисам и получает точную обратную связь.'
      : s >= 50 ? 'Средний авторитет: влияние есть, но отдельные источники проседают. Усиление слабого звена (справедливость или последовательность) заметно повышает доверие.'
      : 'Низкий авторитет: должность не компенсирует недостаток компетентности, справедливости и уважения. Группа подчиняется формально, но не доверяет.';
  }
  ids.forEach(id => $('#' + id).addEventListener('input', update));
  update();
  const src = $('#sources-panel');
  const SD = {
    position: { tag: 'Формальный', title: 'Должностной авторитет', body: '<p>Опирается на должность и полномочия. Необходим для порядка, но сам по себе не создаёт доверия. Без других источников превращается в бюрократическое давление.</p>' },
    expert: { tag: 'Компетентность', title: 'Экспертный авторитет', body: '<p>Опирается на знания и умение решать задачи. Люди следуют за тем, кто компетентен. Устойчив, пока руководитель демонстрирует результат и учится.</p>' },
    moral: { tag: 'Личность', title: 'Моральный авторитет', body: '<p>Опирается на справедливость, последовательность и уважение. Создаёт доверие и готовность сообщать о проблемах. Наиболее устойчивый источник в долгосрочной перспективе.</p>' },
    charisma: { tag: 'Эмоция', title: 'Харизматический авторитет', body: '<p>Опирается на эмоциональную привлекательность. Может вдохновлять, но без этики и ответственности опасен: группа следует, не оценивая последствия.</p>' }
  };
  chips('#sources-chips .cls-chip', d => { const x = SD[d.src]; panel(src, x.tag, x.title, x.body); });
  const x = SD.position; panel(src, x.tag, x.title, x.body);
})();

/* Маслоу */
(function () {
  const el = $('#maslow-panel'); if (!el) return;
  const DATA = {
    phys: { tag: 'Уровень 1', title: 'Физиологические потребности', body: '<p>Базовые потребности: еда, отдых, здоровье. В деятельности — условия труда, перерывы, разумная нагрузка. Без них другие мотивы слабы.</p>' },
    safety: { tag: 'Уровень 2', title: 'Безопасность', body: '<p>Стабильность, защищённость, предсказуемость правил. В организации — ясные требования, справедливые процедуры, отсутствие произвола.</p>' },
    belong: { tag: 'Уровень 3', title: 'Принадлежность', body: '<p>Потребность быть частью группы, сотрудничать, быть принятым. В коллективе — доверие, поддержка, общие цели.</p>' },
    esteem: { tag: 'Уровень 4', title: 'Уважение и признание', body: '<p>Потребность в признании вклада, статусе, уважении. В деятельности — обратная связь, признание достижений, доверие.</p>' },
    self: { tag: 'Уровень 5', title: 'Самоактуализация', body: '<p>Потребность реализовать способности, расти, создавать. В деятельности — интересные задачи, автономия, развитие.</p>' }
  };
  $$('#maslow-stack .maslow__level').forEach(b => b.addEventListener('click', () => {
    $$('#maslow-stack .maslow__level').forEach(x => { const on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', String(on)); });
    const d = DATA[b.dataset.need]; panel(el, d.tag, d.title, d.body);
  }));
  const d = DATA.phys; panel(el, d.tag, d.title, d.body);
})();

/* Герцберг */
(function () {
  const hyg = $('#h-hyg'), mot = $('#h-mot'); if (!hyg) return;
  function update() {
    const h = +hyg.value, m = +mot.value;
    const diss = 100 - h, sat = m;
    $('#h-diss').style.width = diss + '%'; $('#h-diss-v').textContent = diss;
    $('#h-diss').style.background = diss > 60 ? 'var(--danger)' : diss > 30 ? 'var(--warn)' : 'var(--ok)';
    $('#h-sat').style.width = sat + '%'; $('#h-sat-v').textContent = sat;
    $('#h-sat').style.background = sat > 60 ? 'var(--ok)' : sat > 30 ? 'var(--warn)' : 'var(--danger)';
    $('#h-note').textContent = h >= 60 && m < 40 ? 'Гигиена в порядке, но мотиваторов мало: недовольства нет, но и вовлечённости нет. Добавьте признание, интерес и ответственность.'
      : h < 40 && m >= 60 ? 'Мотиваторы есть, но гигиена проседает: интересные задачи не компенсируют несправедливые условия. Сначала устраните источники недовольства.'
      : h >= 60 && m >= 60 ? 'Обе стороны работают: условия справедливы, а деятельность даёт смысл и признание. Это устойчивая мотивация.'
      : 'Обе стороны проседают: ни удовлетворённости, ни вовлечённости. Начните с гигиены, затем добавьте мотиваторы.';
  }
  hyg.addEventListener('input', update); mot.addEventListener('input', update);
  update();
})();

/* Врум */
(function () {
  const e = $('#v-e'), i = $('#v-i'), v = $('#v-v'); if (!e) return;
  function update() {
    const E = +e.value, I = +i.value, V = +v.value;
    const M = Math.round((E * I * V) / 10000);
    $('#v-m').style.width = M + '%'; $('#v-m-v').textContent = M;
    $('#v-m').style.background = M > 60 ? 'var(--ok)' : M > 30 ? 'var(--warn)' : 'var(--danger)';
    const low = [E, I, V].some(x => x < 30);
    $('#v-note').textContent = low ? 'Хотя бы один множитель низкий — произведение стремится к нулю. Мотивация не возникает, даже если остальные высоки. Усильте слабое звено.'
      : 'Все множители значимы: человек верит, что справится, что результат будет вознаграждён, и что вознаграждение ценно. Мотивация высока.';
  }
  [e, i, v].forEach(x => x.addEventListener('input', update));
  update();
})();

/* Белбин */
(function () {
  const el = $('#belbin-panel'); if (!el) return;
  const DATA = {
    shaper: { tag: 'Действие', title: 'Мотиватор (Shaper)', body: '<p>Задаёт темп, давит на результат, преодолевает препятствия. Полезен при застое, но может создавать напряжение.</p>' },
    impl: { tag: 'Действие', title: 'Реализатор (Implementer)', body: '<p>Превращает идеи в конкретные планы и действия. Надёжен, дисциплинирован, обеспечивает исполнение.</p>' },
    finish: { tag: 'Действие', title: 'Завершитель (Completer Finisher)', body: '<p>Доводит до конца, проверяет детали, соблюдает сроки. Предотвращает недоделки и ошибки.</p>' },
    coord: { tag: 'Люди', title: 'Координатор (Co-ordinator)', body: '<p>Распределяет роли, согласует усилия, держит цель. Не обязательно самый умный, но умеет использовать сильные стороны других.</p>' },
    team: { tag: 'Люди', title: 'Душа команды (Teamworker)', body: '<p>Поддерживает климат, сглаживает конфликты, помогает сотрудничеству. Снижает напряжение в группе.</p>' },
    resource: { tag: 'Люди', title: 'Исследователь ресурсов', body: '<p>Ищет возможности, контакты и ресурсы вне группы. Приносит идеи и связи извне.</p>' },
    plant: { tag: 'Интеллект', title: 'Генератор идей (Plant)', body: '<p>Создаёт оригинальные идеи и нестандартные решения. Источник новых замыслов, но может игнорировать детали.</p>' },
    monitor: { tag: 'Интеллект', title: 'Аналитик-стратег (Monitor Evaluator)', body: '<p>Оценивает идеи беспристрастно, видит риски и последствия. Предохраняет группу от поспешных решений.</p>' },
    spec: { tag: 'Интеллект', title: 'Специалист (Specialist)', body: '<p>Даёт глубокую экспертизу в узкой области. Незаменим, когда задача требует специальных знаний.</p>' }
  };
  chips('.belbin__group .cls-chip', d => { const x = DATA[d.role]; panel(el, x.tag, x.title, x.body); });
  const x = DATA.coord; panel(el, x.tag, x.title, x.body);
})();

/* Делегирование */
(function () {
  const el = $('#deleg-panel'); if (!el) return;
  const DATA = {
    routine: { tag: 'Можно', title: 'Рутинные задачи', body: '<p>Повторяющиеся операции с понятными правилами. Передача освобождает руководителя для сложных решений и развивает исполнителя.</p>' },
    data: { tag: 'Можно', title: 'Подготовка данных', body: '<p>Сбор и оформление информации для решения. Само решение остаётся за руководителем, но подготовка делегируется.</p>' },
    meeting: { tag: 'Можно', title: 'Организация встречи', body: '<p>Повестка, логистика, протокол. Требует полномочий и ресурсов, но не стратегической ответственности.</p>' },
    control: { tag: 'Можно', title: 'Контроль по правилам', body: '<p>Проверка соответствия установленным критериям. Делегируется вместе с понятными правилами и обратной связью.</p>' },
    strategy: { tag: 'Нельзя', title: 'Стратегические решения', body: '<p>Определяют направление организации и распределение крупных ресурсов. Требуют полномочий и ответственности руководителя.</p>' },
    eval: { tag: 'Нельзя', title: 'Оценка и наказание', body: '<p>Связаны с властью и доверием. Передача размывает ответственность и подрывает справедливость.</p>' },
    conf: { tag: 'Нельзя', title: 'Конфиденциальные вопросы', body: '<p>Требуют доверия и ответственности за информацию. Передача создаёт риск утечки и нарушения обязательств.</p>' },
    final: { tag: 'Нельзя', title: 'Окончательная ответственность', body: '<p>За итог отвечает руководитель. Делегирование передаёт задачу и полномочия, но не снимает итоговую ответственность.</p>' }
  };
  chips('.deleg__col .cls-chip', d => { const x = DATA[d.deleg]; panel(el, x.tag, x.title, x.body); });
  const x = DATA.final; panel(el, x.tag, x.title, x.body);
})();

/* Льюин */
(function () {
  const note = $('#lw-note'); if (!note) return;
  const DATA = {
    crisis: { a: 86, d: 48, l: 18, t: 'В кризис и при дефиците времени авторитарный стиль даёт скорость и ясность: решение принимает один ответственный. Демократический возможен, но медленнее; либеральный опасен из-за вакуума решений.' },
    complex: { a: 40, d: 88, l: 42, t: 'Для сложного проекта нужна вовлечённость и разнообразие идей — демократический стиль эффективнее: обсуждение повышает качество и принятие решения. Авторитарный теряет информацию; либеральный — координацию.' },
    mature: { a: 26, d: 62, l: 80, t: 'Зрелая самоуправляемая команда работает при либеральном стиле: руководитель задаёт рамки и ресурсы, а команда решает сама. Авторитарный подавляет инициативу; демократический может быть избыточным.' }
  };
  function set(k) {
    const d = DATA[k];
    [['lw-auto', d.a], ['lw-dem', d.d], ['lw-lib', d.l]].forEach(([id, v]) => {
      const bar = $('#' + id), val = $('#' + id + '-v');
      if (!bar || !val) return;
      bar.style.width = v + '%';
      val.textContent = v;
      bar.style.background = v > 70 ? 'var(--ok)' : v > 45 ? 'var(--warn)' : 'var(--danger)';
    });
    note.textContent = d.t;
  }
  chips('#lewin-situations .cls-chip', d => set(d.sit));
  set('crisis');
})();

/* Анимации */
(function () {
  if (!hasGsap() || !motionOK() || !window.ScrollTrigger) return;
  const g = G();
  const prep = el => { const L = el.getTotalLength(); el.style.strokeDasharray = L; el.style.strokeDashoffset = L; };
  const drawIn = (sel, trigger, d = 1, s = .08) => {
    const els = $$(sel); if (!els.length) return;
    els.forEach(prep);
    g.to(els, { strokeDashoffset: 0, duration: d, stagger: s, ease: 'power2.inOut', scrollTrigger: { trigger, start: 'top 82%', once: true } });
  };
  drawIn('#lead-hero .draw', '#lead-hero', 1.2, .1);
  g.fromTo('#quad-grid .quad__cell', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: .6, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '#quad-grid', start: 'top 85%', once: true } });
  g.fromTo('#maslow-stack .maslow__level', { autoAlpha: 0, x: -18 }, { autoAlpha: 1, x: 0, duration: .5, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: '#maslow-stack', start: 'top 85%', once: true } });
  g.to('.ph--lead .ph__ghost', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.ph--lead', start: 'top top', end: 'bottom top', scrub: .5 } });
})();