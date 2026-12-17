/** Shows react props with click and change handling in a working example. */

const fields = (value, pairs) => pairs.map(([prop, key]) => prop + '={' + value + '.' + key + '}').join(' ');
const click = value => 'onClick={' + value + '.onClick}';
const tabOptions = '{ ...settings, options: settings.options.map(option => ({ ...option, label: nodeContent(option.label), panel: nodeContent(option.panel) })) }';

export const inlineProps = {
  Checkbox: value => '{...' + value + '}',
  SearchInput: value => fields(value, [
    ['type', 'type'], ['aria-label', 'ariaLabel'], ['placeholder', 'placeholder'],
    ['value', 'value'], ['showSearchIcon', 'showSearchIcon'], ['disabled', 'disabled'], ['clearable', 'clearable'],
  ]) + ' onChange={event => ' + value + '.onChange?.(event.currentTarget.value)}',
  AccordionToggle: value => 'open={!!' + value + '.active} ' +
    fields(value, [['aria-label', 'label'], ['disabled', 'disabled'], ['children', 'content']]) + ' ' + click(value),
  SquareAddButton: value => '{...' + value + '} aria-label={' + value + '.label}',
  VisibilityToggleButton: value => 'visible={!!' + value + '.active} ' +
    fields(value, [['label', 'label'], ['tooltip', 'tooltip']]) + ' ' + click(value),
  FavoriteToggleButton: value => 'isFavorite={!!' + value + '.active} label={' + value + '.label} ' + click(value),
};

export const propMaps = {
  SidebarNavigation: `{
    ...settings,
    footer: nodeContent(settings.footer),
    items: settings.items?.map(item => ({ ...item, icon: nodeContent(item.icon), badge: nodeContent(item.badge) })),
    groups: settings.groups?.map(group => ({ ...group,
      items: group.items.map(item => ({ ...item, icon: nodeContent(item.icon), badge: nodeContent(item.badge) })),
    })),
  }`,
  Card: '{ ...settings, children: nodeContent(settings.content) }',
  ButtonGroup: '{ ...settings, children: nodeContent(settings.content) }',
  Collapse: '{ ...settings, children: nodeContent(settings.content) }',
  Section: '{ ...settings, subtitle: nodeContent(settings.subtitle), actions: nodeContent(settings.actions), children: nodeContent(settings.content) }',
  SearchInput: `{
    type: settings.type,
    placeholder: settings.placeholder,
    'aria-label': settings.ariaLabel,
    value: settings.value,
    defaultValue: settings.defaultValue,
    showSearchIcon: settings.showSearchIcon,
    disabled: settings.disabled,
    onChange: event => settings.onChange?.(event.currentTarget.value)
  }`,
  ApplicationTabControl: `{
    ...settings,
    addTrigger: nodeContent(settings.addTrigger),
    getContextMenuItems: undefined,
    renderTabAdornment: settings.renderTabAdornment && (tab => nodeContent(settings.renderTabAdornment!(tab))),
    addPopup: settings.addPopupControl && {
      open: settings.addPopupControl.open,
      onOpenChange: settings.addPopupControl.onOpenChange,
      renderTrigger: actions => nodeContent(settings.addPopupControl!.renderTrigger(actions)),
      renderPopup: actions => nodeContent(settings.addPopupControl!.renderPopup(actions)),
    },
    renderPanel: settings.renderPanel && ((tab: import('@fae-suite/ui').ApplicationTabDefinition,
    active: boolean) => nodeContent(settings.renderPanel!(tab, active)))
  }`,
  Accordion: '{ summary: nodeContent(settings.summary), children: nodeContent(settings.content), headerActions: nodeContent(settings.headerActions), arrowPosition: settings.arrowPosition, defaultOpen: settings.defaultOpen, open: settings.open, onOpenChange: settings.onOpenChange, disabled: settings.disabled }',
  AccordionGroup: '{ ...settings, items: settings.items.map(item => ({ ...item, summary: nodeContent(item.summary), content: nodeContent(item.content), headerActions: nodeContent(item.headerActions) })), onExpandedChange: settings.onExpandedChange && ((ids, item) => { const original = settings.items.find(entry => entry.id === item.id); if (original) settings.onExpandedChange!(ids, original); }) }',
  SurfaceIconButton: "{ label: settings.label ?? '', disabled: settings.disabled, children: nodeContent(settings.content), onClick: event => settings.onClick?.(event.nativeEvent) }",
  ToolbarButton: "{ pressed: settings.active, 'aria-label': settings.label, disabled: settings.disabled, title: settings.tooltip, children: nodeContent(settings.content), onClick: event => settings.onClick?.(event.nativeEvent) }",
  ToggleButton: "{ className: settings.className, pressed: settings.active, 'aria-label': settings.label, disabled: settings.disabled, children: nodeContent(settings.content), onClick: event => settings.onClick?.(event.nativeEvent) }",
  CheckTree: '{ ...settings, nodes: settings.nodes.map(treeNode) }',
  EmailInput: "{ value: settings.value, onChange: settings.onChange, name: settings.name, required: settings.required, maxLength: settings.maxLength, disabled: settings.disabled, placeholder: settings.placeholder, 'aria-label': settings.ariaLabel }",
  PhoneInput: "{ value: settings.value, onChange: settings.onChange, name: settings.name, required: settings.required, maxLength: settings.maxLength, disabled: settings.disabled, placeholder: settings.placeholder, 'aria-label': settings.ariaLabel }",
  ComboBox: `{
    ...settings,
    showBackdrop: settings.showBackdrop ?? false,
    showTooltips: settings.showTooltips ?? false,
    triggerMinWidth: settings.triggerMinWidth ?? 0,
    'aria-invalid': settings['aria-invalid'] === undefined ? undefined : settings['aria-invalid'] === 'true',
    renderOption: settings.renderOption && ((option, selected) => nodeContent(settings.renderOption!(option, selected))),
    renderValue: settings.renderValue && (option => nodeContent(settings.renderValue!(option)))
  }`,
  HamburgerMenu: `{
    ...settings,
    footer: nodeContent(settings.footer),
    triggerContent: nodeContent(settings.triggerContent),
    items: settings.items.map(item => ({ ...item,
    icon: nodeContent(item.icon),
    badge: nodeContent(item.badge)
  })) }`,
  TabSelector: tabOptions,
  ModeToggle: '{ ...settings, options: settings.options.map(option => ({ ...option, label: nodeContent(option.label) })) }',
  FilterChips: "{ ...settings, ariaLabel: settings.ariaLabel ?? 'Filter', options: settings.options.map(option => ({ ...option, label: nodeContent(option.label) })) }",
  FilterSelector: "{ ...settings, ariaLabel: settings.ariaLabel ?? 'Filter', options: settings.options.map(option => ({ ...option, label: nodeContent(option.label) })) }",
  CopyableLabel: '{ ...settings, children: nodeContent(settings.content ?? settings.value) }',
  Toast: '{ ...settings, icon: nodeContent(settings.icon), accessory: nodeContent(settings.accessory) }',
  HintMessage: '{ ...settings, children: nodeContent(settings.content) }',
  PanelHintMessage: '{ ...settings, children: nodeContent(settings.content) }',
  HoverCard: '{ align: settings.align, className: settings.className, trigger: nodeContent(settings.trigger), children: nodeContent(settings.content) }',
  Tooltip: '{ content: nodeContent(settings.content), children: nodeContent(settings.trigger), side: settings.side, sideOffset: settings.sideOffset, delayDuration: settings.delayDuration }',
  DialogHeader: '{ ...settings, title: nodeContent(settings.title), titleIcon: nodeContent(settings.titleIcon), actions: nodeContent(settings.actions), onClose: settings.onClose ?? (() => {}) }',
  DialogHeaderActionButton: '{ ...settings, children: nodeContent(settings.content) }',
  HeaderActionButton: '{ ...settings, children: nodeContent(settings.content) }',
  HorizontalOverflowScroller: '{ ...settings, children: nodeContent(settings.content) }',
  ScrollArea: '{ axis: settings.axis, visibility: settings.visibility, viewportClassName: settings.viewportClassName, children: nodeContent(settings.content) }',
  TextInputDialog: '{ ...settings, defaultValue: settings.value, onConfirm: settings.onConfirm ?? (() => {}), onCancel: settings.onCancel ?? (() => {}) }',
  ConfirmationDialog: '{ ...settings, onConfirm: settings.onConfirm ?? (() => {}), onCancel: settings.onCancel ?? (() => {}) }',
  Dialog: '{ ...settings, title: nodeContent(settings.title), children: createElement(DialogBody, { mount: settings.mountContent }), onClose: settings.onClose ?? (() => {}) }',
  Sheet: '{ ...settings, title: nodeContent(settings.title), children: createElement(DialogBody, { mount: settings.mountContent }) }',
  Form: '{ ...settings, children: nodeContent(settings.content) }',
  Link: '{ ...settings, children: nodeContent(settings.label) }',
  Menu: '{ ...settings, label: nodeContent(settings.label) }',
  Flyout: '{ ...settings, content: undefined, children: nodeContent(settings.content) }',
  PreviewTrigger: '{ ...settings, trigger: nodeContent(settings.trigger), children: nodeContent(settings.content) }',
  Tabs: tabOptions,
  ContextMenu: '{ ...settings, items: settings.items.map(menuEntry), onClose: settings.onClose ?? (() => {}) }',
  DataGrid: '{ settings }',
  PropertyGrid: '{ ...settings, emptyContent: nodeContent(settings.emptyContent) }',
};

export const projection = `function nodeContent(value?: Node | string | null) {
  return typeof value === 'object' && value !== null ? createElement(ExistingNode, { value }) : value;
}

function ExistingNode({ value }: { value: Node }) {
  const slot = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const parent = slot.current!;
    parent.append(value);
    return () => { if (value.parentNode === parent) parent.removeChild(value); };
  }, [value]);
  return createElement('span', { ref: slot, className: 'example-content' });
}`;

const dialogBody = `function DialogBody({ mount }: { mount: (host: HTMLElement) => void | (() => void) }) {
  const host = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => mount(host.current!), [mount]);
  return createElement('div', { ref: host, className: 'example-slot' });
}`;

export const extra = {
  Dialog: dialogBody,
  Sheet: dialogBody,
  ContextMenu: `function menuEntry({ icon, submenu, ...entry }: import('@fae-suite/ui').ContextMenuEntry): import('@fae-suite/ui/react').ContextMenuItem {
  return { ...entry, icon: nodeContent(icon), submenu: submenu?.map(menuEntry) };
}`,
  CheckTree: `function treeNode({ label, children, ...entry }: import('@fae-suite/ui').TreeNode): import('@fae-suite/ui/react').CheckTreeNode {
  return { ...entry, label: nodeContent(label), children: children?.map(treeNode) };
}`,
};

