---
title: Framework examples
description: Mount a component inside a Markdown article and clean it up on navigation using TypeScript, React, Vue, Angular or Web Components.
---
[//]: # "Shows how to mount a component inside a Markdown article and clean it up on navigation using TypeScript, React, Vue, Angular or Web Components."


## Register a browser module

Install [Docs](./index.md) and the components used by your example. Run these commands inside the project that contains the manual.

```sh
npm install @fae-suite/ui
```

Save one of the versions below as `filter.ts` beside `docs.config.ts`. Add `filter: './filter.ts'` to the config’s `examples` map. Keep other registrations. If a module already uses this name, use another key and match the Markdown directive to it.

## Install the framework runtime

Use only the command for the example you chose. Skip this step for TypeScript and Web Components. If the project already has a compatible runtime, keep it.

### React

The example mounts a separate React root in each preview. Use matching versions of React and React DOM. Include the type packages if you check the module with TypeScript.

```sh
npm install react@19 react-dom@19 @types/react@19 @types/react-dom@19
```

### Vue

The Vue example uses a render function. No single-file component plugin is required.

```sh
npm install vue@3
```

### Angular

The preview compiles the standalone component in the browser. Keep the compiler and all Angular runtime packages on the same version.

```sh
npm install @angular/core@20.3 @angular/common@20.3 @angular/compiler@20.3 @angular/platform-browser@20.3 rxjs@7
```

## Write the mount function

Each module exports `mount(host)`. The reader supplies a separate element for every occurrence of the directive. Keep state inside that function or inside the component instance. The examples use plain TypeScript modules so the Docs bundler can process them directly.

```ts tab="TypeScript"
import { createSearchInput } from '@fae-suite/ui';

export function mount(host: HTMLElement) {
  const field = document.createElement('div');
  const result = document.createElement('output');
  result.value = 'All collections';
  host.append(field, result);
  const searchInput = createSearchInput(field, {
    ariaLabel: 'Filter collections', clearable: true,
    onChange(text) { result.value = text.trim() || 'All collections'; },
  });
  return () => { searchInput.dispose(); field.remove(); result.remove(); };
}
```

```ts tab="React"
import { createElement as h, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { SearchInput } from '@fae-suite/ui/react';

function Filter() {
  const [query, setQuery] = useState('');
  return h('div', null,
    h(SearchInput, {
      'aria-label': 'Filter collections', clearable: true, value: query,
      onChange: event => setQuery(event.currentTarget.value),
    }),
    h('output', null, query.trim() || 'All collections'));
}

export function mount(host: HTMLElement) {
  const root = createRoot(host);
  root.render(h(Filter));
  return () => root.unmount();
}
```

```ts tab="Vue"
import { createApp, h, ref } from 'vue';
import { SearchInput } from '@fae-suite/ui/vue';

export function mount(host: HTMLElement) {
  const app = createApp({
    setup() {
      const query = ref('');
      const settings = {
        ariaLabel: 'Filter collections', clearable: true,
        onChange(text: string) { query.value = text; },
      };
      return () => h('div', [
        h(SearchInput, { settings }),
        h('output', query.value.trim() || 'All collections'),
      ]);
    },
  });
  app.mount(host);
  return () => app.unmount();
}
```

```ts tab="Angular"
import '@angular/compiler';
import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { SearchInput } from '@fae-suite/ui/angular';

@Component({
  standalone: true,
  imports: [SearchInput],
  template: `<ui-search-input [settings]="settings" />
    <output>{{ query().trim() || 'All collections' }}</output>`,
})
class Filter {
  readonly query = signal('');
  readonly settings = {
    ariaLabel: 'Filter collections', clearable: true,
    onChange: (text: string) => this.query.set(text),
  };
}

export function mount(host: HTMLElement) {
  let removed = false;
  let release: (() => void) | undefined;
  createApplication({ providers: [provideZonelessChangeDetection()] })
    .then(app => {
      if (removed) { app.destroy(); return; }
      release = () => app.destroy();
      app.bootstrap(Filter, host);
    })
    .catch(error => {
      release?.();
      release = undefined;
      if (!removed) host.textContent = 'The filter could not load.';
      console.error(error);
    });
  return () => { removed = true; release?.(); };
}
```

```ts tab="Web Components"
import { defineSearchInput, type SearchInputElement } from '@fae-suite/ui/element';

defineSearchInput();
export function mount(host: HTMLElement) {
  const field = document.createElement('ui-search-input') as SearchInputElement;
  const result = document.createElement('output');
  result.value = 'All collections';
  field.settings = {
    ariaLabel: 'Filter collections', clearable: true,
    onChange(text) { result.value = text.trim() || 'All collections'; },
  };
  host.append(field, result);
  return () => { field.remove(); result.remove(); };
}
```

## Check the lifecycle

Put `::example{#filter}` on its own line in `docs/index.md`. Start the [development server](./publishing.md). Type **Research** and check that the output repeats it. Clear the input to restore **All collections**. Navigate to another article and return. The field should be empty and each keystroke should trigger one update.

Return cleanup synchronously. A promise returned by an async `mount` cannot serve as the cleanup function. If initialization takes time, follow the Angular example and release the application even if the reader has left the page.

To show code for several frameworks without installing their runtimes, use [labeled Markdown fences](./examples.md#offer-framework-choices). To let readers change settings, add an [editable preview](./previews.md).

## Verify cleanup while navigating

Switch framework in the sample and then navigate to the next article. Use a small event counter in your own example to make sure returning to the first article has one set of callbacks.

When a framework-specific preview fails, inspect the mounted host, installed adapter version, and required stylesheet. For a DOM module wrapped in your framework, cleanup still belongs to the wrapper's unmount hook.
