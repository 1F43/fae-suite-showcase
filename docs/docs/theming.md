---
title: Typography, layout and themes
description: Adjust the width of this article, choose a layout, and set readable defaults for titles, section headings, text and code without resizing every component.
---
[//]: # "Shows readers how to use theming with guidance on try the reading width, load your stylesheet, and choose a type scale."


## Try the reading width

Move the slider or focus it and use the arrow keys. This article uses the selected maximum width immediately. Try **36rem** to see how the paragraphs wrap, then select **Reset**. On a narrow screen, the available space can be smaller than the limit you choose.

::example{#reading-width}

Copy the generated rule into your site stylesheet. Leaving this article restores its original width. A smaller maximum helps with long prose. A reference full of tables or wide code blocks may need more space.

## Load your stylesheet

Create `theme.css` next to `docs.config.ts`. Set `theme.stylesheet` in the existing config. The reader loads your stylesheet after its defaults.

```ts
import { defineConfig } from '@fae-suite/docs';

export default defineConfig({
  title: 'Library guide',
  theme: { stylesheet: './theme.css' },
  workbench: true,
});
```

### Choose a type scale

The reader uses separate settings for titles, descriptions, headings and paragraphs. Set the body size to scale the other defaults with it, or change one setting independently. Navigation and embedded components have their own sizes.

```css
:root {
  --docs-body-size: 1rem;
  --docs-lead-size: 1.125rem;
  --docs-subsection-size: 1.25rem;
  --docs-section-size: 1.5rem;
  --docs-title-size: 2rem;
  --docs-body-leading: 1.65;
}
```

| Property | Affects |
| --- | --- |
| `--docs-title-size` | The page title above the article. |
| `--docs-lead-size` | The description immediately below the title. |
| `--docs-section-size` | Level-two headings including Interaction and API reference. |
| `--docs-subsection-size` | Level-three headings in the article outline. |
| `--docs-body-size` | Paragraphs, lists and article text. |
| `--docs-nav-size` | The size of sidebar navigation labels. |
| `--docs-ui-size` | Reader interface text, including breadcrumbs. |
| `--font-size-mono` | Monospace code in components using the shared font settings. |

Use `theme.fontSize` to change the shared base size for components and text. Use the Docs variables when you only want to change the article. Check a table, a code block and a live example before applying a new base size everywhere.

### Set spacing and colors

```css
:root {
  --docs-gutter: clamp(1rem, 3vw, 2.25rem);
  --docs-section-gap: 2rem;
  --docs-sidebar-width: 16rem;
  --docs-code-max-height: 30rem;
  --docs-ink: #b4cdff;
}
:root.light-theme {
  --docs-ink: #204b95;
}
```

Choose the opposite color mode with the theme button in this page’s header. Check link contrast, the active navigation entry and the keyboard focus indicator in both modes. The reader stores a user’s mode for the site’s base path. Without an explicit choice it follows the system preference.

## Pick a layout

The `manual` recipe puts the article outline alongside the page on wide screens. The `compact` recipe moves section links into the article and reduces spacing. The outline moves above the text on smaller screens. The sidebar becomes a menu when it no longer fits.

Use `layout` for defaults and frontmatter to change individual pages. For a short page with no sections, set `layout.outline` to `false`. If you hide the sidebar, move search to the header first.

## Preview a change before publishing

1. Enable `workbench: true` and run the development script.
2. Open **Appearance**. Compare recipes, text sizes, accent colors, search placement and sidebar icons.
3. Copy the settings you want into your config or stylesheet. Appearance preferences are local to the browser. They do not edit your files.
4. Select **Reset appearance** and refresh to check the saved defaults. Then build and preview the site. The workbench is only included in development.

```sh
npm run dev
```

For the complete site and page settings, see [Configuration](./configuration.md).

## Check density in the article and its preview

Change reading width and inspect a long code line, a narrow table, and the preview beside them. Use the page-level typography settings for headings and prose and keep components readable at the existing preview scale.

If a theme change spills into the demo, check the scope of the CSS rule and prefer the reader's typography keys for article text.
