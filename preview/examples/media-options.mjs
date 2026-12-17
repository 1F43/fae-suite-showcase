/** Shows how to configure media options with image. */

import { gallerySource } from './code-block-sample.mjs';

export function mediaOptions({ group, forModel, number, select, text, toggle, showWhen }) {
  const lake = '/photos/lake-braies.jpg', alpine = '/photos/alpine-lake.jpg';
  return {
    'type-table': forModel(text('globalFilter', 'Global filter')),
    'image-comparison': forModel(
      ...group('Divider', select('orientation', 'Orientation', 'horizontal', ['horizontal', 'vertical']),
        select('interaction', 'Pointer interaction', 'drag', ['drag', 'handle', 'hover'],
          { drag: 'Drag or click anywhere', handle: 'Drag the handle', hover: 'Follow the pointer' }),
        select('value', 'Controlled position (%)', 'auto', ['auto', 0, 25, 50, 75, 100], { auto: 'Uncontrolled' }),
        number('step', 'Keyboard step (%)', 1, 1, 20), toggle('disabled', 'Disabled')),
      ...group('Images', text('beforeSrc', 'Before image URL', lake),
        text('beforeSrcSet', 'Before source set'), text('beforeFallback', 'Before fallback URL'),
        text('afterSrc', 'After image URL', lake),
        text('afterSrcSet', 'After source set'), text('afterFallback', 'After fallback URL'),
        text('sizes', 'Responsive sizes'), select('loading', 'Loading', 'eager', ['eager', 'lazy'])),
      ...group('Appearance', toggle('animate', 'Animate', true),
        showWhen(toggle('animateOnMount', 'Opening reveal', true), 'animate', true), toggle('framed', 'Show frame', true),
        select('elevation', 'Elevation', 'floating', ['flat', 'raised', 'floating']),
        select('fit', 'Image fit', 'cover', ['cover', 'contain', 'fill']), text('aspectRatio', 'Aspect ratio', '16 / 9'))),
    image: forModel(
      ...group('Photo', text('src', 'Image URL', lake), number('width', 'Width (px)', 520, 60, 1200),
        number('height', 'Height (0 = auto)', 0, 0, 800), select('loading', 'Loading', 'lazy', ['lazy', 'eager'])),
      ...group('Loading and cover', text('placeholderSrc', 'Placeholder URL', '/photos/lake-placeholder.jpg'),
        text('fallbackSrc', 'Fallback URL', alpine), select('progress', 'Loading progress', 'off', ['off', 'indeterminate', 'percent']),
        showWhen(number('percent', 'Progress (%)', 45, 0, 100), 'progress', 'percent'), toggle('cover', 'Show hover cover', true),
        select('placement', 'Cover placement', 'center', ['top', 'center', 'bottom'])),
      ...group('Lightbox', toggle('preview', 'Enable preview', true), text('previewSrc', 'Preview image URL'),
        number('initialIndex', 'Starting index', 0, 0, 1),
        select('current', 'Controlled index', 'auto', ['auto', 0, 1]),
        select('open', 'Open state', 'auto', ['auto', 'open', 'closed']),
        toggle('animate', 'Animate', true), toggle('wheel', 'Wheel zoom', true), toggle('movable', 'Drag to pan', true),
        number('minScale', 'Minimum zoom', 1, .1, 1, .1), number('maxScale', 'Maximum zoom', 12, 1, 50),
        number('scaleStep', 'Zoom step', .5, .1, 3, .1), toggle('mask', 'Dim background', true),
        toggle('blur', 'Blur background'), toggle('closable', 'Dismiss on backdrop', true),
        select('toolbar', 'Toolbar', 'default', ['default', 'custom', 'hidden']),
        toggle('download', 'Download action'), toggle('formatCount', 'Custom counter'))),
    'code-block': forModel(
      select('previewPlacement', 'Preview placement', 'tabs', ['tabs', 'top', 'bottom', 'start', 'end'],
        { tabs: 'Tabs', top: 'Above code', bottom: 'Below code', start: 'Before code (side by side)', end: 'After code (side by side)' }),
      ...group('Source', { ...text('code', 'Source code', gallerySource), kind: 'multiline' },
        select('language', 'Highlighting language', 'xml', ['xml', 'css', 'typescript', 'javascript', 'bash', 'python', 'json', 'plaintext'], { xml: 'HTML' }),
        toggle('copy', 'Show copy button', true), text('copyText', 'Copy text override')),
      ...group('Files', select('fileSelector', 'File navigation', 'menu', ['menu', 'tabs']),
        select('defaultFile', 'Initial file', 'gallery.html', ['gallery.html', 'gallery.css']),
        select('activeFile', 'Controlled file', 'auto', ['auto', 'gallery.html', 'gallery.css'])),
      ...group('Frameworks', toggle('fileGroups', 'Framework groups', true),
        showWhen(select('defaultGroup', 'Initial framework', 'typescript', ['typescript', 'react'],
          { typescript: 'TypeScript', react: 'React' }), 'fileGroups', true),
        showWhen(select('activeGroup', 'Controlled framework', 'auto', ['auto', 'typescript', 'react'],
          { auto: 'Uncontrolled', typescript: 'TypeScript', react: 'React' }), 'fileGroups', true)),
      ...group('Display', toggle('lineNumbers', 'Line numbers', true), number('start', 'First line number', 1, 0, 999),
        toggle('wrap', 'Wrap long lines'), number('maxHeight', 'Collapsed height (px)', 320, 160, 640, 20),
        number('collapseAfter', 'Line limit (0 = all)', 0, 0, 100)),
      ...group('Highlighting', select('highlight', 'Highlighter', 'auto', ['auto', 'off', 'custom']),
        toggle('tokens', 'Use precomputed tokens'),
        number('markLine', 'Annotated line', 5, 1, 100), toggle('emphasis', 'Highlight line', true),
        text('words', 'Highlighted word', 'Lakes of the Alps'), toggle('focus', 'Focus line'),
        select('diff', 'Diff marker', 'none', ['none', 'add', 'remove']), text('prompt', 'Line prompt'))),
  };
}

