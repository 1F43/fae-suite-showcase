/** Finds related component guides for each catalog entry. */

import { examples } from './catalog';

const groups = [
  ['data-grid', 'property-grid'],
  ['accordion', 'accordion-toggle', 'accordion-group', 'collapse'],
  ['card', 'section', 'separator', 'collapse'],
  ['button-group', 'toolbar-button', 'icon-button'],
  ['split-button', 'split-toggle', 'toolbar-dropdown', 'toolbar-button'],
  ['icon-button', 'toggle', 'multi-toggle', 'choice-toggle'],
  ['theme-switch', 'switch', 'mode-selector', 'mode-dropdown'],
  ['icon-button', 'password-input', 'one-time-password'],
  ['text-field', 'text-area', 'number-input', 'form'],
  ['email-input', 'phone-input', 'country-selector', 'form'],
  ['temporal-picker', 'number-input', 'combo-box'],
  ['autocomplete', 'combo-box', 'multi-select', 'search'],
  ['token-field', 'tag-input', 'tag-group', 'multi-select'],
  ['checkbox', 'checkbox-group', 'radio-group', 'switch'],
  ['slider', 'range-slider', 'number-input'],
  ['colors', 'color-picker-popover', 'slider'],
  ['filter-chips', 'filter-toolbar', 'search', 'multi-select'],
  ['file-picker', 'drop-zone', 'image-cropper'],
  ['image', 'image-cropper', 'image-comparison', 'preview-trigger'],
  ['file-tree', 'tree', 'checkbox-group'],
  ['code-block', 'type-table', 'copyable-label', 'icon-button'],
  ['meter', 'progress-bar', 'progress-list'],
  ['spinner', 'slim-loader', 'progress-bar'],
  ['overflow', 'scroll-area', 'resize'],
  ['tabs', 'tab-selector', 'tab-styles'],
  ['sidebar-navigation', 'hamburger-menu', 'navigation-menu', 'breadcrumbs'],
  ['link', 'breadcrumbs', 'navigation-menu', 'menu-bar'],
  ['menus', 'menu', 'menu-bar'],
  ['dialog', 'icon-button', 'sheet'],
  ['confirmation-dialog', 'text-input-dialog', 'dialog'],
  ['tooltip', 'hover-card', 'flyout', 'preview-trigger'],
  ['hint-message', 'panel-hint-message', 'toasts'],
];

export function related(id: string) {
  const ids = new Set(groups.filter(group => group.includes(id)).flat());
  ids.delete(id);
  return examples.filter(example => ids.has(example.id));
}
