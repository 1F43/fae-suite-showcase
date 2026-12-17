---
title: Live examples
description: Register a browser module, mount it at a named position in Markdown and release its resources during navigation.
---
[//]: # "Shows readers how to use examples with guidance on register the example, mount and dispose, and try a live module."


## Register the example

Install the packages your example imports.

```sh
npm install @fae-suite/ui
```

For React, Vue, Angular or Web Components, use the corresponding [framework module](./frameworks.md) in place of `filter.ts` below. For a running example with a settings panel, try the [editable filter](./previews.md).

Create `docs.config.ts` beside the project’s `package.json`. The example key identifies the module in Markdown. Its path is relative to the site root.

```ts
import { defineConfig } from '@fae-suite/docs';

export default defineConfig({
  title: 'Library guide',
  examples: { filter: './filter.ts' },
});
```

## Mount and dispose

Create `filter.ts` beside the config. Keep mutable state inside `mount` so two instances can run independently. The return value runs when the reader leaves the page.

```ts
import { createSearchInput } from '@fae-suite/ui';

export function mount(host: HTMLElement) {
  const field = document.createElement('div');
  const result = document.createElement('output');
  host.append(field, result);
  const search = createSearchInput(field, {
    ariaLabel: 'Filter collections', clearable: true,
    onChange(value) { result.value = value.trim() || 'All collections'; },
  });
  result.value = 'All collections';
  return () => {
    search.dispose();
    field.remove();
    result.remove();
  };
}
```

In `docs/filters.md`, insert the following directive in its own paragraph. Use the same key as the examples map.

```markdown
::example{#filter}
```

To try the filter outside Docs, use the entry files below. The shared `view.ts` is the same module as `filter.ts` above.

::example{#view-source}

## Try a live module

This stepper runs inside the article. Press **Next** until you reach the last step. Use **Previous** to go back. Navigate away and return to see the state reset.

::example{#steps}

The following is the source used above. Copy `steps.ts` and `steps.css` into the project root. Add `steps: './steps.ts'` to the existing examples map and place `::example{#steps}` on its own line in an article.

::example{#preview-source}

The included `steps.css` aligns the buttons. To share styles across several examples, remove the CSS import and add this rule to your [site stylesheet](./theming.md#load-your-stylesheet) to keep the buttons and result aligned and let them wrap on small screens.

```css
.docs-example-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--panel-padding);
  margin-block: var(--docs-pad);
}
```

### Decide when to initialize and dispose

The reader loads registered modules when the page opens. The same module may run several times in one article. Create per-instance state inside `mount` and query inside the supplied host. Return a function synchronously to release the components, listeners and any pending work. In a framework, unmount its root in that function.

## Display source files

Import a relative file with `?raw` to read it as text in an example. Use `createDocsCodeBlock` from `@fae-suite/docs/example` to show a list of files and enable copying. `frameworkGroups` builds variants, while `createDocsPreview` provides a stage and Props panel. Dispose the block and preview when the host unmounts. See [Editable previews](./previews.md) for the code that connects these helpers.

In the example below, open **Props** and change **File selector** from **File menu** to **File tabs**. Switch **Preview placement** to **Tabs** to give the preview and source the full width of a narrow article. Turn off **Framework selector** to see how the block looks when the files are shared across all integrations.

::example{#code-block}

For a live example with more than one file, save this module as `source.ts` next to `filter.ts`. Register `source: './source.ts'` in `examples` and add `::example{#source}` to the page. The reader bundles the source text at build time.

```ts
import { createDocsCodeBlock } from '@fae-suite/docs/example';
import filter from './filter.ts?raw';

export function mount(host: HTMLElement) {
  const block = createDocsCodeBlock(host, {
    files: [
      { name: 'filter.ts', code: filter },
      { name: 'main.ts', code: `import { mount } from './filter';

const host = document.getElementById('app')!;
export const dispose = mount(host);` },
    ],
  });
  return () => block.dispose();
}
```

## Offer framework choices

Use adjacent fenced blocks for short alternatives. Put shared setup above the group so it stays visible when the reader switches frameworks. The reader recognizes `TypeScript`, `React`, `Vue`, `Angular` and `Web Components`. Match the spelling and capitalization exactly.

~~~~markdown
```ts tab="TypeScript"
import { createSearchInput } from '@fae-suite/ui';
```

```tsx tab="React"
import { SearchInput } from '@fae-suite/ui/react';
```

```vue tab="Vue"
<script setup lang="ts">
import { SearchInput } from '@fae-suite/ui/vue';
</script>
```

```ts tab="Angular"
import { SearchInput } from '@fae-suite/ui/angular';
```

```ts tab="Web Components"
import { defineSearchInput } from '@fae-suite/ui/element';
defineSearchInput();
```
~~~~

A paragraph between fences ends the group. For a working example with shared data, compare the [search field guide](/ui/first-component/).

## Check the result

Start the [development server](./index.md#preview-your-work) and open **Filter records**. Check that `::example{#filter}` renders a search field and `::example{#source}` displays the two source files. Change the field’s label in `filter.ts` and refresh after the rebuild. The displayed source should contain your edit.

To update the source while readers change settings, [connect a live preview](./previews.md). For a reader driven entirely by application data, see [Client-side catalog](./catalog.md).

## Exercise the mount and cleanup path

Open the sample article, use its control, then navigate away and return. The example should mount once per visit. Its cleanup should stop any intervals and release any listeners tied to the previous view.

If an example is empty, check that the Markdown example key matches the registered module key and that the module exports the mount entry shown above.
