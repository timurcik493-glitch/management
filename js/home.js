/* MANAGEMENT. — главная: карта разделов (все шесть доступны), система знаний, фото. */
import { $, $$, hasGsap, motionOK } from './lib.js';

const G = () => window.gsap;
const anim = (el, from, to) => { if (hasGsap() && motionOK() && el) G().fromTo(el, from, to); };

function initPhotos() {
  $$('[data-photo]').forEach(img => {
    if (img.id === 'hero-photo') return;
    const sources = [img.dataset.photo, img.dataset.photoAlt].filter(Boolean);
    (function next(i) {
      if (i >= sources.length) return;
      const probe = new Image();
      try { probe.fetchPriority = 'high'; } catch (e) {}
      probe.decoding = 'async';
      probe.onload = () => { img.src = sources[i]; img.classList.add('is-loaded'); };
      probe.onerror = () => next(i + 1);
      probe.src = sources[i];
    })(0);
  });
}

const SECTIONS = [
  { idx: '01', title: 'Понятие менеджмента', status: 'Доступен', href: './01-foundations.html',
    text: 'Что такое управление и менеджмент, чем субъект отличается от объекта, как устроен цикл управления и почему без него совместная деятельность распадается на отдельные усилия.',
    topics: ['Определение и сущность управленческой деятельности', 'История управления: от древних обществ до научного менеджмента', 'Функции: планирование, организация, мотивация, контроль', 'Принципы управления и последствия их нарушения', 'Уровни управления и характер решений', 'Менеджмент в общественной жизни'],
    meta: ['6 подразделов', '≈ 29 минут', 'Схемы и самопроверка'] },
  { idx: '02', title: 'Менеджмент в обществе', status: 'Доступен', href: './02-society.html',
    text: 'Организация как социальная система: как управление связывает общественные процессы, экономику и отношения между людьми.',
    topics: ['Управление в общественной жизни', 'Организации как социальные системы', 'Взаимодействие людей в организациях', 'Роль управления в общественных процессах', 'Связь менеджмента с экономикой и социальными отношениями'],
    meta: ['6 подразделов', '≈ 30 минут', 'Интерактивные модели'] },
  { idx: '03', title: 'Лидерство и управление людьми', status: 'Доступен', href: './03-leadership.html',
    text: 'Раздел о влиянии, а не о должности: чем лидерство отличается от руководства, откуда берётся авторитет и как побуждать людей к деятельности.',
    topics: ['Понятие лидерства', 'Руководство и лидерство', 'Авторитет руководителя', 'Мотивация деятельности', 'Взаимодействие в коллективе', 'Ответственность и принятие решений'],
    meta: ['6 подразделов', '≈ 32 минуты', 'Модели мотивации'] },
  { idx: '04', title: 'Организация и коллектив', status: 'Доступен', href: './04-team.html',
    text: 'Как группа становится коллективом: структура, роли, обмен информацией и работа с конфликтами.',
    topics: ['Понятие организации', 'Социальные группы', 'Распределение обязанностей', 'Коммуникация', 'Сотрудничество', 'Конфликты и способы их разрешения'],
    meta: ['6 подразделов', '≈ 33 минуты', 'Конструктор RACI'] },
  { idx: '05', title: 'Менеджмент в экономике', status: 'Доступен', href: './05-economy.html',
    text: 'Хозяйственная сторона управления: ограниченные ресурсы, организация производства, издержки и экономический выбор.',
    topics: ['Предпринимательство', 'Экономические ресурсы', 'Организация производства', 'Эффективность деятельности', 'Планирование', 'Экономические решения'],
    meta: ['6 подразделов', '≈ 34 минуты', 'Расчётные модели'] },
  { idx: '06', title: 'Практическая лаборатория', status: 'Доступен', href: './06-lab.html',
    text: 'Применение: разбор общественных ситуаций, управленческие решения, аналитические задания и итоговый тест.',
    topics: ['Практические общественные ситуации', 'Примеры управленческих решений', 'Разбор жизненных ситуаций', 'Аналитические задания', 'Проверка усвоенного материала'],
    meta: ['3 кейса', '4 задания', 'Итоговый тест'] }
];

function initMap() {
  const list = $('#map-list'), panel = $('#map-panel');
  if (!list || !panel) return;
  const rows = $$('.hm-row', list);
  let current = -1;

  function render(i) {
    if (i === current) return;
    current = i;
    const s = SECTIONS[i];
    rows.forEach((r, k) => {
      const on = k === i;
      r.classList.toggle('is-active', on);
      if (on) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current');
    });
    const action = `<a class="btn btn--primary" href="${s.href}">Открыть раздел<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>`;
    panel.innerHTML = `
      <p class="hm-panel__idx mono">Раздел ${s.idx} · ${s.status}</p>
      <h3 class="hm-panel__title">${s.title}</h3>
      <p class="hm-panel__text">${s.text}</p>
      <ul class="hm-panel__topics">${s.topics.map(t => `<li>${t}</li>`).join('')}</ul>
      ${action}
      <p class="hm-panel__meta mono">${s.meta.map(m => `<span>${m}</span>`).join('')}</p>`;
    anim(panel, { autoAlpha: .35, y: 10 }, { autoAlpha: 1, y: 0, duration: .4, ease: 'power2.out' });
  }

  rows.forEach((row, i) => {
    row.addEventListener('pointerenter', () => render(i));
    row.addEventListener('focus', () => render(i));
    row.addEventListener('keydown', e => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      const next = e.key === 'ArrowDown' ? Math.min(rows.length - 1, i + 1) : Math.max(0, i - 1);
      rows[next].focus();
    });
  });
  render(0);
}

const NODES = {
  management: { tag: 'Ядро системы', name: 'Менеджмент',
    body: '<p>Управление совместной деятельностью людей в организациях: постановка целей, планирование, распределение обязанностей, мотивация и контроль результатов. Менеджмент не производит блага сам — он делает так, чтобы их произвели другие, согласованно и с разумными затратами.</p><p class="ex">Пример: оргкомитет фестиваля не поёт и не строит сцену, но без него не будет ни сцены, ни концерта.</p>',
    links: [['Люди', 'мотивация, роли, ответственность'], ['Организации', 'структура и правила'], ['Общество', 'координация процессов'], ['Экономика', 'ресурсы и эффективность']] },
  people: { tag: 'Элемент 01', name: 'Люди',
    body: '<p>Носители потребностей, интересов, знаний и воли. Люди понимают цели и оценивают решения, поэтому управление ими не сводится к командованию: оно требует смысла, справедливости и обратной связи.</p><p class="ex">Пример: два участника с одинаковой задачей работают по-разному, если один понимает её смысл, а другой — нет.</p>',
    links: [['Организации', 'труд, роли, участие'], ['Общество', 'нормы и социализация'], ['Менеджмент', 'мотивация и ответственность']] },
  org: { tag: 'Элемент 02', name: 'Организации',
    body: '<p>Устойчивые объединения людей с общей целью, структурой, ролями и нормами. Организация продолжает работать при смене участников: правила и связи переживают конкретных людей.</p><p class="ex">Пример: школа, больница, предприятие, музей, волонтёрский штаб.</p>',
    links: [['Люди', 'роли и рабочие места'], ['Экономика', 'продукты и спрос на ресурсы'], ['Менеджмент', 'структура и координация']] },
  society: { tag: 'Элемент 03', name: 'Общество',
    body: '<p>Среда, в которой существуют организации и люди: нормы, право, культура, институты. Общество задаёт правила игры и оценивает результат; сбой в одной системе затрагивает другие.</p><p class="ex">Пример: перекрытие улицы без согласования с транспортом срывает поездки тысяч людей.</p>',
    links: [['Люди', 'нормы и социализация'], ['Экономика', 'институты, спрос, доходы'], ['Менеджмент', 'согласование процессов']] },
  economy: { tag: 'Элемент 04', name: 'Экономика',
    body: '<p>Сфера производства, распределения, обмена и потребления благ. Ресурсов всегда меньше, чем потребностей, поэтому управление решает, что, как и для кого производить, и отвечает за эффективность.</p><p class="ex">Пример: мастерская выбирает между крупным заказом и двумя мелкими — ресурсов хватает только на один вариант.</p>',
    links: [['Организации', 'производство и издержки'], ['Общество', 'доходы, занятость, спрос'], ['Менеджмент', 'планирование и эффективность']] }
};

function initKnowledge() {
  const svg = $('#know-svg'), panel = $('#know-panel');
  if (!svg || !panel) return;
  const nodes = $$('.kn-node', svg);
  function select(key) {
    const d = NODES[key]; if (!d) return;
    nodes.forEach(n => {
      const on = n.dataset.key === key;
      n.classList.toggle('is-active', on);
      n.setAttribute('aria-pressed', String(on));
    });
    panel.innerHTML = `
      <p class="hm-know__tag mono">${d.tag}</p>
      <h3 class="hm-know__name">${d.name}</h3>
      <div class="hm-know__body">${d.body}</div>
      <ul class="hm-know__links">${d.links.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul>`;
    anim(panel, { autoAlpha: .35, y: 10 }, { autoAlpha: 1, y: 0, duration: .38, ease: 'power2.out' });
  }
  nodes.forEach(n => {
    n.addEventListener('click', () => select(n.dataset.key));
    n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(n.dataset.key); } });
  });
  $$('#know-modes .cls-chip').forEach(btn => btn.addEventListener('click', () => {
    $$('#know-modes .cls-chip').forEach(b => {
      const on = b === btn;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    svg.classList.toggle('is-flows', btn.dataset.mode === 'flows');
  }));
  select('management');
}

export function initHome() {
  initPhotos();
  initMap();
  initKnowledge();
}