/** Serves the docking examples, launches their documentation reader, and stops it when the dev server closes. */

import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const frameworkPackages = [
  'react',
  'react-dom',
  'vue',
  '@angular/common',
  '@angular/core',
  '@angular/compiler',
  '@angular/platform-browser',
];

export default defineConfig({
  base: './',
  plugins: [{
    name: 'docking-docs',
    configureServer(server) {
      const docs = spawn(process.execPath, [
        fileURLToPath(new URL('./node_modules/@fae-suite/docs/bin/docs.mjs', import.meta.url)),
        'dev', fileURLToPath(new URL('./catalog', import.meta.url)), '--port', '5187',
      ], { stdio: 'inherit', windowsHide: true });
      const stop = () => docs.kill();
      server.httpServer?.once('close', () => {
        process.off('exit', stop);
        stop();
      });
      process.once('exit', stop);
    },
  }],
  server: {
    port: 5186,
    proxy: { '/docking/': 'http://127.0.0.1:5187' },
    watch: { ignored: ['**/catalog/dist', '**/catalog/dist/**'] },
  },
  preview: { port: 5186 },
  optimizeDeps: {
    include: [...frameworkPackages, 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime'],
    exclude: ['@fae-suite/ui/dom'],
  },
  resolve: { dedupe: [...frameworkPackages, '@fae-suite/core', '@fae-suite/ui'] },
  build: {
    rollupOptions: {
      input: {
        index: fileURLToPath(new URL('./index.html', import.meta.url)),
        playground: fileURLToPath(new URL('./playground.html', import.meta.url)),
        components: fileURLToPath(new URL('./components.html', import.meta.url)),
        layouts: fileURLToPath(new URL('./layouts.html', import.meta.url)),
        sequencer: fileURLToPath(new URL('./sequencer.html', import.meta.url)),
      },
    },
  },
});
