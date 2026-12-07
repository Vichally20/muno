import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, GradientButton, ListGroup, ScreenHeader, SectionLabel, T } from '../../components/ui';
import { Poster } from '../../components/Poster';
import { getEvent, money } from '../../data/events';
import { useCart } from '../../context/CartContext';
import { useCountdown } from './CartScreen';
import { cardLabel, pointsFor, useAccount } from '../../context/AccountContext';
import { ApiError, charge } from '../../lib/api';
import { colors, radius } from '../../theme';
import type { RootProps } from '../../navigation/types';
import { fail, success } from '../../lib/haptics';

/** Review the order, pick a card, pay. */
export default function CheckoutScreen({ navigation }: RootProps<'Checkout'>) {
  const insets = useSafeAreaInsets();
  const cart = useCart();
  const { cards, defaultCardId, placeOrder } = useAccount();
  const [cardId, setCardId] = useState(defaultCardId);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // A newly added card becomes the default: select it when we come back from Add card.
  useEffect(() => setCardId(defaultCardId), [defaultCardId]);

  const card = cards.find((c) => c.id === cardId);
  const holdLeft = useCountdown(cart.holdEndsAt);

  const pay = async () => {
    if (!card) {
      setError('Add a card to pay.');
      return;
    }
    setError(null);
    setPaying(true);
    try {
      const { orderId } = await charge(card, cart.total);
      const order = placeOrder({
        orderId,
        lines: cart.lines,
        subtotal: cart.subtotal,
        discount: cart.discount,
        fee: cart.fee,
        total: cart.total,
        payment: cardLabel(card),
      });
      cart.clear();
      success();
      navigation.replace('OrderConfirmation', { orderId: order.id });
    } catch (e) {
      fail();
      setError(e instanceof ApiError ? e.message : 'Payment failed. Check your connection and try again.');
      setPaying(false);
    }
  };

  if (cart.lines.length === 0 && !paying) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + 4, paddingHorizontal: 20, gap: 24 }]}>
        <Ambient />
        <ScreenHeader title="Checkout" onBack={() => navigation.goBack()} />
        <T size={15} color={colors.textMuted} style={{ textAlign: 'center' }}>
          {cart.expired ? 'Your 10-minute hold ran out, so the seats were released. Add them again from the event page.' : 'Your cart is empty.'}
        </T>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Ambient />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: 230 + insets.bottom, gap: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="Checkout" onBack={paying ? undefined : () => navigation.goBack()} />

        <View style={styles.hold}>
          <Ionicons name="time-outline" size={16} color={colors.lilac} />
          <T weight="semibold" size={13}>
            Seats held for {holdLeft}
          </T>
        </View>

        <SectionLabel>Your order</SectionLabel>
        <ListGroup>
          {cart.lines.map((l) => {
            const ev = getEvent(l.eventId);
            const tier = ev?.tiers.find((t) => t.id === l.tierId);
            if (!ev || !tier) return null;
            return (
              <View key={`${l.eventId}-${l.tierId}`} style={styles.line}>
                <Poster poster={ev.poster} style={styles.thumb} glowSize={70} />
                <View style={{ flex: 1, gap: 2 }}>
                  <T weight="bold" size={15} numberOfLines={1}>
                    {ev.title}
                  </T>
                  <T size={12} color={colors.textMuted} numberOfLines={1}>
                    {ev.dateLabel} · {ev.venue}
                  </T>
                  <T weight="semibold" size={12} color={colors.lilac}>
                    {l.qty} × {tier.name}
                  </T>
                </View>
                <T weight="extrabold" size={15}>
                  {money(tier.price * l.qty)}
                </T>
              </View>
            );
          })}
        </ListGroup>

        <SectionLabel>Pay with</SectionLabel>
        <ListGroup>
          {cards.map((c) => {
            const on = c.id === cardId;
            return (
              <Pressable
                key={c.id}
                onPress={() => setCardId(c.id)}
                disabled={paying}
                accessibilityRole="radio"
                aria-checked={on}
                accessibilityLabel={`${c.brand} ending ${c.last4}, expires ${c.exp}`}
                style={styles.cardRow}
              >
                <LinearGradient colors={c.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.cardChip}>
                  <T weight="extrabold" size={9} style={{ fontStyle: 'italic' }}>
                    {c.brand.toUpperCase()}
                  </T>
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <T weight="bold" size={15}>
                    {c.brand} •• {c.last4}
                  </T>
                  <T size={12} color={colors.textMuted}>
                    Expires {c.exp}
                  </T>
                </View>
                <View style={[styles.radio, on && styles.radioOn]}>{on && <View style={styles.radioDot} />}</View>
              </Pressable>
            );
          })}
          <Pressable onPress={() => navigation.navigate('AddCard')} disabled={paying} accessibilityRole="button" style={styles.cardRow}>
            <View style={[styles.cardChip, styles.addChip]}>
              <Ionicons name="add" size={18} color={colors.lilac} />
            </View>
            <T weight="bold" size={15} color={colors.lilac} style={{ flex: 1 }}>
              Add a new card
            </T>
            <Ionicons name="chevron-forward" size={18} color={colors.textDim} />
          </Pressable>
        </ListGroup>

        {error && (
          <View style={styles.error} accessibilityLiveRegion="assertive" accessibilityRole="alert">
            <Ionicons name="alert-circle" size={20} color={colors.pink} />
            <T weight="semibold" size={14} color="#FFD1DE" style={{ flex: 1 }}>
              {error}
            </T>
          </View>
        )}

        <View style={styles.secure}>
          <Ionicons name="lock-closed" size={14} color="#34D399" />
          <T size={12} color={colors.textMuted} style={{ flex: 1 }}>
            You’ll earn {pointsFor(cart.total).toLocaleString()} points. Tickets appear in My Tickets as soon as payment goes through.
          </T>
        </View>
      </ScrollView>

      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
        <Row label="Subtotal" value={money(cart.subtotal)} />
        {cart.discount > 0 && <Row label={`Promo (${cart.promo})`} value={`−${money(cart.discount)}`} accent />}
        <Row label="Service fee" value={money(cart.fee)} />
        <View style={styles.totalRow}>
          <T weight="bold" size={16}>
            Total
          </T>
          <T weight="extrabold" size={24}>
            {money(cart.total)}
          </T>
        </View>
        <GradientButton
          label={paying ? 'Processing…' : `Pay ${money(cart.total)}`}
          iconLeft="lock-closed"
          loading={paying}
          disabled={!card}
          onPress={pay}
          style={{ marginTop: 4 }}
        />
      </View>
    </View>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  const color = accent ? colors.peach : 'rgba(255,255,255,0.7)';
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <T size={14} color={color}>
        {label}
      </T>
      <T size={14} color={color}>
        {value}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  hold: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(155,123,255,0.14)',
  },
  thumb: { width: 52, height: 52, borderRadius: 14 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 14 },
  cardChip: { width: 46, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  addChip: { borderWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(201,184,255,0.5)' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' },
  radioOn: { borderColor: colors.violet },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.violet },
  error: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,92,138,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,92,138,0.45)',
  },
  secure: { flexDirection: 'row', gap: 8, alignItems: 'flex-start', paddingHorizontal: 4 },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 20,
    paddingHorizontal: 20,
    gap: 10,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: 'hidden',
    backgroundColor: 'rgba(20,18,32,0.82)',
    borderTopWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
});
