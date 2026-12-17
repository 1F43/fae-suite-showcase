/** Shows how to configure preview options with native, toggle, and search. */

import { mediaOptions } from './examples/media-options.mjs';
import { iconNames } from '@fae-suite/ui';

const toggle = (key, label, value = false) => ({ key, label, value, kind: 'toggle' });
const number = (key, label, value, min, max, step = 1) => ({ key, label, value, min, max, step, kind: 'number' });
const select = (key, label, value, choices, choiceLabels) => ({ key, label, value, choices, choiceLabels, kind: 'select' });
const forSlot = (slot, ...fields) => ({ slot, fields });
const forSettings = (...fields) => forSlot('settings', ...fields);
const forModel = (...fields) => ({ fields, modelReadsOptions: true });
const tone = (value) => select('tone', 'Tone', value, ['info', 'success', 'warning', 'error']);
const text = (key, label, value = '') => ({ key, label, value, kind: 'text' });
const color = (key, label) => ({ key, label, value: '', kind: 'color' });
const showWhen = (field, key, ...values) => ({ ...field, visibleWhen: [...(field.visibleWhen ?? []), { key, values }] });
const group = (name, ...fields) => fields.map(field => ({ ...field, group: name }));
const orientation = (value = 'horizontal') => select('orientation', 'Orientation', value, ['horizontal', 'vertical']);
const placement = (value = 'bottom') => select('side', 'Preferred side', value, ['top', 'bottom', 'left', 'right']);
const alignment = select('align', 'Alignment', 'start', ['start', 'center', 'end']);
const elevation = () => select('elevation', 'Elevation', 'floating', ['flat', 'raised', 'floating']);
const validation = select('validationBehavior', 'Validation', 'native', ['native', 'aria'], {
  native: 'Browser validation', aria: 'Inline / ARIA',
});
const fieldStates = [toggle('disabled', 'Disabled'), toggle('readOnly', 'Read only'), toggle('invalid', 'Invalid')];
const searchField = select('showSearch', 'Search field', 'auto', ['auto', true, false], { true: 'Show', false: 'Hide' });
const navigationOptions = (search, mobile) => [
  select('presentation', 'Presentation', 'rail', ['rail', 'tabs']),
  elevation(),
  select('placement', 'Placement', 'start', ['start', 'end', 'top', 'bottom']),
  select('mobilePlacement', 'Narrow layout', mobile, ['inherit', 'top', 'bottom'], { inherit: 'Keep placement' }),
  toggle('resizable', 'Resizable', true), toggle('collapsible', 'Collapsible', true),
  toggle('animatePanels', 'Animate panel changes', true),
  select('scrollbarVisibility', 'Scrollbar visibility', 'auto', ['auto', 'always']),
  number('minWidth', 'Minimum width', 120, 80, 160, 10), number('maxWidth', 'Maximum width', 270, 180, 420, 10),
  toggle('search', 'Search field', search), toggle('showIcons', 'Show icons', true),
  toggle('showInitials', 'Use initials for missing icons'),
];
export const tabNames = ['Overview', 'Foundations', 'Components', 'Patterns', 'Accessibility', 'Experiments', 'Archive'];
export const modeNames = ['Inspect', 'Edit', 'Review'];
export const filterNames = ['All', 'Assigned', 'Archived'];
const swatchLabels = { '': 'Theme', 'var(--preview-plum)': 'Plum', 'var(--preview-slate)': 'Slate', 'var(--preview-forest)': 'Forest' };

const dialogBehavior = [
  toggle('animate', 'Animate', true), toggle('closeOnEscape', 'Close on Escape', true),
  toggle('closeOnBackdrop', 'Close on backdrop click', true), toggle('restoreFocus', 'Restore trigger focus', true),
];
const disabled = toggle('disabled', 'Disabled');
const required = toggle('required', 'Required');
const sliderBounds = [number('min', 'Minimum', 0, -100, 15), number('max', 'Maximum', 100, 80, 200), disabled];
const splitOptions = [select('arrowPosition', 'Arrow position', 'right', ['right', 'left', 'top', 'bottom']), toggle('compact', 'Compact'), disabled];

export const exampleOptions = {
  'theme-switch': forSettings(disabled),
  'menu-bar': forModel(disabled),
  'accordion-toggle': forSettings(disabled),
  'icon-button': forModel(
    select('variant', 'Variant', 'both', ['both', 'transparent', 'bordered']),
    { ...select('icon', 'Fourth action', 'custom', ['custom', ...[...iconNames].sort()]), searchable: true },
    disabled,
  ),
  'toolbar-button': forModel(disabled),
  switch: forSettings(disabled),
  'filter-chips': forSettings(toggle('keyboardNavigation', 'Arrow-key navigation', true)),
  'copyable-label': forSettings(text('value', 'Value', 'DOC-4821')),
  'hint-message': { ...forSlot('hints', toggle('announce', 'Screen reader announcements')), list: true },
  'image-cropper': forModel(
    toggle('grid', 'Show guide grid', true), toggle('animate', 'Animate handles', true),
    toggle('disabled', 'Disabled'),
  ),
  'drop-zone': forModel(
    text('accept', 'Accepted formats', '.jpg,.jpeg,.png,.webp'),
    select('selectionMode', 'Selection', 'multiple', ['single', 'multiple']),
    showWhen(number('maxFiles', 'Maximum files', 10, 1, 50), 'selectionMode', 'multiple'),
    number('maxFileSize', 'Maximum bytes per file', 5000000, 100000, 20000000, 100000),
    toggle('compact', 'Compact'), toggle('invalid', 'Invalid'), disabled,
  ),
  ...mediaOptions({ group, forModel, number, select, text, toggle, showWhen }),
  toggle: forModel(disabled),
  'toolbar-dropdown': forModel(
    toggle('mountContent', 'Custom panel', true),
    select('toggleMode', 'Toggle target', 'icon', ['icon', 'body', 'none'], { icon: 'Icon', body: 'Main button', none: 'No toggle' }),
    toggle('icon', 'Show icon', true),
    showWhen(select('arrowPosition', 'Arrow position', 'right', ['right', 'left', 'top', 'bottom']), 'toggleMode', 'icon', 'body'),
    placement(), alignment, toggle('hideTitle', 'Hide label'), toggle('disabled', 'Disabled')),
  'mode-dropdown': forSettings(disabled,
    toggle('showTooltips', 'Option tooltips', true), toggle('showBackdrop', 'Capture outside clicks'),
    number('triggerGap', 'Trigger gap', 6, 0, 20), number('triggerPadding', 'Trigger padding', 8, 0, 24)),
  'filter-toolbar': forSettings(toggle('keyboardNavigation', 'Arrow-key navigation', true), select('scrollBehavior', 'Motion', 'smooth', ['smooth', 'instant']), number('scrollStep', 'Scroll distance', 120, 40, 320, 10)),
  'split-toggle': forModel(...splitOptions),
  'split-button': forModel(...splitOptions),
  search: forSettings(disabled, toggle('clearable', 'Clear button', true), toggle('showSearchIcon', 'Search icon', true)),
  'combo-box': forModel(searchField, disabled, select('variant', 'Variant', 'default', ['default', 'inline']),
    toggle('showTooltips', 'Option tooltips', true), number('triggerGap', 'Trigger gap', 6, 0, 20), toggle('showBackdrop', 'Capture outside clicks'),
    toggle('closeOnSelect', 'Close on selection', true)),
  colors: forSettings(select('format', 'Color input format', 'hex', ['hex', 'rgb', 'hsl', 'hsv'],
    { hex: 'HEX', rgb: 'RGB', hsl: 'HSL', hsv: 'HSV' }), toggle('allowAlpha', 'Allow opacity', true)),
  'color-picker-popover': forModel(select('format', 'Color input format', 'hex', ['hex', 'rgb', 'hsl', 'hsv'],
    { hex: 'HEX', rgb: 'RGB', hsl: 'HSL', hsv: 'HSV' }), toggle('allowAlpha', 'Allow opacity', true), toggle('disabled', 'Disabled')),
  'data-grid': { ...forModel(
    ...group('Rows', select('rowHeightMode', 'Row height mode', 'auto', ['auto', 'fixed']),
      number('rowHeight', 'Row height', 38, 28, 52, 2), number('overscan', 'Extra rows', 6, 0, 24, 2),
      toggle('newestFirst', 'Newest first'), toggle('freezeRowOrder', 'Freeze row order'),
      number('groupRowHeight', 'Group row height', 38, 26, 68), number('detailEstimatedHeight', 'Estimated detail height', 120, 40, 360, 10)),
    ...group('Columns', toggle('columnVirtualization', 'Virtualize columns', true),
      toggle('fitColumnsToWidth', 'Fit columns', true), toggle('showHeader', 'Header', true),
      toggle('columnFixing', 'Pin columns', true)),
    ...group('Selection and paging', select('selectionMode', 'Selection', 'multiple', ['single', 'multiple']),
      showWhen(select('multipleSelectionBehavior', 'Selection click', 'replace', ['replace', 'toggle']), 'selectionMode', 'multiple'),
      toggle('paging', 'Pagination'),
      showWhen(number('pageSize', 'Page size', 25, 5, 100, 5), 'paging', true)),
    ...group('Status', toggle('loading', 'Loading'))), disposable: true },
  'property-grid': forModel(
    ...group('Layout', number('rowHeight', 'Row height', 38, 28, 52, 2), number('overscan', 'Extra rows', 8, 0, 24, 2),
      toggle('defaultExpanded', 'Expand categories', true), toggle('searchable', 'Built-in search field'))),
  dialog: forModel(elevation(),
    select('variant', 'Variant', 'default', ['default', 'confirmation']), ...dialogBehavior),
  'confirmation-dialog': forSettings(...dialogBehavior, select('type', 'Tone', 'info', ['info', 'warning', 'danger']), toggle('showCancel', 'Show Cancel', true), elevation()),
  'text-input-dialog': forSettings(toggle('showCancel', 'Show Cancel', true),
    ...dialogBehavior, select('surface', 'Panel surface', 'secondary', ['primary', 'secondary']), elevation()),
  'panel-hint-message': forModel(tone('info'), toggle('announce', 'Screen reader announcements')),
  tooltip: forSettings(disabled, toggle('disableHoverableContent', 'Dismiss on trigger leave'), select('side', 'Preferred side', 'top', ['top', 'bottom', 'left', 'right']),
    number('sideOffset', 'Gap from trigger', 8, 0, 24, 2), number('delayDuration', 'Hover delay (ms)', 200, 0, 800, 50)),
  'hover-card': forSettings(select('align', 'Alignment', 'start', ['start', 'center', 'end'])),
  checkbox: forModel(toggle('indeterminate', 'Mixed state'), toggle('disabled', 'Disabled'),
    toggle('readOnly', 'Read only'), toggle('required', 'Required')),
  autocomplete: forModel(
    ...group('Results', select('presentation', 'Presentation', 'popover', ['popover', 'inline']),
      toggle('showOnFocus', 'Show on focus', true), toggle('autoFocusOption', 'Highlight first result', true),
      toggle('closeOnSelect', 'Close on selection', true), toggle('selectOnBlur', 'Select on blur'),
      toggle('shouldFocusWrap', 'Wrap arrow navigation', true), toggle('loading', 'Loading'),
      toggle('virtualize', 'Virtualize results', true)),
    ...group('Field', toggle('showSearchIcon', 'Search icon', true),
      toggle('required', 'Required'), ...fieldStates)),
  'checkbox-group': forModel(orientation('vertical'), ...fieldStates, toggle('required', 'Require a choice'),
    validation),
  form: forModel(validation, select('autoComplete', 'Browser autofill', 'on', ['on', 'off'])),
  link: forModel(select('variant', 'Variant', 'accent', ['accent', 'quiet']),
    select('underline', 'Underline', 'always', ['always', 'hover', 'none']),
    select('target', 'Open in', '_self', ['_self', '_blank'], { _self: 'Current tab', _blank: 'New tab' }),
    select('current', 'Current location', false, [false, 'page', 'step', 'location', 'date', 'time'], { false: 'None' }),
    toggle('disabled', 'Disabled')),
  menu: forModel(select('trigger', 'Trigger', 'press', ['press', 'contextMenu', 'longPress'],
    { contextMenu: 'Context menu', longPress: 'Long press' }), placement(), alignment, elevation(),
    select('selectionMode', 'Selection', 'none', ['none', 'single', 'multiple']),
    toggle('showIndicator', 'Show chevron', true), toggle('disallowEmptySelection', 'Require a selection'),
    toggle('loading', 'Loading'),
    number('maxHeight', 'Maximum height', 260, 100, 400, 20), toggle('disabled', 'Disabled')),
  meter: forModel(number('value', 'Value', 65, 0, 100, 5), number('min', 'Minimum', 0, 0, 50, 5),
    number('max', 'Maximum', 100, 50, 200, 5),
    select('tone', 'Tone', 'accent', ['accent', 'success', 'warning', 'error']),
    toggle('showValue', 'Show value', true), toggle('animate', 'Animate value', true), toggle('compact', 'Compact')),
  flyout: forModel(placement(), alignment, number('offset', 'Gap from trigger', 6, 0, 24, 2),
    toggle('matchWidth', 'Match trigger width'), toggle('closeOnEscape', 'Escape closes', true),
    toggle('closeOnOutside', 'Outside click closes', true)),
  'preview-trigger': forModel(placement('top'), alignment,
    number('sideOffset', 'Gap from trigger', 8, 0, 24, 2), number('delay', 'Open delay (ms)', 400, 0, 1200, 50),
    number('closeDelay', 'Close delay (ms)', 200, 0, 800, 50), number('longPressDelay', 'Long press (ms)', 500, 250, 1000, 50),
    toggle('disabled', 'Disabled')),
  'progress-list': forModel(orientation()),
  sheet: forModel(select('position', 'Position', 'bottom', ['top', 'right', 'bottom', 'left', 'start', 'end', 'center']), elevation(),
    text('snapPoints', 'Snap points (%)', '50, 80'),
    select('swipeDirection', 'Swipe direction', null, [null, 'top', 'right', 'bottom', 'left', 'start', 'end', 'vertical', 'horizontal'],
      { null: 'Follow position' }), toggle('swipeToClose', 'Swipe to close', true),
    toggle('preventDismissal', 'Prevent gesture dismissal'), ...dialogBehavior),
  'tag-group': forModel(select('selectionMode', 'Selection', 'multiple', ['none', 'single', 'multiple']),
    select('selectionBehavior', 'Click behavior', 'toggle', ['toggle', 'replace']),
    toggle('disallowEmptySelection', 'Require a selection'),
    toggle('invalid', 'Invalid'), toggle('disabled', 'Disabled')),
  'token-field': forModel(toggle('allowsNewlines', 'Allow new lines', true),
    ...fieldStates),
  'tab-styles': forModel(orientation(), toggle('animatePanels', 'Animate panel changes', true),
    select('keyboardActivation', 'Keyboard activation', 'automatic', ['automatic', 'manual']),
    toggle('shouldFocusWrap', 'Wrap arrow navigation', true), toggle('keepPanelsMounted', 'Keep panels mounted', true),
    toggle('disabled', 'Disabled')),
  'number-input': forModel(disabled, select('inputMode', 'Input mode', 'decimal', ['numeric', 'decimal']), number('min', 'Minimum', 1, 0, 4), number('max', 'Maximum', 12, 4, 40), number('step', 'Step', 1, 1, 4),
    select('variant', 'Variant', 'default', ['default', 'inline']), text('unit', 'Unit'),
    select('formatOptions.style', 'Number format', 'decimal', ['decimal', 'currency', 'percent']),
    number('formatOptions.maximumFractionDigits', 'Maximum fraction digits', 2, 0, 6),
    select('wheelStep', 'Mouse wheel', 'hover', [false, 'focus', 'hover'], { false: 'Off', focus: 'While focused', hover: 'On hover' })),
  'temporal-picker': forModel(
    select('kind', 'Fields', 'datetime', ['date', 'time', 'datetime'], { datetime: 'Date and time' }),
    select('mode', 'Selection', 'single', ['single', 'range', 'multiple'], { range: 'Range (from/to)' }),
    showWhen(select('clockFormat', 'Clock', 'locale', ['locale', '12-hour', '24-hour'],
      { locale: 'System format', '12-hour': '12-hour', '24-hour': '24-hour' }), 'kind', 'time', 'datetime'),
    showWhen(number('minuteStep', 'Minute step', 1, 1, 30), 'kind', 'time', 'datetime'),
    showWhen(select('firstDayOfWeek', 'First day of week', null, [null, 0, 1, 2, 3, 4, 5, 6], {
      null: 'System default', 0: 'Sunday', 1: 'Monday', 2: 'Tuesday', 3: 'Wednesday', 4: 'Thursday', 5: 'Friday', 6: 'Saturday',
    }), 'kind', 'date', 'datetime'),
    showWhen(text('minDate', 'Earliest date (YYYY-MM-DD)', '2026-12-01'), 'kind', 'date', 'datetime'),
    showWhen(text('maxDate', 'Latest date (YYYY-MM-DD)', '2026-12-31'), 'kind', 'date', 'datetime'),
    showWhen(text('minTime', 'Earliest time (HH:mm)', '09:00'), 'kind', 'time', 'datetime'),
    showWhen(text('maxTime', 'Latest time (HH:mm)', '18:00'), 'kind', 'time', 'datetime'),
    toggle('clearable', 'Clear controls', true)),
  'mode-selector': forSettings(toggle('keyboardNavigation', 'Arrow-key navigation', true)),
  'choice-toggle': forSettings(number('height', 'Height', 34, 26, 48),
    number('borderRadius', 'Corner radius', 6, 0, 20), toggle('keyboardNavigation', 'Arrow-key navigation', true)),
  'tab-selector': forModel(disabled, orientation(), toggle('shouldFocusWrap', 'Wrap arrow navigation', true),
    toggle('keepPanelsMounted', 'Keep panels mounted', true), select('keyboardActivation', 'Keyboard activation', 'automatic', ['automatic', 'manual']),
    select('appearance', 'Appearance', 'segmented', ['segmented', 'line'], { line: 'Underline' }),
    toggle('animatePanels', 'Animate panel changes', true)),
  'email-input': forSettings(disabled, toggle('required', 'Required', true), number('maxLength', 'Maximum length', 320, 8, 320)),
  'phone-input': forSettings(disabled, toggle('required', 'Required', true), number('maxLength', 'Maximum length', 32, 7, 32)),
  'country-selector': forModel(searchField, disabled, toggle('allowEmpty', 'Allow empty selection')),
  'file-picker': forModel(
    select('selectionMode', 'Choose', 'single', ['single', 'multiple', 'directory'],
      { single: 'One file', multiple: 'Multiple files', directory: 'Folder' }),
    showWhen(text('accept', 'Extensions or MIME types', '.png,.jpg,.jpeg'), 'selectionMode', 'single', 'multiple'),
    showWhen(toggle('dropEnabled', 'Accept dropped files', true), 'selectionMode', 'single', 'multiple'),
    number('maxFileSize', 'Maximum bytes per file', 5000000, 100000, 20000000, 100000),
    showWhen(number('maxFiles', 'Maximum files', 4, 1, 20), 'selectionMode', 'multiple', 'directory')),
  'text-field': forSettings(disabled, toggle('required', 'Required', true)),
  'text-area': forSettings(disabled, required, toggle('autosize', 'Grow with content', true),
    number('minRows', 'Minimum rows', 2, 1, 3), number('maxRows', 'Maximum rows', 5, 3, 8)),
  'multi-select': forModel(searchField, disabled, number('maxSelected', 'Selection limit', 3, 1, 5),
    toggle('closeOnSelect', 'Close on selection', false)),
  'tag-input': forSettings(...fieldStates, toggle('addOnPaste', 'Add on paste', true), toggle('fill', 'Fill width'), number('maxSelected', 'Tag limit', 5, 1, 10),
    toggle('addOnBlur', 'Add on blur'),
    select('pasteDelimiter', 'Split pasted text on', ',', ['', ',', '\n'],
      { '': 'Keep as text', ',': 'Commas', '\n': 'Line breaks' })),
  'progress-bar': forModel(number('value', 'Progress (%)', 65, 0, 100, 5),
    toggle('indeterminate', 'Unknown duration'),
    select('tone', 'Tone', 'accent', ['accent', 'success', 'warning', 'error']),
    select('effect', 'Fill effect', 'shimmer', ['plain', 'shimmer', 'stripes']), toggle('animate', 'Animate', true)),
  breadcrumbs: forSettings(select('collapseFrom', 'Collapse from', 'start', ['start', 'end']),
    number('maxVisibleItems', 'Visible links', 3, 1, 5)),
  section: forSettings(disabled, toggle('keepMounted', 'Keep content mounted', true), toggle('collapsible', 'Collapsible', true),
    elevation(), toggle('animate', 'Animate', true)),
  'button-group': forSettings(select('orientation', 'Orientation', 'horizontal', ['horizontal', 'vertical']),
    toggle('connected', 'Connected', true), toggle('fill', 'Fill width', true), toggle('equalWidth', 'Equal widths'),
    toggle('keyboardNavigation', 'Arrow-key navigation', true)),
  card: forModel(elevation(), disabled,
    toggle('interactive', 'Clickable', true), toggle('selected', 'Selected')),
  collapse: forSettings(toggle('animate', 'Animate', true), toggle('keepMounted', 'Keep content mounted', true)),
  'radio-group': forSettings(disabled, required, select('orientation', 'Orientation', 'vertical', ['vertical', 'horizontal'])),
  slider: forSettings(...sliderBounds, number('step', 'Step', 1, 1, 10), orientation()),
  'range-slider': forSettings(...sliderBounds, number('step', 'Step', 1, 1, 10), orientation(),
    number('minStepsBetweenThumbs', 'Minimum steps between thumbs', 5, 0, 10)),
  'slim-loader': forModel(
    number('dotSize', 'Dot size', 9, 3, 18), number('duration', 'Duration (ms)', 1350, 200, 4000, 50),
    color('color', 'Base color'), color('dotColors.0', 'First dot'), color('dotColors.1', 'Second dot'), color('dotColors.2', 'Third dot'),
    toggle('decorative', 'Decorative')),
  spinner: forModel(
    number('size', 'Size', 40, 12, 96), number('strokeWidth', 'Stroke width', 3, 1, 5),
    number('duration', 'Duration (ms)', 800, 200, 4000, 50), color('color', 'Color'),
    color('trackColor', 'Track color'),
    toggle('decorative', 'Decorative')),
  accordion: { ...forSlot('sections', disabled, select('arrowPosition', 'Arrow position', null, [null, 'left', 'right'])), list: true },
  'accordion-group': forSettings(select('selectionMode', 'Open sections', 'single', ['single', 'multiple']),
    toggle('collapsible', 'Allow all sections closed', true), toggle('keyboardNavigation', 'Arrow-key navigation', true)),
  tree: forModel(text('filter', 'Filter leaves'), toggle('showCounts', 'Item counts', true), number('maxSelected', 'Selection limit', 3, 1, 3),
    select('selectionScope', 'Parent selection applies to', 'visible', ['all', 'visible']),
    toggle('disabled', 'Disabled')),
  'file-tree': forModel(
    ...group('Files and folders',
      toggle('loading', 'Loading'),
      select('expandOn', 'Expand folders', 'click', ['click', 'doubleClick', 'chevron'], { doubleClick: 'Double click', chevron: 'Chevron only' }),
      select('openOn', 'Open files', 'doubleClick', ['click', 'doubleClick'], { doubleClick: 'Double click' }),
      select('sort', 'Sort by name', 'none', ['none', 'ascending', 'descending']),
      toggle('foldersFirst', 'Folders first'), toggle('search', 'Search field')),
    ...group('Selection and actions',
      select('selectionMode', 'Selection', 'single', ['none', 'single', 'multiple']),
      showWhen(select('selectionBehavior', 'Selection click', 'replace', ['replace', 'toggle']), 'selectionMode', 'single', 'multiple'),
      showWhen(toggle('selectFolders', 'Select folders', true), 'selectionMode', 'single', 'multiple'),
      showWhen(toggle('checkboxSelection', 'Checkboxes'), 'selectionMode', 'single', 'multiple'),
      showWhen(showWhen(toggle('selectionPropagation', 'Select folder contents', true), 'selectionMode', 'multiple'), 'checkboxSelection', true),
      toggle('accessibleMove', 'Move from the keyboard or touch menu', true),
      showWhen(toggle('disallowEmptySelection', 'Keep a selection'), 'selectionMode', 'single', 'multiple'),
      toggle('typeAhead', 'Type to focus', true), toggle('shouldFocusWrap', 'Wrap arrow keys'),
      toggle('disabled', 'Disabled')),
    ...group('Appearance', toggle('showIcons', 'Show icons', true),
      showWhen(select('fileIcon', 'File icon', 'DocumentIcon', ['DocumentIcon', 'WindowIcon', 'TableViewIcon'],
        { DocumentIcon: 'Document', WindowIcon: 'Window', TableViewIcon: 'Table' }), 'showIcons', true),
      showWhen(select('folderIcon', 'Folder icon', 'FolderIcon', ['FolderIcon', 'DockIcon', 'WindowIcon'],
        { FolderIcon: 'Folder', DockIcon: 'Dock', WindowIcon: 'Window' }), 'showIcons', true),
      showWhen(select('expandedFolderIcon', 'Open folder icon', 'FolderOpenIcon', ['FolderOpenIcon', 'FolderIcon', 'WindowIcon'],
        { FolderOpenIcon: 'Open folder', FolderIcon: 'Folder', WindowIcon: 'Window' }), 'showIcons', true),
      toggle('showGuides', 'Indent guides', true), toggle('showCounts', 'Child counts'),
      toggle('showBadges', 'File badges'), toggle('showTooltips', 'Tooltips', true),
      toggle('monospace', 'Monospace', true), toggle('bordered', 'Border', true), elevation(), toggle('animate', 'Animate', true)),
    ...group('Layout', toggle('compact', 'Compact rows', true),
      number('indent', 'Indent (px)', 0, 0, 48, 2),
      number('rowHeight', 'Row height (px)', 0, 0, 52, 2),
      number('maxHeight', 'Max height (px)', 0, 0, 600, 20),
      toggle('virtualize', 'Virtual scrolling', true),
      showWhen(number('overscan', 'Extra rows', 4, 0, 20), 'virtualize', true))),
  'hamburger-menu': forSlot('rail', ...navigationOptions(false, 'top')),
  'sidebar-navigation': forSettings(...navigationOptions(true, 'inherit')),
  overflow: forSlot('horizontal', number('scrollStep', 'Scroll step', 120, 48, 240), select('scrollBehavior', 'Motion', 'smooth', ['smooth', 'instant'])),
  'scroll-area': forSlot('vertical', select('axis', 'Scroll axis', 'y', ['x', 'y', 'both'],
    { x: 'Horizontal', y: 'Vertical', both: 'Both' }),
    select('visibility', 'Scrollbar visibility', 'auto', ['auto', 'always'], { auto: 'On scroll', always: 'Always' })),
  resize: forModel(select('direction', 'Divider orientation', 'vertical', ['vertical', 'horizontal']),
    number('ratio', 'Split ratio', 0.5, 0.3, 0.7, 0.05),
    number('minRatio', 'Minimum ratio', 0.15, 0, 0.3, 0.05), number('maxRatio', 'Maximum ratio', 0.85, 0.7, 1, 0.05),
    number('thickness', 'Thickness', 4, 1, 16), number('margin', 'Margin', 0, 0, 16)),
  menus: forSettings(elevation(), select('longPressDelay', 'Touch hold delay', 500, [false, 300, 500, 900],
    { false: 'Off', 300: '300 ms', 500: '500 ms', 900: '900 ms' })),
  'navigation-menu': forSlot('menu', select('align', 'Panel alignment', 'start', ['start', 'center', 'end']), elevation(),
    number('openDelay', 'Hover open delay (ms)', 200, 0, 800, 50), number('closeDelay', 'Hover close delay (ms)', 150, 50, 800, 50)),
  'multi-toggle': forSlot('shared', select('color', 'Shared color', '', Object.keys(swatchLabels), swatchLabels),
    toggle('keyboardNavigation', 'Arrow-key navigation', true)),
  'password-input': forSettings(disabled, required, select('autoComplete', 'Browser autofill', 'new-password',
    ['new-password', 'current-password'])),
  tabs: forSlot('tabs',
    select('appearance', 'Appearance', 'underline', ['underline', 'underline-only', 'attached', 'browser', 'pill', 'islands'],
      { 'underline-only': 'Underline only' }),
    select('layout', 'Layout', 'scroll', ['scroll', 'wrap', 'stack']),
    select('placement', 'Tab strip', 'top', ['top', 'bottom', 'start', 'end'], { start: 'Left', end: 'Right' }),
    toggle('grouping', 'Tab groups', true),
    toggle('selectedFirst', 'Selected tab first'),
    showWhen(showWhen(toggle('selectedRowAtPanel', 'Selected row next to panel'), 'layout', 'wrap'), 'appearance', 'attached'),
    toggle('reorderable', 'Allow reordering', true),
    select('activationMode', 'Keyboard activation', 'automatic', ['automatic', 'manual']),
    toggle('animatePanels', 'Animate panel changes', true), toggle('shouldFocusWrap', 'Wrap arrow navigation', true),
    number('minimumTabCount', 'Minimum tabs', 1, 1, 3), toggle('keepPanelsMounted', 'Keep panels mounted', true)),
  separator: forSlot('horizontal', select('orientation', 'Orientation', 'horizontal', ['horizontal', 'vertical']),
    toggle('decorative', 'Decorative')),
  toasts: { ...forSlot('toasts', tone('success'), elevation(), toggle('swipeToDismiss', 'Swipe to dismiss', true)), list: 'settings', disposable: true },
  'one-time-password': forModel(required, disabled, number('length', 'Code length', 6, 4, 8), toggle('alphanumeric', 'Allow letters')),
};

export function optionDeclarations(spec, live = false) {
  if (!spec) return '';
  const fieldName = key => /^[$\w]+$/.test(key) ? key : JSON.stringify(key);
  const defaults = spec.fields.map(({ key, value }) => `  ${fieldName(key)}: ${JSON.stringify(value)},`).join('\n');
  if (!live && !spec.modelReadsOptions) return `const exampleProps = {\n${defaults}\n} as const;`;
  const type = spec.fields.map(({ key, kind, choices }) => {
    const value = kind === 'select' ? choices.map(choice => JSON.stringify(choice)).join(' | ')
      : kind === 'toggle' ? 'boolean' : kind === 'number' ? 'number' : 'string';
    return `  ${fieldName(key)}: ${value};`;
  }).join('\n');
  return `type ExampleProps = {\n${type}\n};\nconst exampleProps: ExampleProps = {\n${defaults}\n};`;
}

export const liveOptionType =
  'export type ExampleOptionState = { read(): Partial<ExampleProps>; subscribe(change: () => void): () => void };';
