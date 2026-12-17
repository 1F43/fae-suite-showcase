---
title: Themes and spacing
description: Keep the standard appearance or change one part of the interface with CSS custom properties.
---
[//]: # "Shows readers how to use docs theme with guidance on load styles in order, choose the narrowest scope, and separate raised and recessed surfaces."


## Load styles in order

Load the UI stylesheet before your application overrides. Components inherit values through their host. A component rendered in an overlay may inherit from the document root instead. Define global colors at the root if menus and dialogs need them too.

```ts
import '@fae-suite/ui/dom.css';
```

## Choose the narrowest scope

Set the spacing scale on the root because derived CSS values resolve where they are defined. Use a component-specific key on the container for a denser toolbar. The following change affects the filters without shrinking the settings panel beside them.

```css
.filters {
  --ui-control-height: var(--ui-control-height-compact);
  --ui-control-padding-x: var(--space-2);
}
```

| Property | Type | Description |
| --- | --- | --- |
| `--accent-color` | color | Selection and accent color. Check text contrast with `--text-on-accent`. |
| `--surface-primary` | color | Main component surface. Use the secondary surface for nested areas. |
| `--text-secondary` | color | Supporting text, captions and descriptions. |
| `--border-color` | color | The recessed edge of a panel, input or card. Keep it darker than the surface when changing a palette. |
| `--shadow-sm` | shadow | The shallow shadow below a component or card. |
| `--shadow-xl` | shadow | The deeper shadow below an elevated panel. |
| `--space-unit` | length | Shared basis of the spacing scale. |
| `--focus-ring` | color | Keyboard focus indicator. Keep it visible against both surfaces. |

## Separate raised and recessed surfaces

Use the border supplied by the theme for resting, hovered and pressed states. A lighter edge can look like a raised highlight on a dark panel. Change the surface or its shadow to show interaction. Keep the keyboard focus ring distinct so a user can see where the next key press will go.

```css
.inspector {
  background: var(--surface-primary);
  color: var(--text-primary);
  border: var(--border-width) solid var(--border-color);
  border-radius: var(--corner-radius);
  box-shadow: var(--shadow-sm);
  padding: var(--panel-padding);
}
```

For a clickable panel use [Card](/ui/card/). Set its `href` for navigation or `onActivate` for an action. Its hover, pressed and focus states follow the same theme. [Theme switch](/ui/theme-switch/) shows how to connect a theme choice to application state.

## Refresh running views

Use the [UI styling workbench](/ui/styling/) to compare scoped changes. Use a theme class on the document root to update overlays at the same time as the page.

## Check a scoped change in context

Set a shared color or density key on one wrapper and place a matching component outside it. Open an overlay from inside the wrapper and use Tab to check focus on both surfaces. Check dark and light themes before relying on a fixed color.

If a popup follows the page theme instead of the wrapper, inspect where the popup is mounted. Apply the relevant tokens at a scope that also reaches the overlay.
