/** Shows how to configure single with nodes and native. */

import { bind, html, text, ui, when } from '../markup.mjs';
import { button, control, field, result } from './shared.mjs';

export function single(component, setup, {
  factory = 'create' + component, previewClass, label, output = false, outputStyle = false, openLabel, controlledOpen = false,
  trigger, imports, children, wide = Boolean(label),
} = {}) {
  const node = children ? ui(component, 'v.settings', children) : control(component, 'settings');
  const content = openLabel ? [button(openLabel, 'v.show()', trigger ? { 'data-part': 'trigger' } : {}), controlledOpen ? node : when('v.open', node)]
    : [label ? field(label, node) : node];
  if (output) content.push(outputStyle ? html('output', { class: 'value', style: bind('v.outputStyle') }, text('v.result')) : result());
  return {
    imports, setup,
    nodes: [html('div', { class: previewClass ?? (wide ? 'form-card' : 'compact-preview') }, ...content)],
    native: { factory, previewClass, label, output, outputStyle, openLabel, controlledOpen, trigger, wide },
  };
}

export const value = (initial, fields = '', type = 'string') => `const settings = {
  ${fields}value: ${initial},
  onChange(value: ${type}) { settings.value = value; refresh(); },
};
return () => ({ settings });`;

export const choiceModel = (choices, ariaLabel) => value(JSON.stringify(choices[0]),
  `ariaLabel: ${JSON.stringify(ariaLabel)}, options: ${JSON.stringify(choices)}.map(label => ({ label, value: label })),
  `);

