/** Shows markup configured with children, component, and pad. */

export const html = (tag, attrs, ...children) => ({ tag, attrs, children });
export const ui = (component, settings, children) => ({ component, settings, children: children ? [children] : [] });
export const text = (expr) => ({ expr });
export const each = (item, list, node, key = item) => ({ item, list, node, key });
export const when = (condition, node) => ({ condition, node });
export const bind = (expr) => ({ expr });
const escape = s => String(s).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const tagFor = name => name === 'ApplicationTabControl' ? 'ui-application-tabs' : 'ui-' + name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
export const elementTag = tagFor;
const attr = (name, value) => ' ' + name + '="' + escape(value) + '"';

export function markup(nodes, framework, reactProps) {
  const components = new Set();
  const bindings = new Map();
  const react = framework === 'react', vue = framework === 'vue', angular = framework === 'angular';
  const web = framework === 'element';
  function binding(expr, locals, arg) {
    const name = expr.replace(/^v\./, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36) || 'value';
    let key = name;
    for (let i = 2; bindings.has(key); i++) key = name + '-' + i;
    bindings.set(key, '(' + ['v', 'scope', ...(arg ? [arg] : [])].join(', ') + ') => { ' +
      (locals.length ? 'const { ' + locals.join(', ') + ' } = scope; ' : '') + 'return (' + expr + '); }');
    return key;
  }
  function render(node, depth, locals = [], key) {
    const pad = '  '.repeat(depth);
    if (typeof node === 'string') return pad + (react ? '{' + JSON.stringify(node) + '}' : escape(node));
    if ('expr' in node) return pad + (react ? '{' + node.expr + '}' : web ? '<span' + attr('data-text', binding(node.expr, locals)) + '></span>' : '{{ ' + node.expr + ' }}');
    if ('condition' in node) {
      const { node: child, condition } = node;
      const value = render(child, depth + 1, locals);
      if (react) return pad + '{' + condition + ' && (\n' + value + '\n' + pad + ')}';
      if (vue) return pad + '<template' + attr('v-if', condition) + '>\n' + value + '\n' + pad + '</template>';
      if (angular) return pad + '@if (' + condition + ') {\n' + value + '\n' + pad + '}';
      return pad + '<template' + attr('data-if', binding(condition, locals)) + '>\n' + value + '\n' + pad + '</template>';
    }
    if ('item' in node) {
      const { item, list, key, node: child } = node;
      const value = render(child, depth + 1, [...locals, item], react ? key : undefined);
      if (react) return pad + '{(' + list + ').map(' + item + ' => (\n' + value + '\n' + pad + '))}';
      if (vue) return pad + '<template' + attr('v-for', item + ' in ' + list) + attr(':key', key) + '>\n' + value + '\n' + pad + '</template>';
      if (angular) return pad + '@for (' + item + ' of ' + list + '; track ' + key + ') {\n' + value + '\n' + pad + '}';
      return pad + '<template' + attr('data-each', binding(list, locals)) + attr('data-item', item) +
        attr('data-key', binding(key, [...locals, item])) + '>\n' + value + '\n' + pad + '</template>';
    }
    let tag = node.tag, attrs = '', renderedChildren;
    if (node.component) {
      const { component, settings } = node;
      components.add(component);
      tag = react || vue ? component : tagFor(component);
      const selection = ['ComboBox', 'TabSelector'].includes(component);
      const property = component === 'Splitter' ? 'options' : 'settings';
      if (react) {
        const rendered = reactProps(component, settings, node.children.map(child => render(child, depth + 1, locals)).join('\n'));
        attrs = ' ' + rendered.attrs;
        renderedChildren = rendered.children;
      }
      if (vue) attrs = attr('class', 'example-slot') + attr(':' + property, settings) + (selection ? attr('@change', settings + '.onChange($event)') : '');
      if (angular) attrs = attr('class', 'example-slot') + attr('[' + property + ']', settings) + (selection ? attr('(selectionChange)', settings + '.onChange($event)') : '');
      if (web) attrs = attr('data-' + property, binding(settings, locals)) +
        (selection ? attr('data-on-selection-change', binding(settings + '.onChange(event.detail)', locals, 'event')) : '');
    } else {
      for (const [name, value] of Object.entries(node.attrs)) {
        if (typeof value === 'string') attrs += attr(react && name === 'class' ? 'className' : name, value);
        else if (name.startsWith('@')) {
          const event = name.slice(1);
          if (react) attrs += ' on' + event[0].toUpperCase() + event.slice(1) + '={event => ' + value.expr + '}';
          if (vue) attrs += attr(name, value.expr.replaceAll(/\bevent\b/g, '$event'));
          if (angular) attrs += attr('(' + event + ')', value.expr.replaceAll(/\bevent\b/g, '$event'));
          if (web) attrs += attr('data-on-' + event, binding(value.expr, locals, 'event'));
        } else if (react) attrs += ' ' + name + '={' + value.expr + '}';
        else if (vue) attrs += attr(':' + name, value.expr);
        else if (angular) attrs += attr('[' + (/^(aria|data)-/.test(name) ? 'attr.' : '') + name + ']', value.expr);
        else attrs += attr('data-bind-' + name, binding(value.expr, locals));
      }
    }
    if (key) attrs += ' key={' + key + '}';
    if (react && node.component && renderedChildren) return pad + '<' + tag + attrs + '>\n' + renderedChildren + '\n' + pad + '</' + tag + '>';
    if (!node.children.length && node.component && (react || vue)) return pad + '<' + tag + attrs + ' />';
    if (!node.component && node.children.length === 1 &&
      (typeof node.children[0] === 'string' || 'expr' in node.children[0])) {
      const child = node.children[0];
      if (web && typeof child !== 'string') {
        return pad + '<' + tag + attrs + attr('data-text-content', binding(child.expr, locals)) + '></' + tag + '>';
      }
      return pad + '<' + tag + attrs + '>' + render(child, 0, locals) + '</' + tag + '>';
    }
    const content = node.component && react ? '' : node.children.map(child => render(child, depth + 1, locals)).join('\n');
    if (node.component && react) return pad + '<' + tag + attrs + ' />';
    if (node.component && content) {
      const element = pad + '<' + tag + attrs + (react || vue ? ' />' : '></' + tag + '>');
      return react ? element : pad + '<div hidden>\n' + content + '\n' + pad + '</div>\n' + element;
    }
    return pad + '<' + tag + attrs + '>' + (content ? '\n' + content + '\n' + pad : '') + '</' + tag + '>';
  }
  const template = render(html('div', { class: 'example-surface' }, ...nodes), 0);
  return { template, components: [...components], bindings };
}
