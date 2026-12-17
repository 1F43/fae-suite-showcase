/** Presents copyable chart examples alongside the chart manual article. */

import article from './docs/index.md?raw';
import { codeBlocks, chartFiles } from '../src/guideBlocks';
import { manualExample } from '../src/manualExample';

export const mount = manualExample(chartFiles(codeBlocks(() => article)));
