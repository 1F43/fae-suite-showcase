---
title: Getting started
description: Install UI, render a favorite button and keep its state in your application.
---
[//]: # "Shows readers how to use getting started with guidance on install UI, render a favorite button, and choose an action or a toggle."


## Install UI

Run this in the folder containing your app’s `package.json`. Use a project that can bundle TypeScript and CSS. For React, Vue or Angular, start with an app that already uses that framework.

```sh
npm install @fae-suite/ui
```

Browser entry points include the standard styles. If your build resolves the plain JavaScript entry, add this import to the app entry once. Load your own [theme overrides](/ui/theme/) last.

```ts
import '@fae-suite/ui/dom.css';
```

## Render a favorite button

Choose your framework. For TypeScript or Web Components, put `<div id="app"></div>` in the page and run the module after that element exists. For React or Vue, render `FavoriteButton` in your view. In Angular, import `FavoriteButton` into the parent component and add `<app-favorite />` to its template.

```ts tab="TypeScript"
import { createIconToggleButton, type IconToggleButtonSettings } from '@fae-suite/ui';

const host = document.querySelector<HTMLElement>('#app')!;
const settings: IconToggleButtonSettings = {
  label: 'Favorite', icon: 'FavoriteIcon', variant: 'bordered', active: false,
  onClick() {
    settings.active = !settings.active;
    button.update(settings);
  },
};
const button = createIconToggleButton(host, settings);
```

```tsx tab="React"
import { useState } from 'react';
import { IconToggleButton } from '@fae-suite/ui/react';

export function FavoriteButton() {
  const [active, setActive] = useState(false);
  return <IconToggleButton label="Favorite" icon="FavoriteIcon"
    variant="bordered" active={active} onClick={() => setActive(v => !v)} />;
}
```

```vue tab="Vue"
<script setup lang="ts">
import { ref } from 'vue';
import { IconToggleButton } from '@fae-suite/ui/vue';

const active = ref(false);
function toggle() { active.value = !active.value; }
</script>

<template>
  <IconToggleButton :settings="{
    label: 'Favorite', icon: 'FavoriteIcon', variant: 'bordered',
    active, onClick: toggle
  }" />
</template>
```

```ts tab="Angular"
import { Component, signal } from '@angular/core';
import { IconToggleButton } from '@fae-suite/ui/angular';

@Component({
  selector: 'app-favorite',
  standalone: true,
  imports: [IconToggleButton],
  template: '<ui-icon-toggle-button [settings]="settings()" />',
})
export class FavoriteButton {
  readonly settings = signal({
    label: 'Favorite', icon: 'FavoriteIcon' as const, variant: 'bordered' as const,
    active: false, onClick: () => this.toggle(),
  });
  toggle(): void {
    this.settings.update(s => ({ ...s, active: !s.active }));
  }
}
```

```ts tab="Web Components"
import { defineIconToggleButton, type IconToggleButtonElement } from '@fae-suite/ui/element';

defineIconToggleButton();
const button = document.createElement('ui-icon-toggle-button') as IconToggleButtonElement;
function render(active: boolean) {
  button.settings = {
    label: 'Favorite', icon: 'FavoriteIcon', variant: 'bordered', active,
    onClick: () => render(!active),
  };
}
render(false);
document.getElementById('app')!.append(button);
```

Press **Tab** to focus the button, then **Space** to toggle it. The star turns yellow when selected. If it stays empty, check that your click handler passes the new `active` value back to the component. Save that value with the record if the choice should survive a reload.

For TypeScript, call `button.dispose()` before removing the host. The other adapters handle cleanup when their view unmounts or the element disconnects.

## Choose an action or a toggle

Use `IconButton` for a single action such as Add. Use `IconToggleButton` for a persistent choice. Set `variant` to `transparent` for a toolbar or `bordered` for a separate button. Supply `activeIcon` when the glyph should change, for example from `PlayIcon` to `PauseIcon`. Keep a short, descriptive `label` even when you supply a custom icon.

Compare [built-in and custom icons](/ui/icon-button/), [connect a search field to data](/ui/first-component/), or [run a complete example](/ui/frameworks/#run-an-example).

## Trace the first click

Activate Favorite with a pointer and again with Space. The label still describes the action and the pressed state should alternate. When integrating the button into a record list, use the record ID to decide which item gets the new state.

If the style changes only while the button is held, verify that `onClick` writes the new value and the button receives it as `active` again.
