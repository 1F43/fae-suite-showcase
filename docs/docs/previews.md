---
title: Editable previews
description: Keep a running example and its copyable code in sync when a reader changes a setting or resets the preview.
---
[//]: # "Shows readers how to use previews with guidance on try an editable component, separate the component from the guide, and connect props to the example."


## Try an editable component

Type **design**. Turn on **Match case** and check the generated `view.ts`. The lowercase query no longer matches Design. **Reset** restores the settings and keeps your text.

::example{#filter-preview}

## Separate the component from the guide

Choose **filter.ts** in the file menu above. It takes a host and settings, then returns `update` and `dispose`. Keep the search text inside that instance. Changing a prop can now redraw the result list without replacing the input or losing its selection.

For a standalone component, copy every file in your framework’s menu into a single folder. For an editable example inside a Docs article, save `filter.ts`, `preview.ts` and `views.ts` from the authoring files below at the project root. [Register](./examples.md#register-the-example) `filter: './preview.ts'` and place `::example{#filter}` in an article. This is the file that imports the authoring helpers. Users of the filter need only the component, their settings and a host.

## Connect Props to the example

This is the complete `preview.ts` used above. The menu includes the helper that generates the framework files and the filter implementation. Keep all three files together. The Docs bundler treats a relative import ending in `?raw` as file contents, so the source shown to readers comes from the same file as the running component.

::example{#preview-source}

## Choose a field

Call these methods on `preview.props`. Give each control a visible label and the same initial value you used to mount the example. The panel appears as soon as you add a field.

| Method | Arguments | What it does |
| --- | --- | --- |
| `section` | Title | Groups related settings under a heading. |
| `toggle` | Label, boolean, callback | Sends a boolean when the reader changes the switch. |
| `number` | Label, number, bounds, callback | Uses `min` and `max` with an optional `step`. |
| `select` | Label, current value, choices, callback | Sends the selected string. Each choice has a `label` and `value`. |
| `action` | Label, callback | Runs a command, such as adding a sample record. |

A field callback updates the component. After the callback, the live code block reads the latest settings. For a change outside the panel, call `stop.refresh()` on the handle returned by `createLiveDocsCodeBlock`. Use `stop.refresh(true)` to bring the settings file into view.

## Choose a source file

The last argument to `createLiveDocsCodeBlock` names the file to reveal after an edit. Match the filename exactly. For multiple frameworks, pass a function of the framework key if the settings file differs. Use `frameworkGroups` with the keys `typescript`, `react`, `vue`, `angular` and `element`. Each group receives an array of files with `name` and `code`.

Switching code groups selects source text. If the preview should also switch implementations, handle `onGroupChange`, release the previous view and mount the next one into the stage. See [Framework examples](./frameworks.md) for the mount functions.

### Share settings across frameworks

In the countdown below, open **Props** and set **Step** to 5. Use the duration input’s up arrow. It should now add five seconds. Open the source and find `step` in `timer.ts`. Switch to React or Vue. Each framework has its own entry file and shares the same `timer.ts` and `timer.css`.

::example{#timer}

To build this behavior, keep one settings object per preview. In the Props subscription, pass a copy to the running timer. In the source callback, generate the same `timer.ts` from those settings for each group. Pass `'timer.ts'` as the last argument so that an edit reveals the changed file even when a framework entry file was selected.

## Release the preview

Return a function that disposes your component, then calls `stop()`. This releases the code block, its subscription and the preview. For a standalone `createDocsPreview` without a live block, call `preview.dispose()` yourself. Navigate away and back, then change one setting. A single action should cause one update.

## Keep a source example in sync with Props

Change a numeric setting in the preview, copy the source, and check that the copied configuration contains the new value. Reset the props and repeat the check in another framework.

If the live view changes but source still shows the original value, inspect where the selected options are read when producing the source files.
