/* MANAGEMENT. — тематические фотографии страниц (самодостаточный модуль).
   Подключается из js/page.js (разделы 01–06) и js/main.js (главная).
   Стили подтягивает сам. Источники: assets/img/photos/ → Unsplash → резерв → векторный кадр. */
import { $, $$, hasGsap, motionOK } from './lib.js';

(function ensureCss() {
  const has = [...document.querySelectorAll('link[rel="stylesheet"]')]
    .some(l => (l.getAttribute('href') || '').includes('photos.css'));
  if (has) return;
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = './css/photos.css';
  l.setAttribute('data-photos-css', '');
  document.head.appendChild(l);
})();

const DIR = './assets/img/photos/';
const U = (id, w) => `https://images.unsplash.com/photo-${id}?q=72&auto=format&fit=crop&w=${w}`;
const LOCAL = {
  society: './assets/img/people-fallback.svg',
  space: './assets/img/intro-space.svg',
  build: './assets/img/architecture-fallback.svg'
};

const MANIFEST = {
  index: {
    band: {
      anchor: '#about', place: 'beforebegin',
      file: 'index-band', primary: '1449824913935-59a10b8d2000', reserve: '1477959858617-67f85cf4f1df',
      local: LOCAL.space,
      alt: 'Городская улица с людьми: общественное пространство и повседневное взаимодействие',
      kicker: 'Fig. H1 · общественное пространство',
      line: 'Общество держится не на числе людей, а на связях между ними',
      text: 'Улица, транспорт, службы и учреждения работают согласованно только пока кто-то удерживает их связи. Управление начинается там, где действия одних становятся условием для других.',
      cap: 'Fig. H1 · город · фото Unsplash'
    },
    insert: {
      anchor: '.hm-thesis', place: 'afterend',
      file: 'index-insert', primary: '1517048676732-d65bc937f952', reserve: '1542744173-8e7e53415bb0',
      local: LOCAL.society,
      alt: 'Обсуждение за рабочим столом: совместная деятельность и согласование решений',
      kicker: 'Fig. H2 · коллективная деятельность',
      line: 'Общая задача появляется в разговоре',
      text: 'Пока участники не согласовали цель, сроки и роли, каждый работает над своей версией задачи. Обсуждение превращает разные намерения в одно направление — это и есть первичный акт управления.',
      cap: 'Fig. H2 · совместная работа · фото Unsplash'
    }
  },

  '01': {
    band: {
      anchor: '#s2', place: 'beforebegin',
      file: '01-band', primary: '1552664730-d307ca884978', reserve: '1454165804606-c3d57bc86b40',
      local: LOCAL.society,
      alt: 'Рабочее совещание команды: планирование и распределение задач',
      kicker: 'Fig. 1.1 · совещание и планирование',
      line: 'Планирование — это разговор о будущем, который заканчивается решением',
      text: 'Совещание имеет смысл, когда из разных оценок рождается одно: цель, срок, ответственный и критерий готовности. Без этого обсуждение остаётся обменом мнениями, а не функцией управления.',
      cap: 'Fig. 1.1 · планирование · фото Unsplash'
    },
    insert: {
      anchor: '#s4', place: 'pager',
      file: '01-insert', primary: '1507679799987-c73779587ccf', reserve: '1560250097-0b93528c311a',
      local: LOCAL.society,
      alt: 'Руководитель в деловой среде: ответственность за результат совместной работы',
      kicker: 'Fig. 1.2 · руководитель',
      line: 'Должность даёт полномочия, но не даёт доверия',
      text: 'Принцип единоначалия и соответствие полномочий ответственности работают только вместе с признанием. Руководитель отвечает за итог чужих действий — поэтому его авторитет проверяется тем, идут ли за ним добровольно.',
      cap: 'Fig. 1.2 · управление · фото Unsplash'
    }
  },

  '02': {
    band: {
      anchor: '#s3', place: 'beforebegin',
      file: '02-band', primary: '1480714378408-67cf0d13bc1b', reserve: '1444723121867-7a241cacace9',
      local: LOCAL.space,
      alt: 'Городская застройка с высоты: город как сеть взаимосвязанных организаций',
      kicker: 'Fig. 2.1 · городская среда',
      line: 'Город — самая наглядная организация из всех существующих',
      text: 'Транспорт, энергетика, школы и больницы связаны жёстче, чем кажется. Сбой управления в одном звене проходит каскадом по остальным: задержка транспорта превращается в опоздания, срыв поставок — в остановку работы.',
      cap: 'Fig. 2.1 · город · фото Unsplash'
    },
    insert: {
      anchor: '#s4', place: 'pager',
      file: '02-insert', primary: '1523240795612-9a054b0db644', reserve: '1509062522246-3755977927d7',
      local: LOCAL.build,
      alt: 'Образовательное учреждение: социальный институт и его организация',
      kicker: 'Fig. 2.2 · социальный институт',
      line: 'Институт переживает тех, кто в нём работает',
      text: 'Школа или университет продолжает работать при смене людей: расписание, правила и роли устойчивее конкретных участников. Именно эта устойчивость отличает организацию от случайного объединения людей.',
      cap: 'Fig. 2.2 · институт · фото Unsplash'
    }
  },

  '03': {
    band: {
      anchor: '#s3', place: 'beforebegin',
      file: '03-band', primary: '1521737604893-d14cc237f11d', reserve: '1531482615713-2afd69097998',
      local: LOCAL.society,
      alt: 'Команда обсуждает решение за общим столом: лидерство и совместный выбор',
      kicker: 'Fig. 3.1 · лидерство и обсуждение',
      line: 'За людьми идут добровольно — это и отличает лидера от назначенного',
      text: 'Авторитет рождается в обсуждении, где слышат аргумент, а не должность. Лидерство проявляется в момент неопределённости: кто-то берёт на себя формулировку цели и ответственность за выбор.',
      cap: 'Fig. 3.1 · лидерство · фото Unsplash'
    },
    insert: {
      anchor: '#s4', place: 'pager',
      file: '03-insert', primary: '1573497019940-1c28c88b4f3e', reserve: '1581091226825-a6a2a5aee158',
      local: LOCAL.society,
      alt: 'Руководитель команды в рабочей обстановке: мотивация и взаимодействие с людьми',
      kicker: 'Fig. 3.2 · управление людьми',
      line: 'Мотивация — это не давление, а точный смысл',
      text: 'Оплата снимает недовольство, но вовлечённость создают признание, интерес и ответственность. Руководитель, который объясняет «зачем», получает больше, чем тот, кто только требует «когда».',
      cap: 'Fig. 3.2 · мотивация · фото Unsplash'
    }
  },

  '04': {
    band: {
      anchor: '#s3', place: 'beforebegin',
      file: '04-band', primary: '1522202176988-66273c2fd55f', reserve: '1543269865-cbf427effbad',
      local: LOCAL.society,
      alt: 'Группа работает над общей задачей: коллектив и распределение ролей',
      kicker: 'Fig. 4.1 · рабочий коллектив',
      line: 'Коллектив собирается из ролей, а роли держатся коммуникацией',
      text: 'Группа становится коллективом, когда у неё появляется общая значимая цель, распределённая ответственность и правила обмена информацией. До этого момента каждый отвечает за себя, а результат остаётся случайным.',
      cap: 'Fig. 4.1 · коллектив · фото Unsplash'
    },
    insert: {
      anchor: '#s4', place: 'pager',
      file: '04-insert', primary: '1556761175-b413da4baf72', reserve: '1556761175-5973dc0f32e7',
      local: LOCAL.society,
      alt: 'Совместная работа сотрудников в офисе: организация совместной деятельности',
      kicker: 'Fig. 4.2 · организация работы',
      line: 'Информация теряется на каждом звене передачи',
      text: 'Чем длиннее цепочка согласований, тем сильнее искажается смысл. Короткие каналы, письменная фиксация договорённостей и уточняющие вопросы — не бюрократия, а способ сохранить содержание решения.',
      cap: 'Fig. 4.2 · коммуникация · фото Unsplash'
    }
  },

  '05': {
    band: {
      anchor: '#s3', place: 'beforebegin',
      file: '05-band', primary: '1565043666747-69f6646db940', reserve: '1516937941344-00b4e0337589',
      local: LOCAL.build,
      alt: 'Промышленное производство: организация операций и работа оборудования',
      kicker: 'Fig. 5.1 · производство',
      line: 'Производство — это согласованные операции, а не сумма станков',
      text: 'Пропускную способность линии задаёт самое медленное звено. Ускорение любого другого участка не увеличит выпуск, а создаст задел перед узким местом — классическая ошибка управления мощностью.',
      cap: 'Fig. 5.1 · производство · фото Unsplash'
    },
    insert: {
      anchor: '#s4', place: 'pager',
      file: '05-insert', primary: '1581092160562-40aa08e78837', reserve: '1581094794329-c8112a89af12',
      local: LOCAL.build,
      alt: 'Специалист за работой на производственном участке: труд, капитал и эффективность',
      kicker: 'Fig. 5.2 · труд и капитал',
      line: 'Эффективность считается, а не ощущается',
      text: 'Оборудование без квалифицированного труда простаивает, труд без капитала мало производит. Управленческое решение о ресурсах проверяется цифрой: маржой на единицу, точкой безубыточности и сроком.',
      cap: 'Fig. 5.2 · экономика · фото Unsplash'
    }
  },

  '06': {
    band: {
      anchor: '#s3', place: 'beforebegin',
      file: '06-band', primary: '1531545514256-b1400bc00f31', reserve: '1552581234-26160f608093',
      local: LOCAL.society,
      alt: 'Команда принимает решение в рабочей ситуации: разбор и выбор действия',
      kicker: 'Fig. 6.1 · принятие решения',
      line: 'Решение проверяется последствиями, а не уверенностью того, кто его принял',
      text: 'Разбор ситуации идёт от фактов к причинам, интересам сторон и вариантам. Оценка «кто виноват» закрывает анализ; факт «что произошло» открывает его и позволяет найти управляемую причину.',
      cap: 'Fig. 6.1 · практикум · фото Unsplash'
    },
    insert: {
      anchor: '#s4', place: 'pager',
      file: '06-insert', primary: '1524995997946-a1c2e315a42f', reserve: '1517842645767-c639042777db',
      local: LOCAL.society,
      alt: 'Аналитическая работа с данными и записями: проверка расчётов и выводов',
      kicker: 'Fig. 6.2 · аналитическая работа',
      line: 'Расчёт — это часть аргумента, а не его замена',
      text: 'Цифра показывает границу: сколько изделий покрывают издержки, где заканчивается запас времени. Но выбор между альтернативами всегда включает людей, доверие и последствия, которые не сводятся к формуле.',
      cap: 'Fig. 6.2 · анализ · фото Unsplash'
    }
  }
};

function pageKey() {
  const file = (location.pathname.split('/').pop() || 'index.html');
  const m = file.match(/^(0[1-6])/);
  return m ? m[1] : 'index';
}

function widthFor(kind) {
  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  const base = kind === 'band' ? window.innerWidth : Math.min(420, window.innerWidth * 0.5);
  return Math.min(kind === 'band' ? 1920 : 900, Math.max(kind === 'band' ? 1000 : 500, Math.round(base * dpr)));
}

function bandHTML(d) {
  return `<section class="ph-block ph-band" aria-label="${d.kicker}">
    <div class="ph-frame ph-frame--band">
      <div class="ph-par" data-ph-par="7">
        <img class="ph-img" src="${d.local}" alt="${d.alt}" loading="lazy" decoding="async" />
        <img class="ph-img ph-img--ph" alt="" aria-hidden="true" decoding="async"
             data-file="${d.file}" data-primary="${d.primary}" data-reserve="${d.reserve}" data-kind="band" />
      </div>
      <div class="ph-scrim" aria-hidden="true"></div>
    </div>
    <div class="container ph-band__in">
      <div class="ph-copy">
        <p class="ph-kicker mono">${d.kicker}</p>
        <p class="ph-line">${d.line}</p>
        <p class="ph-text">${d.text}</p>
        <span class="ph-rule" aria-hidden="true"></span>
      </div>
    </div>
  </section>`;
}

function insertHTML(d, dark) {
  return `<figure class="ph-block ph-insert${dark ? ' ph-insert--dark' : ''}">
    <div class="ph-frame ph-frame--tall">
      <i class="ph-corner ph-corner--tl" aria-hidden="true"></i>
      <i class="ph-corner ph-corner--br" aria-hidden="true"></i>
      <div class="ph-par" data-ph-par="5">
        <img class="ph-img" src="${d.local}" alt="${d.alt}" loading="lazy" decoding="async" />
        <img class="ph-img ph-img--ph" alt="" aria-hidden="true" decoding="async"
             data-file="${d.file}" data-primary="${d.primary}" data-reserve="${d.reserve}" data-kind="insert" />
      </div>
    </div>
    <figcaption class="ph-copy">
      <p class="ph-kicker mono">${d.kicker}</p>
      <p class="ph-line">${d.line}</p>
      <p class="ph-text">${d.text}</p>
      <span class="ph-cap mono">${d.cap}</span>
    </figcaption>
  </figure>`;
}

function resolveAnchor(cfg) {
  const host = $(cfg.anchor);
  if (!host) return null;
  if (cfg.place === 'pager') {
    const pager = $('.pager', host);
    return pager ? { node: pager, where: 'beforebegin' } : { node: host, where: 'beforeend' };
  }
  return { node: host, where: cfg.place };
}

function fallbackAnchor(kind) {
  const article = $('#article') || $('main');
  if (!article) return null;
  if (kind === 'band') {
    const sum = $('#sum') || $('.sum');
    if (sum) return { node: sum, where: 'beforebegin' };
    return { node: article, where: 'beforeend' };
  }
  const secs = $$('section', article);
  const last = secs.length ? secs[secs.length - 1] : article;
  return { node: last, where: 'beforeend' };
}

function mount(cfg) {
  const band = resolveAnchor(cfg.band) || fallbackAnchor('band');
  if (band) band.node.insertAdjacentHTML(band.where, bandHTML(cfg.band));
  const ins = resolveAnchor(cfg.insert) || fallbackAnchor('insert');
  if (ins) {
    const host = $(cfg.insert.anchor);
    const dark = !!(host && host.classList.contains('sec--dark'));
    ins.node.insertAdjacentHTML(ins.where, insertHTML(cfg.insert, dark));
  }
}

function loadPhoto(img) {
  if (img.dataset.started) return;
  img.dataset.started = '1';
  const w = widthFor(img.dataset.kind);
  const chain = [];
  if (img.dataset.file) chain.push(`${DIR}${img.dataset.file}.jpg`);
  if (img.dataset.primary) chain.push(U(img.dataset.primary, w));
  if (img.dataset.reserve) chain.push(U(img.dataset.reserve, w));
  (function next(i) {
    if (i >= chain.length) return;
    const probe = new Image();
    probe.decoding = 'async';
    probe.onload = () => {
      img.src = chain[i];
      img.classList.add('is-loaded');
      img.dataset.source = i === 0 ? 'local' : 'remote';
    };
    probe.onerror = () => next(i + 1);
    probe.src = chain[i];
  })(0);
}

function initObservers(blocks) {
  if (!('IntersectionObserver' in window)) {
    blocks.forEach(b => { b.classList.add('is-in'); $$('.ph-img--ph', b).forEach(loadPhoto); });
    return;
  }
  const loader = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      $$('.ph-img--ph', e.target).forEach(loadPhoto);
      obs.unobserve(e.target);
    });
  }, { rootMargin: '400px 0px' });
  const reveal = new IntersectionObserver((entries, obs) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      obs.unobserve(e.target);
    });
  }, { threshold: 0.12 });
  blocks.forEach(b => { loader.observe(b); reveal.observe(b); });
}

function initParallax(blocks) {
  if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  if (!hasGsap() || !motionOK() || !window.ScrollTrigger) return;
  const g = window.gsap;
  g.registerPlugin(window.ScrollTrigger);
  $$('[data-ph-par]').forEach(par => {
    const amount = Number(par.dataset.phPar) || 6;
    const host = par.closest('.ph-block') || par.parentElement;
    g.fromTo(par, { yPercent: -amount }, {
      yPercent: amount, ease: 'none',
      scrollTrigger: { trigger: host, start: 'top bottom', end: 'bottom top', scrub: .6 }
    });
  });
  const refresh = () => window.ScrollTrigger.refresh();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  window.addEventListener('load', refresh);
}

const cfg = MANIFEST[pageKey()];
if (cfg) {
  mount(cfg);
  const blocks = $$('.ph-block');
  if (blocks.length) {
    if (document.documentElement.classList.contains('motion-off')) {
      blocks.forEach(b => { b.classList.add('is-in'); $$('.ph-img--ph', b).forEach(loadPhoto); });
    } else {
      initObservers(blocks);
    }
    initParallax(blocks);
  }
}