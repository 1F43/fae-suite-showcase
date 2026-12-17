/** Defines library routes shared by the static landing pages and browser menus. */

export const navigation = {
  ui: { name: 'UI', start: 'getting-started' },
  grid: { name: 'Grid', start: '#install-and-size-the-host' },
  docking: { name: 'Docking', start: 'getting-started', playground: 'playground.html' },
  charts: { name: 'Charts', start: '#get-started' },
  docs: { name: 'Docs', start: '#create-a-manual' },
} as const;

export type Product = keyof typeof navigation;
export const ids = Object.keys(navigation) as Product[];
export function manual(id: Product, slug = '') {
  const base = import.meta.env?.BASE_URL ?? '/';
  return base + id + '/' + slug + (slug && !slug.startsWith('#') && !slug.endsWith('.html') ? '/' : '');
}
