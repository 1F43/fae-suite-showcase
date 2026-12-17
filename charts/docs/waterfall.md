---
title: Waterfall
description: Follow changes from an opening balance to the closing total.
---
[//]: # "Supply signed changes in order."


## Preview

Supply signed changes in order. The end of one bar becomes the starting level of the next. Mark totals explicitly to avoid counting a balance as another change. Set different colors for increases and decreases.

::example{#waterfall}

## Reconcile each step with the running total

Set `start: 100`, enter +30 and −10 as changes, then add a closing item with `total: true`. The changes move the balance to 130 and then to 120. The closing bar shows 120 from the baseline.

If the final balance doubles, inspect whether the closing item was passed as a delta. Use the preview's total flag for opening, closing, or subtotal values.

## Props

| Prop | Type | Description |
| --- | --- | --- |
| `items` | WaterfallItem[] | Each label with a signed change or a total flag. |
| `options.positiveColor` | string | Sets the color of increases. |
| `options.negativeColor` | string | Sets the color of decreases. |
| `options.totalColor` | string | Sets the color of total columns. |
