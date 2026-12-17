---
title: CodeBlock
description: Try framework selection and file navigation in UI CodeBlock.
---
[//]: # "Shows readers how to use code block with guidance on add a code block."


Choose a framework to see its entry file alongside shared source. Use the controls to switch between file tabs and a file menu.

::example{#code-block}

## Add a Code Block

Each framework uses the same Code Block. These examples render a single snippet.

```ts tab="TypeScript"
import { createCodeBlock } from '@fae-suite/ui';

const block = createCodeBlock(host, {
  code: 'const seconds = 60;',
  language: 'typescript',
});
```

```tsx tab="React"
import { CodeBlock } from '@fae-suite/ui/react';

export function TimerSource() {
  return <CodeBlock code="const seconds = 60;" language="typescript" />;
}
```

```vue tab="Vue"
<script setup lang="ts">
import { CodeBlock } from '@fae-suite/ui/vue';
</script>

<template>
  <CodeBlock :settings="{ code: 'const seconds = 60;', language: 'typescript' }" />
</template>
```

```ts tab="Angular"
import { Component } from '@angular/core';
import { CodeBlock } from '@fae-suite/ui/angular';

@Component({
  imports: [CodeBlock],
  template: '<ui-code-block [settings]="settings" />',
})
export class TimerSource {
  readonly settings = { code: 'const seconds = 60;', language: 'typescript' };
}
```

```ts tab="Web Components"
import { defineCodeBlock, type CodeBlockElement } from '@fae-suite/ui/element';

defineCodeBlock();
const block = document.createElement('ui-code-block') as CodeBlockElement;
block.settings = { code: 'const seconds = 60;', language: 'typescript' };
host.append(block);
```

In Docs, put adjacent Markdown fences with `tab="Label"` after the language to render this selector. Each tab uses the language from its own fence.

## Props

| Property | Type | Description |
| --- | --- | --- |
| `fileGroups` | `readonly CodeFileGroup[]` | Optional sets of source files. Each set has a stable `value`, a visible `label`, and its own `files`. |
| `groupLabel` | `string` | Accessible name for the group selector. Use `Framework` for framework examples. |
| `defaultGroup` | `string` | Group to select on mount. Defaults to the first group. |
| `activeGroup` | `string` | Controls the selected group from the host. |
| `onGroupChange` | `(value: string) => void` | Called when a user selects another group. |
| `fileSelector` | `'tabs' \| 'menu'` | Chooses the file control within the active group. |
