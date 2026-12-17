/** Shows hierarchy flow configured with color, tree, and children. */

import type { HierarchyNode } from '@fae-suite/charts-cartesian/dashboard/options';

export const stages = [
  { name: 'Visits', value: 1960, color: 'var(--chart-accent)' },
  { name: 'Sign-ups', value: 1320, color: 'var(--chart-auxiliary)' },
  { name: 'Trials', value: 920, color: 'var(--chart-positive)' },
  { name: 'Subscriptions', value: 480, color: 'var(--chart-warning)' },
];
export const tree: HierarchyNode[] = [
  { name: 'Product', children: [{ name: 'Design', value: 18 }, { name: 'Engineering', value: 46 }, { name: 'UX', value: 12 }] },
  { name: 'Operations', children: [{ name: 'Facilities', value: 21 }, { name: 'Systems', value: 25 }, { name: 'Tools', value: 12 }] },
  { name: 'Service', children: [{ name: 'Support', value: 25 }, { name: 'Training', value: 14 }, { name: 'Help', value: 10 }] },
];
export const nodes = ['Search', 'Referral', 'Direct', 'Pricing', 'Overview', 'Subscribed', 'Exited'].map(name => ({ name }));
export const links = [
  { source: 'Search', target: 'Pricing', value: 56 }, { source: 'Search', target: 'Overview', value: 34 },
  { source: 'Referral', target: 'Overview', value: 41 }, { source: 'Direct', target: 'Pricing', value: 28 },
  { source: 'Direct', target: 'Overview', value: 16 }, { source: 'Pricing', target: 'Subscribed', value: 58 },
  { source: 'Pricing', target: 'Exited', value: 26 }, { source: 'Overview', target: 'Subscribed', value: 31 },
  { source: 'Overview', target: 'Exited', value: 60 },
];
