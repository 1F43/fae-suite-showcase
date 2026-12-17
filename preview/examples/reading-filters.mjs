/** Shows reading filters with click handling in a working example. */

import { single } from './single.mjs';

export const readingFilters = single('ToolbarDropdown', `const icon = document.createElement('span');
createIcon(icon, { name: 'ClockIcon' });
let minutes = 25;
let enabled = true;

function apply(value: number) {
  minutes = value;
  enabled = true;
  refresh();
}

function mountContent({ body, footer, close }: ToolbarPanelSlots) {
  let draft = minutes;
  const slider = createSlider(body, {
    label: 'Minutes', min: 5, max: 60, step: 5, value: draft,
    onChange(value: number) { draft = value; },
  });
  function action(label: string, run: () => void) {
    const button = body.ownerDocument.createElement('button');
    button.type = 'button';
    button.className = 'ui-standard-button';
    button.textContent = label;
    button.onclick = run;
    footer.append(button);
  }
  action('Cancel', close);
  action('Apply', () => { close(); apply(draft); });
  return () => slider.dispose();
}

return () => {
  const { icon: clock, mountContent: custom, ...props } = readProps();
  const items = [15, 25, 45].map(value => ({
    label: value + ' minutes', checked: minutes === value, selectionRole: 'radio' as const,
    action: () => apply(value),
  }));
  return {
    settings: {
      ...props, label: 'Time limit', toggleLabel: 'Enable time limit',
      icon: clock ? icon : undefined, pressed: enabled,
      onPressedChange(value: boolean) { enabled = value; refresh(); },
      ...(custom ? { mountContent, panelClassName: 'time-limit-panel' } : { items }),
    },
    result: enabled || props.toggleMode === 'none' ? minutes + ' minutes' : 'Off',
  };
};`, {
  imports: "import { createIcon, createSlider, type ToolbarPanelSlots } from '@fae-suite/ui';",
  previewClass: 'button-preview', output: true,
});
