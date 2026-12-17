/** Shows how to configure navigation rail with ARIA label, panel host, and hamburger. */

import {
  createHamburgerMenu, createSidebarNavigation, createIcon, type IconName,
  type NavigationItem, type NavigationRailSettings,
} from '@fae-suite/ui';
import { el } from '../view';

const destinations = [
  { id: 'Overview', icon: 'DocumentIcon' },
  { id: 'Recent', icon: 'ClockIcon' },
  { id: 'Archive', icon: 'ImportIcon' },
] satisfies { id: string; icon: IconName }[];

function createNavigationExample(doc: Document, refresh: () => void) {
  const items: NavigationItem[] = destinations.map(({ id, icon }) => {
    const node = doc.createElement('span');
    createIcon(node, { name: icon });
    return { id, label: id, icon: node };
  });
  let activeId = items[0].id;
  return () => {
    const settings = {
      ariaLabel: 'Design library', activeId, defaultWidth: 170, minWidth: 120, maxWidth: 270,
      panelHost: (rail: HTMLElement) => rail.closest('.rail-preview')?.querySelector<HTMLElement>('.rail-panels') ?? null,
      onSelect(id: string) { activeId = id; refresh(); },
    };
    return {
      hamburger: { ...settings, items },
      sidebar: { ...settings, items: items.slice(0, 1), groups: [{ id: 'library', label: 'Library', items: items.slice(1) }] },
    };
  };
}

type ExampleProps = Pick<NavigationRailSettings, 'resizable' | 'collapsible' | 'placement' | 'mobilePlacement' | 'presentation' | 'animatePanels' | 'elevation'
  | 'minWidth' | 'maxWidth' | 'scrollbarVisibility'> & {
  search?: boolean;
  showIcons?: boolean;
  showInitials?: boolean;
};

export function mount(host: HTMLElement, props: ExampleProps = {}, kind: 'sidebar' | 'hamburger' = 'sidebar') {
  const frame = el('div', 'rail-preview');
  const navigation = el('div', 'rail-preview-nav');
  const panels = el('div', 'rail-panels');
  for (const { id } of destinations) {
    const panel = el('section', 'rail-panel');
    panel.dataset.navigationPanel = id;
    panel.textContent = id;
    panels.append(panel);
  }
  frame.append(navigation, panels);
  host.append(frame);
  const read = createNavigationExample(host.ownerDocument, refresh);
  const build = kind === 'hamburger' ? createHamburgerMenu : createSidebarNavigation;
  const settings = () => ({ ...read()[kind], ...props, panelHost: panels });
  const view = build(navigation, settings());
  function refresh() { view.update(settings()); }
  return Object.assign(() => view.dispose(), {
    updateOptions(next: ExampleProps) { props = next; refresh(); },
  });
}
