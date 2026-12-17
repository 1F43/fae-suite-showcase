/** Serves the built showcase for local preview and browser checks. */

import { preview } from 'vite';

const server = await preview({
  configFile: false,
  base: process.env.SITE_BASE || '/',
  root: import.meta.dirname,
  appType: 'mpa',
  preview: { host: '127.0.0.1', port: 4400 },
});
server.printUrls();
