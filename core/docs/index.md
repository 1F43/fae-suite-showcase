---
title: Core
description: Share state, formatting and browser behavior across your application's views.
---

## Install

```sh
npm install @fae-suite/core
```

Use `/state` for controlled values, selection and request coordination. Use `/locale` for text and number formatting. Browser entries like `/navigation` and `/scroll` work with an existing DOM host.

## Change the page size

Click the button twice. The size changes from 25 to 50 and then 75.

::example{#state}

Copy `page-size.ts` and the files for your framework into a project that already runs that framework. Each view uses the same Core function and removes its control on teardown. For a controlled value, call `sync(nextValue)` with the owner’s current value and reflect the returned value in the view.

```ts tab="TypeScript"
import { mount } from './page-size';

const host = document.querySelector<HTMLElement>('#app')!;
const dispose = mount(host);
window.addEventListener('pagehide', dispose, { once: true });
```

```tsx tab="React"
import { useEffect, useRef } from 'react';
import { mount } from './page-size';

export function Example() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => mount(host.current!), []);
  return <div ref={host} />;
}
```

```vue tab="Vue"
<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue';
import { mount } from './page-size';

const host = ref<HTMLDivElement>();
let dispose: (() => void) | undefined;
onMounted(() => { dispose = mount(host.value!); });
onBeforeUnmount(() => dispose?.());
</script>

<template><div ref="host" /></template>
```

```ts tab="Angular"
import { Component, ElementRef, afterNextRender, inject } from '@angular/core';
import { mount } from './page-size';

@Component({ selector: 'page-size-example', standalone: true, template: '' })
export class Example {
  private dispose?: () => void;

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef);
    afterNextRender(() => { this.dispose = mount(host.nativeElement); });
  }

  ngOnDestroy() {
    this.dispose?.();
  }
}
```

```ts tab="Web Components"
import { mount } from './page-size';

class PageSizeExample extends HTMLElement {
  private dispose?: () => void;

  connectedCallback() {
    this.dispose = mount(this);
  }

  disconnectedCallback() {
    this.dispose?.();
    this.dispose = undefined;
  }
}

customElements.define('page-size-example', PageSizeExample);
```

## Troubleshooting

If the value resets after each action, keep the `ControllableValue` instance for the lifetime of the view. In controlled mode, `set()` returns false. Ask the owner to update the value and pass it to `sync()`. If a DOM primitive fails during server rendering, mount it after the browser host exists.
