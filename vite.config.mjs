import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { cp, mkdir } from 'node:fs/promises';

const root = fileURLToPath(new URL('.', import.meta.url));

/* Фотографии подключаются из JS по имени файла, поэтому копируются в сборку как есть */
function copyPhotos() {
  return {
    name: 'management-copy-photos',
    apply: 'build',
    async closeBundle() {
      const from = fileURLToPath(new URL('./assets/img/photos', import.meta.url));
      const to = fileURLToPath(new URL('./dist/assets/img/photos', import.meta.url));
      try {
        await mkdir(to, { recursive: true });
        await cp(from, to, { recursive: true });
      } catch {
        /* каталог ещё не скачан — сборка не падает */
      }
    }
  };
}

export default defineConfig({
  root,
  plugins: [copyPhotos()],
  build: {
    rollupOptions: {
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        foundations: fileURLToPath(new URL('./01-foundations.html', import.meta.url)),
        society: fileURLToPath(new URL('./02-society.html', import.meta.url)),
        leadership: fileURLToPath(new URL('./03-leadership.html', import.meta.url)),
        team: fileURLToPath(new URL('./04-team.html', import.meta.url)),
        economy: fileURLToPath(new URL('./05-economy.html', import.meta.url)),
        lab: fileURLToPath(new URL('./06-lab.html', import.meta.url))
      }
    }
  }
});