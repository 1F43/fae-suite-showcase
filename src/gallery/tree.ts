import { createScrollArea, createCheckTree, createSearchInput } from '@fae-suite/ui';

export function tree(host: HTMLElement) {
  host.innerHTML = `<div class="widget"><strong>Choose form components</strong><div data-query></div>
    <div class="component-tree"></div><output data-selection></output></div>`;
  const group = (label: string, items: string[]) => ({ id: label, label, children: items.map(id => ({ id, label: id })) });
  const nodes = [
    group('Fields', ['Text field', 'Number input', 'Date picker', 'Combo box']),
    group('Validation', ['Email input', 'Password input', 'One-time password']),
    group('Feedback', ['Hint message', 'Toast', 'Confirmation dialog']),
  ];
  let selected: ReadonlySet<string> = new Set(['Text field', 'Number input', 'Email input', 'Toast']);
  let query = '';
  const settings = () => ({
    ariaLabel: 'Select components', nodes, selectedLeafIds: selected, showCounts: false,
    defaultExpandedIds: ['Fields', 'Validation'], selectionScope: 'visible' as const,
    visibleIds: query ? new Set(nodes.flatMap(node => node.children.filter(item =>
      (node.label + ' ' + item.label).toLowerCase().includes(query)).map(item => item.id))) : undefined,
    expandedIds: query ? new Set(nodes.map(node => node.id)) : undefined,
    onSelectionChange(next: ReadonlySet<string>) { selected = next; update(); },
  });
  const content = document.createElement('div');
  const scroll = createScrollArea(host.querySelector('.component-tree')!, { content });
  const check = createCheckTree(content, settings());
  const search = createSearchInput(host.querySelector('[data-query]')!, {
    ariaLabel: 'Find components', placeholder: 'Find components…', clearable: true,
    onChange(value) { query = value.toLowerCase().trim(); update(); },
  });
  function update() {
    check.update(settings());
    host.querySelector('output')!.textContent = selected.size + ' of ' + nodes.reduce((total, node) => total + node.children.length, 0) + ' components selected';
  }
  update();
  return () => { check.dispose(); scroll.dispose(); search.dispose(); };
}
