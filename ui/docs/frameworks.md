---
title: Framework integration
description: Find the correct entry point and connect the lifetime of a component to the lifetime of its view.
---
[//]: # "Shows readers how to use frameworks with guidance on pick an adapter, choose who owns the value, and run an example."


## Pick an adapter

Add UI to an application that already has your framework. Select the corresponding source tab on a component page.

| Environment | UI entry point |
| --- | --- |
| TypeScript | `@fae-suite/ui` |
| React | `@fae-suite/ui/react` |
| Vue | `@fae-suite/ui/vue` |
| Angular | `@fae-suite/ui/angular` |
| Web Components | `@fae-suite/ui/element` |

See the [favorite button](/ui/getting-started/) for the same component written five ways.

## Choose who owns the value

For tabs, pass `defaultValue` to choose the initial tab and let the component handle clicks. To keep the active tab in your app, pass `value` and handle `onChange`. Update `value` to accept a change. Leaving the value unchanged keeps the current tab selected.

The same pattern applies to `open` and `defaultOpen` on menus and to `selectedIds` and `defaultSelectedIds` on file trees. Omit the controlled option to resume local updates from the last supplied value. Use an empty selection to clear the selection while keeping control.

## Run an example

Choose a framework above the source in a UI or Grid preview. The file menu lists the files for that framework. Copy each file into the same directory and keep its name. The copy button copies the open file. A relative import such as `./model` loads another example file.

| Environment | Standalone example | In an existing screen |
| --- | --- | --- |
| TypeScript | Serve `index.html` through a TypeScript bundler. Its module calls `mountExample(host)`. | Call the function once after the host exists. Call its returned function before removing the screen. |
| React | Use `main.tsx` in a project with React DOM and the automatic JSX runtime. | Import the default component from the example entry and render `<Example />` inside your existing root. |
| Vue | Use `main.ts` with Vue 3 and support for `.vue` files. | Import the default export as `Example` and place `<Example />` in the template. |
| Angular | In an Angular 20.3 app, use the example’s `main.ts` and `index.html` under `src`. The Angular builder adds the script. | Import the standalone example in the parent’s `imports` and render `<ui-example-page />`. |
| Web Components | Serve `index.html` through a bundler that resolves npm imports. | Copy the example markup and run the registration and binding code after the markup exists. The icon gallery instead exports `connectExample(host)`. |

Use your project’s development script. For an Angular CLI application the command is often `ng serve`. If your project defines a `dev` script, run it with your package manager.

```sh
npm run dev
```

 Opening an HTML file directly from disk leaves package imports unresolved. If the example already lives inside your app, keep the app’s existing entry point and HTML.

**If the component looks unstyled**, check [stylesheet order](/ui/theme/). **If the preview works but the copied view is empty**, inspect the host’s height and check for missing local files in the browser console. Grids and split panes need a sized container.

## TypeScript and Web Components

DOM factories take a host and settings. Store the returned handle and update it when application state changes. Replacing the host without disposing can leave listeners or observers attached. For a custom element, use its registration export and assign objects, arrays and callbacks through JavaScript properties. Set initial options before connecting the element when its first render depends on them.

## React

Keep edited values in state and pass the next value back after a callback. Keep large option lists stable across renders. If you wrap a DOM factory yourself, mount it in an effect and return a cleanup function. This also handles a development remount. See [Combo box](/ui/combo-box/) for the component and data bindings.

## Vue and Angular

In Vue, derive settings from reactive state. In Angular, bind the settings object and replace it when inputs change. Put shared styles in the app stylesheet so overlays outside the component subtree can inherit them. For direct browser APIs, wait for the view to mount and dispose before its host disappears.

## Share settings across frameworks

Pass a complete settings object to `update`. Keep array references stable between edits and replace the array when its contents change. Give each option a unique string value. Labels can change with the language.

For `ComboBox` and `TabSelector`, feed the selected string back into `value` using the event for your adapter.

| Adapter | Selection handler |
| --- | --- |
| TypeScript and React | `onChange(value)` |
| Vue | `@change="setValue"` |
| Angular | `(selectionChange)="setValue($event)"` |
| Web Components | Read `event.detail` from `selection-change` |

`SearchInput` uses the native React input event, so read `event.currentTarget.value` there. Its DOM settings take `onChange(text)`. Use `name` to include a field in form data. Read-only fields still submit their values. Disabled fields are omitted. A named `NumberInput` submits the displayed text, including regional formatting. Use its numeric `onChange` value for calculations.

## Filter a local list

Use `ComboBox` for a fixed selection and `Autocomplete` for editable text with suggestions. Both search the label, group and value by default. With automatic search, `ComboBox` shows the field at five options or when you supply `onQueryChange`. Use `showSearch` to override that choice.

Save the options in `cities.ts`. Use the value as the stored ID and the label as the text people see.

```ts
export const cities = [
  { value: 'ber', label: 'Berlin' },
  { value: 'mad', label: 'Madrid' },
];
```

For TypeScript or Web Components, put `<div id="city"></div>` on the page first. Choose Madrid, then reopen the list. Madrid should still be selected.

```ts tab="TypeScript"
import { createComboBox } from '@fae-suite/ui';
import { cities } from './cities';

const host = document.querySelector<HTMLElement>('#city')!;
const settings = {
  ariaLabel: 'City', options: cities, value: 'ber', showSearch: true,
  onChange(value: string) {
    settings.value = value;
    picker.update(settings);
  },
};
const picker = createComboBox(host, settings);
```

```tsx tab="React"
import { useState } from 'react';
import { ComboBox } from '@fae-suite/ui/react';
import { cities } from './cities';

export function CityPicker() {
  const [city, setCity] = useState('ber');
  return <ComboBox ariaLabel="City" options={cities} value={city}
    onChange={setCity} showSearch />;
}
```

```vue tab="Vue"
<script setup lang="ts">
import { ref } from 'vue';
import { ComboBox } from '@fae-suite/ui/vue';
import { cities } from './cities';

const city = ref('ber');
</script>

<template>
  <ComboBox :settings="{ ariaLabel: 'City', options: cities, value: city, showSearch: true }"
    @change="city = $event" />
</template>
```

```ts tab="Angular"
import { Component, signal } from '@angular/core';
import { ComboBox } from '@fae-suite/ui/angular';
import { cities } from './cities';

@Component({
  selector: 'app-city',
  standalone: true,
  imports: [ComboBox],
  template: `<ui-combo-box [settings]="{ ariaLabel: 'City', options: cities,
    value: city(), showSearch: true }" (selectionChange)="city.set($event)" />`,
})
export class CityPicker {
  readonly cities = cities;
  readonly city = signal('ber');
}
```

```ts tab="Web Components"
import { defineComboBox, type ComboBoxElement } from '@fae-suite/ui/element';
import { cities } from './cities';

defineComboBox();
const picker = document.createElement('ui-combo-box') as ComboBoxElement;
const settings = { ariaLabel: 'City', options: cities, value: 'ber', showSearch: true };
picker.settings = settings;
picker.addEventListener('selection-change', event => {
  picker.settings = { ...settings, value: (event as CustomEvent<string>).detail };
});
document.getElementById('city')!.append(picker);
```

## Search remote results

Keep the selected option alongside the search text so its label stays visible when a new page arrives. Set `filter={false}` to display the server's matches in order. This example expects the application to provide a search function that accepts an abort signal.

```tsx
import { useEffect, useState } from 'react';
import { ComboBox, type ComboBoxOption } from '@fae-suite/ui/react';

type Search = (query: string, signal: AbortSignal) => Promise<ComboBoxOption[]>;

export function RemoteCityPicker({ search }: { search: Search }) {
  const [selected, setSelected] = useState<ComboBoxOption>();
  const [query, setQuery] = useState('');
  const [options, setOptions] = useState<ComboBoxOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    const request = new AbortController();
    const { signal } = request;
    setLoading(true);
    setOptions([]);
    setError(undefined);
    search(query, signal)
      .then(rows => { if (!signal.aborted) setOptions(rows); })
      .catch(() => { if (!signal.aborted) setError('Could not load cities'); })
      .finally(() => { if (!signal.aborted) setLoading(false); });
    return () => request.abort();
  }, [query, search]);

  return <ComboBox ariaLabel="City" options={options} loading={loading}
    query={query} onQueryChange={setQuery} filter={false} emptyMessage={error}
    value={selected?.value ?? ''} selectedOption={selected}
    onChange={value => setSelected(options.find(city => city.value === value))} />;
}
```

For paged results, supply `onLoadMore` while more pages exist. Both pickers disable the button while `loading` is true. They virtualize lists above 100 rows including group headings. Set `virtualize` explicitly to override this.

React enables the combo box backdrop and trigger tooltip by default. The DOM, Vue, Angular and Web Component adapters opt in. Set `showBackdrop` and `showTooltips` explicitly for the same behavior in every host.

## Application tabs

Give each tab a stable `id`. Set `activeTabId` and update it from `onActivate(tab)`. To let users move focus before activating a tab, set `activationMode` to `'manual'`. Enter or Space activates the focused tab.

Add `onRequestClose(tab)` to enable closing. Your app removes the tab from `tabs` and chooses the next active ID. Return the promise from a save or confirmation so the component blocks repeat requests for that tab. Use `onCloseError(tab, error)` to show a failure. The default `minimumTabCount` is one.

## Dates and times

Pass the new value from `onChange` back as `value`. Use `YYYY-MM-DD` for dates, `HH:mm` for times and `YYYY-MM-DDTHH:mm` for local date and time. The locale and `clockFormat` change the display.

| Mode | Example value | Clear value |
| --- | --- | --- |
| `single` (default) | `'2026-12-14'` | `''` |
| `multiple` | `['2026-12-14', '2026-12-18']` | `[]` |
| `range` | `{ start: '2026-12-14', end: '2026-12-18' }` | `{}` |

For a range, either endpoint can be empty. Type shared settings as `TemporalPickerSettings<'range'>` and stored values as `TemporalValue<'range'>`. The calendar uses arrows for days and weeks, Home and End for week boundaries, and Page Up and Page Down for months. Hold Shift with the page keys to move by year. Navigation skips disabled days. Enter or Space chooses a date.

## File trees and check trees

Give nodes unique IDs across the whole tree. Pass `defaultExpandedIds` once for initial expansion. To control expansion, pass `expandedIds` as a set and replace it from `onExpandedChange(ids, node)`. Check trees also accept the older `initiallyExpandedIds` name.

For a lazy file tree, mark folders with `folder: true` and leave `children` unset. Return child nodes from `loadChildren(node, signal)` and pass the signal to your request. Keep node references stable to reuse loaded children. Change `loadKey` when you switch projects or refresh the data. This cancels pending work, clears cached results and reloads expanded folders. A new callback alone keeps the cache. Use `onLoadError(node, error)` to report failures. Collapse and reopen the folder to retry.

## Color and code components

Use `onChange` for live color updates, `onApply` for explicit confirmation and `onOpenChange` for popup visibility. A custom code highlighter receives `(code, language, signal)`. Stop work when the signal is aborted. Use `onHighlightError(error)` to report failed highlighting while plain text stays visible.

## Server rendering

Keep data preparation separate from DOM work. Defer any code that reads element size, creates a canvas or mounts a popup to the browser. Match the initial theme on the server and client to avoid a change in color during hydration. See [server-side rendering](/ui/server-side-rendering/).

## Check the mount boundary

Use the entry for the framework that owns the host, and keep one component instance for that host. To test the boundary, change a setting, leave the page, and return. The initial state should come from the current application store and each interaction should fire once.

Duplicate callbacks usually point to mounting again without cleanup. In browser-only examples, make sure the stylesheet and the compiler or bundler setup match the files in the example.
