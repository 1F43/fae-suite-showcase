/** Presents the framework source for the selected docking example. */

import article from './docs/workspace.md?raw';
import { codeBlocks, viewFiles } from '../../src/guideBlocks';
import { manualExample } from '../../src/manualExample';

export const mount = manualExample(viewFiles(codeBlocks(() => article), 'workspace', 'workspace', 'mountWorkspace'));
