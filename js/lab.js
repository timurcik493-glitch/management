/* MANAGEMENT. — Раздел 06: метод, три кейса, четыре задания, итоговый тест, журнал. */
import { $, $$, hasGsap, motionOK, toast } from './lib.js';
import { initPage } from './page.js';

window.__mgmtBooted = true;
if (window.__mgmtBoot) clearTimeout(window.__mgmtBoot);
initPage();

const G = () => window.gsap;
const anim = (el, from, to) => { if (hasGsap() && motionOK() && el) G().fromTo(el, from, to); };
const clamp = v => Math.max(0, Math.min(100, v));
const money = v => Math.round(v).toLocaleString('ru-RU');
function meter(id, value, max, badHigh) {
  const bar = $('#' + id), val = $('#' + id + '-v');
  if (!bar || !val) return;
  const pct = clamp((value / max) * 100);
  bar.style.width = pct + '%';
  bar.style.background = badHigh
    ? (pct > 65 ? 'var(--danger)' : pct > 40 ? 'var(--warn)' : 'var(--ok)')
    : (pct > 65 ? 'var(--ok)' : pct > 40 ? 'var(--warn)' : 'var(--danger)');
  val.textContent = money(value);
}
function fillPanel(el, tag, title, body) {
  if (!el) return;
  el.innerHTML = `<p class="scheme-panel__tag mono">${tag}</p><h3 class="scheme-panel__title">${title}</h3><div class="scheme-panel__body">${body}</div>`;
  anim($('.scheme-panel__body', el), { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: .35, ease: 'power2.out' });
}

/* ══════════ Журнал ══════════ */
const ACT = [
  { id: 'method', name: 'Метод' }, { id: 'case1', name: 'Фестиваль' }, { id: 'case2', name: 'Конфликт' },
  { id: 'case3', name: 'Мастерская' }, { id: 'tasks', name: 'Задания' }, { id: 'test', name: 'Тест' }
];
const KEY = 'mgmt:lab:v1';
let done = new Set();
try { done = new Set(JSON.parse(sessionStorage.getItem(KEY) || '[]')); } catch (e) { done = new Set(); }
function renderJournal() {
  const list = $('#lab-list'); if (!list) return;
  list.innerHTML = ACT.map(a => `<li class="${done.has(a.id) ? 'is-done' : ''}"><i aria-hidden="true"></i>${a.name}</li>`).join('');
  $('#lab-count').textContent = `${done.size} / ${ACT.length}`;
}
function markDone(id) {
  if (done.has(id)) return;
  done.add(id);
  try { sessionStorage.setItem(KEY, JSON.stringify([...done])); } catch (e) {}
  renderJournal();
  const a = ACT.find(x => x.id === id);
  toast(`Выполнено: ${a ? a.name : id}`);
}
renderJournal();
const resetBtn = $('#lab-reset');
if (resetBtn) resetBtn.addEventListener('click', () => {
  done = new Set();
  try { sessionStorage.removeItem(KEY); } catch (e) {}
  renderJournal();
  toast('Журнал сброшен');
});

/* ══════════ 01 · Метод ══════════ */
(function () {
  const panel = $('#method-panel'); if (!panel) return;
  const seen = new Set([0]);
  const DATA = [
    { tag: 'Шаг 01', title: 'Факты', body: '<p>Зафиксируйте, что произошло: сроки, объёмы, участники, ресурсы. Без оценок и обвинений — только проверяемые данные.</p><p class="ex">Пример: «Работа сдана на два дня позже срока; задача была поставлена устно; исполнитель вёл ещё две задачи».</p>' },
    { tag: 'Шаг 02', title: 'Проблема', body: '<p>Сформулируйте расхождение между нужным и фактическим состоянием. Проблема должна быть конкретной, иначе решение будет лечить симптом.</p><p class="ex">Пример: «Блок проекта не готов к сроку, из-за чего сдвигается вся сдача».</p>' },
    { tag: 'Шаг 03', title: 'Причины', body: '<p>Выясните, какие роли, ресурсы, правила и информационные потоки породили проблему. Отделите причину от следствия и от межличностных объяснений.</p><p class="ex">Пример: «Задача не закреплена письменно, приоритеты не согласованы, нагрузка не учтена».</p>' },
    { tag: 'Шаг 04', title: 'Интересы сторон', body: '<p>Определите, что важно каждому участнику: результат, признание, время, справедливость, безопасность. Позиции спорят, интересы часто совместимы.</p><p class="ex">Пример: «Исполнителю важно не сорвать другие задачи; куратору — сдать проект; команде — не работать ночами».</p>' },
    { tag: 'Шаг 05', title: 'Варианты', body: '<p>Сформулируйте несколько альтернатив и оцените каждую по ресурсам, срокам, рискам и последствиям для людей. Один вариант — это не выбор.</p><p class="ex">Пример: «Сдвинуть срок; передать часть задачи; сократить объём; привлечь ещё одного участника».</p>' },
    { tag: 'Шаг 06', title: 'Решение и проверка', body: '<p>Выберите вариант, назначьте ответственного, обеспечьте полномочиями и ресурсами, зафиксируйте договорённость и критерий проверки.</p><p class="ex">Пример: «Часть задачи передаётся второму исполнителю, срок — пятница 15:00, проверка по готовому макету, статус ежедневно».</p>' }
  ];
  const steps = $$('#method-steps .method__step');
  function select(i) {
    seen.add(i);
    steps.forEach((s, k) => {
      s.classList.toggle('is-active', k === i);
      s.classList.toggle('is-seen', seen.has(k));
      s.setAttribute('aria-pressed', String(k === i));
    });
    const d = DATA[i]; fillPanel(panel, d.tag, d.title, d.body);
    $('#method-progress').textContent = `Пройдено шагов: ${seen.size} из 6`;
    if (seen.size === 6) markDone('method');
  }
  steps.forEach((s, i) => s.addEventListener('click', () => select(i)));
  select(0);
})();

/* ══════════ 02 · Кейс «Фестиваль» ══════════ */
(function () {
  const optsEl = $('#c1-opts'); if (!optsEl) return;
  const BASE = { safety: 55, sat: 50, cost: 35, trust: 50 };
  const STEPS = [
    { q: 'Площадка не подтверждена за три дня. Что делаете?', opts: [
      { t: 'Согласовать резервный зал и письменно закрепить оба варианта', d: 'Затраты времени сейчас, устойчивость потом.', fx: { safety: 14, sat: 8, cost: 8, trust: 14 } },
      { t: 'Ждать подтверждения основной площадки до последнего', d: 'Ничего не тратим, но риск срыва растёт.', fx: { safety: -12, sat: -10, cost: -4, trust: -14 } },
      { t: 'Перенести фестиваль на следующую неделю без обсуждения', d: 'Быстро, но игнорирует участников.', fx: { safety: 4, sat: -16, cost: 2, trust: -10 } }
    ]},
    { q: 'Три участника перегружены, двое свободны. Как перераспределить?', opts: [
      { t: 'Провести короткую встречу и перераспределить задачи по ролям', d: 'Прозрачно, с согласия участников.', fx: { safety: 8, sat: 16, cost: 4, trust: 14 } },
      { t: 'Молча переложить задачи на свободных', d: 'Быстро, но люди узнают постфактум.', fx: { safety: 2, sat: -8, cost: 0, trust: -10 } },
      { t: 'Оставить как есть — «сами справятся»', d: 'Экономия внимания руководителя.', fx: { safety: -10, sat: -14, cost: -2, trust: -12 } }
    ]},
    { q: 'Бюджет почти исчерпан, не хватает на оформление. Решение?', opts: [
      { t: 'Сократить оформление, сохранив безопасность и программу', d: 'Приоритет — обязательные статьи.', fx: { safety: 6, sat: -4, cost: -12, trust: 8 } },
      { t: 'Взять деньги из статьи «дежурство и аптечка»', d: 'Экономия на обязательном.', fx: { safety: -22, sat: 4, cost: -10, trust: -8 } },
      { t: 'Собрать дополнительный взнос с участников в последний момент', d: 'Перекладывает проблему на людей.', fx: { safety: 0, sat: -14, cost: -8, trust: -12 } }
    ]},
    { q: 'За день до события пришла жалоба на шум от соседнего класса.', opts: [
      { t: 'Согласовать время репетиций и сообщить расписание', d: 'Обратная связь влияет на план.', fx: { safety: 4, sat: 12, cost: 2, trust: 16 } },
      { t: 'Проигнорировать — «фестиваль важнее»', d: 'Конфликт останется и повторится.', fx: { safety: -4, sat: -12, cost: 0, trust: -16 } },
      { t: 'Отменить репетиции полностью', d: 'Резкая уступка ценой качества события.', fx: { safety: 6, sat: -10, cost: 0, trust: 2 } }
    ]}
  ];
  let state, step, log;
  function meters() {
    meter('c1-safety', state.safety, 100, false);
    meter('c1-sat', state.sat, 100, false);
    meter('c1-cost', state.cost, 100, true);
    meter('c1-trust', state.trust, 100, false);
  }
  function renderLog() {
    $('#c1-log').innerHTML = log.length
      ? log.map((l, i) => `<li>${String(i + 1).padStart(2, '0')} · ${l}</li>`).join('')
      : '<li class="mono">Решения ещё не приняты</li>';
  }
  function renderStep() {
    $('#c1-verdict').hidden = true; $('#c1-reset').hidden = true;
    $('#c1-step').textContent = `Решение ${step + 1} / ${STEPS.length}`;
    const s = STEPS[step];
    $('#c1-q').textContent = s.q;
    optsEl.innerHTML = '';
    s.opts.forEach(o => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'simcase__opt';
      b.innerHTML = `<strong>${o.t}</strong><span>${o.d}</span>`;
      b.addEventListener('click', () => {
        Object.keys(o.fx).forEach(k => state[k] = clamp(state[k] + o.fx[k]));
        log.push(o.t);
        meters(); renderLog();
        step++;
        if (step < STEPS.length) renderStep(); else finish();
      });
      optsEl.appendChild(b);
    });
    anim(optsEl, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .35, ease: 'power2.out' });
  }
  function finish() {
    $('#c1-step').textContent = 'Итог кейса';
    $('#c1-q').textContent = 'Фестиваль проведён. Оцените результат управления.';
    optsEl.innerHTML = '';
    const score = state.safety + state.sat + state.trust - state.cost * .5;
    let title, text;
    if (state.safety < 40) { title = 'Небезопасный сценарий'; text = 'Экономия и скорость не компенсируют риск для людей. В общественном мероприятии безопасность — обязательное условие, а не статья для торга.'; }
    else if (score >= 175) { title = 'Сбалансированное управление'; text = 'Резервная площадка, прозрачное перераспределение, приоритет обязательных статей и работа с обратной связью. Затраты выше минимума, но они предотвращают более дорогие сбои.'; }
    else if (state.trust < 40) { title = 'Результат ценой доверия'; text = 'Событие состоялось, но участники и соседи узнавали о решениях постфактум. В следующий раз согласование будет труднее, а помощь — меньше.'; }
    else { title = 'Частичный успех'; text = 'Базовые задачи решены, но часть интересов не учтена. Усильте предварительную координацию и обратную связь.'; }
    const v = $('#c1-verdict');
    v.innerHTML = `<h4>${title}</h4><p>${text}</p>`;
    v.hidden = false; $('#c1-reset').hidden = false;
    anim(v, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .4 });
    markDone('case1');
  }
  $('#c1-reset').addEventListener('click', () => { state = { ...BASE }; step = 0; log = []; meters(); renderLog(); renderStep(); });
  state = { ...BASE }; step = 0; log = [];
  meters(); renderLog(); renderStep();
})();

/* ══════════ 03 · Кейс «Конфликт» ══════════ */
(function () {
  const optsEl = $('#c2-opts'); if (!optsEl) return;
  const STEPS = [
    { q: 'Каков наиболее вероятный диагноз?', right: 1, opts: [
      { t: 'Личная неприязнь двух участников', why: 'Раньше личных конфликтов не было; данные указывают на организацию работы, а не на отношения.' },
      { t: 'Размывание ответственности: роли не закреплены', why: 'Верно. Двое считают себя ответственными за один блок, часть работы сделана дважды, часть не сделана — классический признак незакреплённых ролей.' },
      { t: 'Недостаток мотивации у обоих', why: 'Работа выполнялась, в том числе дважды — усилия были. Проблема в распределении, а не в желании работать.' }
    ]},
    { q: 'Какая стратегия поведения в конфликте уместна?', right: 2, opts: [
      { t: 'Соперничество: наказать виновного', why: 'Виновного нет — есть дефект процесса. Наказание закрепит страх скрывать проблемы.' },
      { t: 'Избегание: пусть разберутся сами', why: 'Срок уже сорван, вопрос значим для всех. Избегание откладывает проблему и накапливает напряжение.' },
      { t: 'Сотрудничество: выяснить интересы и закрепить роли', why: 'Верно. Значимый для всех вопрос требует совместного решения: письменно закрепить зоны ответственности и правила согласования.' }
    ]},
    { q: 'Какое первое действие?', right: 0, opts: [
      { t: 'Собрать обоих, зафиксировать факты и письменно закрепить роли', why: 'Верно. Факты вместо оценок, затем правило, устраняющее причину: один ответственный на блок, исполнители назначены, сроки записаны.' },
      { t: 'Провести общий выговор группе', why: 'Коллективное наказание за системный дефект разрушает доверие и не меняет процесс.' },
      { t: 'Заменить обоих участников', why: 'Замена людей без изменения правил воспроизведёт ту же проблему с новыми участниками.' }
    ]}
  ];
  let step, correct;
  function render() {
    $('#c2-verdict').hidden = true; $('#c2-reset').hidden = true;
    $('#c2-fb').textContent = ''; $('#c2-fb').className = 'quizcase__fb';
    $('#c2-step').textContent = `Шаг ${step + 1} / ${STEPS.length}`;
    const s = STEPS[step];
    $('#c2-q').textContent = s.q;
    optsEl.innerHTML = '';
    s.opts.forEach((o, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'simcase__opt';
      b.innerHTML = `<strong>${o.t}</strong>`;
      b.addEventListener('click', () => {
        const ok = i === s.right;
        if (ok) correct++;
        $$('.simcase__opt', optsEl).forEach((x, k) => {
          x.disabled = true;
          if (k === s.right) x.classList.add('is-right');
          else if (k === i) x.classList.add('is-wrong');
        });
        const fb = $('#c2-fb');
        fb.textContent = o.why;
        fb.className = 'quizcase__fb ' + (ok ? 'is-right' : 'is-wrong');
        const next = document.createElement('button');
        next.type = 'button'; next.className = 'btn btn--ghost simcase__reset';
        next.textContent = step + 1 < STEPS.length ? 'Следующий шаг' : 'Показать итог';
        next.addEventListener('click', () => { step++; if (step < STEPS.length) render(); else finish(); });
        fb.appendChild(document.createElement('br'));
        fb.appendChild(next);
      });
      optsEl.appendChild(b);
    });
    anim(optsEl, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .35 });
  }
  function finish() {
    $('#c2-step').textContent = 'Итог разбора';
    $('#c2-q').textContent = 'Разбор завершён';
    optsEl.innerHTML = ''; $('#c2-fb').textContent = '';
    const v = $('#c2-verdict');
    v.innerHTML = `<h4>Верных шагов: ${correct} из 3</h4><p>Причина конфликта — управленческий дефект: роли не закреплены, ответственность размыта. Стратегия — сотрудничество. Первое действие — факты и письменное закрепление ролей. Наказание и замена людей не устраняют причину.</p>`;
    v.hidden = false; $('#c2-reset').hidden = false;
    anim(v, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .4 });
    markDone('case2');
  }
  $('#c2-reset').addEventListener('click', () => { step = 0; correct = 0; render(); });
  step = 0; correct = 0; render();
})();

/* ══════════ 04 · Кейс «Мастерская» ══════════ */
(function () {
  const input = $('#c3-bep'); if (!input) return;
  const FC = 30000, P = 400, VC = 250, BEP = FC / (P - VC);
  const vol = $('#c3-vol');
  function live() {
    const q = +vol.value;
    const rev = P * q, tc = FC + VC * q, profit = rev - tc;
    meter('c3-rev', rev, 200000, false);
    meter('c3-tc', tc, 200000, true);
    const el = $('#c3-profit');
    el.textContent = `Объём ${q} шт · прибыль ${profit >= 0 ? '+' : '−'}${money(Math.abs(profit))} ₽ · BEP ${BEP} шт`;
    el.style.color = profit >= 0 ? 'var(--ok)' : 'var(--danger)';
  }
  vol.addEventListener('input', live); live();

  let bepOk = false, decOk = false;
  function tryDone() { if (bepOk && decOk) markDone('case3'); }
  $('#c3-check').addEventListener('click', () => {
    const v = Number(input.value);
    const fb = $('#c3-fb');
    if (!input.value.trim() || Number.isNaN(v)) { fb.textContent = 'Введите число'; fb.className = 'calc__fb mono is-wrong'; return; }
    bepOk = Math.abs(v - BEP) < 0.5;
    fb.textContent = bepOk
      ? `Верно: 30 000 ÷ (400 − 250) = ${BEP} изделий`
      : `Не верно. Маржа на единицу = 400 − 250 = 150 ₽; BEP = 30 000 ÷ 150 = ${BEP} шт`;
    fb.className = 'calc__fb mono ' + (bepOk ? 'is-right' : 'is-wrong');
    tryDone();
  });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#c3-check').click(); } });

  const OPTIONS = [
    { t: 'Снизить цену до 330 ₽, чтобы продать больше', ok: false, why: 'Маржа упадёт до 80 ₽, BEP вырастет до 375 шт. При спросе около 180 шт это гарантированный убыток.' },
    { t: 'Снизить переменные издержки до 200 ₽ за счёт технологии', ok: true, why: 'Верно. Маржа вырастет до 200 ₽, BEP снизится до 150 шт. При 180 шт прибыль составит 6 000 ₽ — цель достижима без роста спроса.' },
    { t: 'Нанять ещё двух работников для роста объёма', ok: false, why: 'Постоянные издержки вырастут, BEP поднимется выше 200 шт. Спрос ограничен 180 шт — рост мощности не решает проблему сбыта.' }
  ];
  const box = $('#c3-opts');
  OPTIONS.forEach((o, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'simcase__opt';
    b.innerHTML = `<strong>${o.t}</strong>`;
    b.addEventListener('click', () => {
      $$('.simcase__opt', box).forEach((x, k) => {
        x.disabled = true;
        if (OPTIONS[k].ok) x.classList.add('is-right');
        else if (k === i) x.classList.add('is-wrong');
      });
      const fb = $('#c3-dec-fb');
      fb.textContent = o.why;
      fb.className = 'quizcase__fb ' + (o.ok ? 'is-right' : 'is-wrong');
      decOk = o.ok;
      tryDone();
    });
    box.appendChild(b);
  });
})();

/* ══════════ 05 · Задания ══════════ */
(function () {
  const checked = new Set();
  function tryDone() { if (checked.size === 4) markDone('tasks'); }
  function fb(id, ok, text) {
    const el = $('#fb-' + id);
    el.textContent = text;
    el.className = 'task__fb mono ' + (ok ? 'is-right' : 'is-wrong');
    checked.add(id); tryDone();
  }

  /* A · соответствия */
  const MATCH = [
    { term: 'Эмерджентность', def: 'Свойство целого, отсутствующее у частей' },
    { term: 'Делегирование', def: 'Передача задачи и полномочий при сохранении ответственности' },
    { term: 'Обратная связь', def: 'Информация о состоянии объекта, возвращающаяся к субъекту' },
    { term: 'Альтернативная стоимость', def: 'Ценность лучшей из отвергнутых альтернатив' },
    { term: 'Узкое место', def: 'Звено с наименьшей пропускной способностью' }
  ];
  const matchBox = $('#task-match');
  if (matchBox) {
    const shuffled = MATCH.map(m => m.def).sort(() => Math.random() - .5);
    matchBox.innerHTML = MATCH.map((m, i) => `
      <div class="task__row" data-i="${i}">
        <span class="task__term">${m.term}</span>
        <select class="task__sel" aria-label="Определение для «${m.term}»">
          <option value="">— выберите определение —</option>
          ${shuffled.map(d => `<option value="${d}">${d}</option>`).join('')}
        </select>
      </div>`).join('');
  }

  /* B · порядок */
  const ORDER = ['Проблема', 'Диагностика', 'Альтернативы', 'Выбор', 'Реализация', 'Оценка'];
  let order = ['Выбор', 'Проблема', 'Оценка', 'Альтернативы', 'Реализация', 'Диагностика'];
  const orderBox = $('#task-order');
  function renderOrder() {
    if (!orderBox) return;
    orderBox.innerHTML = order.map((name, i) => `
      <li data-i="${i}">
        <span class="task__ordname">${name}</span>
        <span class="task__ordbtns">
          <button class="task__ordbtn" type="button" data-move="up" data-i="${i}" aria-label="Поднять «${name}»">↑</button>
          <button class="task__ordbtn" type="button" data-move="down" data-i="${i}" aria-label="Опустить «${name}»">↓</button>
        </span>
      </li>`).join('');
    $$('[data-move]', orderBox).forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.i, j = b.dataset.move === 'up' ? i - 1 : i + 1;
      if (j < 0 || j >= order.length) return;
      [order[i], order[j]] = [order[j], order[i]];
      renderOrder();
    }));
  }
  renderOrder();

  /* C · классификация */
  const CLASS = [
    { act: 'Определить дату и критерии успеха события', fn: 'Планирование' },
    { act: 'Закрепить ответственного за площадку', fn: 'Организация' },
    { act: 'Публично поблагодарить команду за вклад', fn: 'Мотивация' },
    { act: 'Сверить готовность с планом и скорректировать силы', fn: 'Контроль' },
    { act: 'Составить смету и график репетиций', fn: 'Планирование' },
    { act: 'Выдать инвентарь и полномочия ответственным', fn: 'Организация' }
  ];
  const FNS = ['Планирование', 'Организация', 'Мотивация', 'Контроль'];
  const classBox = $('#task-class');
  if (classBox) {
    classBox.innerHTML = CLASS.map((c, i) => `
      <div class="task__row" data-i="${i}">
        <span class="task__term">${c.act}</span>
        <select class="task__sel" aria-label="Функция для действия «${c.act}»">
          <option value="">— выберите функцию —</option>
          ${FNS.map(f => `<option value="${f}">${f}</option>`).join('')}
        </select>
      </div>`).join('');
  }

  /* D · ошибка */
  const ERRORS = [
    { t: 'Проблему следует формулировать как расхождение между нужным и фактическим состоянием.', bad: false },
    { t: 'Уже потраченные невозвратные деньги нужно учитывать при выборе будущего шага.', bad: true },
    { t: 'Ответственный за задачу должен быть один, исполнителей может быть несколько.', bad: false },
    { t: 'Контроль нужен для корректировки действий, а не для поиска виновных.', bad: false }
  ];
  const errBox = $('#task-error');
  if (errBox) {
    errBox.innerHTML = ERRORS.map((e, i) => `
      <label class="task__radio" data-i="${i}">
        <input type="radio" name="task-error" value="${i}" />
        <span>${e.t}</span>
      </label>`).join('');
  }

  $$('[data-task-check]').forEach(btn => btn.addEventListener('click', () => {
    const kind = btn.dataset.taskCheck;
    if (kind === 'match') {
      let ok = 0;
      $$('.task__row', matchBox).forEach(row => {
        const i = +row.dataset.i, sel = $('.task__sel', row);
        const good = sel.value === MATCH[i].def;
        row.classList.toggle('is-right', good);
        row.classList.toggle('is-wrong', !good);
        if (good) ok++;
      });
      fb('match', ok === MATCH.length, `Верных соответствий: ${ok} из ${MATCH.length}`);
    }
    if (kind === 'order') {
      let ok = 0;
      $$('li', orderBox).forEach((li, i) => {
        const good = order[i] === ORDER[i];
        li.classList.toggle('is-right', good);
        li.classList.toggle('is-wrong', !good);
        if (good) ok++;
      });
      fb('order', ok === ORDER.length, `На своих местах: ${ok} из ${ORDER.length}`);
    }
    if (kind === 'class') {
      let ok = 0;
      $$('.task__row', classBox).forEach(row => {
        const i = +row.dataset.i, sel = $('.task__sel', row);
        const good = sel.value === CLASS[i].fn;
        row.classList.toggle('is-right', good);
        row.classList.toggle('is-wrong', !good);
        if (good) ok++;
      });
      fb('class', ok === CLASS.length, `Верных отнесений: ${ok} из ${CLASS.length}`);
    }
    if (kind === 'error') {
      const picked = $('input[name="task-error"]:checked');
      $$('.task__radio', errBox).forEach(l => l.classList.remove('is-right', 'is-wrong'));
      if (!picked) { fb('error', false, 'Выберите одно утверждение'); return; }
      const i = +picked.value, good = ERRORS[i].bad;
      const label = picked.closest('.task__radio');
      label.classList.add(good ? 'is-right' : 'is-wrong');
      $$('.task__radio', errBox).forEach(l => { if (ERRORS[+l.dataset.i].bad) l.classList.add('is-right'); });
      fb('error', good, good ? 'Верно: невозвратные затраты не влияют на выбор будущего шага' : 'Не верно: ошибочное утверждение подсвечено зелёным');
    }
  }));
})();

/* ══════════ 06 · Итоговый тест ══════════ */
(function () {
  const body = $('#test-body'); if (!body) return;
  const TOPICS = { '01': 'Понятие менеджмента', '02': 'Менеджмент в обществе', '03': 'Лидерство и люди', '04': 'Организация и коллектив', '05': 'Менеджмент в экономике' };
  const QS = [
    { t: '01', q: 'Менеджмент — это…', a: ['Управление совместной деятельностью людей в организациях ради общего результата', 'Любое воздействие на техническую систему', 'Владение предприятием и право на прибыль', 'Набор личных качеств руководителя'], c: 0, e: 'Менеджмент — управление в социально-экономических системах: цели, планирование, организация, мотивация, контроль.' },
    { t: '01', q: 'Что замыкает цикл управления и запускает новый виток?', a: ['Мотивация', 'Контроль, возвращающий информацию в планирование', 'Организация структуры', 'Назначение ответственных'], c: 1, e: 'Контроль сравнивает факт с планом и передаёт информацию в планирование — цикл замыкается.' },
    { t: '02', q: 'Свойство целого, которого нет у его частей, называется…', a: ['Специализация', 'Эмерджентность', 'Иерархия', 'Регламент'], c: 1, e: 'Эмерджентность: оркестр звучит не как сумма отдельных инструментов.' },
    { t: '02', q: 'Чем неформальная структура отличается от формальной?', a: ['Она задаётся должностями и регламентом', 'Она возникает из доверия и личных связей', 'Она всегда вредна для организации', 'Она существует только в бизнесе'], c: 1, e: 'Неформальная структура складывается из симпатий и доверия; она может ускорять работу, но иногда искажает информацию.' },
    { t: '03', q: 'По двухфакторной модели Герцберга оплата труда — это…', a: ['Мотиватор, создающий вовлечённость', 'Гигиенический фактор, снимающий неудовлетворённость', 'Фактор самоактуализации', 'Не относится к мотивации'], c: 1, e: 'Гигиена устраняет недовольство, но вовлечённость создают достижение, признание, интерес и ответственность.' },
    { t: '03', q: 'В модели Врума один из множителей близок к нулю. Что произойдёт с мотивацией?', a: ['Останется высокой за счёт остальных', 'Будет близка к нулю', 'Вырастет пропорционально усилиям', 'Не изменится'], c: 1, e: 'Мотивация = ожидание × инструментальность × валентность: нулевой множитель обнуляет произведение.' },
    { t: '04', q: 'Сколько ответственных (A) должно быть у задачи в матрице RACI?', a: ['Ровно один', 'Не менее двух', 'Сколько угодно', 'Ни одного — достаточно исполнителей'], c: 0, e: 'Исполнителей (R) может быть несколько, ответственный за результат — один, иначе ответственность размывается.' },
    { t: '04', q: 'Главный недостаток сети коммуникации «колесо»?', a: ['Медленная передача информации', 'Перегрузка центра и изоляция периферии', 'Отсутствие руководителя', 'Невозможность контроля'], c: 1, e: 'Колесо быстро и точно для простых задач, но периферия не взаимодействует и чувствует себя исключённой.' },
    { t: '05', q: 'Участки линии: 12, 8 и 14 шт/ч. Выпуск за 8-часовую смену?', a: ['112 шт', '96 шт', '64 шт', '80 шт'], c: 2, e: 'Пропускную способность задаёт узкое место — 8 шт/ч; 8 × 8 = 64 изделия.' },
    { t: '05', q: 'FC = 30 000 ₽, цена 400 ₽, переменные 250 ₽. Точка безубыточности?', a: ['75 шт', '120 шт', '200 шт', '300 шт'], c: 2, e: 'Маржа 400 − 250 = 150 ₽; 30 000 ÷ 150 = 200 изделий.' }
  ];
  let idx = 0, score = 0;
  const answers = [];
  function progress() {
    $('#test-fill').style.width = ((idx) / QS.length * 100) + '%';
    $('#test-count').textContent = `Вопрос ${Math.min(idx + 1, QS.length)} / ${QS.length}`;
    $('#test-score').textContent = `Верных: ${score}`;
  }
  function renderQ() {
    progress();
    const q = QS[idx];
    body.innerHTML = `
      <p class="mono test__topic">Раздел ${q.t} · ${TOPICS[q.t]}</p>
      <h3 class="test__q">${q.q}</h3>
      <div class="test__opts" id="test-opts"></div>
      <div id="test-after"></div>`;
    const box = $('#test-opts');
    q.a.forEach((text, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'test__opt'; b.textContent = text;
      b.addEventListener('click', () => {
        const ok = i === q.c;
        if (ok) score++;
        answers[idx] = i;
        $$('.test__opt', box).forEach((x, k) => {
          x.disabled = true;
          if (k === q.c) x.classList.add('is-right');
          else if (k === i) x.classList.add('is-wrong');
        });
        const after = $('#test-after');
        after.innerHTML = `<div class="test__explain"><strong>${ok ? 'Верно.' : 'Не верно.'}</strong> ${q.e}</div>`;
        const next = document.createElement('button');
        next.type = 'button'; next.className = 'btn btn--primary test__next';
        next.textContent = idx + 1 < QS.length ? 'Следующий вопрос' : 'Показать результат';
        next.addEventListener('click', () => { idx++; if (idx < QS.length) renderQ(); else result(); });
        after.appendChild(next);
        next.focus({ preventScroll: true });
        progress();
        $('#test-score').textContent = `Верных: ${score}`;
      });
      box.appendChild(b);
    });
    anim(body, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: .35, ease: 'power2.out' });
  }
  function result() {
    $('#test-fill').style.width = '100%';
    $('#test-count').textContent = 'Тест завершён';
    $('#test-score').textContent = `Верных: ${score}`;
    const grade = score >= 9 ? 'Отлично' : score >= 7 ? 'Хорошо' : score >= 5 ? 'Удовлетворительно' : 'Нужно повторить';
    const byTopic = {};
    QS.forEach((q, i) => {
      byTopic[q.t] = byTopic[q.t] || { ok: 0, all: 0 };
      byTopic[q.t].all++;
      if (answers[i] === q.c) byTopic[q.t].ok++;
    });
    const topics = Object.keys(byTopic).map(t => {
      const b = byTopic[t], pct = (b.ok / b.all) * 100;
      return `<div class="test__topicrow"><span>${t} · ${TOPICS[t]}</span>
        <span class="meter__bar"><span style="width:${pct}%;background:${pct >= 100 ? 'var(--ok)' : pct >= 50 ? 'var(--warn)' : 'var(--danger)'}"></span></span>
        <span class="mono">${b.ok}/${b.all}</span></div>`;
    }).join('');
    const review = QS.map((q, i) => {
      const ok = answers[i] === q.c;
      return `<div class="test__rev ${ok ? 'is-ok' : ''}">
        <p class="test__revq">${i + 1}. ${q.q}</p>
        <p>Ваш ответ: ${q.a[answers[i]]}</p>
        ${ok ? '' : `<p>Верно: ${q.a[q.c]}</p>`}
        <p>${q.e}</p>
      </div>`;
    }).join('');
    body.innerHTML = `<div class="test__result">
      <h3>Результат</h3>
      <p class="test__scorebig">${score} / ${QS.length}</p>
      <p class="mono test__grade">${grade}</p>
      <div class="test__topics">${topics}</div>
      <div class="test__actions">
        <button class="btn btn--primary" type="button" id="test-retry">Пройти заново</button>
        <button class="btn btn--ghost" type="button" id="test-toggle">Скрыть разбор</button>
      </div>
      <div class="test__review" id="test-review">${review}</div>
    </div>`;
    $('#test-retry').addEventListener('click', () => { idx = 0; score = 0; answers.length = 0; renderQ(); });
    const toggle = $('#test-toggle'), rev = $('#test-review');
    toggle.addEventListener('click', () => {
      const hidden = rev.hasAttribute('hidden');
      if (hidden) { rev.removeAttribute('hidden'); toggle.textContent = 'Скрыть разбор'; }
      else { rev.setAttribute('hidden', ''); toggle.textContent = 'Показать разбор'; }
    });
    anim(body, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .45 });
    markDone('test');
  }
  renderQ();
})();

/* ══════════ Анимации появления ══════════ */
(function () {
  if (!hasGsap() || !motionOK() || !window.ScrollTrigger) return;
  const g = G();
  const hero = $$('#lab-hero .draw');
  hero.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
  g.to(hero, { strokeDashoffset: 0, duration: 1.2, stagger: .08, ease: 'power2.inOut', scrollTrigger: { trigger: '#lab-hero', start: 'top 88%', once: true } });
  g.from('#method-steps .method__step', { y: 16, opacity: 0, duration: .5, stagger: .06, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '#method-steps', start: 'top 88%', once: true } });
  g.to('.ph--lab .ph__ghost', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.ph--lab', start: 'top top', end: 'bottom top', scrub: .5 } });
})();