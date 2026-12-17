/** Provides module for startup. */

import type { Framework } from '@fae-suite/docs/example';
import type { SourceBundle } from 'virtual:showcase-examples';

export function withStartup(framework: Framework, source: SourceBundle): SourceBundle {
  const { entry, files } = source;
  if (entry === 'index.html') return source;

  const module = './' + entry.replace(/\.tsx?$/, '');
  const main = framework === 'react' ? 'main.tsx' : 'main.ts';
  const html = framework === 'angular'
    ? '<ui-example-page></ui-example-page>'
    : `<div id="app"></div>\n<script type="module" src="./${main}"></script>`;
  let code: string;
  switch (framework) {
    case 'react':
      code = `import { createRoot } from 'react-dom/client';
import Example from '${module}';

const root = createRoot(document.getElementById('app')!);
root.render(<Example />);`;
      break;
    case 'vue':
      code = `import { createApp } from 'vue';
import Example from '${module}';

createApp(Example).mount('#app');`;
      break;
    case 'angular':
      code = `import { provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import Example from '${module}';

bootstrapApplication(Example, { providers: [provideZonelessChangeDetection()] })
  .catch(console.error);`;
      break;
    default: {
      const start = framework === 'element' ? 'connectExample' : 'mountExample';
      code = `import { ${start} } from '${module}';

const host = document.querySelector<HTMLElement>('#app')!;
export const dispose = ${start}(host);`;
    }
  }
  return { entry, files: { ...files, [main]: code + '\n', 'index.html': `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <base href="./">
  <title>example</title>
</head>
<body>
  ${html.replace('\n', '\n  ')}
</body>
</html>
` } };
}
