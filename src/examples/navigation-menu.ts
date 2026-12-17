/** Shows how to configure navigation menu with ARIA label and groups. */

import { createNavigationMenu, type NavigationMenuSettings } from '@fae-suite/ui';

export function mount(host: HTMLElement, props: Pick<NavigationMenuSettings, 'align' | 'elevation' | 'openDelay' | 'closeDelay'> = {}) {
  return createNavigationMenu(host, {
    ariaLabel: 'Browse components',
    ...props,
    groups: [
      { label: 'Inputs', links: [
        { label: 'Search input', href: '#search', description: 'Find text in a collection.' },
        { label: 'Combo box', href: '#combo-box', description: 'Search and select an option.' },
      ] },
      { label: 'Layout', links: [
        { label: 'Accordion', href: '#accordion', description: 'Expand sections of content.' },
        { label: 'Splitter', href: '#resize', description: 'Resize neighboring panes.' },
      ] },
    ],
  }).dispose;
}
