---
title: Build a workspace
description: Combine Docking, Charts and Grid in one resizable view. Give both panels the same records so a change has one source of truth.
---
[//]: # "Shows readers how to use workspace with guidance on prepare the host, register panel content, and mount the workspace."


## Prepare the host

```sh
npm install @fae-suite/docking @fae-suite/grid @fae-suite/ui @fae-suite/charts-cartesian @fae-suite/charts-core
```

Give the workspace a definite height. Each panel takes its size from the layout. A chart needs a host of its own so that resizing the divider changes the plot area.

```css
#workspace { height: 65vh; min-width: 0; min-height: 0; }
.plot { width: 100%; height: 100%; }
```

## Register panel content

Pass a host such as `<div id="workspace"></div>` to this function. The chart reads day and visit counts as coordinates. The grid uses the day as the stable key for each row.

```ts
import '@fae-suite/docking/browser.css';
import '@fae-suite/grid/dom.css';
import '@fae-suite/charts-cartesian/tooltip.css';
import { createDock } from '@fae-suite/docking';
import { createDataGrid } from '@fae-suite/grid';
import { createCartesianChart } from '@fae-suite/charts-cartesian';

export function mountWorkspace(host: HTMLElement) {
  const rows = [80, 135, 110, 184, 175].map((visits, i) => ({ day: i + 1, visits }));
  const dock = createDock(host, {
    panels: {
      Traffic: {
        mount(body) {
          const plot = body.appendChild(document.createElement('div'));
          plot.className = 'plot';
          const chart = createCartesianChart(plot, {
            accessibleLabel: 'Daily visits',
            series: [{ id: 'visits', name: 'Visits', color: 'var(--accent-color)',
              data: rows.map(row => ({ x: row.day, y: row.visits })) }],
          });
          return { dispose: () => chart.dispose() };
        },
      },
      Records: {
        mount(body) {
          const grid = createDataGrid(body, {
            rows, getRowId: row => String(row.day), ariaLabel: 'Daily visits',
            columns: [
              { id: 'day', header: 'Day', accessor: row => row.day },
              { id: 'visits', header: 'Visits', accessor: row => row.visits, sortable: true },
            ],
          });
          return { dispose: () => grid.dispose() };
        },
      },
    },
    initialPanels: [
      { id: 'Traffic' },
      { id: 'Records', position: { referencePanel: 'Traffic', direction: 'right' } },
    ],
  });
  return () => dock.dispose();
}
```

## Mount the workspace

Save `mountWorkspace` in `workspace.ts`. Put the styles from [Prepare the host](#prepare-the-host) in a global stylesheet so the dynamically created plot receives its height. Save the following as `view.ts`.

```ts
import { mountWorkspace } from './workspace';

export function mount(host: HTMLElement) {
  const frame = document.createElement('div');
  frame.id = 'workspace';
  host.append(frame);
  const stop = mountWorkspace(frame);
  return () => { stop(); frame.remove(); };
}
```

Choose your framework below. Use `<div id="app"></div>` for TypeScript, render `Example` in React or Vue, import `Example` and use `<app-example />` in Angular, or load the module and add `<example-view></example-view>` for Web Components.

::example{#view-source}

Drag the divider and confirm the chart resizes. Sort the Visits column and compare the values with the chart. Call `dispose()` before removing the TypeScript host. The other examples run cleanup on unmount.

## Change the layout and data

Use `center` in place of `right` to put the table and chart in one tab group. For a live feed, subscribe inside each panel’s mount callback. On a new snapshot, call `grid.update` with fresh rows and `chart.setOptions` with the new series. Unsubscribe in each panel’s `dispose` method, then dispose the component.

A [saved workspace](/docking/persistence/) records the arrangement. Save filters and column choices as [grid layout state](/grid/layout/) and keep business records in your data layer. Try tabs, data and settings together on the [suite homepage](/).

## Follow one edit through both panels

Edit a data value in the grid and verify that the chart redraws from the same record. Resize the chart panel and check that it measures the new plot size without replacing the data or selection.

If the panels disagree, compare the record IDs and update order in the shared store. Dispose panel-specific chart or grid bindings before tearing down the workspace.
