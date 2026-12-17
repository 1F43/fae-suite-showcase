---
title: Docking
icon: DockIcon
description: Build workspaces with dockable panels, resizable layouts, and saved arrangements.
---
[//]: # "Shows how to build workspaces with dockable panels, resizable layouts, and saved arrangements."


Docking arranges application content in panels that users can tab, resize, dock, hide, or move into another window. A workspace provides the panel chrome and layout behavior. Your application supplies the content and decides which operations users can perform.

## Get started

[Create a workspace](./getting-started.md) walks through installing the package, registering your first panel types, and placing them side by side. [Use a framework adapter](./frameworks.md) shows how to mount the same workspace in React, Vue, Angular, or a custom element.

## Choose a layout component

| Use case | Component |
| --- | --- |
| Users need tabs, drag-and-drop docking, or saved workspaces | [DockWorkspace](./getting-started.md) |
| Panes resize along a single row or column | [Splitview](./splitview.md) |
| Rows and columns need to nest | [Gridview](./gridview.md) |
| A vertical stack has collapsible sections | [Paneview](./paneview.md) |
| Two existing regions need a resize handle | [Splitter](./splitter.md) |

## Common tasks

- [Build a layout tree](./compact-grid.md) to start with a known arrangement.
- [Open and close panels](./panels.md) while controlling their lifetime.
- [Dock or auto-hide panels](./acquisition.md) to give the main workspace more room.
- [Save and restore a layout](./persistence.md) across visits.
- [Look up workspace methods and events](./workspace-api.md).

Open the [Playground](/playground.html) to try complete workspaces and their layout components.

## Choose a workspace or a layout primitive

Use a workspace when people should rearrange and restore panels. Use Splitview, Gridview, or Paneview when your application owns the structure and you only need the layout behavior. Start with one resizable pair before adding drag targets or saved layouts.

Before adding panels that hold live data, give each panel a clear cleanup path and size the host independently of its children.

Try switching tabs and resizing the split in the example. Choose your framework to see how the panel definitions, initial layout, and mount point fit together.

::example{#quick-start}
