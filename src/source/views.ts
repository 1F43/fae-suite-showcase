/** Provides view groups, example, and binding for views. */

import { frameworkGroups } from '@fae-suite/docs/example';

type File = { name: string; code: string };

export function viewGroups(files: File[], module = 'view', method = 'mount', markup = '') {
  const binding = method === 'mount' ? method : method + ' as mount';
  const entry = `import { ${binding} } from './${module}';`;
  function page(script: string, host = '<div id="app"></div>') {
    const tag = script && `<script type="module" src="./${script}"></script>`;
    return { name: 'index.html', code: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Example</title>
</head>
<body>
${host}
${markup}${tag}
</body>
</html>
` };
  }

  return frameworkGroups({
    typescript: [...files, { name: 'main.ts', code: `${entry}

const host = document.querySelector<HTMLElement>('#app')!;
export const dispose = mount(host);
` }, page('main.ts')],
    react: [{ name: 'ExampleView.tsx', code: `import { useEffect, useRef } from 'react';
${entry}

export function Example() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => mount(host.current!), []);
  return <div ref={host} />;
}
` }, ...files, { name: 'main.tsx', code: `import { createRoot } from 'react-dom/client';
import { Example } from './ExampleView';

const root = createRoot(document.getElementById('app')!);
root.render(<Example />);
` }, page('main.tsx')],
    vue: [{ name: 'Example.vue', code: `<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue';
${entry}

const host = ref<HTMLDivElement>();
let dispose: (() => void) | undefined;
onMounted(() => { dispose = mount(host.value!); });
onBeforeUnmount(() => dispose?.());
</script>

<template><div ref="host"></div></template>
` }, ...files, { name: 'main.ts', code: `import { createApp } from 'vue';
import Example from './Example.vue';

createApp(Example).mount('#app');
` }, page('main.ts')],
    angular: [{ name: 'example.component.ts', code: `import { Component, ElementRef, inject } from '@angular/core';
${entry}

@Component({
  selector: 'app-example',
  standalone: true,
  template: '<div></div>',
})
export class Example {
  private host = inject(ElementRef<HTMLElement>);
  private dispose?: () => void;

  ngAfterViewInit() {
    this.dispose = mount(this.host.nativeElement.querySelector('div')!);
  }

  ngOnDestroy() { this.dispose?.(); }
}
` }, ...files, { name: 'main.ts', code: `import { provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { Example } from './example.component';

bootstrapApplication(Example, { providers: [provideZonelessChangeDetection()] })
  .catch(console.error);
` }, page('', '<app-example></app-example>')],
    element: [{ name: 'example-view.ts', code: `${entry}

class ExampleView extends HTMLElement {
  private dispose?: () => void;

  connectedCallback() {
    const host = document.createElement('div');
    this.append(host);
    const stop = mount(host);
    this.dispose = () => { stop?.(); host.remove(); };
  }

  disconnectedCallback() {
    this.dispose?.();
    this.dispose = undefined;
  }
}

if (!customElements.get('example-view')) customElements.define('example-view', ExampleView);
` }, ...files, page('example-view.ts', '<example-view></example-view>')],
  });
}
