import type { Ionicons } from '@expo/vector-icons';
import { gradients } from '../theme';

type Gradient = readonly [string, string, ...string[]];

export type Tier = {
  id: 'silver' | 'gold' | 'platinum';
  name: string;
  min: number; // points needed
  colors: Gradient;
  perks: { icon: keyof typeof Ionicons.glyphMap; text: string }[];
};

export const TIERS: Tier[] = [
  {
    id: 'silver',
    name: 'Silver',
    min: 0,
    colors: ['#94A3B8', '#CBD5E1'],
    perks: [
      { icon: 'sparkles-outline', text: '1 point for every $1 you spend' },
      { icon: 'notifications-outline', text: 'Price-drop alerts on saved events' },
    ],
  },
  {
    id: 'gold',
    name: 'Gold',
    min: 2000,
    colors: gradients.gold,
    perks: [
      { icon: 'flash-outline', text: 'Presale access 24 hours early' },
      { icon: 'pricetag-outline', text: 'Member-only offers' },
      { icon: 'swap-horizontal-outline', text: 'Free ticket transfers' },
    ],
  },
  {
    id: 'platinum',
    name: 'Platinum',
    min: 3000,
    colors: ['#C4B5FD', '#F0ABFC', '#FDE68A'],
    perks: [
      { icon: 'card-outline', text: 'No service fees' },
      { icon: 'wine-outline', text: 'Lounge access at partner venues' },
      { icon: 'headset-outline', text: 'Priority support' },
    ],
  },
];

/** The tier a points balance earns, and how far it is to the next one. */
export function tierFor(points: number) {
  let i = 0;
  while (i + 1 < TIERS.length && points >= TIERS[i + 1].min) i++;
  const tier = TIERS[i];
  const next = TIERS[i + 1] ?? null;
  const progress = next ? (points - tier.min) / (next.min - tier.min) : 1;
  return { tier, next, toNext: next ? next.min - points : 0, progress: Math.max(0, Math.min(1, progress)) };
}
