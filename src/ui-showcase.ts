/** Mounts the component catalog and connects the product and component navigation. */

import { createActionButton, createCard, createConfirmationDialog, createImageComparison, createLink, createMenu,
  createTextField, createTextInputDialog } from '@fae-suite/ui';
import { palette } from './gallery/controls';
import { tree } from './gallery/tree';
import { mount as schedule } from './gallery/release';
import { mount as environment } from './release-preview';

function naming(host: HTMLElement) {
  host.innerHTML = '<div class="widget"><strong>Text field &amp; dialogs</strong><div data-name></div><div class="sample-heading"><div data-rename></div><div data-clear></div></div></div>';
  let value = 'Component library';
  let dialog: { dispose(): void } | undefined;
  const settings = () => ({ label: 'Collection name', value, onChange(next: string) { value = next; field.update(settings()); } });
  const field = createTextField(host.querySelector('[data-name]')!, settings());
  function setName(next: string) { value = next; field.update(settings()); }
  const rename = createActionButton(host.querySelector('[data-rename]')!, {
    kind: 'standard', content: 'Rename', onClick() {
      dialog?.dispose();
      dialog = createTextInputDialog(host, {
        title: 'Rename collection', message: 'Enter the name readers will see.', value, inputLabel: 'New collection name',
        confirmText: 'Save name', onConfirm: setName,
      });
    },
  });
  const clear = createActionButton(host.querySelector('[data-clear]')!, {
    kind: 'standard', content: 'Clear name', onClick() {
      dialog?.dispose();
      dialog = createConfirmationDialog(host, {
        title: 'Clear collection name?', message: 'The name field will be cleared.', confirmText: 'Clear name', onConfirm() { setName(''); },
      });
    },
  });
  return () => { dialog?.dispose(); field.dispose(); rename.dispose(); clear.dispose(); };
}

function comparison(host: HTMLElement) {
  const heading = host.appendChild(document.createElement('strong'));
  heading.textContent = 'Image comparison';
  const stage = host.appendChild(document.createElement('div'));
  const image = new Image();
  const source = import.meta.env.BASE_URL + 'ui/photos/alpine-lake.jpg';
  let disposed = false;
  let url: string | undefined;
  let stop: (() => void) | undefined;
  image.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.filter = 'grayscale(1)';
    context.drawImage(image, 0, 0);
    canvas.toBlob(blob => {
      if (disposed) return;
      if (blob) url = URL.createObjectURL(blob);
      stop = createImageComparison(stage, {
        ariaLabel: 'Compare monochrome and color', aspectRatio: '4 / 3', framed: false,
        before: { src: url ?? canvas.toDataURL('image/jpeg'), alt: 'Alpine lake in monochrome' }, beforeLabel: 'Monochrome',
        after: { src: source, alt: 'Alpine lake in color' }, afterLabel: 'Color',
      }).dispose;
    }, 'image/jpeg');
  };
  const observer = new IntersectionObserver(entries => {
    if (disposed || !entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    image.src = source;
  }, { rootMargin: '128px' });
  observer.observe(stage);
  return () => {
    disposed = true;
    observer.disconnect();
    image.onload = null;
    stop?.();
    if (url) URL.revokeObjectURL(url);
  };
}

function menuExample(host: HTMLElement) {
  host.innerHTML = '<div class="widget"><strong>Action menu</strong><div class="sample-heading"><div></div><output>List view</output></div></div>';
  const status = host.querySelector('output')!;
  const menu = createMenu(host.querySelector('.sample-heading > div')!, {
    label: 'Change view',
    items: ['List', 'Board', 'Timeline'].map(label => ({ label, action() { status.textContent = label + ' view'; } })),
  });
  return menu.dispose;
}

const columns = [
  [{ mount: environment, href: 'combo-box', label: 'Combo box' },
    { mount: menuExample, href: 'menu', label: 'Menu' },
    { mount: naming, href: 'text-input-dialog', label: 'Text input dialog' }],
  [{ mount: comparison, href: 'image-comparison', label: 'Image comparison' },
    { mount: palette, href: 'colors', label: 'Color picker' }],
  [{ mount: tree, href: 'tree', label: 'Check tree' },
    { mount: schedule, href: 'temporal-picker', label: 'Date picker' }],
];

export function mount(host: HTMLElement) {
  const stops: (() => void)[] = [];
  for (const column of columns) {
    const stack = host.appendChild(document.createElement('div'));
    stack.className = 'ui-showcase-stack';
    for (const example of column) {
      const body = document.createElement('div');
      body.className = 'ui-showcase-card';
      const stage = body.appendChild(document.createElement('div'));
      const footer = body.appendChild(document.createElement('div'));
      footer.className = 'ui-showcase-card-link';
      const card = createCard(stack, { content: body });
      const stop = example.mount(stage);
      const link = createLink(footer, { href: import.meta.env.BASE_URL + 'ui/' + example.href + '/',
        label: example.label + ' docs', variant: 'quiet', underline: 'hover' });
      stops.push(() => { stop(); link.dispose(); card.dispose(); });
    }
  }
  return () => { stops.forEach(stop => stop()); host.replaceChildren(); };
}
