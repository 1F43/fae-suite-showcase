/** Assembles component groups and examples for the showcase catalog. */

import { toolbarDropdownTip } from './toolbarDropdownTip';
import type { OptionValues } from '@fae-suite/docs/example';

export interface Example {
  id: string;
  title: string;
  group: string;
  pkg: 'grid' | 'ui' | 'ui/react';
  description: string;
  tip: string | ((values: Readonly<OptionValues>) => string);
  api: string;
}

export const examples: Example[] = [
  { id: 'progress-bar', title: 'Progress bar', group: 'Progress', pkg: 'ui', description: 'Show measured progress or an operation with an unknown duration.', tip: 'Change the percentage, tone, fill effect, or animation.', api: 'ProgressBar · createProgressBar' },
  { id: 'progress-list', title: 'Progress list', group: 'Progress', pkg: 'ui', description: 'Show which steps are complete, current, or still ahead.', tip: 'Compare the horizontal and vertical layouts.', api: 'ProgressList · createProgressList' },
  { id: 'meter', title: 'Meter', group: 'Progress', pkg: 'ui', description: 'Show a measurement within a known range.', tip: 'Change the value to see the fill move. Try megabytes, a custom value label, or compact sizing.', api: 'Meter · createMeter' },
  { id: 'breadcrumbs', title: 'Breadcrumbs', group: 'Navigation', pkg: 'ui', description: 'Show where the current page sits in a hierarchy and provide links back.', tip: 'Open the ellipsis and choose a hidden location. Change the collapse direction to see which links remain visible.', api: 'Breadcrumbs · createBreadcrumbs' },
  { id: 'section', title: 'Section', group: 'Panels', pkg: 'ui', description: 'Organize related content under a heading with an optional subtitle, icon, and actions.', tip: 'Use the header to fold the content. Compare compact and regular spacing.', api: 'Section · createSection' },
  { id: 'accordion-group', title: 'Accordion group', group: 'Panels', pkg: 'ui', description: 'Keep related disclosures together and choose how many may open.', tip: 'Use Up, Down, Home, or End between headings. Try opening multiple sections.', api: 'AccordionGroup · createAccordionGroup' },
  { id: 'color-picker-popover', title: 'Color picker popover', group: 'Images and color', pkg: 'ui', description: 'Open a color editor from an application-owned trigger or at a point.', tip: 'Choose a color, then apply it to see the reported value.', api: 'ColorPickerPopover · createColorPickerPopover' },
  { id: 'collapse', title: 'Collapse', group: 'Panels', pkg: 'ui', description: 'Animate a region open or closed while letting your app provide the trigger.', tip: 'Edit the file name, close the region, and reopen it. The open region keeps the same width.', api: 'Collapse · createCollapse' },
  { id: 'card', title: 'Card', group: 'Panels', pkg: 'ui', description: 'Group content on a themed surface with optional elevation and an accessible action.', tip: 'Open the review card with a click or Enter, then compare elevations and the selected state.', api: 'Card · createCard' },
  { id: 'button-group', title: 'Button group', group: 'Buttons', pkg: 'ui', description: 'Arrange related buttons horizontally or vertically, with optional shared edges.', tip: 'Move between pages with Previous and Next. First returns to page 1. Try the arrow keys and switch the orientation in Props.', api: 'ButtonGroup · createButtonGroup' },
  { id: 'toolbar-dropdown', title: 'Toolbar dropdown', group: 'Toolbars', pkg: 'ui', description: 'Open a menu or custom panel from a toolbar, with an optional toggle.', tip: toolbarDropdownTip, api: 'ToolbarDropdown · createToolbarDropdown' },
  { id: 'split-toggle', title: 'Split toggle', group: 'Buttons', pkg: 'ui', description: 'Pause notifications or choose which updates to receive.', tip: 'Choose Mentions from the arrow menu. Press Mentions to pause notifications, then press it again to resume. The selected channel stays the same.', api: 'SplitToggle · createSplitToggle' },
  { id: 'theme-switch', title: 'Theme switch', group: 'Buttons', pkg: 'ui', description: 'Switch between light and dark themes.', tip: 'Use the sun or moon button to change the preview’s theme.', api: 'ThemeSwitch · createThemeSwitch' },
  { id: 'split-button', title: 'Split button', group: 'Buttons', pkg: 'ui', description: 'Run a command or open a menu of related actions.', tip: 'Choose Add 5 from the arrow menu. The main button changes to Add 5. Press it twice to add 10 to the total.', api: 'SplitButton · createSplitButton' },
  { id: 'toggle', title: 'Toggle button', group: 'Buttons', pkg: 'ui', description: 'Switch an action on or off with a persistent selected state.', tip: 'Click Pin, or focus the button and press Space. Click again to unpin.', api: 'createToggleButton' },
  { id: 'hamburger-menu', title: 'Hamburger menu', group: 'Navigation', pkg: 'ui', description: 'A collapsible navigation rail with a persistent selection.', tip: 'Drag the splitter or focus it and use the arrow keys. Try Tabs, then change the placement or narrow layout.', api: 'createHamburgerMenu' },
  { id: 'sidebar-navigation', title: 'Sidebar navigation', group: 'Navigation', pkg: 'ui', description: 'Organize destinations into sections with optional search, icons, and a footer.', tip: 'Open Library to browse its destinations. Drag the splitter inward to collapse the rail and outward to expand it.', api: 'SidebarNavigation · createSidebarNavigation' },
  { id: 'search', title: 'Search input', group: 'Search and selection', pkg: 'ui', description: 'Filter a collection as you type.', tip: 'Type “research” to narrow the matches. Clear the field to reset the search.', api: 'createSearchInput' },
  { id: 'image', title: 'Image', group: 'Images and color', pkg: 'ui', description: 'Display a photo and open it in a full-screen gallery.', tip: 'Open the photo to zoom, rotate, or browse. Use Props to adjust zoom limits and lightbox controls.', api: 'Image · createImage' },
  { id: 'type-table', title: 'Type table', group: 'Data display', pkg: 'ui', description: 'Document component properties, types, defaults, and required values.', tip: 'Enter “boolean” in Global filter to show matching rows. Clear it to see all properties.', api: 'TypeTable · createTypeTable · attachTypeTable' },
  { id: 'code-block', title: 'Code block', group: 'Data display', pkg: 'ui', description: 'Present source files with syntax highlighting, scrolling, and a live preview.', tip: 'Drag the scrollbar below the code to read long lines. Click Expand to show more lines. Change Preview placement to move the rendered gallery.', api: 'CodeBlock · createCodeBlock' },
  { id: 'image-comparison', title: 'Image comparison', group: 'Images and color', pkg: 'ui', description: 'Reveal the differences between two aligned images.', tip: 'Click the image or drag the divider to compare monochrome and color. Focus the handle to use the arrow keys or Home and End.', api: 'ImageComparison · createImageComparison' },
  { id: 'image-cropper', title: 'Image cropper', group: 'Images and color', pkg: 'ui', description: 'Select a rectangle on an image with corner handles or exact pixel fields.', tip: 'Drag the frame or a corner. Use Props to adjust the guide grid and motion.', api: 'ImageCropper · createImageCropper' },
  { id: 'data-grid', title: 'Data grid', group: 'Data display', pkg: 'grid', description: 'Explore a virtualized table with sortable columns, filters, grouping, row details, inline editing, and export.', tip: 'Compare automatic and fixed row heights or load 10,000 rows. Scroll to Files to edit a file count.', api: 'DataGrid · createDataGrid' },
  { id: 'property-grid', title: 'Property grid', group: 'Data display', pkg: 'grid', description: 'Edit a workspace through a virtualized, schema-driven property sheet.', tip: 'Search for “guide” or switch to the built-in search field. Turn off Show guides to hide Guide color.', api: 'PropertyGrid · createPropertyGrid' },
  { id: 'combo-box', title: 'Combo box', group: 'Search and selection', pkg: 'ui', description: 'Search 25,000 grouped options locally or load a page at a time.', tip: 'Type “25000” to find the last collection. In the paged picker, select Load more to fetch the next page.', api: 'createComboBox' },
  { id: 'autocomplete', title: 'Autocomplete', group: 'Search and selection', pkg: 'ui', description: 'Search a paged collection of teams as you type.', tip: 'Type “engineering”, select Load more, or use the arrow keys and Enter to select a result. Compare inline and popover results.', api: 'Autocomplete · createAutocomplete' },
  {"id": "number-input", "title": "Number input", "group": "Numbers and dates", "description": "Edit a number with step buttons and range checks.", "tip": "Enter a value or use the arrows to step between 1 and 12.", "api": "createNumberInput", "pkg": "ui"},
  {"id": "switch", "title": "Switch", "group": "Choices", "description": "Turn a setting on or off. A switch with a name submits its value when on.", "tip": "Click the switch or press Space to turn snapping on and off.", "api": "createToggleSwitch", "pkg": "ui"},
  {"id": "checkbox", "title": "Checkbox", "group": "Choices", "description": "Select an independent option or show a mixed state.", "tip": "Uncheck and check again to replay the checkmark drawing. Try Slow motion, turn animation off, or enable Mixed state to watch the dash draw. Space toggles the focused checkbox.", "api": "createCheckbox", "pkg": "ui"},
  { id: 'checkbox-group', title: 'Checkbox group', group: 'Choices', pkg: 'ui', description: 'Group related checkboxes with a shared label, selection, and validation.', tip: 'Toggle notifications and watch their marks draw. Compare the horizontal and vertical layouts and try a mixed choice.', api: 'CheckboxGroup · createCheckboxGroup' },
  { id: 'form', title: 'Form', group: 'Text and forms', pkg: 'ui', description: 'Collect submitted values and show validation feedback.', tip: 'Submit an empty email to see field validation. Submit mira@example.com to see a server-side error.', api: 'Form · createForm' },
  {"id": "temporal-picker", "title": "Date and time picker", "group": "Numbers and dates", "description": "Choose a date, a time, or both. Select one value, several values, or a from/to range.", "tip": "Change Fields and Selection. For time fields, try a 24-hour clock or set the minute step.", "api": "TemporalPicker · createTemporalPicker", "pkg": "ui"},
  { id: 'tabs', title: 'Application tabs', group: 'Tabs', pkg: 'ui', description: 'Manage independent panels and collapsible groups in a scrolling, wrapped, or stacked strip.', tip: 'Right-click a tab to move it into a group. Click a group label to collapse it. Drag inside the strip to reorder, or use Alt + Shift + an arrow key.', api: 'ApplicationTabControl · createApplicationTabs' },
  { id: 'tab-styles', title: 'Tab styles', group: 'Tabs', pkg: 'ui', description: 'Compare two simple tab styles and all six Application Tabs appearances with the same content.', tip: 'Select Files or Activity in any strip to update every example. Change orientation to compare the side layouts.', api: 'Tabs · ApplicationTabControl' },
  {"id": "dialog", "title": "Dialog", "group": "Dialogs and sheets", "description": "Present focused content in a modal window with a fade and scale animation.", "tip": "Open the dialog and select Done to watch it close. Try Slow motion or turn animation off. Escape and backdrop dismissal can be changed separately.", "api": "Dialog · createDialog · showDialog", "pkg": "ui"},
  { id: 'sheet', title: 'Sheet', group: 'Dialogs and sheets', pkg: 'ui', description: 'Slide a dialog in from a viewport edge and resize it at snap points.', tip: 'Open a bottom or side sheet. Drag its handle or use the arrow keys on the focused handle.', api: 'Sheet · createSheet' },
  {"id": "confirmation-dialog", "title": "Confirmation dialog", "group": "Dialogs and sheets", "description": "Ask for a decision before applying an action.", "tip": "Confirm the reset or cancel to keep the current value.", "api": "createConfirmationDialog · showConfirmationDialog", "pkg": "ui"},
  {"id": "text-input-dialog", "title": "Text input dialog", "group": "Dialogs and sheets", "description": "Ask for a short text value in a modal prompt.", "tip": "Rename the collection and select Save.", "api": "createTextInputDialog · showTextInputDialog", "pkg": "ui"},
  { id: 'mode-dropdown', title: 'Mode selector', group: 'Toolbars', pkg: 'ui', description: 'Mode selector wraps Combo box for a short list of toolbar modes. It turns off search and can show a shorter label on the button.', tip: 'Choose Review changes. The button displays Review. Use Combo box when users need to search or load more options.', api: 'ModeSelector · createModeSelector' },
  { id: 'filter-toolbar', title: 'Filter toolbar', group: 'Filters and tags', pkg: 'ui', description: 'Filter a collection with a single row of choices that scrolls when space runs out.', tip: 'Choose a category. Use the overflow arrows to reach more categories.', api: 'FilterToolbar · createFilterToolbar' },
  {"id": "mode-selector", "title": "Mode toggle", "group": "Filters and tags", "description": "Choose how the current view works using a sliding selection marker.", "tip": "Choose Inspect, Edit, or Review.", "api": "createModeToggle", "pkg": "ui"},
  {"id": "filter-chips", "title": "Filter selector", "group": "Filters and tags", "description": "Choose one filter using a row of labeled buttons.", "tip": "Switch between All, Assigned, and Archived. Try moving the selection with the arrow keys.", "api": "FilterSelector · createFilterSelector", "pkg": "ui"},
  {"id": "choice-toggle", "title": "Choice toggle", "group": "Choices", "description": "Choose one of two equally sized options.", "tip": "Switch between List and Cards.", "api": "createChoiceToggle", "pkg": "ui"},
  { id: 'tab-selector', title: 'Tab selector', group: 'Tabs', pkg: 'ui', description: 'Navigate a compact tab strip with built-in overflow arrows.', tip: 'Select another tab to see the highlight slide. Use the arrows to reveal Archive, or press End on a focused tab.', api: 'createTabSelector' },
  { id: 'overflow', title: 'Horizontal overflow', group: 'Layout', pkg: 'ui', description: 'Scroll through a row that extends beyond its container.', tip: 'Use the arrow buttons or scroll over the row to reveal more collections.', api: 'HorizontalOverflowScroller · createHorizontalOverflowScroller' },
  { id: 'scroll-area', title: 'Scroll area', group: 'Layout', pkg: 'ui', description: 'Scroll content inside a bounded viewport on one or both axes.', tip: 'Scroll through the article. Choose the horizontal axis to read it in columns or both axes to pan a wider page.', api: 'ScrollArea · createScrollArea' },
  { id: 'resize', title: 'Splitter', group: 'Layout', pkg: 'ui', description: 'Resize two ordinary panes with the standalone splitter.', tip: 'Drag the divider, or focus it and use the arrow keys.', api: 'Splitter · createSplitter' },
  {"id": "email-input", "title": "Email input", "group": "Contact and sign-in", "description": "Enter an email address with email-specific validation.", "tip": "Type a complete email address to pass validation.", "api": "createEmailInput", "pkg": "ui"},
  {"id": "phone-input", "title": "Phone input", "group": "Contact and sign-in", "description": "Enter a phone number using a telephone-friendly field.", "tip": "Enter a phone number with its country code.", "api": "createPhoneInput", "pkg": "ui"},
  {"id": "country-selector", "title": "Country selector", "group": "Search and selection", "description": "Choose a country from a localized list.", "tip": "Enable “No country” to add a choice that clears the saved value. Set the search field to Auto, Show, or Hide.", "api": "createCountrySelector", "pkg": "ui"},
  { id: 'drop-zone', title: 'Drop zone', group: 'Files and trees', pkg: 'ui', description: 'Accept files by drag and drop or through the system file picker.', tip: 'Drop a file or choose one. Use Props to adjust accepted formats, file limits and layout.', api: 'DropZone · createDropZone' },
  {"id": "file-picker", "title": "File input", "group": "Files and trees", "description": "Choose one file, multiple files, or a folder using the system chooser.", "tip": "Leave the filter empty for any file, or enter extensions and MIME types such as .log, .custom, or image/*.", "api": "FileInput · createFileInput", "pkg": "ui"},
  {"id": "copyable-label", "title": "Copyable label", "group": "Data display", "description": "Copy a value directly from a label and react to a successful copy.", "tip": "Click the document ID to copy it and see the confirmation.", "api": "createCopyableLabel", "pkg": "ui"},
  { id: 'tree', title: 'Check tree', group: 'Files and trees', pkg: 'ui', description: 'Select items independently or select an entire branch.', tip: 'Select a parent to check its children. Set Filter leaves to Icons and compare visible and all when you select the parent.', api: 'createCheckTree' },
  { id: 'file-tree', title: 'File tree', group: 'Files and trees', pkg: 'ui', description: 'Browse a project, open files and organize nested folders.', tip: 'Open the row menu with Shift+F10, a right-click, or a touch hold. Choose Move, focus a destination, then press Enter or tap the row.', api: 'FileTree · createFileTree' },
  { id: 'accordion', title: 'Accordion', group: 'Panels', pkg: 'ui', description: 'Expand a section using a header with a left or right disclosure arrow.', tip: 'Overview uses the default left arrow. Access puts it on the right. Press Enter or Space on either header to toggle it.', api: 'Accordion · AccordionToggle · createAccordion' },
  {"id": "accordion-toggle", "title": "Accordion toggle", "group": "Panels", "description": "Use a disclosure button to control content in your own layout.", "tip": "Press Keyboard shortcuts to show the keys. Press it again to hide them.", "api": "createAccordionToggle", "pkg": "ui"},
  {
    id: 'icon-button', title: 'Icon buttons', group: 'Buttons', pkg: 'ui',
    description: 'Compare transparent and bordered buttons for one-time actions and on/off toggles.',
    api: 'IconButton · IconToggleButton · createIconButton · createIconToggleButton',
    tip: 'In Props, search Fourth action for a built-in icon. Toggle Favorite or Visibility with a click, Enter or Space. Playback and Folder show how to switch between two named icons.',
  },
  {"id": "toolbar-button", "title": "Toolbar button", "group": "Toolbars", "description": "A borderless button for commands in a toolbar. It follows the toolbar height and can show an optional pressed state.", "tip": "Use − and + to change the zoom level in steps of 25%. Press the percentage to reset to 100%.", "api": "ToolbarButton · createToolbarButton", "pkg": "ui"},
  { id: 'link', title: 'Link', group: 'Navigation', pkg: 'ui', description: 'Navigate using a themed link with a configurable underline.', tip: 'Compare the accent and quiet variants, then try hover-only underlining or opening the destination in a new tab.', api: 'Link · createLink' },
  { id: 'menus', title: 'Context menu', group: 'Menus and commands', pkg: 'ui', description: 'Open commands relevant to the selected area.', tip: 'Right-click the target, touch and hold it, or focus it and press Shift+F10. Try Pin or Move to.', api: 'ContextMenuRegion · openContextMenu' },
  { id: 'menu', title: 'Menu', group: 'Menus and commands', pkg: 'ui', description: 'Open actions or a list of selectable items from a trigger.', tip: 'Open View options and try a submenu. Use right-click for Context menu, or Enter to open any trigger mode with the keyboard.', api: 'Menu · createMenu' },
  { id: 'menu-bar', title: 'Menu bar', group: 'Menus and commands', pkg: 'ui', description: 'Keep document commands available in a desktop-style menu bar.', tip: 'Open Document, then use the arrow keys to move through commands or switch to View.', api: 'MenuBar · createMenuBar' },
  { id: 'navigation-menu', title: 'Navigation menu', group: 'Navigation', pkg: 'ui', description: 'Group links by destination in an expandable navigation menu.', tip: 'Hover over Inputs, then move to Layout to see the panels slide. On touch screens, tap either group to open it.', api: 'NavigationMenu · createNavigationMenu' },
  { id: 'one-time-password', title: 'One-time password', group: 'Contact and sign-in', pkg: 'ui', description: 'Enter or paste a verification code into a segmented field.', tip: 'Paste 123456 to fill six cells. In Props, change the length or allow letters.', api: 'OneTimePassword · createOneTimePassword' },
  { id: 'password-input', title: 'Password input', group: 'Contact and sign-in', pkg: 'ui', description: 'Enter a masked password with a reveal button.', tip: 'Type a sample password and toggle its visibility.', api: 'PasswordInput · createPasswordInput' },
  { id: 'multi-toggle', title: 'Multi-toggle', group: 'Choices', pkg: 'ui', description: 'Toggle several options independently in one compact control.', tip: 'Set color for the group, and give any option its own color to override it.', api: 'MultiToggle · createMultiToggle' },
  { id: 'separator', title: 'Separator', group: 'Layout', pkg: 'ui', description: 'Separate neighboring content horizontally or vertically.', tip: 'The vertical line divides adjacent labels. The horizontal line separates content blocks.', api: 'Separator · createSeparator' },
  {"id": "slim-loader", "title": "Slim loader", "group": "Progress", "description": "Show progress with three animated dots in shades of the theme accent.", "tip": "Pick a base color to generate three shades. Override any dot individually or reset Props to restore the theme.", "api": "SlimLoader · createSlimLoader", "pkg": "ui"},
  {"id": "spinner", "title": "Spinner", "group": "Progress", "description": "Show ongoing work with a spinning ring.", "tip": "Use decorative mode when nearby text already announces the loading state. The animation stops when reduced motion is enabled.", "api": "Spinner · createSpinner", "pkg": "ui"},
  {"id": "hint-message", "title": "Hint message", "group": "Messages", "description": "Show a short inline message with a semantic tone.", "tip": "Turn on screen reader announcements to expose status or alert roles. This setting has no visual effect.", "api": "createHintMessage", "pkg": "ui"},
  {"id": "panel-hint-message", "title": "Panel hint message", "group": "Messages", "description": "Show a hint inside a panel or settings section.", "tip": "Change the tone to see the message for each outcome. Screen reader announcements use status for information and success, and alert for warnings and errors.", "api": "createPanelHintMessage", "pkg": "ui"},
  {"id": "hover-card", "title": "Hover card", "group": "Popovers and tips", "description": "Reveal extra detail from a trigger in a small overlay.", "tip": "Hover or focus Import details.", "api": "createHoverCard", "pkg": "ui"},
  { id: 'flyout', title: 'Flyout', group: 'Popovers and tips', pkg: 'ui', description: 'Open a panel of interactive content beside a button.', tip: 'Open Reading preferences, move the text size slider, then press Escape. Try changing the side and alignment.', api: 'Flyout · createFlyout' },
  { id: 'preview-trigger', title: 'Preview trigger', group: 'Popovers and tips', pkg: 'ui', description: 'Reveal an interactive preview on hover, focus, or long press.', tip: 'Focus Checkout preview, wait for the preview, then Tab to its link. Escape closes it. Try a different side or close delay.', api: 'PreviewTrigger · createPreviewTrigger' },
  {"id": "tooltip", "title": "Tooltip", "group": "Popovers and tips", "description": "Show a short explanation beside a trigger.", "tip": "Hover or focus Import format.", "api": "createTooltip", "pkg": "ui"},
  {"id": "text-field", "title": "Text box", "group": "Text and forms", "description": "Edit a single line of text with a label, hint, and validation.", "tip": "Edit the collection name. Clear the field to try the required setting.", "api": "createTextField", "pkg": "ui"},
  {"id": "text-area", "title": "Text area", "group": "Text and forms", "description": "Edit multiline text with optional automatic sizing within row limits.", "tip": "Add several lines. The field grows up to its maximum and then scrolls.", "api": "createTextArea", "pkg": "ui"},
  {"id": "multi-select", "title": "Multi-select", "group": "Filters and tags", "description": "Choose multiple values with an optional limit and a menu that can stay open between picks.", "tip": "Choose teams until the picker reaches its limit. Remove a chip to make room for another.", "api": "createMultiSelect", "pkg": "ui"},
  {"id": "tag-input", "title": "Tag input", "group": "Filters and tags", "description": "Add tags one at a time or paste a delimited list, with an optional limit.", "tip": "Paste Design, Research, Design to see the tags split and duplicates removed.", "api": "createTagInput", "pkg": "ui"},
  { id: 'tag-group', title: 'Tag group', group: 'Filters and tags', pkg: 'ui', description: 'Show selectable and removable tags with keyboard navigation.', tip: 'Select a tag, move with the arrow keys, or remove a focused tag with Delete. Reload the page to restore removed tags.', api: 'TagGroup · createTagGroup' },
  { id: 'token-field', title: 'Token field', group: 'Text and forms', pkg: 'ui', description: 'Edit plain text alongside inline tokens.', tip: 'Type @mi, press Down to highlight a suggestion, then press Enter to insert it. Type #design followed by a space to convert it into a token.', api: 'TokenField · createTokenField' },
  {"id": "slider", "title": "Slider", "group": "Numbers and dates", "description": "Adjust one number within a range.", "tip": "Drag the thumb or use the arrow keys to change the value.", "api": "createSlider", "pkg": "ui"},
  {"id": "range-slider", "title": "Range slider", "group": "Numbers and dates", "description": "Set lower and upper bounds with separate thumbs.", "tip": "Tab to either thumb and use the arrow keys to change the lower or upper bound.", "api": "createRangeSlider", "pkg": "ui"},
  {"id": "radio-group", "title": "Radio group", "group": "Choices", "description": "Choose one option in a vertical or horizontal group.", "tip": "Focus a density and use the arrow keys to change it. Try horizontal orientation in Props.", "api": "createRadioGroup", "pkg": "ui"},
  {"id":"toasts","title":"Toast notifications","group":"Messages","pkg":"ui","description":"Confirm an action and offer a quick way to undo it.","tip":"Show a notification, then undo the action or dismiss it.","api":"createToast"},
  { id: 'colors', title: 'Color picker', group: 'Images and color', pkg: 'ui', description: 'Choose a color from a palette or enter it as HEX, RGB, HSL, or HSV.', tip: 'Open the swatch to adjust hue, saturation, and opacity.', api: 'createColorPicker' },
];

export const iconButtonPages = [
  'icons',
  'square-add-button', 'surface-icon-button', 'dialog-header-action', 'dialog-close-button',
  'favorite-toggle', 'visibility-toggle',
];

export const componentGuides = {
  'split-button': {
    title: 'Split buttons and toggles',
    summary: 'Give users a primary action and a separate menu of related choices. Use a split button for a command and a split toggle when the primary action stays on or off.',
    variants: ['split-toggle'],
  },
  'filter-chips': {
    title: 'Filter selectors and mode toggles',
    summary: 'Use a filter selector to narrow the current results. Use a filter toolbar when those same choices need horizontal overflow, or a mode toggle when the choice changes how the view behaves.',
    variants: ['filter-toolbar', 'mode-selector'],
  },
  tabs: {
    title: 'Application tabs',
    summary: 'Manage documents and panels that users can switch between, reopen, or reorganize. Compare the appearances after trying the workspace example.',
    variants: ['tab-styles'],
  },
  spinner: {
    title: 'Spinner and slim loader',
    summary: 'Show work with an unknown duration. Place a spinner near the work it belongs to or use a slim loader where a row has more space horizontally. Use a progress bar for work you can measure.',
    variants: ['slim-loader'],
  },
} as const;

export const componentGuideRedirects = Object.entries(componentGuides).flatMap(([page, guide]) =>
  guide.variants.map(id => [id, page] as const));

export function componentGuideId(id: string) {
  return componentGuideRedirects.find(([example]) => example === id)?.[1] ?? id;
}

export function componentId(id: string) {
  const key = legacyExampleIds[id] ?? id;
  return iconButtonPages.includes(key) ? 'icon-button' : key;
}

export const legacyExampleIds: Readonly<Record<string, string>> = {
  'scroll-container': 'scroll-area',
  'segmented-control': 'choice-toggle',
  'editors': 'number-input',
  'pickers': 'temporal-picker',
  'date-picker': 'temporal-picker',
  'time': 'temporal-picker',
  'date-time-picker': 'temporal-picker',
  'filter-selector': 'filter-chips',
  'file-input': 'file-picker',
  'header-action-button': 'dialog-header-action',
  'help-button': 'dialog-header-action',
  'dialog-header': 'dialog',
  'close-button': 'dialog-close-button',
  'dialogs': 'dialog',
  'contact': 'email-input',
  'files': 'file-picker',
  'actions': 'accordion-toggle',
  'feedback': 'hint-message',
  'fields': 'text-field',
  'tags': 'multi-select',
  'adjustments': 'slider',
};
