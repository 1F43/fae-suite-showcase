/** Shows how to configure accordion with arrow position, disabled, and open. */

import { createAccordion, type AccordionSettings } from '@fae-suite/ui';
import { el } from '../view';

export function mount(host: HTMLElement, props: { arrowPosition?: AccordionSettings['arrowPosition'] | null; disabled?: boolean } = {}) {
  const stack = el('div', 'accordion-stack');
  host.append(stack);
  const sections = [
    { summary: 'Overview', content: 'Browse the project brief and shared documents.' },
    { summary: 'Access', content: 'Manage who can view and edit this workspace.', arrowPosition: 'right' as const },
    { summary: 'Activity', content: 'Review recent changes to the workspace.' },
  ];
  let open = 0;
  const settings: AccordionSettings[] = sections.map((section, index) => ({
    ...section,
    arrowPosition: props.arrowPosition || section.arrowPosition,
    disabled: props.disabled,
    open: index === open,
    onOpenChange(expanded) {
      open = expanded ? index : -1;
      views.forEach((view, i) => {
        settings[i].open = i === open;
        view.update(settings[i]);
      });
    },
  }));
  const views = settings.map(section => createAccordion(stack, section));
  return () => views.forEach(view => view.dispose());
}
