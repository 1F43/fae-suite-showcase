---
title: Map
description: Compare values across geographic regions using color.
---
[//]: # "This demo uses fictional service districts."


## Preview

This demo uses fictional service districts. Drag to pan and scroll to zoom. Use **Box zoom** to focus on a region. Switch back to **Pan** and double-click to see the full map. **Brush** and **Lasso** select districts by their geographic centers. Move the handles on the color scale to narrow the displayed value range.

::example{#map}

## Join observations to geometry by identifier

Keep the map geometry and data keyed by stable region identifiers. A region can have no observation, so present that case separately from a measured zero.

Verify a known region using the tooltip. If every region has the same appearance, check join keys, numeric values and the color domain before changing the geometry.

## Props

| Property | Type | Description |
| --- | --- | --- |
| `map` | `string` | Name passed to `registerDashboardMap` with the GeoJSON geometry. |
| `regions` | `readonly MapRegionValue[]` | Named values matched to the feature names in the registered geometry. |
| `nameProperty` | `string` | Feature property used for the match. Defaults to `name`. |
| `min` / `max` | `number` | Optional bounds for the color scale. |
| `roam` | `boolean` | Enables map panning and zooming. |
| `showLabels` / `showColorScale` | `boolean` | Toggles region labels or the interactive color scale. |
