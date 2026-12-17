---
title: First component
description: Add a search box to a browser application and wire it to a live result count.
---
[//]: # "Shows how to add a search box to a browser application and wire it to a live result count."


## Count matching records

Start with [UI installed](/ui/getting-started/). Save this function in `filter.ts` next to the view. It trims spaces and ignores capitalization. An empty query matches every name.

```ts
const names = ['UI', 'Grid', 'Docking', 'Charts', 'Docs'];

export function countMatches(value: string) {
  const query = value.trim().toLowerCase();
  const count = names.filter(name => name.toLowerCase().includes(query)).length;
  return count === 1 ? '1 result' : count + ' results';
}
```

## Connect the search field

For TypeScript and Web Components, add `<div id="search"></div>` to your page before running the module. In React, Vue or Angular, render the view in your app. The live region announces the count without moving focus out of the field.

```ts tab="TypeScript"
import { createSearchInput } from '@fae-suite/ui';
import { countMatches } from './filter';

const host = document.querySelector<HTMLElement>('#search')!;
const output = document.createElement('output');
output.setAttribute('aria-live', 'polite');
output.value = countMatches('');
host.after(output);
const search = createSearchInput(host, {
  ariaLabel: 'Search libraries', clearable: true,
  onChange(text) { output.value = countMatches(text); },
});
```

```tsx tab="React"
import { useState } from 'react';
import { SearchInput } from '@fae-suite/ui/react';
import { countMatches } from './filter';

export function LibrarySearch() {
  const [query, setQuery] = useState('');
  return <>
    <SearchInput aria-label="Search libraries" value={query} clearable
      onChange={event => setQuery(event.currentTarget.value)} />
    <output aria-live="polite">{countMatches(query)}</output>
  </>;
}
```

```vue tab="Vue"
<script setup lang="ts">
import { ref } from 'vue';
import { SearchInput } from '@fae-suite/ui/vue';
import { countMatches } from './filter';

const query = ref('');
const settings = {
  ariaLabel: 'Search libraries', clearable: true,
  onChange(text: string) { query.value = text; },
};
</script>

<template>
  <SearchInput :settings="settings" />
  <output aria-live="polite">{{ countMatches(query) }}</output>
</template>
```

```ts tab="Angular"
import { Component, signal } from '@angular/core';
import { SearchInput } from '@fae-suite/ui/angular';
import { countMatches } from './filter';

@Component({
  selector: 'app-library-search',
  standalone: true,
  imports: [SearchInput],
  template: `
    <ui-search-input [settings]="settings" />
    <output aria-live="polite">{{ result() }}</output>`,
})
export class LibrarySearch {
  readonly result = signal(countMatches(''));
  readonly settings = {
    ariaLabel: 'Search libraries', clearable: true,
    onChange: (text: string) => this.result.set(countMatches(text)),
  };
}
```

```ts tab="Web Components"
import { defineSearchInput, type SearchInputElement } from '@fae-suite/ui/element';
import { countMatches } from './filter';

defineSearchInput();
const search = document.createElement('ui-search-input') as SearchInputElement;
const output = document.createElement('output');
output.setAttribute('aria-live', 'polite');
output.value = countMatches('');
search.settings = {
  ariaLabel: 'Search libraries', clearable: true,
  onChange(text) { output.value = countMatches(text); },
};
document.getElementById('search')!.append(search, output);
```

Type **grid** to see **1 result**. Clear the field to see **5 results**. If React receives an event object, read `event.currentTarget.value` in the handler. The other examples receive the text directly.

When removing the TypeScript view, call `search.dispose()` and `output.remove()`. To display the matches themselves, see the [search input example](/ui/search/).

## Read a component page

1. Try the preview. Change a setting in **Props** and compare the result with the default.
2. Choose your framework in the source block. Open its file menu to find styles, sample data and any helper modules. A relative import such as `./data` refers to another file in that example.
3. Copy the files you need. Keep imports from the package names and replace the sample records with your own data.
4. Check the API table for types, defaults and callbacks. Use **Reset** to compare your changes with the starting configuration.

Use **Ctrl K** to search UI components, including their options.

## Connect the filter to real results

Replace the sample name list with your own records and render the matches beside the count. Type an exact match, a value with no matches, and an empty query. Confirm the count and the displayed rows change together.

If clearing the field leaves the old result on screen, verify that the callback treats an empty string as a reset and that controlled views pass the new query back.
