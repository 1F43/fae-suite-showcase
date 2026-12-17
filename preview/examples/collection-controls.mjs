/** Shows collection components with load more and click handling in a working example. */

import { each, html, text, ui } from '../markup.mjs';
import { single } from './single.mjs';
import { fileTree } from './file-tree.mjs';

const tabPreview = (name, list) => each('settings', list,
  html('section', {}, html('h2', {}, text('settings.ariaLabel')), ui(name, 'settings')), 'settings.appearance');

export const collectionControls = {
  'file-tree': fileTree,
  autocomplete: single('Autocomplete', `const choices = [
  { value: 'design', label: 'Design systems', group: 'Design' },
  { value: 'research', label: 'Research', group: 'Design' },
  { value: 'platform', label: 'Platform engineering', group: 'Engineering' },
  { value: 'quality', label: 'Quality engineering', group: 'Engineering' },
  { value: 'archived', label: 'Archived team', group: 'Engineering', disabled: true },
  ...Array.from({ length: 450 }, (_, index) => ({
    value: 'engineering-' + index, label: 'Engineering team ' + (index + 1), group: 'Engineering',
  })),
];
let result = '';
let inputValue = '';
let page = 1;
let matches = choices;
let items = choices.slice(0, 150);
let loading = false;
let request = 0;
function load(value: string, nextPage: number) {
  const id = ++request;
  inputValue = value;
  page = nextPage;
  loading = true;
  refresh();
  Promise.resolve().then(() => {
    if (id !== request) return;
    matches = choices.filter(item => item.label.toLowerCase().includes(value.toLowerCase()));
    items = matches.slice(0, page * 150);
    loading = false;
    result = items.length + ' of ' + matches.length + ' matches loaded';
    refresh();
  });
}
const loadMore = () => load(inputValue, page + 1);
return () => {
  const props = readProps();
  return { result,
    settings: { ...props, label: 'Team', items, inputValue, filter: false as const,
    loading: props.loading || loading, onLoadMore: items.length < matches.length ? loadMore : undefined,
    onInputChange(value: string) { load(value, 1); },
    errorMessage: props.invalid ? 'Choose an active team.' : undefined,
    onSelect(item: { label: string }) { inputValue = item.label; result = ''; refresh(); } } };
};`, { wide: true, output: true }),
  'checkbox-group': single('CheckboxGroup', `const options = [
  { value: 'mentions', label: 'Mentions' },
  { value: 'reviews', label: 'Review requests' },
  { value: 'releases', label: 'Release updates' },
];
let value = ['mentions'];
return () => {
  const props = readProps();
  const items = options;
  return {
    settings: { ...props, label: 'Notifications', name: 'notifications', items, value,
      errorMessage: 'Check your notification preferences.',
      onChange(next: string[]) { value = next; refresh(); } },
  };
};`, { wide: true }),
  form: single('Form', `const content = document.createElement('div');
content.className = 'field';
const label = document.createElement('label');
label.className = 'field';
const caption = document.createElement('span');
caption.textContent = 'Work email';
const email = document.createElement('input');
email.type = 'email';
email.name = 'email';
email.className = 'ui-field-input';
email.placeholder = 'mira@example.com';
label.append(caption, email);
const actions = document.createElement('div');
actions.className = 'toolbar';
for (const [type, title] of [['submit', 'Submit'], ['reset', 'Reset']] as const) {
  const button = document.createElement('button');
  button.type = type;
  button.className = 'ui-standard-button';
  button.textContent = title;
  actions.append(button);
}
content.append(label, actions);
let result = '';
let validationErrors: Readonly<Record<string, string>> | undefined;
email.oninput = () => { if (validationErrors) { validationErrors = undefined; refresh(); } };
return () => {
  const { validationBehavior, autoComplete } = readProps();
  email.required = true;
  return { result, settings: {
    label: 'Join the design review', content, autoComplete, validationBehavior, validationErrors,
    onSubmit(data: FormData) {
      const address = String(data.get('email') ?? '');
      validationErrors = address.endsWith('@example.com') ? { email: 'Use your work email address.' } : undefined;
      result = validationErrors ? 'The server rejected the sample address.'
        : email.validity.valid ? 'Submitted ' + address : email.validationMessage;
      refresh();
    },
    onReset() { result = ''; validationErrors = undefined; refresh(); },
  } };
};`, { label: 'Design review sign-up', output: true }),
  link: single('Link', `return () => {
  const props = readProps();
  return { settings: { ...props, label: 'Explore the Progress list example', href: '#progress-list',
    rel: props.target === '_blank' ? 'noopener' : undefined } };
};`),
  menu: single('Menu', `const base = [
  { id: 'layout', label: 'Layout', description: 'Show layout information' },
  { id: 'activity', label: 'Activity', description: 'Show recent changes' },
  { id: 'details', label: 'Details', submenu: [{ id: 'owners', label: 'Owners' }, { id: 'history', label: 'History' }] },
];
let more = false;
let selectedKeys = ['layout'];
let result = '';
return () => {
  const props = readProps();
  const items = props.loading ? [] : more ? [...base, { id: 'usage', label: 'Usage' }] : base;
  return { result, settings: {
    ...props, label: 'View options', items, selectedKeys,
    onAction(key: string) { result = 'Action: ' + key; refresh(); },
    onSelectionChange(keys: string[]) { selectedKeys = keys; result = 'Selected: ' + (keys.join(', ') || 'none'); refresh(); },
    onLoadMore: more ? undefined : () => { more = true; result = 'One more option loaded'; refresh(); },
  } };
};`, { output: true }),
  meter: single('Meter', `return () => {
  const props = readProps();
  const formatOptions = { style: 'percent' } as const;
  return { settings: { ...props, label: 'Storage used', formatOptions } };
};`, { wide: true }),
  flyout: single('Flyout', `const content = document.createElement('div');
content.style.cssText = 'display:grid;gap:var(--panel-padding);padding:var(--panel-padding);width:var(--preview-format-width)';
const sample = document.createElement('strong');
sample.textContent = 'Sample text';
const size = document.createElement('input');
size.type = 'range';
size.min = '13';
size.max = '24';
size.value = '17';
size.setAttribute('aria-label', 'Text size');
size.style.accentColor = 'var(--accent-color)';
const caption = document.createElement('span');
function update() {
  caption.textContent = 'Text size ' + size.value + ' px';
  sample.style.fontSize = size.value + 'px';
}
size.oninput = update;
update();
content.append(sample, caption, size);
return () => ({ settings: { ...readProps(), label: 'Reading preferences', content } });`),
  'preview-trigger': single('PreviewTrigger', `const trigger = document.createElement('button');
trigger.type = 'button';
trigger.className = 'ui-standard-button';
trigger.textContent = 'Checkout preview';
const content = document.createElement('div');
content.className = 'field';
const heading = document.createElement('strong');
heading.textContent = 'Checkout progress';
const link = document.createElement('a');
link.className = 'ui-link';
link.href = '#progress-list';
link.textContent = 'View the checkout steps';
content.append(heading, link);
return () => ({ settings: { ...readProps(), label: 'Checkout preview', trigger, content } });`),
  'progress-list': single('ProgressList', `const steps = [
  { id: 'cart', label: 'Cart', description: 'Check items' },
  { id: 'shipping', label: 'Shipping', description: 'Add address' },
  { id: 'payment', label: 'Payment', description: 'Choose method' },
  { id: 'review', label: 'Review', description: 'Place order' },
];
return () => {
  return { settings: { ...readProps(), label: 'Checkout', items: steps, selectedKey: 'payment' } };
};`, { label: 'Checkout' }),
  sheet: single('Sheet', `let open = false;
let snapIndex = 0;
let result = '';
function show() { open = true; snapIndex = 0; result = ''; refresh(); }
function close() { open = false; refresh(); }
function mountContent(host: HTMLElement) {
  const doc = host.ownerDocument;
  const body = doc.createElement('div');
  body.className = 'sheet-activity';
  const hint = doc.createElement('p');
  hint.textContent = 'Drag the handle or use the arrow keys to resize the sheet.';
  const exit = doc.createElement('button');
  exit.type = 'button';
  exit.className = 'ui-standard-button';
  exit.textContent = 'Close sheet';
  exit.onclick = close;
  body.append(hint, exit);
  host.append(body);
  return () => { exit.onclick = null; body.remove(); };
}
return () => {
  const { swipeDirection, snapPoints: percentages, ...behavior } = readProps();
  const snapPoints = [...new Set(percentages.split(',').map(value => Number(value.trim().replace(/%$/, ''))))]
    .filter(value => value > 0 && value <= 100).sort((a, b) => a - b).map(value => (value + '%') as \`\${number}%\`);
  snapIndex = Math.min(snapIndex, Math.max(0, snapPoints.length - 1));
  return { show, result, settings: {
    ...behavior, title: 'Resizable sheet', open, onClose: close, mountContent,
    swipeDirection: swipeDirection ?? undefined,
    snapPoints,
    snapIndex, onSnapChange(index: number) { snapIndex = index; result = 'Sheet opened to ' + snapPoints[index]; refresh(); },
  } };
};`, { openLabel: 'Open sheet', controlledOpen: true, output: true }),
  'tag-group': single('TagGroup', `const categories = ['Design', 'Research', 'Engineering', 'Archive'];
let remaining = categories;
let selectedKeys = ['Design'];
return () => {
  const props = readProps();
  const visibleSelection = remaining.filter(id => selectedKeys.includes(id));
  const selection = props.selectionMode === 'single' ? visibleSelection.slice(0, 1) : visibleSelection;
  const items = remaining.map(id => ({ id, label: id, disabled: id === 'Archive' }));
  return {
    settings: {
      ...props, label: 'Categories', items, selectedKeys: selection,
      emptyMessage: 'No categories remain.', errorMessage: 'Check your category selection.',
      onSelectionChange(keys: string[]) { selectedKeys = keys; refresh(); },
      onRemove(keys: string[]) {
        remaining = remaining.filter(id => !keys.includes(id));
        selectedKeys = selectedKeys.filter(id => !keys.includes(id));
        refresh();
      },
    },
  };
};`, { wide: true }),
  'token-field': single('TokenField', String.raw`let value: TokenFieldSegment[] = [
  { type: 'text', text: 'Ask ' }, { type: 'token', text: '@mira' }, { type: 'text', text: ' to review. ' },
];
const teammates = ['Mira', 'Theo', 'Jules'];
function tokenize(text: string): TokenFieldSegment[] {
  return text.split(/(#[\w-]+)(?=\s)/g).filter(Boolean)
    .map((part, index, parts) => ({ type: part.startsWith('#') && index < parts.length - 1 ? 'token' : 'text', text: part }));
}
function getSuggestions(beforeCaret: string) {
  const query = beforeCaret.match(/@[\w-]*$/)?.[0];
  if (!query) return;
  return { query, items: teammates.filter(name => name.toLowerCase().startsWith(query.slice(1).toLowerCase()))
    .map(name => ({ id: name, label: '@' + name.toLowerCase() })) };
}
let result = '';
return () => {
  const props = readProps();
  return { result, settings: { ...props, label: 'Message', name: 'message', value,
    errorMessage: 'Review the message before sending.',
    tokenize, getSuggestions,
    onChange(next: TokenFieldSegment[]) { value = next; refresh(); },
    onSubmit(next: TokenFieldSegment[]) { result = next.map(segment => segment.text).join(''); refresh(); },
  } };
};`, { imports: "import type { TokenFieldSegment } from '@fae-suite/ui';", wide: true, output: true }),
  'tab-styles': {
    imports: "import type { ApplicationTabsSettings } from '@fae-suite/ui';",
    nodes: [html('div', { class: 'tab-style-comparison' },
      tabPreview('Tabs', 'v.basic'), tabPreview('ApplicationTabControl', 'v.application'))],
    native: { list: 'basic', factory: 'createTabs', className: 'tab-style-comparison',
      additionalList: { list: 'application', factory: 'createApplicationTabs' } },
    setup: `let value = 'overview';
const tabs = [
  { value: 'overview', label: 'Overview', panel: 'Review the collection summary and recent updates.' },
  { value: 'files', label: 'Files', panel: 'Browse source artwork, exported assets, and templates.' },
  { value: 'activity', label: 'Activity', panel: 'See what changed and who made the changes.' },
];
function onChange(next: string) { value = next; refresh(); }
return () => {
  const settings = readProps();
  const options = tabs;
  const active = options.find(item => item.value === value) ?? options[0];
  const shared = {
    animatePanels: settings.animatePanels, keepPanelsMounted: settings.keepPanelsMounted,
    shouldFocusWrap: settings.shouldFocusWrap,
  };
  const basic = (['line', 'segmented'] as const).map(appearance => ({
    ...settings, ...shared, appearance, value: active.value, options, onChange,
    ariaLabel: appearance === 'line' ? 'Line' : 'Segmented',
  }));
  const styles = ['underline', 'underline-only', 'attached', 'browser', 'pill', 'islands'] as const;
  const application = styles.map((appearance): ApplicationTabsSettings => ({
    ...shared, appearance, activeTabId: active.value, activationMode: settings.keyboardActivation,
    ariaLabel: appearance[0].toUpperCase() + appearance.slice(1).replace('-', ' '),
    placement: settings.orientation === 'vertical' ? 'start' : 'top',
    tabs: options.map(item => ({
      id: item.value, label: item.label, disabled: settings.disabled,
      groupId: appearance === 'islands' && item.value !== 'activity' ? 'work' : undefined,
    })),
    groups: appearance === 'islands' ? [{ id: 'work', label: 'Work' }] : undefined,
    onActivate: tab => onChange(tab.id),
    renderPanel: tab => options.find(item => item.value === tab.id)!.panel,
  }));
  return { basic, application };
};`,
  },
};
