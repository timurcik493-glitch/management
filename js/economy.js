/* MANAGEMENT. — Раздел 05: риск, бюджет, узкое место, безубыточность, Ганта, равновесие. */
import { $, $$, hasGsap, motionOK } from './lib.js';
import { initPage } from './page.js';

window.__mgmtBooted = true;
if (window.__mgmtBoot) clearTimeout(window.__mgmtBoot);
initPage();

const G = () => window.gsap;
const num = v => Math.round(v).toLocaleString('ru-RU');
function meter(id, value, max, tone) {
  const bar = $('#' + id), val = $('#' + id + '-v');
  if (!bar || !val) return;
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  bar.style.width = pct + '%';
  bar.style.background = tone === 'bad-high'
    ? (pct > 65 ? 'var(--danger)' : pct > 35 ? 'var(--warn)' : 'var(--ok)')
    : (pct > 65 ? 'var(--ok)' : pct > 35 ? 'var(--warn)' : 'var(--danger)');
  val.textContent = num(value);
}
function bindRange(id, fn) { const el = $('#' + id); if (el) el.addEventListener('input', fn); return el; }

/* ── 01 · Риск и доходность ── */
(function () {
  const range = $('#risk-range'), note = $('#risk-note'); if (!range) return;
  function update() {
    const r = +range.value;
    const ret = 4 + r * 0.26;
    const fail = 5 + r * 0.6;
    const loss = r * 0.7;
    meter('rk-ret', ret, 32, 'good');
    meter('rk-fail', fail, 70, 'bad-high');
    meter('rk-loss', loss, 70, 'bad-high');
    note.textContent = r < 25
      ? 'Низкий риск: доходность близка к спокойным вложениям, потеря вложений маловероятна. Предпринимательская прибыль здесь невелика — рынок почти не платит за риск, которого нет.'
      : r < 65
        ? 'Умеренный риск: ожидаемая доходность заметно выше спокойных вложений, но убыток становится реальным сценарием. Такой проект требует расчёта безубыточности и запаса денег.'
        : 'Высокий риск: ожидаемая доходность велика, но вероятность и глубина убытка тоже. Решение оправдано только если потеря вложений не разрушает дело и есть план выхода.';
  }
  range.addEventListener('input', update);
  update();
})();

/* ── 02 · Бюджет и альтернативная стоимость ── */
(function () {
  const keys = [
    { id: 'b-land', w: .15, name: 'земля и помещения' },
    { id: 'b-labor', w: .30, name: 'труд и квалификация' },
    { id: 'b-cap', w: .30, name: 'капитал и оборудование' },
    { id: 'b-ent', w: .15, name: 'предпринимательские способности' },
    { id: 'b-info', w: .10, name: 'информация и технологии' }
  ];
  if (!$('#b-land')) return;
  const sumEl = $('#b-sum'), noteEl = $('#b-note');
  const PRESETS = {
    balanced: [15, 25, 30, 15, 15],
    machine: [8, 6, 60, 4, 2],
    people: [8, 55, 6, 8, 3]
  };
  function update() {
    const v = keys.map(k => +$('#' + k.id).value);
    const sum = v.reduce((a, b) => a + b, 0);
    const left = 100 - sum;
    sumEl.textContent = `Распределено: ${sum} · ${left >= 0 ? 'остаток' : 'перерасход'}: ${Math.abs(left)}`;
    sumEl.style.color = left < 0 ? 'var(--danger)' : 'var(--charcoal-soft)';
    let out = 100;
    keys.forEach((k, i) => { out *= Math.pow(Math.max(v[i], 0) / 20, k.w); });
    if (v.some(x => x === 0)) out = 0;
    out = Math.max(0, Math.min(200, out));
    meter('b-out', out, 140, 'good');
    const weakest = keys.map((k, i) => ({ k, ratio: v[i] / (k.w * 100) })).sort((a, b) => a.ratio - b.ratio)[0];
    noteEl.textContent = left < 0
      ? 'Перерасход бюджета: такой план невыполним. Уменьшите одну из статей — это и есть альтернативная стоимость решения.'
      : v.some(x => x === 0)
        ? 'Один из факторов равен нулю — выпуск останавливается. Факторы взаимодополняемы: оборудование без людей или знаний не производит ничего.'
        : `Наиболее недофинансированный фактор — ${weakest.k.name}. Альтернативная стоимость текущего плана — тот выпуск, который дало бы вложение в него вместо самой щедрой статьи.`;
  }
  keys.forEach(k => bindRange(k.id, update));
  $$('[data-alloc]').forEach(btn => btn.addEventListener('click', () => {
    PRESETS[btn.dataset.alloc].forEach((val, i) => { $('#' + keys[i].id).value = val; });
    update();
  }));
  update();
})();

/* ── 03 · Узкое место ── */
(function () {
  const ids = ['s1-cap', 's2-cap', 's3-cap']; if (!$('#' + ids[0])) return;
  const names = ['Заготовка', 'Обработка', 'Сборка'];
  const flow = $('#bn-flow'), note = $('#bn-note'), through = $('#bn-through');
  function update() {
    const caps = ids.map(id => +$('#' + id).value);
    const min = Math.min(...caps);
    const idx = caps.indexOf(min);
    caps.forEach((c, i) => {
      $('#bn-cap' + (i + 1)).textContent = c + ' шт/ч';
      const st = $(`.bn__station[data-st="${i + 1}"]`);
      st.classList.toggle('is-bottleneck', i === idx);
      const q = $('#bn-q' + (i + 1));
      if (i < idx) { const excess = c - min; q.textContent = excess > 0 ? `накапливается +${excess} шт/ч` : 'поток ровный'; }
      else if (i === idx) q.textContent = 'узкое место';
      else q.textContent = caps[i] > min ? `простой ${caps[i] - min} шт/ч` : 'поток ровный';
    });
    through.textContent = `Пропускная способность: ${min} шт/ч`;
    meter('bn-out', min * 8, 160, 'good');
    if (flow) flow.style.setProperty('--speed', (2.6 - min * 0.09).toFixed(2) + 's');
    note.textContent = `Выпуск за смену — ${min * 8} шт: его задаёт участок «${names[idx]}». Ускорение любого другого участка не увеличит выпуск, а создаст задел перед узким местом или простой после него. Расширять мощность нужно начиная с участка «${names[idx]}».`;
  }
  ids.forEach(id => bindRange(id, update));
  update();
})();

/* ── 04 · Точка безубыточности ── */
(function () {
  const svg = $('#be-svg'); if (!svg) return;
  const X0 = 64, X1 = 600, Y0 = 300, Y1 = 36;
  const els = {
    rev: $('#be-rev'), cost: $('#be-cost'), fc: $('#be-fcline'), area: $('#be-area'),
    dot: $('#be-dot'), dotLabel: $('#be-dotlabel'), vol: $('#be-vol-line'),
    xmax: $('#be-xmax'), xmid: $('#be-xmid'), ymax: $('#be-ymax'), ymid: $('#be-ymid')
  };
  const read = { bep: $('#be-bep'), margin: $('#be-margin'), profit: $('#be-profit'), note: $('#be-note') };
  function update() {
    const P = +$('#be-price').value, VC = +$('#be-vc').value, FC = +$('#be-fc').value, VOL = +$('#be-vol').value;
    const m = P - VC;
    const bep = m > 0 ? FC / m : Infinity;
    const qmax = Math.max(40, Math.ceil(Math.max(isFinite(bep) ? bep * 1.9 : 0, VOL * 1.5, 60) / 10) * 10);
    const mmax = Math.max(P * qmax, FC + VC * qmax, 1) * 1.06;
    const x = q => X0 + (q / qmax) * (X1 - X0);
    const y = v => Y0 - (v / mmax) * (Y0 - Y1);
    els.rev.setAttribute('points', `${x(0)},${y(0)} ${x(qmax)},${y(P * qmax)}`);
    els.cost.setAttribute('points', `${x(0)},${y(FC)} ${x(qmax)},${y(FC + VC * qmax)}`);
    els.fc.setAttribute('y1', y(FC)); els.fc.setAttribute('y2', y(FC));
    els.vol.setAttribute('x1', x(VOL)); els.vol.setAttribute('x2', x(VOL));
    if (isFinite(bep) && bep <= qmax) {
      const bx = x(bep), by = y(P * bep);
      els.dot.setAttribute('cx', bx); els.dot.setAttribute('cy', by); els.dot.style.display = '';
      els.dotLabel.setAttribute('x', Math.min(bx + 8, X1 - 40)); els.dotLabel.setAttribute('y', Math.max(by - 10, Y1 + 12));
      els.dotLabel.textContent = `BEP ${Math.ceil(bep)}`; els.dotLabel.style.display = '';
      els.area.setAttribute('points', `${bx},${by} ${x(qmax)},${y(P * qmax)} ${x(qmax)},${y(FC + VC * qmax)}`);
    } else {
      els.dot.style.display = 'none'; els.dotLabel.style.display = 'none'; els.area.setAttribute('points', '');
    }
    els.xmax.textContent = `${qmax} шт`; els.xmid.textContent = `${Math.round(qmax / 2)} шт`;
    els.ymax.textContent = `${num(mmax)} ₽`; els.ymid.textContent = `${num(mmax / 2)} ₽`;
    read.bep.textContent = isFinite(bep) ? `BEP: ${Math.ceil(bep)} шт` : 'BEP: недостижима';
    read.margin.textContent = `Маржа на единицу: ${num(m)} ₽`;
    const profit = P * VOL - (FC + VC * VOL);
    read.profit.textContent = `Прибыль при ${VOL} шт: ${profit >= 0 ? '+' : '−'}${num(Math.abs(profit))} ₽`;
    read.profit.style.color = profit >= 0 ? 'var(--ok)' : 'var(--danger)';
    read.note.textContent = m <= 0
      ? 'Цена не покрывает даже переменные издержки: каждая проданная единица увеличивает убыток. Безубыточность недостижима при любом объёме — нужно менять цену или технологию.'
      : profit >= 0
        ? `Плановый объём выше точки безубыточности: запас прочности ${Math.max(0, VOL - Math.ceil(bep))} шт. Каждая единица сверх BEP добавляет ${num(m)} ₽ прибыли.`
        : `Плановый объём ниже точки безубыточности: не хватает ${Math.ceil(bep) - VOL} шт. Варианты — снизить постоянные издержки, уменьшить переменные или поднять цену, проверив реакцию спроса.`;
  }
  ['be-price', 'be-vc', 'be-fc', 'be-vol'].forEach(id => bindRange(id, update));
  update();
})();

/* ── 05 · Сетевой график ── */
(function () {
  const rows = $('#gantt-rows'); if (!rows) return;
  const TASKS = [
    { id: 'g1', code: 'A', name: 'Исследование рынка', deps: [] },
    { id: 'g2', code: 'B', name: 'Разработка продукта', deps: [0] },
    { id: 'g3', code: 'C', name: 'Закупка оборудования', deps: [0] },
    { id: 'g4', code: 'D', name: 'Монтаж и наладка', deps: [1, 2] },
    { id: 'g5', code: 'E', name: 'Пробная партия и сбыт', deps: [3] }
  ];
  function update() {
    const d = TASKS.map(t => +$('#' + t.id).value);
    const es = [], ef = [];
    TASKS.forEach((t, i) => { es[i] = t.deps.length ? Math.max(...t.deps.map(j => ef[j])) : 0; ef[i] = es[i] + d[i]; });
    const total = Math.max(...ef);
    const ls = [], lf = [];
    for (let i = TASKS.length - 1; i >= 0; i--) {
      const succ = TASKS.map((t, j) => t.deps.includes(i) ? j : -1).filter(j => j >= 0);
      lf[i] = succ.length ? Math.min(...succ.map(j => ls[j])) : total;
      ls[i] = lf[i] - d[i];
    }
    rows.innerHTML = TASKS.map((t, i) => {
      const crit = ls[i] === es[i];
      const left = (es[i] / total) * 100, width = (d[i] / total) * 100;
      return `<div class="gantt__row">
        <span class="gantt__label">${t.code} · ${t.name}</span>
        <span class="gantt__track"><span class="gantt__bar${crit ? ' is-critical' : ''}" style="left:${left}%;width:${width}%">${d[i]} дн</span></span>
        <span class="gantt__meta mono">${crit ? 'критич.' : 'запас ' + (ls[i] - es[i]) + ' дн'}</span>
      </div>`;
    }).join('');
    $('#gantt-total').textContent = `Срок проекта: ${total} дней`;
    const crit = TASKS.filter((t, i) => ls[i] === es[i]).map(t => t.code).join(' → ');
    $('#gantt-crit').textContent = `Критический путь: ${crit}. Задержка любой из этих работ сдвигает срок всего проекта; работы с запасом можно сдвигать без последствий для срока.`;
  }
  TASKS.forEach(t => bindRange(t.id, update));
  update();
})();

/* ── 06 · Рыночное равновесие ── */
(function () {
  const svg = $('#sd-svg'); if (!svg) return;
  const B = 1.6, D = 1.6, QMAX = 200, PMAX = 100;
  const X0 = 64, X1 = 600, Y0 = 300, Y1 = 36;
  const x = q => X0 + (q / QMAX) * (X1 - X0);
  const y = p => Y0 - (p / PMAX) * (Y0 - Y1);
  const els = {
    dem: $('#sd-demand'), sup: $('#sd-supply'), dot: $('#sd-dot'),
    ph: $('#sd-ph'), qh: $('#sd-qh'), pl: $('#sd-plabel'), ql: $('#sd-qlabel'),
    p: $('#sd-p'), q: $('#sd-q'), note: $('#sd-note')
  };
  function update() {
    const a = +$('#sd-d').value, c = +$('#sd-s').value;
    const pEndD = Math.min(PMAX, a / B);
    els.dem.setAttribute('x1', x(a)); els.dem.setAttribute('y1', y(0));
    els.dem.setAttribute('x2', x(a - B * pEndD)); els.dem.setAttribute('y2', y(pEndD));
    const pStartS = c < 0 ? -c / D : 0;
    const pEndS = Math.min(PMAX, (QMAX - c) / D);
    els.sup.setAttribute('x1', x(c + D * pStartS)); els.sup.setAttribute('y1', y(pStartS));
    els.sup.setAttribute('x2', x(c + D * pEndS)); els.sup.setAttribute('y2', y(pEndS));
    const p = Math.max(0, Math.min(PMAX, (a - c) / (B + D)));
    const q = Math.max(0, Math.min(QMAX, a - B * p));
    els.dot.setAttribute('cx', x(q)); els.dot.setAttribute('cy', y(p));
    els.ph.setAttribute('x2', x(q)); els.ph.setAttribute('y1', y(p)); els.ph.setAttribute('y2', y(p));
    els.qh.setAttribute('x1', x(q)); els.qh.setAttribute('x2', x(q)); els.qh.setAttribute('y2', y(p));
    els.pl.setAttribute('y', y(p) - 6); els.pl.textContent = `P* ${p.toFixed(0)} ₽`;
    els.ql.setAttribute('x', x(q) + 6); els.ql.textContent = `Q* ${q.toFixed(0)}`;
    els.p.textContent = `Равновесная цена: ${p.toFixed(1)} ₽`;
    els.q.textContent = `Равновесный объём: ${q.toFixed(0)} ед.`;
    els.note.textContent = a > 150
      ? 'Спрос вырос при прежнем предложении: покупатели конкурируют за товар, цена и объём растут. Производителю выгодно расширять выпуск — но помните про узкое место.'
      : c < -10
        ? 'Предложение выросло при прежнем спросе: цена снижается, объём растёт. Выигрывает покупатель; производителю нужно снижать издержки, чтобы сохранить прибыль.'
        : 'Рынок близок к исходному состоянию. Цена уравновешивает готовность покупать и готовность продавать: при более высокой цене возникнет излишек, при более низкой — дефицит.';
  }
  ['sd-d', 'sd-s'].forEach(id => bindRange(id, update));
  $$('[data-sd]').forEach(btn => btn.addEventListener('click', () => {
    const [a, c] = btn.dataset.sd.split(',').map(Number);
    $('#sd-d').value = a; $('#sd-s').value = c;
    update();
  }));
  update();
})();

/* ── Анимации появления (без вмешательства в состояние контролов) ── */
(function () {
  if (!hasGsap() || !motionOK() || !window.ScrollTrigger) return;
  const g = G();
  const hero = $$('#econ-hero .draw');
  hero.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
  g.to(hero, { strokeDashoffset: 0, duration: 1.3, stagger: .1, ease: 'power2.inOut', scrollTrigger: { trigger: '#econ-hero', start: 'top 88%', once: true } });
  g.from('.bn__station', { y: 20, opacity: 0, duration: .55, stagger: .1, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '.bn', start: 'top 86%', once: true } });
  g.from('.chart__plot', { y: 22, opacity: 0, duration: .7, stagger: .12, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '#be-svg', start: 'top 88%', once: true } });
  g.to('.ph--econ .ph__ghost', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.ph--econ', start: 'top top', end: 'bottom top', scrub: .5 } });
})();