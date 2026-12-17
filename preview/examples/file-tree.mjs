/** Shows file tree with ce and move handling in a working example. */

import { single } from './single.mjs';

export const fileTree = single('FileTree', `const file = (label: string, badge?: string): FileTreeNode => ({ id: label, label, badge });
const hooks = [file('use-theme.ts'), file('use-focus.ts')];
const lib = [file('format.ts'), file('storage.ts')];
function project(): FileTreeNode[] {
  return [
    { id: 'src', label: 'src', children: [
      { id: 'components', label: 'components', children: [
        file('button.tsx', 'M'), file('input.tsx'), file('modal.tsx', 'A'),
      ] },
      { id: 'hooks', label: 'hooks', folder: true },
      { id: 'lib', label: 'lib', folder: true },
      file('app.tsx'), file('main.tsx'),
    ] },
    file('package.json'), file('tsconfig.json'), file('README.md', 'M'),
    { id: 'archive', label: 'Archive', children: Array.from({ length: 2000 }, (_, i) => file('module-' + (i + 1) + '.ts')) },
  ];
}
let nodes = project();
let expandedIds: ReadonlySet<string> = new Set(['src', 'components']);
let selectedIds: ReadonlySet<string> = new Set();
let result = '';
let previous: ExampleProps | undefined;

function replace(items: readonly FileTreeNode[], id: string, change: (node: FileTreeNode) => FileTreeNode[]): FileTreeNode[] {
  return items.flatMap(item => item.id === id ? change(item)
    : item.children ? [{ ...item, children: replace(item.children, id, change) }] : [item]);
}
function move(node: FileTreeNode, target: FileTreeNode, position: FileTreeDropPosition) {
  const remaining = replace(nodes, node.id, () => []);
  nodes = replace(remaining, target.id, item => position === 'inside'
    ? [{ ...item, children: [...(item.children ?? []), node] }]
    : position === 'before' ? [node, item] : [item, node]);
  if (position === 'inside') expandedIds = new Set(expandedIds).add(target.id);
  result = 'Moved ' + node.label;
  refresh();
}
function loadChildren(node: FileTreeNode, signal: AbortSignal) {
  return new Promise<FileTreeNode[]>((resolve, reject) => {
    const timer = setTimeout(() => resolve(node.id === 'hooks' ? hooks : lib), 650);
    signal.addEventListener('abort', () => { clearTimeout(timer); reject(signal.reason); }, { once: true });
  });
}
return () => {
  const props = readProps();
  if (previous?.selectionMode !== props.selectionMode || previous?.selectFolders !== props.selectFolders) {
    selectedIds = new Set();
  }
  previous = props;
  const settings: FileTreeSettings = {
    ...props, nodes, ariaLabel: 'Project files', expandedIds, selectedIds,
    async loadChildren(node, signal) {
      const loaded = await loadChildren(node, signal);
      nodes = replace(nodes, node.id, folder => [{ ...folder, children: loaded }]);
      refresh();
      return loaded;
    },
    onExpandedChange(ids, node) { expandedIds = ids; result = (ids.has(node.id) ? 'Expanded ' : 'Collapsed ') + node.label; refresh(); },
    onSelectionChange(ids) { selectedIds = ids; result = ids.size + ' selected'; refresh(); },
    onOpen(node) { result = 'Opened ' + node.label; refresh(); },
    onFocusChange(node) { result = 'Focused ' + node.label; refresh(); },
    contextMenuItems: (node, expanded) => [
      node.folder || node.children ? {
        label: expanded ? 'Collapse folder' : 'Expand folder',
        action() {
          const next = new Set(expandedIds);
          if (expanded) next.delete(node.id);
          else next.add(node.id);
          expandedIds = next;
          refresh();
        },
      } : { label: 'Open', action() { settings.onOpen?.(node); } },
      { label: 'Show details', action() {
        result = node.label + ' · ' + (node.children ? node.children.length + ' items' : node.folder ? 'Folder' : 'File');
        refresh();
      } },
    ],
    onMove: props.sort === 'none' ? move : undefined,
    onMoveStart(node) { result = 'Moving ' + node.label; refresh(); },
    onMoveCancel(node) { result = 'Cancelled move for ' + node.label; refresh(); },
    canDrop: (_, target, position) => position !== 'inside' || target.children !== undefined,
    onRename(node, label) {
      nodes = replace(nodes, node.id, item => [{ ...item, label }]);
      result = 'Renamed ' + node.label + ' to ' + label;
      refresh();
    },
    onDelete(node) {
      nodes = replace(nodes, node.id, () => []);
      result = 'Removed ' + node.label;
      refresh();
    },
  };
  return { settings, result };
};`, {
  imports: "import type { FileTreeNode, FileTreeDropPosition, FileTreeSettings } from '@fae-suite/ui';",
  output: true,
});
