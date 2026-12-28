import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';
import pkg from './package.json' with { type: 'json' };

// Dosadí do dist/sw.js jedinečné ID buildu a zoznam súborov hry na offline režim. Service worker sa tak zmení pri
// každom deployi, prehliadač ho preinštaluje a staré cache sa zmažú.
function serviceWorkerVersion() {
  let outDir = 'dist';
  return {
    name: 'kocky-sw-version',
    apply: 'build',
    configResolved(config) { outDir = config.build.outDir; },
    writeBundle() {
      const file = path.resolve(outDir, 'sw.js');
      if (!fs.existsSync(file)) return;
      const buildId = `${pkg.version}-${Date.now().toString(36)}`;
      const assets = fs.readdirSync(path.resolve(outDir, 'assets')).sort();
      const list = (re) => assets.filter((f) => re.test(f)).map((f) => JSON.stringify(`./assets/${f}`)).join(', ');
      fs.writeFileSync(file, fs.readFileSync(file, 'utf8')
        .replaceAll('__BUILD_ID__', buildId)
        .replace('/*__APP_FILES__*/', list(/\.(js|css)$/))
        .replace('/*__FONT_FILES__*/', list(/\.(woff2|mp3)$/)));
    },
  };
}

export default defineConfig({
  plugins: [react(), serviceWorkerVersion()],
  base: './',
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-lucide': ['lucide-react'],
          'vendor-firebase': ['firebase/app', 'firebase/auth', 'firebase/firestore'],
          'vendor-zustand': ['zustand'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.js'],
    include: ['src/**/*.test.{js,jsx}'],
  },
});
