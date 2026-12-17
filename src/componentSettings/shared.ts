/** Defines reusable property descriptions for settings shared by showcase controls. */

export type Setting = readonly [name: string, type: string, description: string, defaultValue?: string];

export const disabled: Setting = ['disabled', 'boolean', 'Disables user interaction.'];
export const elevation: Setting = ['elevation', 'flat | raised | floating', 'Sets the surface shadow. Defaults to Floating.'];
export const accessibleName: Setting = ['ariaLabel', 'string', 'Names the component for assistive technology.'];
export const change: Setting = ['onChange', '(value) => void', 'Receives the next value.'];
export const checked: Setting = ['checked', 'boolean', 'Controls whether the option is on.'];
export const selection: Setting = ['value', 'string', 'Identifies the selected option.'];
export const choice: Setting = ['options', 'ChoiceOption[]', 'Provides each choice’s value and label.'];
export const click: Setting = ['onClick', '(event) => void', 'Runs the action when activated.'];
export const loadingStatus: Setting[] = [
  ['label', 'string', 'Names the loading status for assistive technology.', 'Loading'],
  ['decorative', 'boolean', 'Hides the indicator from assistive technology.', 'false'],
  ['className', 'string', 'Adds a CSS class to the indicator.'],
];
export const buttonLabel: Setting = ['label', 'string', 'Names the button for assistive technology.'];
export const active: Setting = ['active', 'boolean', 'Controls the button’s active state.'];
export const splitSettings: Setting[] = [
  buttonLabel, ['menuLabel', 'string', 'Names the arrow and menu.'],
  ['icon', 'Node | string', 'Replaces the primary label and checkmark with an icon. The label stays accessible.'],
  ['arrowPosition', 'right | left | top | bottom', 'Places the arrow and anchors its menu. Defaults to right.'],
  ['items', 'ContextMenuEntry[]', 'Supply a label and action for each item. Checked items keep their icon or show the standard checkmark.'],
  ['onActivate', '() => void', 'Runs the primary action. Without it, both buttons open the menu.'],
  ['className', 'string', 'Adds classes to the container for styling or motion settings.'], disabled,
];
export const content: Setting = ['content', 'string | Node', 'Sets the content displayed by the component.'];
export const close: Setting = ['onClose', '() => void', 'Handles a request to close.'];
export const tone: Setting = ['tone', 'info | success | warning | error', 'Selects the visual tone.'];
export const text: Setting = ['value', 'string', 'Sets the current text.'];
export const formText: Setting[] = [text, ['label', 'string', 'Shows a label above the field.'],
  ['description / error', 'string', 'Shows help or a validation message.'], ['required', 'boolean', 'Requires a value.'],
  ['placeholder', 'string', 'Shows a hint when empty.'], change, disabled];
export const contact: Setting[] = [text, ['name / required', 'string / boolean', 'Sets the form field name and whether it is required.'],
  ['maxLength', 'number', 'Limits the number of characters that can be entered.'],
  ['placeholder', 'string', 'Shows an example in an empty field.'], accessibleName, change, disabled];
export const temporal: Setting[] = [
  ['minDate / maxDate', 'YYYY-MM-DD', 'Limit the calendar selection, including range endpoints.'],
  ['minTime / maxTime', 'HH:mm', 'Limit accepted times using a 24-hour clock.'],
  ['shouldDisableDate / shouldDisableTime', '(value, date?) => boolean', 'Exclude dates or times such as weekends or lunch hours.'],
  ['onOpenChange / onMonthChange / onInvalidValue', 'callbacks', 'Receive popup changes, calendar navigation, and rejected edits.'],
  ['value', 'string | string[] | TemporalRange', 'Provide an ISO date, time, or date-time. Use an array for multiple selections or start and end for a range.'],
  ['mode', 'single | range | multiple', 'Defaults to single selection.'],
  ['clockFormat', 'locale | 12-hour | 24-hour', 'Controls the clock display independently of the application locale.'],
  ['minuteStep', 'number', 'Sets the step used by the minute spinner.'],
  ['firstDayOfWeek', '0–6', 'Overrides the start of the calendar week. Sunday is 0.'],
  ['clearable', 'boolean', 'Shows the actions to clear the selection.'], accessibleName, change, disabled,
];
export const dropdownSearch: Setting = ['showSearch', 'boolean | auto', 'Shows or hides the search input. Auto shows it for lists with five or more available choices.'];
export const prompt: Setting[] = [['title / message', 'string', 'Sets the heading and prompt.'],
  elevation,
  ['confirmText / cancelText', 'string', 'Sets the button labels.'], ['type', 'info | warning | danger', 'Sets the prompt tone.'],
  ['onConfirm / onCancel', 'function', 'Handle the two outcomes.']];
export const slider: Setting[] = [['label', 'string', 'Names the value being adjusted.'],
  ['min / max / step', 'number', 'Sets the limits and increment. Step defaults to 1.'],
  ['orientation', 'horizontal | vertical', 'Sets the direction of the track.'],
  ['onChangeEnd', 'callback', 'Reports the value when the adjustment is committed.'], change, disabled];
export const keyboardNavigation: Setting = ['keyboardNavigation', 'boolean', 'Uses arrow keys, Home, and End to move focus within the component.'];
export const navOptions: Setting[] = [accessibleName,
  ['activeId', 'string', 'Marks the current destination.'],
  ['search', 'boolean | { ariaLabel?, placeholder?, emptyMessage? }', 'Filters destinations by their label and keywords.'],
  ['showIcons', 'boolean', 'Shows each destination’s optional icon.'],
  ['showInitials', 'boolean', 'Uses the first letter in compact mode when no icon is shown. Off by default.'],
  ['footer', 'string | Node', 'Places content below the navigation.'],
  ['onSelect', '(id) => void', 'Receives selection of a destination. Links can still navigate normally.']];
export const railOptions: Setting[] = [
  ['panelHost', 'HTMLElement | (rail) => HTMLElement | null', 'Connect a container of panels. Each direct child uses data-navigation-panel with its destination ID.'],
  ['animatePanels', 'boolean', 'Slide between connected panels when activeId changes. Enabled by default.'],
  ['placement', 'start | end | top | bottom', 'Places the rail at a logical edge of the workspace.'],
  ['mobilePlacement', 'inherit | top | bottom', 'Chooses the edge at widths of 760 px or less. Hamburger Menu defaults to top.'],
  ['presentation', 'rail | tabs', 'Changes the navigation treatment while keeping the same destinations.'],
  elevation,
  ['collapsible / compact', 'boolean', 'Allows collapsing from the splitter or through compact. Hamburger Menu also has a toggle button.'],
  ['resizable', 'boolean', 'Shows the splitter on side rails, including in compact mode.'],
  ['width / defaultWidth / minWidth / maxWidth', 'number', 'Sets the controlled width, starting width, and drag bounds in pixels.'],
  ['onCompactChange / onWidthChange', 'function', 'Reports changes so an app can store rail preferences.'],
];
