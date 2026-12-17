/** Shows how to configure toolbar with ARIA label. */

import { readingFilters } from './reading-filters.mjs';
import { single, choiceModel } from './single.mjs';

export const toolbar = {
  'toolbar-dropdown': readingFilters,
  'mode-dropdown': single('ModeSelector', `const settings = {
  ariaLabel: 'Document mode', value: 'write',
  options: [
    { value: 'write', label: 'Write and format', triggerLabel: 'Write' },
    { value: 'review', label: 'Review changes', triggerLabel: 'Review' },
    { value: 'read', label: 'Read without distractions', triggerLabel: 'Read' },
  ],
  onChange(value: string) { settings.value = value; refresh(); },
};
return () => ({ settings });`),
  'filter-toolbar': single('FilterToolbar', choiceModel([
    'All', 'Fiction', 'Poetry', 'Essays', 'Travel', 'Mystery', 'Science', 'Biography', 'Adventure',
  ], 'Book category'), { wide: true }),
};
