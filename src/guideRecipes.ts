/** Builds interactive guide recipes and connects their review tabs and search. */

import type { CatalogSection as GuideSection } from '@fae-suite/docs/catalog';

export const guideRecipes: Readonly<Record<string, readonly GuideSection[]>> = {
  introduction: [
    { title: 'Choose the right layer', text: 'Start with a styled UI component. Reach for lower-level primitives when you already have your own presentation. Add Grid or Docking where the application needs those capabilities.',
      table: { headings: ['Package', 'Use it for', 'Example'],
        rows: [['@fae-suite/ui', 'Inputs, dialogs, navigation, and layout', 'Compose a document workspace'],
          ['@fae-suite/grid', 'Virtualized tables and property editing', 'Show or edit rows in a data set'],
          ['@fae-suite/docking', 'Movable and detachable workspace panels', 'Arrange resizable views']] } },
    { title: 'Build a small workflow', text: 'Start with Search Input and display a filtered list beside it. Add a Dialog only when the user needs to review or confirm something. Keep both components bound to the same records and check that clearing the query restores the list after the dialog closes.',
      links: [['Filter a collection', '#search'], ['Open and dismiss a dialog', '#dialog']] },
  ],
  accessibility: [
    { title: 'Check this keyboard sequence', text: 'Run these steps on the shipped previews after changing a theme or composing a new screen. Check the visible focus marker and the announced labels in your target browser and assistive technology.',
      checklist: ['Tab to Application Tabs. Use arrows, Home, and End to move between enabled tabs. Switch to manual activation and confirm that focus and selection can differ.',
        'Focus a closable tab. Press Delete, then check that focus remains in the tab strip.',
        'Open the rename dialog. Confirm that focus enters its input and is restored after Escape.',
        'Reach the import Help button by keyboard and confirm that it has a meaningful accessible name.',
        'Turn on reduced motion and confirm that the same state changes remain usable.'],
      links: [['Application tabs', '#tabs'], ['Rename dialog', '#text-input-dialog'], ['Help button', '#help-button']] },
    { title: 'Preserve semantics when supplying app content', text: 'Use links for destinations and buttons for commands. Set a visible label or an accessible name on an icon-only control. Keep fields associated with validation text. For required fields, inspect both the themed validation tooltip and the field’s invalid state.',
      links: [['Text box validation', '#text-field'], ['Sidebar Navigation', '#sidebar-navigation']] },
    { title: 'Find where focus was lost', text: 'Reproduce the interaction using Tab, Enter, Space and Escape. If focus jumps to the document after closing a panel, check whether the trigger was replaced or removed. Move focus to the next logical action when the original target is gone.' },
  ],
  releases: [
    { title: 'Try the changes together', text: 'The local showcase is built from the workspace packages. Use these examples to review the current public API and default styling.',
      links: [['Attached tabs and selected rows', '#tabs'], ['Wheel stepping and bounds', '#number-input'],
        ['Search within a document', '#search'], ['Contextual help', '#help-button']] },
    { title: 'Compare similar components', text: 'The filter and mode guide shows when to use each one-of-many chooser. The split actions guide compares a one-time command with an action that remains pressed. The loading guide includes the spinner and the slim loader. Each example shows the public API for that component.',
      links: [['Filters and modes', '#filter-chips'], ['Split actions', '#split-button'], ['Loading indicators', '#spinner']] },
  ],
  styling: [
    { title: 'Try scoped tokens', text: 'Change the accent or density to update only the export settings below. Raise the column count above eight to see how a semantic warning keeps its own tone.', example: 'theme' },
    { title: 'Start with shared tokens', text: 'Set the keys on a wrapper around the components you want to theme. Use a per-component key when the value expresses a specific role. For overlays, test the open menu or dialog as well as its trigger.',
      table: { headings: ['What to change', 'Theme keys', 'Where to check'], rows: [
        ['Measurements', '--ui-control-height, --corner-radius, --card-gap', 'Text box, group, and picker side by side'],
        ['Pointer feedback', '--interaction-hover-bg, --interaction-pressed-bg', 'Hover and press on a control over a tinted background'],
        ['Keyboard focus', '--focus-ring', 'Tab to controls and check that the outline is visible'],
        ['Semantic tone', '--info-color, --success-color, --warning-color, --danger-color', 'Hint messages and toast notifications'],
        ['Specific surface', '--application-tab-body-surface, --slider-track-border', 'Attached tabs and range input'],
      ] } },
    { title: 'Theme a warning without changing every alert', text: 'The app can set the semantic warning tone globally. A local warning hint can use its own override while the other warning components keep following the theme.',
      codeLanguage: 'css', codeLabel: 'scoped warning tone',
      code: `.workspace {
  --warning-color: #e0a265;
  --hover-background: color-mix(in srgb, var(--text-primary) 6%, transparent);
}

.import-review {
  --hint-warning-color: var(--warning-color);
  --panel-hint-border: var(--border-color);
}`,
      links: [['Panel hint', '#panel-hint-message'], ['Toast notifications', '#toasts']] },
    { title: 'Check an override before applying it broadly', text: 'Place two identical components inside and outside your styled wrapper. Toggle light and dark mode, open any attached menu, and compare hover, focus, and disabled states. If only a popup ignores the theme, look at where it is mounted and which ancestor supplies the CSS key.' },
  ],
  animation: [
    { title: 'Tune the interaction, entrance, and slide separately', text: 'Start with the suite defaults and keep the same durations across components for the same kind of action.',
      table: { headings: ['Key', 'Default', 'Example'], rows: [
        ['--motion-fast', '120 ms', 'Hover and press tint'],
        ['--motion-enter', '180 ms', 'Popup opening and dialog exit'],
        ['--motion-slide', '240 ms', 'Dialog opening, checkmark drawing, tab panel slides, and rail resizing'],
      ] } },
    { title: 'Change motion in one region', text: 'Set these keys on the workspace that owns the components. Put custom timing inside the no-preference media query so the shared reduced-motion settings still take effect.',
      codeLanguage: 'css', codeLabel: 'scoped motion timing',
      code: `@media (prefers-reduced-motion: no-preference) {
  .workspace {
    --motion-fast: 100ms;
    --motion-enter: 160ms;
    --motion-slide: 220ms;
  }
}` },
    { title: 'Test the end state with motion reduced', text: 'Enable reduced motion in your browser or operating system. The selected marker should end at the current selection immediately, dialogs should stay keyboard reachable, and closing a disclosure should still hide its content.',
      links: [['Tab Selector', '#tab-selector'], ['Accordion', '#accordion'], ['Navigation menu', '#navigation-menu']] },
    { title: 'Test rapid changes', text: 'Open and close the same dialog quickly, then repeat with motion disabled. If the panel stays visible, check that the current open state determines its final visibility. Avoid relying on a fixed delay from the default theme to remove app-owned content.' },
  ],
  composition: [
    { title: 'Compose a controlled tab strip with browser-managed content', text: 'Give each tab a stable ID. Cache an element by ID if it should keep its own editing state. The panel factory receives the tab, so it can return the same element each time.',
      codeLanguage: 'typescript', codeLabel: 'tab content and selection',
      code: `import { createApplicationTabs, createTextArea } from '@fae-suite/ui';
import type { ApplicationTabsSettings, TextAreaSettings } from '@fae-suite/ui';

export function mountReviewTabs(host: HTMLElement) {
  const tabs = [{ id: 'draft', label: 'Draft' }, { id: 'review', label: 'Review' }];
  const panels = new Map(tabs.map(tab => {
    const panel = host.ownerDocument.createElement('div');
    const editorSettings: TextAreaSettings = {
      label: tab.label + ' notes',
      value: '',
      onChange(value) {
        editorSettings.value = value;
        editor.update(editorSettings);
      },
    };
    const editor = createTextArea(panel, editorSettings);
    return [tab.id, { panel, editor }] as const;
  }));

  const settings: ApplicationTabsSettings = {
    tabs, activeTabId: 'draft', appearance: 'attached', keepPanelsMounted: true,
    renderPanel: tab => panels.get(tab.id)?.panel ?? '',
    onActivate(tab) {
      settings.activeTabId = tab.id;
      tabStrip.update(settings);
    },
  };
  const tabStrip = createApplicationTabs(host, settings);
  return () => {
    tabStrip.dispose();
    panels.forEach(({ editor }) => editor.dispose());
  };
}`,
      links: [['Application tabs and adapter source', '#tabs']] },
    { title: 'Use the smallest composition that fits', text: 'Use a complete Dialog for the modal behavior and its built-in chrome. Use DialogHeader inside a custom dialog surface when you already own the body and actions. It provides the title area, action slots, and a close affordance. The separate header action is a general named button used for Help, Copy, or Dock.',
      links: [['Dialog', '#dialog'], ['Help button inside an import panel', '#help-button']] },
    { title: 'Keep nested views in sync', text: 'In the review tabs example, type in Draft, switch to Review, then return to Draft. The original editor should keep its text. Update cached editor settings from the application state, and dispose each cached editor when its owning workspace closes.' },
  ],
  'server-side-rendering': [
    { title: 'Verify the server and browser separately', text: 'Load the page with JavaScript disabled and confirm that its essential text and destinations are present. Enable JavaScript and confirm that search filters those same links. If an import needs document while rendering on the server, move its browser-only initialization into the client entry.' },
    { title: 'Pick a place for browser mounting', text: 'The interactive parts of these components need the DOM. A server-rendered article or loading message can be present before the component mounts.',
      table: { headings: ['Adapter', 'Before browser mounting', 'Mount boundary'], rows: [
        ['TypeScript', 'Application HTML and an empty host', 'Call the factory after the host exists'],
        ['React', 'Host element for tested components', 'Client component and layout effect'],
        ['Vue', 'Host element for tested components', 'Mounted host ref'],
        ['Angular', 'Component host and any server-rendered template', 'Browser render effect'],
        ['Web Components', 'Custom-element tag and any surrounding HTML', 'Register the element in the browser and assign settings'],
      ] } },
    { title: 'Render the content on the server', text: 'Give the interactive component a dedicated host next to the server-rendered list. All the links are available while the client bundle loads.',
      codeLanguage: 'html', codeLabel: 'server template',
      code: `<h1>Design library</h1>
<div id="document-search"></div>
<ul id="documents">
  <li><a href="/tokens">Theme tokens</a></li>
  <li><a href="/release-checklist">Release checklist</a></li>
</ul>` },
    { title: 'Enhance the list after mounting', text: 'Call this from your framework’s client mount or browser entry point. The search filters the existing links, and cleanup restores the original list.',
      codeLanguage: 'typescript', codeLabel: 'browser module',
      code: `import { createSearchInput } from '@fae-suite/ui';

export function enhanceDocumentSearch(root: HTMLElement) {
  const host = root.querySelector<HTMLElement>('#document-search');
  const items = root.querySelectorAll<HTMLLIElement>('#documents li');
  if (!host) throw Error('Missing document search host');

  const search = createSearchInput(host, {
    ariaLabel: 'Search documents',
    onChange(text) {
      const query = text.trim().toLowerCase();
      items.forEach(item => {
        item.hidden = !item.textContent?.toLowerCase().includes(query);
      });
    },
  });
  return () => {
    search.dispose();
    items.forEach(item => { item.hidden = false; });
  };
}` },
  ],
};
