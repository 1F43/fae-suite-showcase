/** Starts the showcase, attaches navigation, and mounts views for the current route. */

import { createDocsTheme } from '@fae-suite/docs/theme';
import { attachDocumentScrollArea } from '@fae-suite/core/scroll';
import { renderSite } from './home';

if (import.meta.env.DEV) await import('./landing.css');

const theme = createDocsTheme(document.querySelector<HTMLElement>('.theme-switch')!, '/');
const stop = attachDocumentScrollArea(document);
const dispose = renderSite();
window.addEventListener('pagehide', event => {
  if (!event.persisted) { dispose(); theme.dispose(); stop(); }
});
