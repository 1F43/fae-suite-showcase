/** Creates DOM elements and action buttons for the showcase. */

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = text;
  return node;
}
export function button(label: string, action: () => void) {
  const node = el('button', 'ui-standard-button', label);
  node.type = 'button';
  node.onclick = action;
  return node;
}
export function field(host: HTMLElement, label: string) {
  const row = el('div', 'field');
  const slot = el('div', 'field-control');
  row.append(el('span', 'field-label', label), slot);
  host.append(row);
  return slot;
}
export function form(host: HTMLElement, title = '') {
  const card = el('div', 'form-card');
  if (title) card.append(el('h2', '', title));
  host.append(card);
  return card;
}
