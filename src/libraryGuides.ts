/** Defines ID, title, and group used by library guides. */

import type { CatalogSection as GuideSection } from '@fae-suite/docs/catalog';

interface Guide {
  id: string;
  title: string;
  group: 'Overview' | 'Guides' | 'Reference';
  summary: string;
  sections: GuideSection[];
}

export const libraryGuides: readonly Guide[] = [
  {
    id: 'introduction', title: 'Introduction', group: 'Overview',
    summary: 'Styled, typed components with one shared TypeScript implementation.',
    sections: [
      { title: 'Package boundaries', text: 'UI provides form fields, menus and overlays. Grid and Docking use these components in tables and workspaces.' },
      { title: 'Framework support', text: 'Use DOM factories directly or choose React, Vue, Angular, or Web Components. The adapter handles mounting, updates, and cleanup. Interaction behavior and CSS live in the shared components.' },
    ],
  },
  {
    id: 'accessibility', title: 'Accessibility', group: 'Reference',
    summary: 'Keyboard operation, focus management, and native semantics.',
    sections: [
      { title: 'Tabs and navigation', text: 'Application tabs expose tablist, tab, and tabpanel relationships. Arrow keys move through enabled tabs and Home or End takes focus to an edge. In manual mode, Enter or Space selects the focused tab. Alt + Shift + an arrow can request a reorder, and Delete requests closure where allowed. The sidebar uses ordinary links or buttons and marks the current destination with aria-current.', links: [['Application tabs', '#tabs'], ['Sidebar navigation', '#sidebar-navigation'], ['WAI-ARIA tabs pattern', 'https://www.w3.org/WAI/ARIA/apg/patterns/tabs/']] },
      { title: 'Labels and focus', text: 'Give icon-only actions, search inputs, and navigation regions accessible names. Dialogs expose focus and dismissal settings. Keep a keyboard-visible focus treatment when overriding the theme.', links: [['Dialog', '#dialog']] },
      { title: 'Coverage', text: 'This showcase exercises keyboard behavior and accessibility attributes. A full browser and assistive-technology compatibility matrix remains to be verified.' },
    ],
  },
  {
    id: 'releases', title: 'Releases', group: 'Reference',
    summary: 'Changes available in this local showcase.',
    sections: [
      { title: 'Current preview', text: 'Application tabs support attached and browser styles, wrapped rows that can follow the selected tab, and reordering. Sidebar navigation shares the hamburger menu’s destinations and selection styles.', links: [['Application tabs', '#tabs'], ['Sidebar navigation', '#sidebar-navigation']] },
      { title: 'Distribution', text: 'The examples run against local package builds. Public release notes and upgrade instructions will accompany published versions.' },
    ],
  },
  {
    id: 'styling', title: 'Styling', group: 'Guides',
    summary: 'One theme for all adapters, with scoped custom properties.',
    sections: [
      { title: 'Style a region', text: 'Set shared theme keys on a containing element to tune components together. Set a component key for a focused override. Keep shared height, radius, and focus values consistent when components appear side by side.',
        codeLanguage: 'css',
        code: '.workspace {\n  --ui-control-height: 30px;\n  --hover-background: color-mix(in srgb, var(--text-primary) 6%, transparent);\n  --application-tab-body-surface: var(--surface-secondary);\n}' },
      { title: 'Set surface elevation', text: 'Use --surface-elevation for a shared shadow across cards, sections, popouts, dialogs, notifications, grids and docked panels. A component shadow key or an explicit elevation option takes precedence. Set a shadow to none for a flat surface.',
        codeLanguage: 'css',
        code: ':root {\n  --surface-elevation: var(--shadow-sm);\n  --dialog-shadow: var(--shadow-large);\n  --tooltip-shadow: none;\n}' },
      { title: 'Style a state', text: 'Use the state exposed by the specific component. For example, application tabs use aria-selected and the root’s data-appearance. Sidebar destinations use aria-current. The settings tables identify supported options.', links: [['Application tabs', '#tabs'], ['Sidebar navigation', '#sidebar-navigation']] },
    ],
  },
  {
    id: 'animation', title: 'Animation', group: 'Guides',
    summary: 'Motion follows the component’s state and the user’s preferences.',
    sections: [
      { title: 'Shared motion properties', text: 'Components share motion timing for hover and press, sliding indicators, panel entrance, and navigation. Supported motion responds to prefers-reduced-motion.',
        codeLanguage: 'css',
        code: '.workspace {\n  --motion-fast: 120ms;\n  --motion-enter: 180ms;\n  --motion-slide: 240ms;\n}' },
      { title: 'Set speed and enable animation', text: 'Set --animation-enabled to 1 or 0 at the root. The speed is a multiplier. A value of 2 plays twice as fast and 0.5 plays at half speed. Add ui-motion-scope to a component or container to apply local values. The system reduced-motion preference takes priority.',
        codeLanguage: 'css',
        code: ':root {\n  --animation-enabled: 1;\n  --animation-speed: 1.25;\n}\n.ui-motion-scope.review-tabs { --animation-speed: .75; }\n.ui-motion-scope.quiet { --animation-enabled: 0; }' },
      { title: 'Compare selection and progress', text: 'Click Pin to watch the selection fill, then use the main part of a split button to reveal its check. Compare Shimmer and Stripes on the progress bar. Collapse the hamburger menu with icons off to try the optional initials.',
        links: [['Toggle button', '#toggle'], ['Split toggle', '#split-toggle'], ['Split button', '#split-button'], ['Progress bar', '#progress-bar'], ['Hamburger menu', '#hamburger-menu']] },
      { title: 'Replay the animations', text: 'Open the dialog and select Done to see the fade and scale in both directions. Try the Animate setting in Props to turn the motion off. Recheck the checkbox to replay the draw. Select a tab to compare all eight appearances with the same content.',
        links: [['Dialog', '#dialog'], ['Checkbox', '#checkbox'], ['Tab styles', '#tab-styles'], ['Sheet', '#sheet']] },
    ],
  },
  {
    id: 'composition', title: 'Composition', group: 'Guides',
    summary: 'Combine components using their documented content and state interfaces.',
    sections: [
      { title: 'Supply content', text: 'Use documented slots and callbacks. Application tabs accept panel content and an add trigger. The sidebar accepts icons, badges, and a footer. Supply nodes to the DOM API and framework content where the adapter exposes it. Keep native link and button semantics for interactive content.', links: [['Application tabs', '#tabs'], ['Sidebar navigation', '#sidebar-navigation']] },
      { title: 'Share implementation', text: 'Sidebar navigation and the hamburger menu share destination rendering, search, and selected states. Sidebar groups use Accordion. Choice Toggle, Mode Selector, Filter Selector, and Tab Selector use the same selection-indicator layout. Splitter is available from UI for standalone layouts and can be reused by Docking.', links: [['Hamburger menu', '#hamburger-menu'], ['Choice Toggle', '#choice-toggle'], ['Splitter', '#resize']] },
    ],
  },
  {
    id: 'server-side-rendering', title: 'Server-side rendering', group: 'Guides',
    summary: 'Render the page shell on the server and mount DOM-backed components in the browser.',
    sections: [
      { title: 'TypeScript and Web Components', text: 'DOM factories need a real host element, so call them when the browser has mounted the page. A server can emit custom-element tags. Register them and supply their settings in the browser to make them interactive.' },
      { title: 'React, Vue, and Angular', text: 'For application tabs and sidebar navigation, a server can render the empty host. The components populate that host in React layout effects, after Vue’s host ref is available, or in Angular’s browser render effect. The server entry points load without a CSS loader. Include the corresponding stylesheet on the client.', links: [['Angular render effect timing', 'https://angular.dev/api/core/afterRenderEffect']] },
      { title: 'What is available before JavaScript', text: 'These adapters render a shell. The tab panels, tab-to-panel IDs, and sidebar destinations are created in the browser. Render critical page content as ordinary HTML if it needs to be available before the component mounts. Rendering and hydrating complete component markup remains a separate capability.' },
    ],
  },
];
