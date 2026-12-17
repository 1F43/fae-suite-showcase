/** Provides landing for suite showcase. */

import { escapeHtml as escape, type Page } from '@fae-suite/docs/server';
import { products, libraryNames, manual, type Product } from './src/products';

const featured = ['ui', 'grid', 'docking', 'charts', 'docs'] as const;
const mark = (id: Product, lazy = false) => `<img class="product-mark" alt=""${lazy ? ' loading="lazy"' : ''} src="/assets/${id}.svg">`;
const link = (href: string, caption: string, current = false) =>
  `<a href="${href}"${current ? ' aria-current="page"' : ''}>${escape(caption)}</a>`;
const action = (href: string, caption: string, label = caption) =>
  `<div data-action="${escape(label)}">${link(href, caption)}</div>`;

const examples = {
  ui: {
    title: '90+ components, one theme',
    description: 'Build forms, menus and editors with components that share keyboard shortcuts, focus behavior and validation patterns.',
    hint: 'Set colors, spacing and motion once. The same theme carries through to dialogs, trees and toolbars.',
    label: 'UI component collection',
  },
  charts: {
    title: 'Live charts in 2D and 3D',
    description: 'Combine series, link axes across panes and stream new values as users pan and zoom.',
    hint: 'Choose from time series, financial charts, heatmaps, maps and interactive 3D surfaces.',
    label: 'Interactive charts',
  },
  grid: {
    title: 'Data Grid and Property Grid',
    description: 'Sort, filter and edit large datasets. Load rows on demand and keep important columns in view.',
    hint: 'Use Property Grid to organize object fields into categories with built-in or custom editors.',
    label: 'Data Grid and Property Grid',
  },
  docking: {
    title: 'Workspaces that adapt',
    description: 'Give users control over their workspace with resizable panes, tab groups, auto-hide rails and floating windows.',
    hint: 'Save and restore entire layouts, including panel positions and application state.',
    label: 'Docking workspace',
  },
  docs: {
    title: 'Searchable documentation',
    description: 'Publish a searchable manual with topic navigation, live examples and API reference.',
    hint: 'Readers can practice an interaction in the guide and then follow the link to its full reference.',
    label: 'Documentation reader',
  },
};

function articles(pages: Page[]) {
  return pages.map(page => `<article class="guide-page" data-guide="${escape(page.id)}"${page.id === 'index' ? '' : ' hidden'}><strong>${escape(page.title)}</strong>${page.html}</article>`).join('');
}

function library(id: keyof typeof examples, guidePage?: Page[]) {
  const name = products[id].name;
  const { title, description, hint, label } = examples[id];
  return `<section class="library feature-${id}" aria-labelledby="name-${id} title-${id}">
    <div class="library-head">
      <strong class="library-name" id="name-${id}">${mark(id, id !== 'ui')}${link('/products/' + id + '/', name)}</strong>
      <h2 id="title-${id}">${title}</h2>
      <p>${description}</p>
      <p id="hint-${id}">${hint}</p>
      ${action(manual(id), 'View docs', 'View docs for ' + name)}
    </div>
    <div data-gallery ${id === 'ui' ? '' : 'class="demo-frame gallery-frame"'}>
      <div class="gallery-demo gallery-${id}" data-demo="${id}" role="group" aria-label="${label}" aria-describedby="hint-${id}">${guidePage ? articles(guidePage) : ''}</div>
    </div>
  </section>`;
}

function home(guide?: Page[]) {
  return `<div class="hero-sky" aria-hidden="true"></div>
  <section class="welcome" aria-labelledby="hero-title">
    <div class="intro">
      <h1 id="hero-title" aria-label="Build web apps with UI components, charts, grids and dockable panels">
        Build web apps with
        <span class="headline-slot" aria-hidden="true"><span class="headline-feature">90+ components</span></span>
      </h1>
      <p>Free libraries for TypeScript, React, Vue, Angular and Web Components.</p>
    </div>
    <div class="welcome-actions">
      <div id="start">${link('/ui/getting-started/', 'Get started')}</div>
    </div>
  </section>
  <div id="libraries">
    ${library('ui')}${library('charts')}${library('grid')}
    ${library('docking')}${library('docs', guide)}
  </div>`;
}

function productOverview(id: Product, guide?: Page[]) {
  const product = products[id];
  const additional = {
    grid: ['Explore the component test matrix', 'Scroll through more than 10,000 sample checks across frameworks, browsers and themes. The mock server filters and sorts the full dataset before returning each page.'],
    docking: ['Move a tool between placements', 'Float the inspector, dock it again, or tuck it into an auto-hide rail.'],
    charts: ['Explore linked live series', 'Pan or zoom either pane while samples continue to arrive.'],
    docs: ['Look up a component option', 'Search the API reference by property, type or description.'],
  };
  const extra = id === 'ui' ? undefined : additional[id];
  return `<section class="overview" aria-labelledby="hero-title">
    <div class="overview-bar">
      <strong class="library-name">${mark(id)} ${libraryNames[id]}</strong>
      ${action(manual(id, product.start), 'Get started')}
    </div>
    <div class="intro">
      <h1 id="hero-title">${escape(product.title.replace(/\.$/, ''))}</h1>
      <p>${escape(product.description)}</p>
    </div>
  </section>
  <section class="product-detail${id === 'ui' ? ' ui-product-detail' : ''}" aria-label="${product.name} demonstration and guides">
    <figure class="example">
      <div${id === 'ui' ? '' : ' class="demo-frame"'}>
        <div class="sample-workspace demo-${id}" data-demo="${id}" role="group" aria-label="${escape(product.demo)}" aria-describedby="hint">${id === 'docs' && guide ? articles(guide) : ''}</div>
      </div>
      <figcaption id="hint">${escape(product.hint)}</figcaption>
    </figure>
    ${extra ? `<section class="product-example" aria-labelledby="additional-example">
      <div class="product-section-heading"><h2 id="additional-example">${escape(extra[0])}</h2><p>${escape(extra[1])}</p></div>
      <div class="demo-frame"><div class="additional-demo additional-${id}" data-demo="${id}" data-additional-demo></div></div>
    </section>` : ''}
    <section class="product-guides" aria-labelledby="guide-heading">
      <h2 id="guide-heading">Guides and examples</h2>
      <nav class="guide-rail" aria-label="${product.name} guides">
        ${product.links.map(([label, route, description, icon]) => `<div data-guide-card>
          <a class="guide" href="${escape(manual(id, route))}">
            <span class="guide-mark" aria-hidden="true" data-glyph="${icon}"></span>
            <div><strong>${escape(label)}</strong><p>${escape(description)}</p></div>
          </a>
        </div>`).join('')}
      </nav>
    </section>
  </section>`;
}

export function renderLanding(template: string, product?: Product, guide?: Page[]) {
  const navigation = (ids: readonly Product[]) => ids.map(id =>
    link('/products/' + id + '/', products[id].name, id === product)).join('');
  const shell = template
    .replace('<div class="libraries"></div>', '<div class="libraries">' + navigation(featured) + '</div>')
    .replace('<main id="main" class="suite-home"></main>', `<main id="main" class="suite-home">
      ${product ? productOverview(product, guide) : home(guide)}
      </main><footer class="site-footer"><nav aria-label="All libraries">${navigation(featured)}</nav></footer>`);
  if (!product) return shell;

  const item = products[product];
  return shell
    .replace('<body>', `<body data-product="${product}">`)
    .replace(/<meta name="description" [^>]+>/, `<meta name="description" content="${escape(item.description)}">`)
    .replace(/<title>[^<]+<\/title>/, `<title>${escape(libraryNames[product])}</title>`)
    .replace(/<link rel="icon" [^>]+>/, `<link rel="icon" href="/assets/${product}.svg">`);
}
