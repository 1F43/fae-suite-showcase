/** Defines the catalog options consumed by the docking previews. */

import { defaultDockAppearance, type DockAppearance } from '@fae-suite/docking';
import type { DocsProps, OptionField, OptionValue } from '@fae-suite/docs/example';
import { presets, workspaceAppearance } from '../workspacePresets';
import type { PreviewSettings, ViewSettings } from '../previewSettings';
import type { ExampleKey } from './source';

type Key = 'keyboardShortcuts' | 'closeBehavior' | keyof DockAppearance | Exclude<keyof ViewSettings, 'locale'>;
type Definition = OptionField & { key: Key };

export function dockOptions(props: DocsProps, example: ExampleKey | 'quick-start'): () => PreviewSettings {
  const fields: Definition[] = [];
  const layout = example === 'split' || example === 'layout-grid' || example === 'pane';
  const workspace = !layout && example !== 'quick-start';
  const base: Partial<DockAppearance> = workspace ? { ...workspaceAppearance, ...presets[example].appearance } : {};
  const defaults = { ...defaultDockAppearance, ...base };
  let group = layout ? 'Layout' : 'Tabs';
  const toggle = (key: keyof DockAppearance, label: string) =>
    fields.push({ kind: 'toggle', key, label, group, value: Boolean(defaults[key]) });
  const select = (key: Key, label: string, choices: OptionValue[], value = choices[0]) =>
    fields.push({ kind: 'select', key, label, group, choices, value, choiceLabels: {
      null: 'Automatic', onlyWhenVisible: 'Only when visible',
    } });
  const number = (key: Key, label: string, value: number, min = 0, max = 128, step = 1) =>
    fields.push({ kind: 'number', key, label, group, value, min, max, step });
  const edges = ['top', 'bottom', 'left', 'right'];

  if (layout) {
    if (example !== 'pane') select('direction', 'Direction', ['row', 'column']);
    if (example === 'layout-grid') {
      number('ratio', 'Split ratio', 0.5, 0.1, 0.9, 0.05);
      select('secondDirection', 'Nested direction', ['column', 'row']);
      number('secondRatio', 'Nested split ratio', 0.5, 0.1, 0.9, 0.05);
    }
    if (example === 'pane') {
      number('headerHeight', 'Header height', defaults.tabHeight, 16, 96);
      fields.push({ kind: 'toggle', key: 'expanded', label: 'Pane expanded', group, value: false });
    }
  } else {
    select('tabPosition', 'Tab position', edges, defaults.tabPosition);
    select('tabOverflow', 'Tab overflow', ['scroll', 'menu', 'wrap'], defaults.tabOverflow);
    number('tabHeight', 'Tab height', defaults.tabHeight, 16, 160);
    toggle('showTabScrollButtons', 'Scroll buttons');
    toggle('showClose', 'Close button');
    toggle('showPinButton', 'Pin button');
    toggle('showMenuButton', 'Menu button');
    if (workspace) {
      toggle('showAddButton', 'Add button');
      select('showAddMenuItem', 'Add menu item', [null, true, false]);
    }
    group = 'Groups';
    toggle('showGroupPin', 'Group pin');
    toggle('showMaximize', 'Maximize button');
    toggle('showCollapseButton', 'Collapse button');
    toggle('showDockButton', 'Dock button');
    toggle('showDialogCloseButton', 'Dialog close button');
    toggle('hideWhenNarrow', 'Hide buttons when narrow');
    toggle('showClosedPanels', 'Closed panels bar');
    group = 'Layout';
    number('padding', 'Padding', defaults.padding);
    number('panelPadding', 'Panel padding', defaults.panelPadding ?? 0);
  }
  number('gap', 'Gap', defaults.gap);
  number('resizeThumbSize', 'Resize thumb size', defaults.resizeThumbSize!, 1, 96);
  if (!layout) {
    group = 'Interaction';
    fields.push({ kind: 'toggle', key: 'keyboardShortcuts', label: 'Keyboard shortcuts', group, value: true });
    toggle('allowDrag', 'Allow drag');
    toggle('allowResize', 'Allow resize');
    toggle('highlightDestination', 'Highlight destination');
    select('edgeActivationSize', 'Edge activation size', [null, 0, 8, 16, 24, 32, 48, 64, 96]);
    toggle('autoFloatOnDrag', 'Float on drag');
    toggle('allowFloatingOverflow', 'Allow floating overflow');
    toggle('snapFloatingGroups', 'Snap floating groups');
    select('defaultPanelPlacement', 'Default placement', ['docked', 'floating'], defaults.defaultPanelPlacement);
    select('defaultDockEdge', 'Default dock edge', [null, ...edges], defaults.defaultDockEdge ?? null);
    select('dialogSize', 'Dialog size', ['compact', 'medium', 'expansive'], defaults.dialogSize);
    group = 'Rendering';
    select('closeBehavior', 'Close behavior', ['dispose', 'retain']);
    select('renderer', 'Renderer', ['always', 'onlyWhenVisible'], defaults.renderer);
    toggle('lazyMount', 'Lazy mount');
    group = 'Colors';
    fields.push(
      { kind: 'color', key: 'overlayColor', group, label: 'Drop overlay', value: 'var(--accent-color)' },
      { kind: 'color', key: 'forbiddenOverlayColor', group, label: 'Forbidden overlay', value: '' },
      { kind: 'color', key: 'separatorColor', group, label: 'Separator', value: 'var(--accent-color)' },
    );
  }
  const options = props.fields(fields);
  return () => {
    const values = options.read();
    if (layout) return { view: values as ViewSettings };
    const changes = fields.filter(field => values[field.key] !== field.value)
      .map(({ key }) => [key, values[key] ?? undefined]);
    const { keyboardShortcuts, closeBehavior, ...appearance } = Object.fromEntries(changes);
    return { keyboardShortcuts, closeBehavior, appearance: { ...base, ...appearance } };
  };
}
