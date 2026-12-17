/** Shows media with click and load handling in a working example. */

import { single } from './single.mjs';
import { galleryStyles } from './code-block-sample.mjs';

export const media = {
  'type-table': single('TypeTable', `
const rows = [
  { property: 'title', type: 'string', required: true, description: 'Heading displayed above the panel.' },
  { property: 'placement', type: "'start' | 'end'", defaultValue: "'end'", description: 'Edge where the panel opens.' },
  { property: 'open', type: 'boolean', defaultValue: 'false', description: 'Controls panel visibility.' },
  { property: 'onOpenChange', type: '(open: boolean) => void', description: 'Called when the user opens or closes the panel.' },
];
return () => {
  return { settings: { rows, globalFilter: readProps().globalFilter, ariaLabel: 'Panel properties' } };
};`),
  'image-cropper': single('ImageCropper', `
let result = '';
return () => ({
  result,
  settings: {
    src: '/photos/lake-braies.jpg',
    alt: 'Lake Braies and the surrounding mountains, photographed by Nadin Romanova',
    ...readProps(),
    onChange(region: CropRegion) {
      const percent = (value: number) => Math.round(value * 100) + '%';
      result = percent(region.width) + ' wide × ' + percent(region.height) + ' tall';
      refresh();
    },
  },
});`, { output: true, imports: "import type { CropRegion } from '@fae-suite/ui';" }),
  'image-comparison': single('ImageComparison', `
let selected: number | undefined, previous: ExampleProps['value'] | undefined;
let committed: number | undefined;
return () => {
  const p = readProps();
  if (previous !== p.value) {
    previous = p.value;
    selected = p.value === 'auto' ? undefined : p.value;
    committed = undefined;
  }
  const settings: ImageComparisonSettings = {
    before: { src: p.beforeSrc, alt: 'Lake Braies and the Dolomites in monochrome', srcSet: p.beforeSrcSet || undefined, sizes: p.sizes || undefined, fallbackSrc: p.beforeFallback || undefined },
    after: { src: p.afterSrc, alt: 'Lake Braies and the Dolomites in color', srcSet: p.afterSrcSet || undefined, sizes: p.sizes || undefined, fallbackSrc: p.afterFallback || undefined },
    beforeLabel: 'Monochrome', afterLabel: 'Color', ariaLabel: 'Compare lake photo treatments',
    defaultValue: 55, value: selected, step: p.step, orientation: p.orientation, interaction: p.interaction,
    aspectRatio: p.aspectRatio || undefined, fit: p.fit, loading: p.loading,
    framed: p.framed, elevation: p.elevation, animate: p.animate, animateOnMount: p.animateOnMount, disabled: p.disabled,
    className: p.beforeSrc === '/photos/lake-braies.jpg' && !p.beforeSrcSet ? 'comparison-lake-sample' : undefined,
    onChange(value) {
      if (selected === undefined) return;
      selected = value;
      refresh();
    },
    onChangeEnd(value) {
      committed = value;
      refresh();
    },
  };
  return { settings, result: committed === undefined ? '' : 'Divider set to ' + committed + '%' };
};`, { output: true, imports: "import type { ImageComparisonSettings } from '@fae-suite/ui';" }),

  image: single('Image', `
let open: boolean | undefined, index: number | undefined, result = '';
let previousOpen: ExampleProps['open'] | undefined, previousIndex: ExampleProps['current'] | undefined;
const mountToolbar: NonNullable<ImagePreviewSettings['mountToolbar']> = (host, _, actions) => {
  const button = host.ownerDocument.createElement('button');
  button.type = 'button';
  button.className = 'ui-standard-button';
  button.textContent = 'Rotate';
  button.onclick = actions.rotateRight;
  host.append(button);
  return () => button.remove();
};
return () => {
  const p = readProps();
  if (p.open !== previousOpen) { previousOpen = p.open; open = p.open === 'auto' ? undefined : p.open === 'open'; }
  if (p.current !== previousIndex) { previousIndex = p.current; index = p.current === 'auto' ? undefined : p.current; }
  const photo = { src: p.src, alt: 'Lake Braies in the Dolomites', caption: 'Lake Braies · Nadin Romanova', previewSrc: p.previewSrc || undefined, fallbackSrc: p.fallbackSrc || undefined };
  const settings: ImageSettings = {
    ...photo, width: p.width, height: p.height || undefined, loading: p.loading,
    placeholderSrc: p.placeholderSrc || undefined,
    progress: p.progress === 'percent' ? p.percent : p.progress === 'indeterminate',
    cover: p.cover && { placement: p.placement },
    preview: p.preview && {
      items: [photo, { src: '/photos/alpine-lake.jpg', alt: 'Snow-covered peaks above an alpine lake', caption: 'Alpine lake · Nathan Steele' }],
      open, current: index, initialIndex: p.initialIndex, animate: p.animate, wheel: p.wheel, movable: p.movable,
      minScale: p.minScale, maxScale: p.maxScale, scaleStep: p.scaleStep,
      mask: p.mask ? { blur: p.blur, closable: p.closable } : false, toolbar: p.toolbar === 'hidden' ? false : p.toolbar,
      download: p.download,
      formatCount: p.formatCount ? (current, total) => 'Photo ' + current + ' of ' + total : undefined,
      mountToolbar: p.toolbar === 'custom' ? mountToolbar : undefined,
      onOpenChange(value) {
        if (open !== undefined) open = value;
        result = value ? 'Preview opened' : 'Preview closed';
        refresh();
      },
      onChange(next) {
        if (index !== undefined) index = next;
        result = 'Photo ' + (next + 1);
        refresh();
      },
    },
  };
  return { settings, result };
};`, { output: true, imports: "import type { ImageSettings, ImagePreviewSettings } from '@fae-suite/ui';" }),

  'code-block': single('CodeBlock', `
let selected: string | undefined, previousControl: string | undefined;
let selectedGroup: string | undefined, previousGroupControl: string | undefined;
let previousMarkup: string | undefined;
let preview: CodeBlockSettings['preview'];
const stylesheet = ${JSON.stringify(galleryStyles)};
function renderGallery(markup: string): NonNullable<Exclude<CodeBlockSettings['preview'], false>> {
  return host => {
    const doc = host.ownerDocument;
    const frame = doc.createElement('iframe');
    frame.title = 'Rendered gallery';
    frame.className = 'gallery-example-frame';
    frame.setAttribute('sandbox', 'allow-same-origin');
    const origin = new URL(doc.baseURI).origin;
    const policy = "default-src 'none'; style-src 'unsafe-inline'; img-src " + origin + " data:; base-uri 'none'; form-action 'none'";
    const body = markup.replace('<link rel="stylesheet" href="gallery.css">', '');
    const layout = 'html,body,[data-gallery-scroll],[data-gallery-viewport]{block-size:100%;margin:0}' +
      'html,body{overflow:hidden}[data-gallery-scroll]{position:relative}[data-gallery-viewport]{overflow:auto}';
    frame.srcdoc = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<meta http-equiv="Content-Security-Policy" content="' + policy + '"><style>' + scrollStyles + stylesheet + layout + '</style>' +
      '<div data-gallery-scroll><div data-gallery-viewport class="ui-scroll-viewport" tabindex="0">' + body + '</div></div>';
    let stopScroll: (() => void) | undefined;
    frame.onload = () => {
      stopScroll?.();
      stopScroll = undefined;
      const scroll = frame.contentDocument?.querySelector<HTMLElement>('[data-gallery-scroll]');
      const viewport = scroll?.querySelector<HTMLElement>('[data-gallery-viewport]');
      if (!scroll || !viewport) return;
      const syncTheme = () => {
        const theme = doc.defaultView!.getComputedStyle(host);
        const root = scroll.ownerDocument.documentElement;
        root.style.colorScheme = theme.colorScheme;
        for (const key of ['--scrollbar-thumb', '--scrollbar-width', '--scrollbar-thumb-opacity', '--scrollbar-fade-duration',
          '--surface-primary', '--surface-secondary', '--text-primary', '--text-secondary', '--border-color', '--accent-color',
          '--corner-radius', '--space-8', '--font-size', '--font-family-base', '--line-height-body', '--line-height-tight',
          '--preview-gallery-width', '--preview-photo-width', '--border-width', '--focus-ring-width']) {
          root.style.setProperty(key, theme.getPropertyValue(key));
        }
      };
      syncTheme();
      const observer = new MutationObserver(syncTheme);
      observer.observe(doc.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
      const detach = attachScrollArea(scroll, viewport, { observeContent: true });
      stopScroll = () => { observer.disconnect(); detach(); };
    };
    host.append(frame);
    return () => {
      frame.onload = null;
      stopScroll?.();
      frame.remove();
    };
  };
}
function sampleTokens(code: string): CodeTokens {
  const name = 'figure';
  let annotated = false;
  return code.split(/\\r?\\n/).map(line => {
    const index = annotated ? -1 : line.indexOf('<figure') + 1;
    if (index <= 0) return [{ content: line }];
    annotated = true;
    return [
      { content: line.slice(0, index) },
      { content: name, color: 'var(--accent-color)', hint: 'Groups an image with its caption and related details.' },
      { content: line.slice(index + name.length) },
    ];
  });
}
return () => {
  const p = readProps();
  if (p.code !== previousMarkup) {
    previousMarkup = p.code;
    preview = renderGallery(p.code);
  }
  if (previousControl !== p.activeFile) {
    previousControl = p.activeFile;
    selected = p.activeFile === 'auto' ? undefined : p.activeFile;
  }
  if (previousGroupControl !== p.activeGroup) {
    previousGroupControl = p.activeGroup;
    selectedGroup = p.activeGroup === 'auto' ? undefined : p.activeGroup;
  }
  const source = { code: p.code, language: p.language, copyText: p.copyText || undefined,
    tokens: p.tokens ? sampleTokens(p.code) : undefined,
    marks: [{ line: p.markLine, highlight: p.emphasis, focus: p.focus, words: p.words ? [p.words] : [],
      diff: p.diff === 'none' ? undefined : p.diff, prompt: p.prompt || undefined }],
  };
  const files = [
    { name: 'gallery.html', ...source },
    { name: 'gallery.css', language: 'css', code: stylesheet },
  ];
  const settings: CodeBlockSettings = {
    ...source, files,
    fileGroups: p.fileGroups ? [
      { value: 'typescript', label: 'TypeScript', files: [
        ...files,
        { name: 'gallery.ts', code: "import markup from './gallery.html?raw';\\nimport styles from './gallery.css?inline';\\n\\nexport function mountGallery(host: HTMLElement) {\\n  const source = markup.replace('<link rel=\\"stylesheet\\" href=\\"gallery.css\\">', '');\\n  const frame = host.ownerDocument.createElement('iframe');\\n  frame.title = 'Lakes of the Alps';\\n  frame.setAttribute('sandbox', '');\\n  frame.srcdoc = '<style>' + styles + '</style>' + source;\\n  host.append(frame);\\n  return () => frame.remove();\\n}" },
      ] },
      { value: 'react', label: 'React', defaultFile: p.defaultFile === 'gallery.css' ? p.defaultFile : 'Gallery.tsx', files: [
        { name: 'Gallery.tsx', code: "import markup from './gallery.html?raw';\\nimport styles from './gallery.css?inline';\\n\\nexport function Gallery() {\\n  const source = markup.replace('<link rel=\\"stylesheet\\" href=\\"gallery.css\\">', '');\\n  return <iframe title=\\"Lakes of the Alps\\" sandbox=\\"\\" srcDoc={'<style>' + styles + '</style>' + source} />;\\n}" },
        ...files,
      ] },
    ] : undefined,
    defaultGroup: p.defaultGroup, activeGroup: selectedGroup,
    onGroupChange(value) {
      if (p.activeGroup === 'auto') return;
      selectedGroup = value;
      refresh();
    },
    fileSelector: p.fileSelector, defaultFile: p.defaultFile,
    activeFile: selected, copy: p.copy, lineNumbers: p.lineNumbers && p.start,
    wrap: p.wrap, maxHeight: p.maxHeight, collapseAfter: p.collapseAfter || undefined,
    highlight: p.highlight === 'off' ? false : p.highlight === 'custom' ? sampleTokens : undefined,
    preview, previewPlacement: p.previewPlacement,
    onFileChange(name) {
      if (p.activeFile === 'auto') return;
      selected = name;
      refresh();
    },
  };
  return { settings };
};`, { imports: "import { attachScrollArea, type CodeBlockSettings, type CodeTokens } from '@fae-suite/ui';\nimport scrollStyles from '@fae-suite/ui/scroll-area.css?inline';" }),
};

