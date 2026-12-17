/** Shows overlay components with close and click handling in a working example. */

import { each, html, ui } from '../markup.mjs';
import { single } from './single.mjs';

const open = `let open = false;
function show() { open = true; refresh(); }
function close() { open = false; refresh(); }
`;

function disclosure(component, label, content) {
  return single(component, `return () => ({ settings: { trigger: find('trigger') ?? '', content: ${JSON.stringify(content)} } });`, {
    trigger: label,
    children: html('button', { class: 'ui-standard-button', type: 'button', 'data-part': 'trigger' }, label),
  });
}

function hints(component, messages) {
  return {
    nodes: [html('div', { class: 'hint-examples' },
      each('hint', 'v.hints', ui(component, 'hint'), 'hint.tone'))],
    setup: `const hints = [
  ${Object.entries(messages).map(([tone, content]) => JSON.stringify({ tone, content })).join(',\n  ')},
] as const;
return () => ({ hints });`,
    native: { factory: 'create' + component, list: 'hints', className: 'hint-examples' },
  };
}

export const overlayControls = {
  dialog: single('Dialog', open + `const settings = {
  title: 'Dialog example', onClose: close,
  initialFocus: () => done,
  shouldCloseOnInteractOutside(element: Element) {
    result = 'Outside interaction on ' + element.tagName.toLowerCase();
    refresh();
    return true;
  },
  mountContent(host: HTMLElement) {
    const message = host.ownerDocument.createElement('p');
    message.textContent = 'Focus starts on Done. Press Tab to move between the dialog controls.';
    const actions = host.ownerDocument.createElement('div');
    actions.className = 'app-dialog-actions';
    const dismiss = host.ownerDocument.createElement('button');
    dismiss.className = 'ui-standard-button';
    dismiss.type = 'button';
    dismiss.textContent = 'Done';
    done = dismiss;
    dismiss.onclick = close;
    actions.append(dismiss);
    host.append(message, actions);
    return () => { if (done === dismiss) done = null; };
  },
};
let done: HTMLButtonElement | null = null;
let result = '';
return () => {
  return { show, result, settings: { ...settings, ...readProps(), open } };
};`, { openLabel: 'Open dialog', controlledOpen: true, output: true }),
  'confirmation-dialog': single('ConfirmationDialog', open + `let result = 'Draft copy';
const settings = {
  title: 'Reset name?', message: 'Restore the name to Draft?', confirmText: 'Reset',
  onConfirm() { result = 'Draft'; close(); }, onCancel: close,
};
return () => ({ open, show, settings, result });`, { openLabel: 'Reset collection name', output: true }),
  'text-input-dialog': single('TextInputDialog', open + `let result = 'Foundations';
return () => ({ open, show, result, settings: {
  title: 'Rename collection', message: 'Choose a name for this collection.',
  inputLabel: 'Collection name', value: result, confirmText: 'Save',
  onConfirm(value: string) { result = value.trim(); close(); }, onCancel: close,
} });`, { openLabel: 'Rename collection', output: true }),
  'slim-loader': single('SlimLoader', `return () => {
  const { color, 'dotColors.0': first, 'dotColors.1': second, 'dotColors.2': third, ...props } = readProps();
  return { settings: {
    ...props, color: color || undefined,
    dotColors: [first || undefined, second || undefined, third || undefined] as const,
  } };
};`),
  spinner: single('Spinner', `return () => {
  const { color, trackColor, ...props } = readProps();
  return { settings: { ...props, color: color || undefined, trackColor: trackColor || undefined } };
};`),
  'hint-message': hints('HintMessage', {
    info: 'Drafts are saved automatically.',
    success: 'Asset validation is complete.',
    warning: 'Two assets are missing descriptions.',
    error: 'The source file could not be opened.',
  }),
  'panel-hint-message': single('PanelHintMessage', `const messages = {
  info: 'You can keep working while the import runs in the background.',
  success: 'All assets passed validation and are ready to publish.',
  warning: 'Assets without a collection will go into the default collection.',
  error: 'The import could not be completed. Check the file format and try again.',
};
return () => {
  const { tone, announce } = readProps();
  return { settings: { tone, announce, content: messages[tone] } };
};`, { wide: true }),
  'hover-card': disclosure('HoverCard', 'Import details', '50 records from the asset library'),
  tooltip: disclosure('Tooltip', 'Import format', 'Comma-separated values'),
};
