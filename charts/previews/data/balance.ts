/** Shows balance configured with change and total. */

import type { WaterfallItem } from '@fae-suite/charts-cartesian/dashboard/options';

export const changes = [
  { label: "Opening", change: 35 }, { label: "Sales", change: 18 },
  { label: "Returns", change: -7 }, { label: "Costs", change: -12 }, { label: "Closing", total: true },
] satisfies WaterfallItem[];
