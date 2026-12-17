/** Shows examples shared configured with class. */

import { html, ui, text, each, bind } from '../markup.mjs';

export const form = (title, ...children) => html('div', { class: 'form-card' }, ...(title ? [html('h2', {}, title)] : []), ...children);
export const field = (label, node) => html('div', { class: 'field' }, html('span', { class: 'field-label' }, label), html('div', { class: 'field-control' }, node));
export const result = (value = 'v.result') => html('output', { class: 'value' }, text(value));
export const button = (label, handler, attrs = {}) => html('button', { type: 'button', class: 'ui-standard-button', '@click': bind(handler), ...attrs }, label);
export const list = (values, className = 'document-list', attrs = {}) =>
  html('ul', { class: className, ...attrs }, each('item', values, html('li', {}, text('item'))));
export const control = (name, field) => ui(name, 'v.' + field);
