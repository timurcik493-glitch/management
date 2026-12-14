#!/usr/bin/env node
/* MANAGEMENT. — скачивание тематических фотографий в assets/img/photos/.
   Запуск: npm run photos   (повторный запуск докачивает только недостающее). */
import { mkdir, writeFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const OUT = fileURLToPath(new URL('../assets/img/photos/', import.meta.url));
const FORCE = process.argv.includes('--force');

const SHOTS = [
  ['index-band',        '1449824913935-59a10b8d2000', 1920],
  ['index-band-alt',    '1477959858617-67f85cf4f1df', 1920],
  ['index-insert',      '1517048676732-d65bc937f952',  900],
  ['index-insert-alt',  '1542744173-8e7e53415bb0',     900],
  ['01-band',           '1552664730-d307ca884978',    1920],
  ['01-band-alt',       '1454165804606-c3d57bc86b40', 1920],
  ['01-insert',         '1507679799987-c73779587ccf',  900],
  ['01-insert-alt',     '1560250097-0b93528c311a',     900],
  ['02-band',           '1480714378408-67cf0d13bc1b', 1920],
  ['02-band-alt',       '1444723121867-7a241cacace9', 1920],
  ['02-insert',         '1523240795612-9a054b0db644',  900],
  ['02-insert-alt',     '1509062522246-3755977927d7',  900],
  ['03-band',           '1521737604893-d14cc237f11d', 1920],
  ['03-band-alt',       '1531482615713-2afd69097998', 1920],
  ['03-insert',         '1573497019940-1c28c88b4f3e',  900],
  ['03-insert-alt',     '1581091226825-a6a2a5aee158',  900],
  ['04-band',           '1522202176988-66273c2fd55f', 1920],
  ['04-band-alt',       '1543269865-cbf427effbad',    1920],
  ['04-insert',         '1556761175-b413da4baf72',     900],
  ['04-insert-alt',     '1556761175-5973dc0f32e7',     900],
  ['05-band',           '1565043666747-69f6646db940', 1920],
  ['05-band-alt',       '1516937941344-00b4e0337589', 1920],
  ['05-insert',         '1581092160562-40aa08e78837',  900],
  ['05-insert-alt',     '1581094794329-c8112a89af12',  900],
  ['06-band',           '1531545514256-b1400bc00f31', 1920],
  ['06-band-alt',       '1552581234-26160f608093',    1920],
  ['06-insert',         '1524995997946-a1c2e315a42f',  900],
  ['06-insert-alt',     '1517842645767-c639042777db',  900]
];

const urlFor = (id, w) => `https://images.unsplash.com/photo-${id}?q=82&fm=jpg&fit=crop&w=${w}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function exists(file) {
  try { const s = await stat(file); return s.size > 10240; } catch { return false; }
}

async function grab([slug, id, w]) {
  const file = path.join(OUT, `${slug}.jpg`);
  if (!FORCE && await exists(file)) return { slug, state: 'skip' };
  let lastErr = 'неизвестно';
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const res = await fetch(urlFor(id, w), {
        headers: { 'User-Agent': 'MANAGEMENT.edu/1.0 (+photo fetch)', 'Accept': 'image/jpeg,image/*' },
        signal: AbortSignal.timeout(30000)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 10240) throw new Error('файл слишком мал');
      await writeFile(file, buf);
      return { slug, state: 'ok', kb: Math.round(buf.length / 1024) };
    } catch (err) {
      lastErr = (err && err.cause && err.cause.message) || err.message || String(err);
      await sleep(600 * attempt + Math.random() * 400);
    }
  }
  return { slug, state: 'fail', err: lastErr };
}

async function main() {
  if (typeof fetch !== 'function') {
    console.error('Нужен Node.js 18+ (встроенный fetch). Проверьте: node -v');
    process.exit(1);
  }
  await mkdir(OUT, { recursive: true });
  console.log(`\nMANAGEMENT. — фотографии → ${OUT}\n`);
  const queue = [...SHOTS];
  const results = [];
  const workers = Array.from({ length: 2 }, async () => {
    while (queue.length) {
      const item = queue.shift();
      const r = await grab(item);
      results.push(r);
      const mark = r.state === 'ok' ? '✓' : r.state === 'skip' ? '·' : '✕';
      const tail = r.state === 'ok' ? `${r.kb} KB` : r.state === 'skip' ? 'уже есть' : r.err;
      console.log(` ${mark} ${r.slug.padEnd(18)} ${tail}`);
      await sleep(250);
    }
  });
  await Promise.all(workers);
  const ok = results.filter(r => r.state === 'ok').length;
  const skip = results.filter(r => r.state === 'skip').length;
  const fail = results.filter(r => r.state === 'fail');
  console.log(`\nГотово: загружено ${ok}, уже было ${skip}, ошибок ${fail.length}.`);
  if (fail.length) {
    console.log('Не скачались: ' + fail.map(f => f.slug).join(', '));
    console.log('Запустите ещё раз: npm run photos');
  }
  console.log('');
}

main();