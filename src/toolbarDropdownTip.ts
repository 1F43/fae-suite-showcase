import type { OptionValues } from '@fae-suite/docs/example';

export function toolbarDropdownTip(values: Readonly<OptionValues>) {
  if (values.disabled) return 'Turn off Disabled in Props to try the dropdown.';
  const split = values.toggleMode !== 'none';
  const trigger = split ? 'the arrow button' : 'the dropdown';
  const instructions = !values.mountContent
    ? `Open ${trigger} and choose a time limit.`
    : `Open ${trigger}, adjust the minutes and select Apply. Cancel keeps the previous value.`;
  if (!split) return instructions;
  const toggle = values.toggleMode === 'body' ? 'main button' : values.icon ? 'clock button' : 'checkmark button';
  return instructions + ` Use the ${toggle} to turn the saved limit on or off.`;
}
