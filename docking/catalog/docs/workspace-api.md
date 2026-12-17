---
title: Workspace API
description: Look up workspace options, commands, state, and events.
---
[//]: # "Shows readers how to use workspace API with guidance on creation options, commands, and events."


`createDock(host, options)` returns a `BrowserDock`. React, Vue, Angular, and the custom element expose the same object through their ready callback or event. See [Create a workspace](./getting-started.md) and [Framework integration](./frameworks.md).

## Creation options

| Property | Type | Description |
| --- | --- | --- |
| `panels` | `Readonly<Record<string, DockPanelDefinition>>` | Register definitions by component key. Supply either `panels` or `panel`. |
| `panel` | `(id: string) => DockPanelDefinition` | Resolve a panel definition by component key. |
| `initialPanels` | `readonly DockPanelOptions[]` | Start from an ordered list of panel instances. Supply either `initialPanels` or `layout`. |
| `layout` | `BrowserLayout` | Start from a [layout tree](./compact-grid.md). |
| `appearance` | `Partial<DockAppearance>` | Configure headers, spacing, tab overflow, floating behavior, and rendering defaults. |
| `panelOptions` | `DockPanelOptionsResolver` | Override definition settings for a specific instance. |
| `resolveComponent` | `(panelId: string) => string` | Resolve a component key when a panel entry supplies only an ID. |
| `missingComponent` | `'error' \| 'placeholder'` | With a component map, choose `error` or `placeholder` for unknown keys. |
| `canDrop` | `(sourceId: string \| undefined, target: DockTarget, wholeGroup: boolean) => boolean` | Accept or reject a drop destination. |
| `keyboardShortcuts` | `boolean` | Enable workspace keyboard shortcuts. Enabled by default. |
| `fixedBars` | `readonly DockFixedBar[]` | Reserve space for top or bottom bars. |
| `contextMenu` | `DockMenuProvider` | Supply context menu items. |
| `onAddTab` | `(reference: string, dock: BrowserDock, anchor: DockMenuAnchor) => void` | Handle a request to add a tab. |
| `groupActions` | `(group: BrowserGroup, dock: BrowserDock) => HTMLElement \| undefined` | Provide custom actions for a group. |
| `mountEmpty` | `(host: HTMLElement, dock: BrowserDock) => void \| (() => void)` | Render content for an empty workspace. |
| `locale` | `string` | Set the workspace language. |
| `messages` | `Readonly<Record<string, string \| undefined>>` | Override built-in messages. |

## Commands

Commands that identify a group take the ID of a panel in that group. Use `getPanelLocation(id)` to read the current location and `getPanePanelIds(id)` to read the tabs in its visible pane.

| Task | Methods |
| --- | --- |
| [Open or close panels](./panels.md) | `addPanel()`, `close()`, `closePane()`, `closeGroup()`, `getClosedPanels()`, `reopen()`, `forgetClosedPanel()` |
| [Work with tabs](./tabs.md) | `activate()`, `rename()`, `pin()`, `setTabGroup()`, `moveTabGroup()`, `removeTabGroup()`, `setHeaderPosition()` |
| [Place or auto-hide panels](./acquisition.md) | `move()`, `moveGroup()`, `canDrop()`, `canPerform()`, `dockToEdge()`, `autoHide()`, `autoHideGroup()`, `openFlyout()`, `closeFlyout()`, `getOpenFlyout()` |
| [Float and dock groups](./floating.md) | `floatPanel()`, `floatGroup()`, `dockPanel()`, `dockGroup()` |
| [Manage pop-outs](./windows.md) | `popoutGroup()`, `returnPopout()`, `returnPopoutTab()`, `getPopouts()` |
| Resize or fold groups | `setPaneSize(id, pixels, axis?)`, `setGroupConstraints()`, `fold()`, `maximize(id)`, `maximize(null)` to restore |
| Focus panels | `focusPanel()`, `focusNextPanel()` |
| [Save or replace layouts](./persistence.md) | `saveLayout()`, `restoreLayout()`, `setLayout()`, `syncLayout()`, `undo()`, `redo()` |
| [Update appearance and bars](./customization.md) | `setOptions()`, `setLocale()`, `setFixedBarVisible()`, `setFixedBarFolded()` |
| [Read or update panel data](./panel-api.md) | `getPanelHandle()`, `getPanelTitle()`, `getPanelData()`, `setPanelData()` |

The current layout is available through `dock.layout`. Read `dock.options` for resolved appearance options and `dock.canUndo` or `dock.canRedo` to check history. Call `dispose()` when removing a workspace mounted with `createDock()`.

## Events

`dock.on(type, handler)` returns an unsubscribe function. Use events to update surrounding UI or enforce application rules. Cancel a proposed layout change with `preventDefault()` during the callback.

```ts
const stop = dock.on('beforeLayoutChange', ({ next, preventDefault }) => {
  if (!layoutIsAllowed(next)) preventDefault();
});
```

| Event | Payload or timing |
| --- | --- |
| `beforeLayoutChange` | `previous`, `next`, and `preventDefault()` before a proposed change is applied. |
| `layoutChanged` | `previous` and `layout` after a change. `dataOnly` is true for a change made through `setPanelData()`. |
| `beforeDrag`, `beforeDrop` | Cancellable interaction events. `beforeDrop` includes the destination `target`. |
| `panelAdded`, `panelRemoved`, `panelActivated`, `panelMoved` | The affected panel ID. |
| `panelTitleChanged`, `panelDataChanged` | Panel ID and the updated title or data. |
| `groupAdded`, `groupRemoved`, `groupChanged` | The affected group. `groupChanged` also includes the previous group. |
| `panelLocationChanged` | Panel ID and its previous and current locations, where available. |
| `popoutResult`, `popoutClosed` | The outcome of an attempt to pop out a group, or the window and panel IDs when it closes. |

## Use change events to keep the app in sync

Inspect the workspace layout after a move and subscribe to the change you need for saving or updating a toolbar. Use commands for layout modifications so the workspace can update rendering and notify the application together.

If a stored layout stays unchanged, confirm you are calling a workspace command and saving after its change event rather than mutating a previously read tree.
