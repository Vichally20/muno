import React, { useEffect, useRef } from 'react';
import { useAccent } from '../../context/useAccent';
import { Animated, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassButton, Glow, GradientButton, T } from '../../components/ui';
import { Poster } from '../../components/Poster';
import { getEvent, money } from '../../data/events';
import { useAccount } from '../../context/AccountContext';
import { colors, gradients, radius, shadow } from '../../theme';
import type { RootProps } from '../../navigation/types';

/** Shown after a successful payment: order number, the new tickets, points earned. */
export default function OrderConfirmationScreen({ navigation, route }: RootProps<'OrderConfirmation'>) {
  const accent = useAccent();
  const insets = useSafeAreaInsets();
  const { getOrder, getTicket } = useAccount();
  const order = getOrder(route.params.orderId);
  const pop = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(pop, { toValue: 1, friction: 5, tension: 70, useNativeDriver: true }).start();
  }, [pop]);

  const toHome = () => navigation.reset({ index: 0, routes: [{ name: 'Main', params: { screen: 'Home' } }] });
  const toTickets = () =>
    navigation.reset({ index: 1, routes: [{ name: 'Main', params: { screen: 'Profile' } }, { name: 'MyTickets' }] });

  if (!order) {
    return (
      <View style={[styles.root, { alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 }]}>
        <T size={15} color={colors.textMuted}>
          We couldn’t find that order.
        </T>
        <GradientButton label="Back to home" onPress={toHome} style={{ alignSelf: 'stretch' }} />
      </View>
    );
  }

  const tickets = order.ticketIds.map(getTicket).filter((t) => t !== undefined);
  const count = order.lines.reduce((n, l) => n + l.qty, 0);

  return (
    <View style={styles.root}>
      <Glow color="#7C5CFF" size={520} opacity={0.55} style={{ left: -140, top: -220 }} />
      <Glow color="#FF5C8A" size={360} opacity={0.3} style={{ right: -160, top: 40 }} />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 36, paddingHorizontal: 20, paddingBottom: insets.bottom + 28, gap: 22 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ alignItems: 'center', gap: 14 }}>
          <Animated.View style={[{ borderRadius: 34, transform: [{ scale: pop }] }, shadow('#9B3BEA', 0.6, 30, 16)]}>
            <LinearGradient colors={accent.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.check}>
              <Ionicons name="checkmark" size={52} color="#fff" />
            </LinearGradient>
          </Animated.View>
          <T weight="extrabold" size={30} style={{ letterSpacing: -0.8 }} accessibilityRole="header">
            You’re in!
          </T>
          <T size={15} color={colors.textMuted} style={{ textAlign: 'center' }}>
            {count} ticket{count === 1 ? '' : 's'} confirmed. They’re saved in My Tickets.
          </T>
        </View>

        <View style={styles.receipt}>
          <ReceiptRow label="Order" value={order.id} />
          <ReceiptRow label="Paid with" value={order.payment} />
          <ReceiptRow label="Total" value={money(order.total)} strong />
          <View style={styles.points}>
            <Ionicons name="sparkles" size={16} color={colors.peach} />
            <T weight="bold" size={14} color={colors.peach}>
              +{order.points.toLocaleString()} points earned
            </T>
          </View>
        </View>

        <View style={{ gap: 12 }}>
          {tickets.map((t) => {
            const ev = getEvent(t.eventId);
            if (!ev) return null;
            return (
              <Pressable
                key={t.id}
                onPress={() => navigation.navigate('Ticket', { ticketId: t.id })}
                accessibilityRole="button"
                accessibilityLabel={`${ev.title}, ${t.qty} × ${t.tier}. Open ticket`}
                style={({ pressed }) => [styles.ticket, pressed && { opacity: 0.85 }]}
              >
                <Poster poster={ev.poster} style={styles.thumb} glowSize={80} />
                <View style={{ flex: 1, gap: 3 }}>
                  <T weight="bold" size={12} color={colors.peach}>
                    {ev.dateShort}
                  </T>
                  <T weight="bold" size={16} numberOfLines={1}>
                    {ev.title}
                  </T>
                  <T size={13} color={colors.textMuted} numberOfLines={1}>
                    {t.qty} × {t.tier} · {ev.venue}
                  </T>
                </View>
                <View style={styles.qrChip}>
                  <Ionicons name="qr-code" size={20} color={colors.ink} />
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={{ gap: 12, marginTop: 4 }}>
          <GradientButton label="View my tickets" icon="arrow-forward" onPress={toTickets} />
          <GlassButton label="Back to home" onPress={toHome} />
        </View>
      </ScrollView>
    </View>
  );
}

function ReceiptRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
      <T size={14} color={colors.textMuted}>
        {label}
      </T>
      <T weight={strong ? 'extrabold' : 'bold'} size={strong ? 18 : 14}>
        {value}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  check: { width: 104, height: 104, borderRadius: 34, alignItems: 'center', justifyContent: 'center' },
  receipt: {
    gap: 12,
    padding: 18,
    borderRadius: radius.xl,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  points: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(255,179,138,0.12)',
  },
  ticket: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 10,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  thumb: { width: 64, height: 64, borderRadius: 16 },
  qrChip: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#FBFAFF', alignItems: 'center', justifyContent: 'center' },
});
