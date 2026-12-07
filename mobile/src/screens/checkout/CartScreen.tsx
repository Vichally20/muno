import React, { useEffect, useState } from 'react';
import { useAccent } from '../../context/useAccent';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, GradientButton, IconButton, T } from '../../components/ui';
import { Poster } from '../../components/Poster';
import { getEvent, money } from '../../data/events';
import { useCart } from '../../context/CartContext';
import { colors, fonts, gradients, radius } from '../../theme';
import { TAB_BAR_SPACE } from '../../navigation/GlassTabBar';
import type { TabProps } from '../../navigation/types';

/** "mm:ss" left until `endsAt`, ticking every second. */
export function useCountdown(endsAt: number | null) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (endsAt === null) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [endsAt]);
  const left = endsAt === null ? 0 : Math.max(0, Math.ceil((endsAt - now) / 1000));
  return `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
}

export default function CartScreen({ navigation }: TabProps<'Cart'>) {
  const accent = useAccent();
  const insets = useSafeAreaInsets();
  const cart = useCart();
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState(false);
  const empty = cart.lines.length === 0;
  const timer = useCountdown(cart.holdEndsAt);

  const apply = () => {
    const ok = cart.applyPromo(code);
    setCodeError(!ok);
    if (ok) setCode('');
  };

  const checkout = () => navigation.navigate('Checkout');

  return (
    <View style={styles.root}>
      <Ambient variant="left" />
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <IconButton name="chevron-back" label="Back to home" onPress={() => navigation.navigate('Home')} />
        <T weight="extrabold" size={20}>
          My cart
        </T>
        <View style={styles.countBox}>
          <T weight="extrabold" size={14}>
            {cart.count}
          </T>
        </View>
      </View>

      {empty ? (
        <View style={styles.empty}>
          <LinearGradient colors={accent.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.emptyIcon}>
            <Ionicons name="ticket-outline" size={36} color="#fff" />
          </LinearGradient>
          <T weight="extrabold" size={22} accessibilityLiveRegion="polite">
            {cart.expired ? 'Your hold expired' : 'Your cart is empty'}
          </T>
          <T size={14} color={colors.textMuted} style={{ textAlign: 'center' }}>
            {cart.expired
              ? 'Your 10-minute hold ran out, so we released the seats. They may still be available.'
              : 'Pick an event and your tickets will land here.'}
          </T>
          <GradientButton label="Browse events" style={{ alignSelf: 'stretch', marginTop: 12 }} onPress={() => {
              cart.dismissExpired();
              navigation.navigate('Home');
            }}
          />
        </View>
      ) : (
        <>
          <ScrollView
            contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 290 + TAB_BAR_SPACE * 0.4, gap: 14 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <LinearGradient
              colors={['rgba(91,63,246,0.22)', 'rgba(201,48,122,0.18)']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.hold}
            >
              <Ionicons name="time-outline" size={18} color={colors.lilac} />
              <T weight="semibold" size={13}>
                Tickets held for you for {timer}
              </T>
            </LinearGradient>

            {cart.lines.map((line) => {
              const ev = getEvent(line.eventId);
              const tier = ev?.tiers.find((t) => t.id === line.tierId);
              if (!ev || !tier) return null;
              return (
                <View key={`${line.eventId}-${line.tierId}`} style={styles.item}>
                  <Poster poster={ev.poster} style={styles.itemArt} glowSize={100} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <T weight="bold" size={16} numberOfLines={1}>
                      {ev.title}
                    </T>
                    <T size={12} color={colors.textMuted} numberOfLines={1}>
                      {ev.dateLabel} · {ev.venue}
                    </T>
                    <View style={styles.tierTag}>
                      <T weight="bold" size={11} color="#D6CAFF">
                        {tier.name.toUpperCase()}
                      </T>
                    </View>
                    <View style={styles.itemFoot}>
                      <T weight="extrabold" size={17}>
                        ${tier.price * line.qty}
                      </T>
                      <View style={styles.stepper}>
                        <Pressable
                          accessibilityLabel={line.qty === 1 ? 'Remove from cart' : 'Remove one'}
                          onPress={() => cart.change(line.eventId, line.tierId, -1)}
                          style={styles.stepBtn}
                        >
                          {line.qty === 1 ? (
                            <Ionicons name="trash-outline" size={16} color={colors.pink} />
                          ) : (
                            <T weight="bold" size={18}>−</T>
                          )}
                        </Pressable>
                        <T weight="bold" size={15} style={{ minWidth: 24, textAlign: 'center' }}>
                          {line.qty}
                        </T>
                        <Pressable accessibilityLabel="Add one" onPress={() => cart.change(line.eventId, line.tierId, 1)}>
                          <LinearGradient colors={gradients.violet} style={styles.stepBtn}>
                            <T weight="bold" size={18}>+</T>
                          </LinearGradient>
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </View>
              );
            })}

            <View style={[styles.promo, codeError && { borderColor: colors.pink }]}>
              <Ionicons name="pricetag-outline" size={20} color={colors.peach} />
              <TextInput
                value={code}
                onChangeText={(t) => {
                  setCode(t);
                  setCodeError(false);
                }}
                placeholder={cart.promo ? `${cart.promo} applied` : 'Promo code (try MUNO10)'}
                placeholderTextColor="rgba(255,255,255,0.5)"
                autoCapitalize="characters"
                accessibilityLabel="Promo code"
                style={styles.promoInput}
              />
              <Pressable onPress={apply} style={styles.applyBtn} accessibilityRole="button">
                <T weight="bold" size={14}>
                  Apply
                </T>
              </Pressable>
            </View>
          </ScrollView>

          <View style={[styles.sheet, { paddingBottom: TAB_BAR_SPACE - 8 }]}>
            <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
            <Row label="Subtotal" value={money(cart.subtotal)} />
            {cart.discount > 0 && <Row label={`Promo (${cart.promo})`} value={`−${money(cart.discount)}`} accent />}
            <Row label="Service fee" value={money(cart.fee)} />
            <View style={styles.rule} />
            <View style={styles.totalRow}>
              <T weight="bold" size={16}>
                Total
              </T>
              <T weight="extrabold" size={24}>
                {money(cart.total)}
              </T>
            </View>
            <GradientButton label={`Checkout · ${money(cart.total)}`} iconLeft="lock-closed-outline" style={{ marginTop: 6 }} onPress={checkout} />
          </View>
        </>
      )}
    </View>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
      <T size={14} color={accent ? colors.peach : 'rgba(255,255,255,0.7)'}>
        {label}
      </T>
      <T size={14} color={accent ? colors.peach : 'rgba(255,255,255,0.7)'}>
        {value}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  header: { paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  countBox: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hold: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(155,123,255,0.35)',
  },
  item: {
    flexDirection: 'row',
    gap: 14,
    padding: 12,
    borderRadius: radius.xl,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
  },
  itemArt: { width: 84, height: 112, borderRadius: 18 },
  tierTag: {
    alignSelf: 'flex-start',
    marginTop: 2,
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: 8,
    backgroundColor: 'rgba(155,123,255,0.18)',
  },
  itemFoot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 4, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.07)' },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  promo: {
    height: 56,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.22)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 16,
    paddingRight: 8,
  },
  promoInput: { flex: 1, color: '#fff', fontFamily: fonts.semibold, fontSize: 15, height: '100%' },
  applyBtn: { height: 40, paddingHorizontal: 16, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.12)', justifyContent: 'center' },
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
  rule: { height: 1, backgroundColor: 'rgba(255,255,255,0.1)', marginVertical: 2 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 10, paddingBottom: TAB_BAR_SPACE },
  emptyIcon: { width: 84, height: 84, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
});
