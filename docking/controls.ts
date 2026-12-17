/** Manages value changes for controls. */

import { demoStorageKey } from './storage';
import { type BrowserDock, type DockAppearance } from '@fae-suite/docking';
import { createCheckbox, createColorPicker, createSearchInput, createSlider, type ColorTheme } from '@fae-suite/ui/dom';
import { demoCombo } from './ui';

function isLightSurface(surface: string) {
  const linear = (offset: number) => {
    const channel = parseInt(surface.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * linear(1) + 0.7152 * linear(3) + 0.0722 * linear(5);
  return luminance > 0.179;
}

export function mountControls(
  form: HTMLFormElement,
  surface: HTMLElement,
  dock: BrowserDock,
  preset: string,
  changeTheme: (theme: ColorTheme) => void,
  defaults = dock.options,
) {
  const page = form.ownerDocument.documentElement;
  const activeTheme = () => page.dataset.theme === 'light' ? 'light' : 'dark';
  const settingsKey = demoStorageKey('settings', preset);
  const edits = new Map<string, string | boolean>();
  const restoreFields = new Map<string, (value: string | boolean) => void>();
  const resetWidgets: (() => void)[] = [];
  const disposals: (() => void)[] = [];
  const fieldKey = (title: string) => 'option-' + title.toLowerCase().replaceAll(' ', '-');
  function remember(title: string, value: string | boolean) {
    edits.set(fieldKey(title), value);
    try { sessionStorage.setItem(settingsKey, JSON.stringify(Object.fromEntries(edits))); } catch {}
  }
  function section(title: string) {
    const fieldset = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = title;
    fieldset.append(legend);
    form.append(fieldset);
    return fieldset;
  }
  function row(parent: HTMLElement, title: string) {
    const line = document.createElement('div');
    line.className = 'setting-row';
    const caption = document.createElement('span');
    const control = document.createElement('div');
    control.className = 'setting-control';
    caption.textContent = title;
    line.append(caption, control);
    parent.append(line);
    return control;
  }
  function select<T extends string>(
    parent: HTMLElement, title: string, values: Record<T, string>, initial: T, change: (value: T) => void,
  ) {
    const combo = demoCombo(row(parent, title), {
      ariaLabel: title, value: initial,
      options: (Object.keys(values) as T[]).map((value) => ({ label: values[value], value })),
      onChange(value) { change(value as T); remember(title, value); },
    });
    restoreFields.set(fieldKey(title), (value) => {
      if (typeof value === 'string' && Object.hasOwn(values, value)) {
        combo.select(value);
        change(value as T);
      }
    });
    resetWidgets.push(() => combo.select(initial));
    disposals.push(combo.dispose);
    return combo;
  }
  function toggle(parent: HTMLElement, title: string, field: keyof DockAppearance) {
    const settings = { ariaLabel: title, checked: Boolean(defaults[field]), onChange };
    const checkbox = createCheckbox(row(parent, title), settings);
    function onChange(value: boolean) { apply(value); remember(title, value); }
    function apply(value: boolean) {
      checkbox.update({ ...settings, checked: value });
      dock.setOptions({ [field]: value });
    }
    restoreFields.set(fieldKey(title), (value) => { if (typeof value === 'boolean') apply(value); });
    resetWidgets.push(() => checkbox.update(settings));
    disposals.push(checkbox.dispose);
  }
  function pixelRange(
    parent: HTMLElement, label: string, min: number, max: number, initial: number, onInput: (value: number) => void,
  ) {
    const sliderHost = document.createElement('div');
    sliderHost.className = 'setting-row setting-slider';
    parent.append(sliderHost);
    const settings = {
      label: label + ' (px)', min, max, step: 1, value: initial,
      onChange(value: number) { display(value); onInput(value); },
      onChangeEnd(value: number) { remember(label, String(value)); },
    };
    const slider = createSlider(sliderHost, settings);
    function display(value: number) {
      slider.update({ ...settings, value });
    }
    restoreFields.set(fieldKey(label), (value) => {
      if (typeof value !== 'string' || !Number.isFinite(Number(value))) return;
      const next = Math.min(max, Math.max(min, Number(value)));
      display(next);
      onInput(next);
    });
    resetWidgets.push(() => display(initial));
    disposals.push(slider.dispose);
    display(initial);
    return display;
  }
  function colorPicker(label: string, initial: string, change: (value: string) => void) {
    const settings = { value: initial, title: label, format: 'hex' as const, allowAlpha: false, onChange };
    const picker = createColorPicker(row(style, label), settings);
    function set(value: string) { settings.value = value; picker.update(settings); }
    function onChange(value: string) { set(value); change(value); remember(label, value); }
    restoreFields.set(fieldKey(label), (value) => {
      if (typeof value === 'string') { set(value); change(value); }
    });
    resetWidgets.push(() => set(initial));
    disposals.push(picker.dispose);
    return { set, get value() { return settings.value; } };
  }
  const style = section('Appearance');
  const themeMenu = demoCombo(row(style, 'Theme'), {
    ariaLabel: 'Theme',
    value: activeTheme(),
    options: [{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }],
    onChange: (theme) => changeTheme(theme === 'light' ? 'light' : 'dark'),
  });
  disposals.push(themeMenu.dispose);
  const themeColor = (key: string) => getComputedStyle(page).getPropertyValue(key).trim();
  const workspaceAccent = () => getComputedStyle(surface).getPropertyValue('--accent-color').trim();
  const accent = colorPicker('Accent', workspaceAccent(), (value) => {
    page.dataset.customAccent = '';
    surface.style.setProperty('--accent-color', value);
    if (!dock.options.separatorColor) separator.set(value);
    if (!dock.options.overlayColor) overlay.set(value);
  });
  const separator = colorPicker('Separator color', accent.value, (separatorColor) =>
    dock.setOptions({ separatorColor }),
  );
  const themeColors = [
    ['Panel surface', '--clr-surface-a20'],
    ['Panel border', '--border-color'],
    ['Foreground', '--text-primary'],
  ] as const;
  let foregroundPicked = false;
  function setForeground(value: string) {
    page.dataset.customForeground = '';
    page.style.setProperty('--text-primary', value);
  }
  const swatches = themeColors.map(([name, key]) =>
    colorPicker(name, themeColor(key), (value) => {
      if (key === '--text-primary') {
        foregroundPicked = true;
        setForeground(value);
        return;
      }
      page.style.setProperty(key, value);
      if (key === '--clr-surface-a20') {
        const light = isLightSurface(value);
        const foreground = themeColor(light ? '--contrast-dark' : '--contrast-light');
        page.dataset.customSurface = light ? 'light' : 'dark';
        if (!foregroundPicked) {
          setForeground(foreground);
          syncThemeColors();
        }
      }
    }),
  );
  const overlay = colorPicker('Docking overlay', accent.value, (overlayColor) =>
    dock.setOptions({ overlayColor }),
  );
  function syncThemeColors() {
    themeColors.forEach(([, key], i) => (swatches[i].set(themeColor(key))));
    accent.set(workspaceAccent());
    if (!dock.options.separatorColor) separator.set(accent.value);
    if (!dock.options.overlayColor) overlay.set(accent.value);
  }
  const themeObserver = new MutationObserver(() => {
    themeMenu.select(activeTheme());
    syncThemeColors();
  });
  themeObserver.observe(page, { attributeFilter: ['data-theme'] });
  disposals.push(() => themeObserver.disconnect());
  function clearThemeColors() {
    delete page.dataset.customSurface;
    delete page.dataset.customAccent;
    delete page.dataset.customForeground;
    foregroundPicked = false;
    surface.style.removeProperty('--accent-color');
    for (const [, key] of themeColors) page.style.removeProperty(key);
  }
  pixelRange(style, 'Gap size', 0, 24, defaults.gap, (gap) => dock.setOptions({ gap }));
  pixelRange(
    style,
    'Resize thumb size',
    16,
    48,
    defaults.resizeThumbSize ?? 24,
    (resizeThumbSize) => dock.setOptions({ resizeThumbSize }),
  );
  pixelRange(style, 'Workspace padding', 0, 32, defaults.padding, (padding) =>
    dock.setOptions({ padding }),
  );
  pixelRange(
    style,
    'Panel padding',
    0,
    32,
    defaults.panelPadding ?? 0,
    (panelPadding) => dock.setOptions({ panelPadding }),
  );
  pixelRange(style, 'Tab height', 24, 48, defaults.tabHeight, (tabHeight) =>
    dock.setOptions({ tabHeight }),
  );
  const cardRadius = () => parseFloat(getComputedStyle(surface).getPropertyValue('--card-radius'));
  const setRadius = pixelRange(style, 'Corner radius', 0, 24, cardRadius(), (value) =>
    surface.style.setProperty('--card-radius', value + 'px'),
  );
  function syncRadius() {
    setRadius(cardRadius());
  }
  syncRadius();
  select<'en' | 'fr' | 'es' | 'de' | 'zh'>(
    style,
    'Docking language',
    { en: 'English', fr: 'Français', es: 'Español', de: 'Deutsch', zh: '中文' },
    'en',
    (locale) => dock.setLocale(locale),
  );
  const tabs = section('Tabs');
  select<DockAppearance['tabPosition']>(
    tabs,
    'Position',
    { top: 'Top', bottom: 'Bottom', left: 'Left', right: 'Right' },
    'top',
    (tabPosition) => dock.setOptions({ tabPosition }),
  );
  select<DockAppearance['tabOverflow']>(
    tabs,
    'Navigation',
    { scroll: 'Scrollable', menu: 'Tab list', wrap: 'Wrap rows' },
    'scroll',
    (tabOverflow) => dock.setOptions({ tabOverflow }),
  );
  const buttons = section('Buttons');
  toggle(buttons, 'Add tab', 'showAddButton');
  toggle(buttons, 'Collapse / expand', 'showCollapseButton');
  toggle(buttons, 'Group actions menu', 'showMenuButton');
  toggle(buttons, 'Hide buttons when narrow', 'hideWhenNarrow');
  toggle(buttons, 'Header pushpin', 'showPinButton');
  toggle(buttons, 'Close action', 'showClose');
  toggle(buttons, 'Maximize action', 'showMaximize');
  toggle(buttons, 'Tab scroll arrows', 'showTabScrollButtons');
  toggle(buttons, 'Dock floating panel', 'showDockButton');
  toggle(buttons, 'Close dialog', 'showDialogCloseButton');
  const behavior = section('Behavior');
  select<NonNullable<DockAppearance['dialogSize']>>(
    behavior,
    'Dialog size',
    { compact: 'Compact', medium: 'Medium', expansive: 'Expansive' },
    'medium',
    (dialogSize) => dock.setOptions({ dialogSize }),
  );
  select<'docked' | 'floating'>(behavior, 'New panel placement', { docked: 'Docked', floating: 'Floating' },
    defaults.defaultPanelPlacement ?? 'docked', defaultPanelPlacement => dock.setOptions({ defaultPanelPlacement }));
  toggle(behavior, 'Highlight destination', 'highlightDestination');
  select<'auto' | '16' | '32' | '64'>(behavior, 'Docking edge target', { auto: 'Automatic', '16': '16 px', '32': '32 px', '64': '64 px' },
    'auto', value => dock.setOptions({ edgeActivationSize: value === 'auto' ? undefined : Number(value) }));
  toggle(behavior, 'Drag tabs', 'allowDrag');
  toggle(behavior, 'Float panels on drag', 'autoFloatOnDrag');
  toggle(behavior, 'Allow floating panels offscreen', 'allowFloatingOverflow');
  toggle(behavior, 'Snap floating groups', 'snapFloatingGroups');
  toggle(behavior, 'Resize splits and flyouts', 'allowResize');
  select<DockAppearance['renderer']>(
    behavior,
    'Hidden panels',
    { always: 'Keep attached', onlyWhenVisible: 'Detach' },
    'always',
    (renderer) => dock.setOptions({ renderer }),
  );
  toggle(behavior, 'Mount on first visit', 'lazyMount');
  const empty = document.getElementById('options-empty')!;
  const searchSettings = { value: '', ariaLabel: 'Search options', placeholder: 'Search options', clearable: true, onChange: filter };
  const search = createSearchInput(document.getElementById('options-search')!, searchSettings);
  disposals.push(search.dispose);
  function filter(query: string) {
    const words = query.toLowerCase().trim().split(/\s+/);
    let found = false;
    for (const fieldset of form.querySelectorAll('fieldset')) {
      const sectionName = fieldset.querySelector('legend')!.textContent;
      let matching = false;
      for (const field of fieldset.querySelectorAll<HTMLElement>('.setting-row')) {
        const content = (sectionName + ' ' + field.textContent).toLowerCase();
        field.hidden = !words.every((word) => content.includes(word));
        matching ||= !field.hidden;
      }
      fieldset.hidden = !matching;
      found ||= matching;
    }
    empty.hidden = found;
  }
  try {
    const saved = JSON.parse(sessionStorage.getItem(settingsKey) ?? '{}');
    for (const [key, field] of restoreFields) {
      const value = saved?.[key];
      if (typeof value === 'boolean' || typeof value === 'string') {
        field(value);
        edits.set(key, value);
      }
    }
  } catch {}
  form.onsubmit = (event) => event.preventDefault();
  return {
    reset() {
      edits.clear();
      try { sessionStorage.removeItem(settingsKey); } catch {}
      search.update(searchSettings);
      filter('');
      resetWidgets.forEach((reset) => reset());
      surface.style.removeProperty('--card-radius');
      syncRadius();
      dock.setLocale('en');
      dock.setOptions(defaults);
      clearThemeColors();
      syncThemeColors();
    },
    dispose() {
      disposals.forEach((dispose) => dispose());
      form.replaceChildren();
      form.onsubmit = null;
      empty.hidden = true;
      surface.style.removeProperty('--card-radius');
      clearThemeColors();
    },
  };
}
