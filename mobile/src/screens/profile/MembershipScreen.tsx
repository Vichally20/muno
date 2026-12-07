import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, Glass, Glow, ListGroup, ScreenHeader, SectionLabel, T } from '../../components/ui';
import { getEvent } from '../../data/events';
import { RATING_POINTS, useAccount } from '../../context/AccountContext';
import { TIERS, tierFor } from '../../lib/membership';
import { colors, radius } from '../../theme';
import type { RootProps } from '../../navigation/types';

// Sample history from before orders were tracked in the app; adds up to the starting balance (2,450).
const EARLIER = [
  { id: 'e1', label: 'Aurora Sound Night', sub: 'Nov 30 · 2 × Dome seat', points: 220 },
  { id: 'e2', label: 'Neon Tides Festival', sub: 'Nov 28 · 2 × VIP', points: 360 },
  { id: 'e3', label: 'Midnight Jazz Sessions', sub: 'Nov 20 · Table for two', points: 140 },
  { id: 'e4', label: 'Blue Note Night', sub: 'Sep 12 · Table for two', points: 140 },
  { id: 'e5', label: 'Solstice Sessions', sub: 'Jun 21 · 3 × General admission', points: 210 },
  { id: 'e6', label: '2025 season bonus', sub: 'Jan 1', points: 880 },
  { id: 'e7', label: 'Welcome bonus', sub: 'Joined Muno', points: 500 },
];

/** Points balance, tier progress, perks per tier, and where points came from. */
export default function MembershipScreen({ navigation }: RootProps<'Membership'>) {
  const insets = useSafeAreaInsets();
  const { points, orders, ratings, tickets } = useAccount();
  const { tier, next, toNext, progress } = tierFor(points);

  const history = [
    ...orders.map((o) => {
      const first = getEvent(o.lines[0]?.eventId ?? '');
      const date = new Date(o.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      const count = o.lines.reduce((n, l) => n + l.qty, 0);
      return { id: o.id, label: first?.title ?? 'Order', sub: `${date} · ${count} ticket${count === 1 ? '' : 's'} · ${o.id}`, points: o.points };
    }),
    ...Object.entries(ratings)
      .sort(([, a], [, b]) => b.at.localeCompare(a.at))
      .map(([ticketId, r]) => {
        const ev = getEvent(tickets.find((t) => t.id === ticketId)?.eventId ?? '');
        const date = new Date(r.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
        return { id: `rate-${ticketId}`, label: `Rated ${ev?.title ?? 'an event'}`, sub: `${date} · ${r.stars} star${r.stars === 1 ? '' : 's'}`, points: RATING_POINTS };
      }),
    ...EARLIER,
  ];

  return (
    <View style={styles.root}>
      <Ambient />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: insets.bottom + 32, gap: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="Membership" onBack={() => navigation.goBack()} />

        <LinearGradient colors={tier.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
          <Glow color="#FFFFFF" size={260} opacity={0.35} style={{ right: -90, top: -120 }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ionicons name="star" size={14} color={colors.ink} />
            <T weight="extrabold" size={13} color={colors.ink} style={{ letterSpacing: 0.6 }}>
              {tier.name.toUpperCase()} MEMBER
            </T>
          </View>
          <T weight="extrabold" size={40} color={colors.ink} style={{ letterSpacing: -1 }}>
            {points.toLocaleString()}
            <T weight="bold" size={16} color={colors.ink}>
              {' '}
              pts
            </T>
          </T>
          <View style={styles.bar} accessibilityRole="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
            <View style={{ width: `${progress * 100}%`, height: '100%', borderRadius: 4, backgroundColor: colors.ink }} />
          </View>
          <T weight="semibold" size={13} color={colors.ink}>
            {next ? `${toNext.toLocaleString()} points to ${next.name}` : 'You’re at the top tier. Enjoy!'}
          </T>
        </LinearGradient>

        <SectionLabel>Tiers</SectionLabel>
        {TIERS.map((t) => {
          const current = t.id === tier.id;
          const unlocked = points >= t.min;
          return (
            <Glass key={t.id} style={[styles.tier, current && { borderColor: 'rgba(255,255,255,0.4)' }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <LinearGradient colors={t.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.tierDot}>
                  <Ionicons name={unlocked ? 'star' : 'lock-closed'} size={13} color={colors.ink} />
                </LinearGradient>
                <T weight="bold" size={16} style={{ flex: 1 }}>
                  {t.name}
                </T>
                <T size={12} color={current ? '#fff' : colors.textMuted} weight={current ? 'bold' : 'medium'}>
                  {current ? 'Your tier' : t.min === 0 ? 'Everyone' : `${t.min.toLocaleString()} pts`}
                </T>
              </View>
              {t.perks.map((p) => (
                <View key={p.text} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, opacity: unlocked ? 1 : 0.6 }}>
                  <Ionicons name={p.icon} size={16} color={colors.lilac} />
                  <T size={14} color="rgba(255,255,255,0.8)" style={{ flex: 1 }}>
                    {p.text}
                  </T>
                </View>
              ))}
            </Glass>
          );
        })}

        <SectionLabel>How to earn</SectionLabel>
        <Glass style={[styles.tier, { gap: 10 }]}>
          {[
            ['ticket-outline', '1 point for every $1 on tickets'],
            ['star-outline', `${RATING_POINTS} points for rating an event you went to`],
          ].map(([icon, text]) => (
            <View key={text} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={16} color={colors.peach} />
              <T size={14} color="rgba(255,255,255,0.8)" style={{ flex: 1 }}>
                {text}
              </T>
            </View>
          ))}
        </Glass>

        <SectionLabel>Points history</SectionLabel>
        <ListGroup>
          {history.map((h) => (
            <View key={h.id} style={styles.historyRow}>
              <View style={{ flex: 1, gap: 2 }}>
                <T weight="bold" size={15} numberOfLines={1}>
                  {h.label}
                </T>
                <T size={12} color={colors.textMuted} numberOfLines={1}>
                  {h.sub}
                </T>
              </View>
              <T weight="extrabold" size={15} color="#34D399">
                +{h.points.toLocaleString()}
              </T>
            </View>
          ))}
        </ListGroup>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  card: { borderRadius: 28, padding: 22, gap: 10, overflow: 'hidden' },
  bar: { height: 8, borderRadius: 4, backgroundColor: 'rgba(21,19,31,0.18)', overflow: 'hidden', marginTop: 6 },
  tier: { padding: 16, gap: 12, borderRadius: radius.xl },
  tierDot: { width: 28, height: 28, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  historyRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16 },
});
