/** Defines pages fields for headings, sections, and path. */

import {
  compile, render, escapeHtml as escape, buildSearchIndex, sectionMarkup, type ReaderPage, type SearchSection,
} from '@fae-suite/docs/server';
import docking from './docking/catalog/docs.config';
import charts from './charts/docs.config';
import { examples, componentId, componentGuideId, componentGuides, type Example } from './src/catalog';
import { packageGuides } from './src/packageGuides';
import { libraryGuides } from './src/libraryGuides';
import { guideRecipes } from './src/guideRecipes';
import { componentSettings, publicTypeNotes } from './src/componentSettings';
import { troubleshooting, usage } from './usage';
import { related } from './src/relatedComponents';
import { guideSources } from './guideSources';
import { managers, terminalCommands } from './src/install';
import { libraryNames } from './src/products';
export { componentSettings, publicTypeNotes, examples };
export { iconButtonPages, componentGuideRedirects } from './src/catalog';
export { compile };
export { renderLanding } from './landing';

type Page = ReaderPage & { examples: Set<string>, sections: SearchSection[] };
function terminal(source: string) {
  const commands = managers.map(manager =>
    '<dt>' + manager.name + '</dt><dd><code>' + escape(terminalCommands(source, manager)) + '</code></dd>');
  const packages = /^npm install (.+)$/.exec(source)?.[1];
  const attribute = packages ? ' data-packages="' + escape(packages) + '"' : '';
  return '<div class="install" data-example="install"' + attribute + '><dl>' + commands.join('') + '</dl></div>';
}

function customPage(route: string, title: string, description: string, label: string): Page {
  const id = route.split('/').at(-2) || 'index';
  return { id, route, title, meta: { description }, group: { id: label, label, collapsed: false },
    headings: [], examples: new Set(), html: '',
    sections: [{ page: title, title, url: route, path: [], text: description, code: '' }] };
}

function componentRoute(id: string) {
  const key = componentId(id);
  const item = examples.find(example => example.id === key);
  if (!item) throw Error('Unknown component ' + key);
  const page = componentGuideId(key);
  return '/' + (item.pkg === 'grid' ? 'grid' : 'ui') + '/' + page + '/' + (page === key ? '' : '#' + key);
}

function uiGuides() {
  return libraryGuides.map(guide => {
    const intro = guide.id === 'introduction';
    const route = intro ? '/ui/' : '/ui/' + guide.id + '/';
    const page = customPage(route, intro ? 'UI' : guide.title,
      guide.id === 'releases' ? 'Changes to components and interaction behavior.' : guide.summary, guide.group);
    const entries = [...guide.sections, ...(guideRecipes[guide.id] ?? [])];
    if (intro) page.html = '<p><a href="/ui/getting-started/">Install UI</a> or start with a <a href="/ui/combo-box/">searchable combo box</a>, <a href="/ui/form/">form</a> or <a href="/ui/dialog/">dialog</a>. See <a href="/core/">Core</a> for shared state and browser primitives.</p>';
    for (const entry of entries) {
      const id = entry.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const text = entry.title === 'Distribution' ? 'Use the package entry point for your adapter. Update related library versions together when changing your lockfile.' :
        entry.text.replace('The local showcase is built from the workspace packages. ', '');
      page.headings.push({ id, title: entry.title, level: 2 });
      page.sections.push({ page: page.title, title: entry.title, url: route + '#' + id, path: [], text, code: entry.code ?? '' });
      page.html += sectionMarkup({ ...entry, text, links: entry.links?.map(([name, href]) =>
        [name, href.startsWith('#') ? componentRoute(href.slice(1)) : href]) }, id);
    }
    return page;
  });
}

function componentExample(page: Page, item: Example, secondary: boolean) {
  const prefix = secondary ? item.id + '-' : '';
  if (secondary) {
    page.headings.push({ id: item.id, title: item.title, level: 2 });
    page.sections.push({ page: page.title, title: item.title, url: page.route + '#' + item.id,
      path: [], text: item.description, code: item.api });
    page.html += `<h2 id="${item.id}">${escape(item.title)}</h2><p>${escape(item.description)}</p>`;
  }
  const settings = componentSettings[item.id as keyof typeof componentSettings] ?? [];
  const notes = publicTypeNotes[item.id as keyof typeof publicTypeNotes] ?? {};
  const properties = [
    ...Object.entries(notes).map(([name, note]) => [name, note[0]]),
    ...settings.map(([name, , description]) => [name, description]),
  ];
  const packageName = item.pkg === 'grid' ? '@fae-suite/grid' : '@fae-suite/ui';
  if (!secondary) page.sections[0].code = item.api + ' ' + packageName;
  const tip = typeof item.tip === 'string' ? item.tip : item.tip({});
  page.sections.push({ page: page.title, title: item.title + ' interaction', url: page.route + '#' + prefix + 'interaction', path: [], text: tip, code: '' });
  page.sections.push({ page: page.title, title: item.title + ' API', url: page.route + '#' + prefix + 'api-reference', path: [],
    text: properties.map(([name, desc]) => name + ' — ' + desc).join(' '),
    code: properties.map(([name]) => name).join(' ') });
  page.headings.push(...['Preview', 'Interaction', 'API reference', 'Integration'].map(title =>
    ({ id: prefix + title.toLowerCase().replace(' ', '-'), title, level: secondary ? 3 : 2 })));
  const link = item.pkg === 'grid' ? '/grid/' : '/ui/getting-started/';
  const api = item.api;
  const guidance = usage[item.id];
  if (!guidance) throw Error('Missing integration notes for ' + item.id);
  const checks = troubleshooting[item.id];
  if (!checks) throw Error('Missing troubleshooting for ' + item.id);
  page.sections.push({ page: page.title, title: item.title + ' integration', url: page.route + '#' + prefix + 'integration', path: [], text: guidance, code: api });
  page.headings.push({ id: prefix + 'troubleshooting', title: 'Troubleshooting', level: secondary ? 3 : 2 });
  page.sections.push({ page: page.title, title: item.title + ' troubleshooting', url: page.route + '#' + prefix + 'troubleshooting',
    path: [], text: checks, code: '' });
  const terms = new Set(properties.flatMap(([name]) => name.match(/[a-zA-Z_$][\w$]*/g) ?? []));
  const asProse = (value: string) => escape(value).replace(/\b[a-zA-Z_$][\w$]*\b/g, term =>
    terms.has(term) ? '<code>' + term + '</code>' : term);
  const heading = secondary ? 'h3' : 'h2';
  const documentExport = item.id === 'data-grid'
    ? '<p>The example enables PDF and Excel in its header menu. Install the optional libraries below to run the source as shown. The <a href="/grid/layout/">export guide</a> explains how to enable one format at a time.</p>' + terminal('npm install jspdf fflate')
    : '';
  page.html += `<div class="live-example" data-example="component" data-component-id="${item.id}" id="${prefix}preview">
    <div class="reference-fallback">
      <${heading} id="${prefix}interaction">Interaction</${heading}><p>${escape(tip)}</p>
      <${heading} id="${prefix}api-reference">API reference</${heading}><code>${escape(item.api)}</code>
      <dl>${properties.map(([name, desc]) => '<dt><code>' + escape(name) + '</code></dt><dd>' + escape(desc) + '</dd>').join('')}</dl>
    </div></div>
    <${heading} id="${prefix}integration">Integration</${heading}>
    <p>${asProse(guidance)}</p>
    <p><a href="${link}">Install ${packageName}</a>. The <a href="#${prefix}preview">example</a> includes the source, entry point, and markup for its selected framework. <a href="/ui/frameworks/#run-an-example">Run the files together</a>, or use the component module and its imports in your app.</p>${documentExport}`;
  if (['image', 'image-cropper', 'image-comparison'].includes(item.id))
    page.html += '<p>Save the <a href="/ui/photos/lake-braies.jpg" download>lake photo</a>, <a href="/ui/photos/lake-placeholder.jpg" download>placeholder</a> and <a href="/ui/photos/alpine-lake.jpg" download>comparison photo</a> under <code>public/ui/photos/</code> in your app, or replace the image URLs. Keep each preview and its full-size image at the same aspect ratio.</p>';
  if (item.id === 'resize')
    page.html += '<p>Use the <code>@fae-suite/ui/splitter</code> entry point for the DOM factory. If your bundler skips browser styles, import <code>@fae-suite/ui/splitter.css</code>. See <a href="/docking/splitter/">how to bind a resize ratio</a>.</p>';
  if (item.pkg === 'grid') page.html += item.id === 'data-grid'
    ? '<p>Continue with <a href="/grid/columns/">columns and editors</a> or <a href="/grid/data/">remote data</a>.</p>'
    : '<p>Learn how to <a href="/grid/schema/">write a schema and use custom editors</a>.</p>';
  page.html += `<${heading} id="${prefix}troubleshooting">Troubleshooting</${heading}><p>${asProse(checks)}</p>`;
}

function components(grid: boolean) {
  return examples.filter(item => (item.pkg === 'grid') === grid && componentGuideId(item.id) === item.id)
    .sort((a, b) => a.group.localeCompare(b.group) || a.title.localeCompare(b.title))
    .map(primary => {
      const guide = componentGuides[primary.id as keyof typeof componentGuides];
      const page = customPage(componentRoute(primary.id), guide?.title ?? primary.title, guide?.summary ?? primary.description,
        grid ? 'Components' : primary.group);
      const siblings = (guide?.variants ?? []).map(id => examples.find(item => item.id === id)!);
      componentExample(page, primary, false);
      for (const item of siblings) componentExample(page, item, true);
      const links = [...new Map([primary, ...siblings].flatMap(item => related(item.id))
        .filter(other => componentGuideId(other.id) !== primary.id)
        .map(other => [other.id, other])).values()].map(other =>
        `<a href="${componentRoute(other.id)}">${escape(other.title)}</a>`);
      if (links.length) {
        page.headings.push({ id: 'related', title: 'Related components', level: 2 });
        page.html += '<h2 id="related">Related components</h2><div class="related-controls">' + links.join('') + '</div>';
      }
      return page;
    });
}

export const titles = libraryNames;
export const manualTitles = { ...titles, core: 'Core' } as const;

export async function generate(path: (file: string) => string, product: keyof typeof manualTitles, siteBase: string) {
  const base = '/' + product + '/';
  const readerBase = siteBase + product + '/';
  const title = manualTitles[product];
  const previews: Record<string, string> = {};
  const headerLinks: { label: string; href: string }[] = [];
  async function catalog(dir: string, config: typeof charts) {
    for (const [id, file] of Object.entries(config.examples ?? {})) previews[id] = path(dir + '/' + file);
    return compile(path(dir), config);
  }
  async function manual(): Promise<Page[]> {
    switch (product) {
      case 'ui': {
        const guides = uiGuides();
        const extra = await catalog('ui', { base, navigation: ['index', 'getting-started', 'frameworks', 'theme'] });
        extra[0].id = 'first-component';
        extra[0].route = base + 'first-component/';
        for (const section of extra[0].sections) section.url = section.url.replace(base, extra[0].route);
        for (const page of extra) page.group = guides[0].group;
        previews.component = path('src/component.ts');
        previews.theme = path('./src/themeWorkbench.ts');
        return [guides[0], extra[1], extra[0], ...extra.slice(2), ...guides.slice(1), ...components(false)];
      }
      case 'grid': {
        const pages = await catalog('grid', { base, examples: { 'view-source': '../src/viewSource.ts' }, navigation: [
          { label: 'Get started', pages: ['index'] },
          { label: 'Data grid guides', pages: ['columns', 'data', 'layout'] },
          { label: 'Property grid guides', pages: ['schema'] },
        ] });
        previews.component = path('src/component.ts');
        return [pages[0], ...components(true), ...pages.slice(1)];
      }
      case 'docs': {
        return catalog('docs', {
          base,
          examples: {
            'filter-preview': 'examples/preview.ts',
            'reading-width': 'examples/width.ts',
            'view-source': '../src/viewSource.ts',
            'article-source': 'examples/article.ts',
            'steps': 'examples/steps.ts',
            'timer': 'pocket-timer/timer-example.ts',
            'code-block': 'pocket-timer/code-block.ts',
            'preview-source': 'preview-source.ts',
          },
          navigation: [
            { label: 'Get started', pages: ['index', 'authoring', 'navigation', 'search'] },
            { label: 'Interactive examples', pages: ['examples', 'frameworks', 'previews'] },
            { label: 'Reference', pages: ['configuration', 'theming', 'catalog', 'publishing', 'troubleshooting'] },
          ],
        });
      }
      case 'docking': {
        const pages = await catalog('./docking/catalog', docking);
        headerLinks.unshift({ label: 'Playground', href: base + 'playground.html' });
        pages[0].html = pages[0].html.replace('/playground.html', base + 'playground.html');
        return pages;
      }
      case 'charts': return catalog('./charts', charts);
      case 'core': return catalog('core', { base, navigation: ['index'], examples: { state: 'page-size.ts' } });
    }
  }
  const space = await manual();
  space[0].title = title;
  const guides = guideSources(product, path);
  previews['view-source'] = previews['guide-files'] = path('src/viewSource.ts');
  const details = packageGuides[product];
  if (details) {
    const guide = customPage(base + 'package/', 'Imports and SSR',
      'Choose which parts of ' + title + ' to load, what to render on the server and how to control styles and motion.',
      space[0].group.label);
    guide.group = space[0].group;
    const parts = [
      { title: 'Choose an entry point', text: details.imports + ' A leading @ identifies an npm scope. A local @/ shortcut requires an alias in your project. Installing downloads the package. Your bundler can remove unused JavaScript exports, but imported styles stay in the browser bundle.' },
      { title: 'Server rendering', text: details.server },
      { title: 'Styles', text: details.styles },
      { title: 'Optional motion', text: 'Set animation-enabled="false" on the document element for the whole page or on a host for just that component. A nested host can opt in with animation-enabled="true". The operating system’s reduced motion preference takes priority. Set the attribute before mounting.' +
        (product === 'charts' ? ' Refresh cached chart themes after changing this setting.' : '') },
      { title: 'Verify the integration', text: details.check, links: [[...details.example] as [string, string]] },
    ];
    for (const [i, part] of parts.entries()) {
      const id = ['imports', 'server', 'styles', 'motion', 'verify'][i];
      guide.headings.push({ id, title: part.title, level: 2 });
      guide.sections.push({ page: guide.title, title: part.title, url: guide.route + '#' + id, path: [], text: part.text, code: '' });
      guide.html += sectionMarkup(part, id);
    }
    space.splice(1, 0, guide);
  }
  const pages = new Map<string, string>();
  const index: SearchSection[] = [];
  const logo = '/assets/' + product + '.svg';
  for (const page of space) {
    if (guides[page.id + ':typescript']) {
      if (!page.html.includes('<div data-docs-code-group>')) throw Error('Missing framework code on ' + page.route);
      page.html = page.html.replace('<div data-docs-code-group>',
        '<p>Copy all files for your framework into one folder. The file menu includes the entry point and page markup.</p><div data-example="guide-files">');
    }
    if (guides[page.id]) {
      const instructions = '<p>Choose your framework and copy all files from the file menu into the same folder. Use the supplied <code>index.html</code> and entry module in a project configured for that framework. In Angular, place the files under <code>src</code> and let the Angular builder load <code>main.ts</code>.</p>';
      if (page.html.includes('data-example="view-source"')) {
        page.html = page.html.replace(/<p>Choose your framework below\. Use .*?<\/p>/, '')
          .replace(/<div [^>]*data-example="view-source"/, match => instructions + match);
      } else {
        const example = instructions + '<div class="live-example" data-example="view-source"></div>';
        const place = { locale: 'locale', theming: 'reading-width', styling: 'theme' }[page.id];
        if (place) {
          const start = page.html.indexOf('data-example="' + place + '"');
          const end = page.html.indexOf('<h2', start);
          if (start === -1) throw Error('Missing ' + place + ' preview');
          page.html = end < 0 ? page.html + example : page.html.slice(0, end) + example + page.html.slice(end);
        } else page.html += example;
      }
    }
    page.html = page.html.replace(/<pre><code class="language-(?:sh|bash|shell)">(npm [^<]+)\n<\/code><\/pre>/g,
      (_, source) => terminal(source.replaceAll("&amp;", "&")));
    const html = render(page, space, { title, base: readerBase, headerLinks, logo }, false, new Set())
      .replace('></span></div></header>', '></span><a class="topbar-link ui-standard-button suite-back" href="/" aria-label="Back to suite">Back</a></div></header>')
      .replace('href="data:,"', 'href="' + logo + '"')
      .replace(title + ' · ' + title, title + ' · Documentation');
    if (pages.has(page.route)) throw Error('Duplicate route ' + page.route);
    pages.set(page.route, html);
    for (const section of page.sections) {
      index.push({ ...section, url: siteBase + section.url.slice(1), path: [page.group.label, ...section.path] });
    }
  }
  return { pages, search: buildSearchIndex(index), previews, guides, base: readerBase };
}
