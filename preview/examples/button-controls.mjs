/** Shows button controls with click handling in a working example. */

import { each, html, ui } from '../markup.mjs';
import { single } from './single.mjs';

export const buttonControls = {
  'accordion-toggle': single('AccordionToggle', `let active = false;
return () => ({
  settings: {
    label: 'Keyboard shortcuts', content: 'Keyboard shortcuts', active,
    onClick() { active = !active; refresh(); },
  },
  result: active ? 'Ctrl + S to save, Ctrl + Z to undo.' : '',
});`, { previewClass: 'compact-preview shortcut-preview', output: true }),
  'toolbar-button': {
    nodes: [html('div', { class: 'zoom-toolbar', role: 'group', 'aria-label': 'Zoom controls' },
      each('item', 'v.buttons', ui('ToolbarButton', 'item'), 'item.label'))],
    native: { list: 'buttons', factory: 'createToolbarButton', className: 'zoom-toolbar', groupLabel: 'Zoom controls' },
    setup: `let zoom = 100;
function change(next: number) { zoom = next; refresh(); }
return () => {
  const { disabled } = readProps();
  return {
    buttons: [
      { label: 'Zoom out', content: '−', disabled: disabled || zoom <= 25, onClick: () => change(zoom - 25) },
      { label: 'Reset zoom', content: zoom + '%', tooltip: 'Reset zoom', disabled, onClick: () => change(100) },
      { label: 'Zoom in', content: '+', disabled: disabled || zoom >= 200, onClick: () => change(zoom + 25) },
    ],
  };
};`,
  },
};
