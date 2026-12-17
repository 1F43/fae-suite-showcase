/** Shows pane splitter with pixel delta handling in a working example. */

import { createSplitter, SPLITTER_THICKNESS } from '@fae-suite/ui/dom';
import type { ChartPaneStackOptions } from '@fae-suite/charts-core';

export const paneSplitter: ChartPaneStackOptions['splitter'] = (host, control) =>
  createSplitter(host, {
    direction: 'horizontal', thickness: SPLITTER_THICKNESS * 2,
    getContainerSize: control.getContainerSize, onPixelDelta: control.onPixelDelta,
  });
