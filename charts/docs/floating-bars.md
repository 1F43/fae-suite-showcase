---
title: Floating bars
description: Compare delivery windows by their earliest and latest arrival times.
---
[//]: # "Shows how to compare delivery windows by their earliest and latest arrival times."


## Preview

Use a low and high value for each category. Keep the endpoints in the same units and order the low value first. Choose a filled bar to emphasize the span or an error bar to emphasize its limits.

::example{#floating-bars}

## Show a window with two endpoints

Supply the earliest and latest value for each category. A zero-width interval has equal endpoints. Use one unit throughout, such as hours since midnight, and format the axis as a time when readers need clock values.

If a bar appears backwards, verify the endpoint order in the source record and the direction of the value axis.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `data` | IntervalValue[] | A category label, low value, and high value for each mark. |
| `kind` | floatingBar or errorBar | Selects a filled interval or capped whiskers. |
| `options.horizontal` | boolean | Draws the intervals across the horizontal axis. |
