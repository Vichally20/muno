import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Glass, GradientButton, IconButton, IconChip, T } from '../../components/ui';
import { Poster } from '../../components/Poster';
import { getEvent } from '../../data/events';
import { useCart } from '../../context/CartContext';
import { useApp } from '../../context/AppContext';
import { addToCalendar, openInMaps } from '../../lib/device';
import { Ionicons } from '@expo/vector-icons';
import { colors, gradients, radius } from '../../theme';
import type { RootProps } from '../../navigation/types';
import { shareText, eventUrl } from '../../lib/share';
import { press, tap } from '../../lib/haptics';

const AVATAR_GRADIENTS = [gradients.brand, gradients.cool, gradients.gold];

export default function DetailsScreen({ navigation, route }: RootProps<'Details'>) {
  const insets = useSafeAreaInsets();
  const event = getEvent(route.params.eventId);
  const { add } = useCart();
  const [tierId, setTierId] = useState(() => event?.tiers[Math.min(1, (event?.tiers.length ?? 1) - 1)].id ?? '');
  const [qty, setQty] = useState(1);
  const { isSaved, toggleSaved } = useApp();

  if (!event) return null;
  const saved = isSaved(event.id);
  const tier = event.tiers.find((t) => t.id === tierId) ?? event.tiers[0];

  const addToCart = () => {
    press();
    add(event.id, tier.id, qty);
    navigation.navigate('Main', { screen: 'Cart' });
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingBottom: 140 + insets.bottom }} showsVerticalScrollIndicator={false}>
        <Poster poster={event.poster} style={styles.hero} glowSize={320}>
          <LinearGradient colors={['rgba(7,7,13,0)', colors.bg]} style={styles.heroFade} />
          <View style={[styles.heroBar, { top: insets.top + 8 }]}>
            <IconButton name="chevron-back" label="Back" blur onPress={() => navigation.goBack()} />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <IconButton
                name="share-outline"
                label="Share"
                blur
                onPress={() => shareText(`${event.title} — ${event.dateLabel} at ${event.venue}`, eventUrl(event))}
              />
              <IconButton
                name={saved ? 'heart' : 'heart-outline'}
                color={saved ? colors.pink : '#fff'}
                label={saved ? 'Remove from saved' : 'Save'}
                blur
                onPress={() => {
                  tap();
                  toggleSaved(event.id);
                }}
              />
            </View>
          </View>
          <View style={styles.tag}>
            <BlurView intensity={25} tint="light" style={StyleSheet.absoluteFill} />
            <T weight="bold" size={12} style={{ letterSpacing: 0.4 }}>
              {event.category.toUpperCase()}
              {event.ageLimit ? ` · ${event.ageLimit}` : ''}
            </T>
          </View>
        </Poster>

        <View style={styles.body}>
          <View style={{ gap: 6 }}>
            <T weight="extrabold" size={30} style={{ letterSpacing: -0.8, lineHeight: 34 }}>
              {event.title}
            </T>
            <T size={14} color={colors.textMuted}>
              {event.presenter}
            </T>
          </View>

          <View style={{ gap: 10 }}>
            <Pressable
              onPress={() => addToCalendar(event)}
              accessibilityRole="button"
              accessibilityLabel={`${event.dateLabel}, ${event.time}. Add to calendar`}
              style={({ pressed }) => pressed && { opacity: 0.8 }}
            >
              <Glass style={styles.infoTile}>
                <IconChip name="calendar-outline" colors={gradients.violet} />
                <View style={{ flex: 1 }}>
                  <T weight="bold" size={14}>
                    {event.dateLabel}
                  </T>
                  <T size={12} color={colors.textMuted} numberOfLines={1}>
                    {event.time}
                  </T>
                </View>
                <View style={styles.tileAction}>
                  <Ionicons name="add" size={14} color={colors.lilac} />
                  <T weight="bold" size={12} color={colors.lilac}>
                    Calendar
                  </T>
                </View>
              </Glass>
            </Pressable>
            <Pressable
              onPress={() => openInMaps(event)}
              accessibilityRole="button"
              accessibilityLabel={`${event.venue}, ${event.address}. Open in Maps`}
              style={({ pressed }) => pressed && { opacity: 0.8 }}
            >
              <Glass style={styles.infoTile}>
                <IconChip name="location-outline" colors={gradients.warm} />
                <View style={{ flex: 1 }}>
                  <T weight="bold" size={14} numberOfLines={1}>
                    {event.venue}
                  </T>
                  <T size={12} color={colors.textMuted} numberOfLines={1}>
                    {event.venueDetail} · {event.address.split(',')[0]}
                  </T>
                </View>
                <View style={styles.tileAction}>
                  <Ionicons name="map-outline" size={13} color={colors.lilac} />
                  <T weight="bold" size={12} color={colors.lilac}>
                    Map
                  </T>
                </View>
              </Glass>
            </Pressable>
          </View>

          <View style={{ gap: 8 }}>
            <T weight="bold" size={17}>
              About
            </T>
            <T size={14} color="rgba(255,255,255,0.72)" style={{ lineHeight: 22 }}>
              {event.about}
            </T>
          </View>

          <Pressable
            style={({ pressed }) => [styles.lineupRow, pressed && { opacity: 0.7 }]}
            accessibilityRole="button"
            accessibilityLabel={`See the full lineup, ${event.lineupTotal} ${event.category === 'Sports' ? 'teams' : 'artists'}`}
            onPress={() => navigation.navigate('Lineup', { eventId: event.id })}
          >
            <View style={{ flexDirection: 'row' }}>
              {event.lineup.map((initials, i) => (
                <LinearGradient
                  key={initials}
                  colors={AVATAR_GRADIENTS[i % AVATAR_GRADIENTS.length]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.avatar, i > 0 && { marginLeft: -10 }]}
                >
                  <T weight="extrabold" size={12}>
                    {initials}
                  </T>
                </LinearGradient>
              ))}
              {event.lineupTotal > event.lineup.length && (
                <View style={[styles.avatar, { marginLeft: -10, backgroundColor: '#23212F' }]}>
                  <T weight="bold" size={11}>
                    +{event.lineupTotal - event.lineup.length}
                  </T>
                </View>
              )}
            </View>
            <T size={13} color={colors.textMuted}>
              {event.lineupTotal} {event.category === 'Sports' ? 'teams' : 'artists'} on the lineup
            </T>
            <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
          </Pressable>

          <View style={{ gap: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <T weight="bold" size={17}>
                Choose tickets
              </T>
              <View style={styles.stepper}>
                <Pressable accessibilityLabel="Fewer tickets" onPress={() => {
                  tap();
                  setQty((q) => Math.max(1, q - 1));
                }} style={styles.stepBtn}>
                  <T weight="bold" size={18}>−</T>
                </Pressable>
                <T weight="bold" size={15} style={{ minWidth: 24, textAlign: 'center' }}>
                  {qty}
                </T>
                <Pressable accessibilityLabel="More tickets" onPress={() => {
                  tap();
                  setQty((q) => Math.min(10, q + 1));
                }}>
                  <LinearGradient colors={gradients.violet} style={styles.stepBtn}>
                    <T weight="bold" size={18}>+</T>
                  </LinearGradient>
                </Pressable>
              </View>
            </View>
            {event.tiers.map((t) => {
              const on = t.id === tier.id;
              return (
                <Pressable
                  key={t.id}
                  onPress={() => {
                    tap();
                    setTierId(t.id);
                  }}
                  accessibilityRole="radio"
                  aria-selected={on}
                  style={[styles.tier, on && styles.tierOn]}
                >
                  {on && (
                    <LinearGradient
                      colors={['rgba(91,63,246,0.3)', 'rgba(201,48,122,0.22)']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={StyleSheet.absoluteFill}
                    />
                  )}
                  <View style={{ gap: 2, flex: 1 }}>
                    <T weight="bold" size={15}>
                      {t.name}
                    </T>
                    <T size={12} color="rgba(255,255,255,0.65)">
                      {t.note}
                    </T>
                  </View>
                  <T weight="extrabold" size={17}>
                    ${t.price}
                  </T>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
        <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
        <View>
          <T size={12} color={colors.textMuted}>
            Total
          </T>
          <T weight="extrabold" size={22}>
            ${tier.price * qty}
          </T>
        </View>
        <GradientButton label="Add to cart" icon="arrow-forward" height={56} style={{ flex: 1 }} onPress={addToCart} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tileAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingVertical: 6,
    paddingHorizontal: 9,
    borderRadius: 10,
    backgroundColor: 'rgba(201,184,255,0.12)',
  },
  root: { flex: 1, backgroundColor: colors.bg },
  hero: { height: 340 },
  heroFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 160 },
  heroBar: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', justifyContent: 'space-between' },
  tag: {
    position: 'absolute',
    left: 20,
    bottom: 28,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  body: { paddingHorizontal: 20, gap: 20 },
  infoTile: { padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  lineupRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 4, borderRadius: 14, backgroundColor: colors.surfaceStrong },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  tier: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  tierOn: { borderColor: '#9B7BFF', borderWidth: 1.5 },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(12,11,20,0.75)',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
