import React, { useMemo, useState } from 'react';
import { useAccent } from '../../context/useAccent';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, IconButton, T } from '../../components/ui';
import { Poster } from '../../components/Poster';
import { EventRow, minPrice } from '../../components/EventRow';
import { CATEGORIES, EVENTS } from '../../data/events';
import { firstNameOf, useAccount } from '../../context/AccountContext';
import { useApp } from '../../context/AppContext';
import { colors, fonts, gradients, radius, shadow } from '../../theme';
import { TAB_BAR_SPACE } from '../../navigation/GlassTabBar';
import { distanceKm, formatDistance, useUserLocation } from '../../lib/location';
import { tap } from '../../lib/haptics';
import type { TabProps } from '../../navigation/types';

const greeting = (h = new Date().getHours()) => (h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening');

export default function HomeScreen({ navigation }: TabProps<'Home'>) {
  const accent = useAccent();
  const { profile } = useAccount();
  const insets = useSafeAreaInsets();
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>('All');
  const [query, setQuery] = useState('');
  const { unreadCount, prefs } = useApp();
  const here = useUserLocation(prefs.location);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EVENTS.filter(
      (e) =>
        (cat === 'All' || e.category === cat) &&
        (!q || [e.title, e.venue, e.category].some((s) => s.toLowerCase().includes(q))),
    );
  }, [cat, query]);

  const featured = filtered.find((e) => e.featured) ?? filtered[0];
  // With Location services on, the list is nearest first; otherwise soonest first (the catalogue order).
  const away = (e: (typeof EVENTS)[number]) => (here && e.coords ? distanceKm(here, e.coords) : undefined);
  const rest = filtered
    .filter((e) => e !== featured)
    .sort((a, b) => (here ? (away(a) ?? Infinity) - (away(b) ?? Infinity) : 0));
  const open = (id: string) => navigation.navigate('Details', { eventId: id });

  return (
    <View style={styles.root}>
      <Ambient />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: TAB_BAR_SPACE, gap: 22 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.pad, styles.header]}>
          <View style={{ gap: 2 }}>
            <T size={13} color={colors.textMuted}>
              {greeting()}, {firstNameOf(profile.name)}
            </T>
            <T weight="extrabold" size={26} style={{ letterSpacing: -0.6 }}>
              Find your next night
            </T>
          </View>
          <View>
            <IconButton
              name="notifications-outline"
              label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
              onPress={() => navigation.navigate('Notifications')}
            />
            {unreadCount > 0 && (
              <View style={styles.notifBadge} pointerEvents="none">
                <T weight="extrabold" size={10}>
                  {unreadCount}
                </T>
              </View>
            )}
          </View>
        </View>

        <View style={[styles.pad]}>
          <View style={styles.search}>
            <Ionicons name="search" size={20} color="rgba(255,255,255,0.7)" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search artists, events, venues"
              placeholderTextColor="rgba(255,255,255,0.5)"
              selectionColor={colors.violet}
              accessibilityLabel="Search events"
              returnKeyType="search"
              style={styles.searchInput}
            />
            {!!query && (
              <Pressable onPress={() => setQuery('')} accessibilityLabel="Clear search" hitSlop={8}>
                <Ionicons name="close-circle" size={18} color={colors.textDim} />
              </Pressable>
            )}
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.pad, { gap: 8 }]}>
          {CATEGORIES.map((c) => {
            const on = c === cat;
            return (
              <Pressable key={c} onPress={() => {
                  if (c !== cat) tap();
                  setCat(c);
                }} accessibilityRole="button" aria-selected={on}>
                {on ? (
                  <LinearGradient colors={accent.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.chip}>
                    <T weight="bold" size={14}>
                      {c}
                    </T>
                  </LinearGradient>
                ) : (
                  <View style={[styles.chip, styles.chipOff]}>
                    <T weight="semibold" size={14} color="rgba(255,255,255,0.78)">
                      {c}
                    </T>
                  </View>
                )}
              </Pressable>
            );
          })}
        </ScrollView>

        {featured ? (
          <>
            <SectionHeader title="Featured" onSeeAll={() => navigation.navigate('Explore', { category: featured.category })} />
            <Pressable onPress={() => open(featured.id)} style={[styles.pad]} accessibilityRole="button">
              {({ pressed }) => (
                <View style={[{ transform: [{ scale: pressed ? 0.98 : 1 }] }, shadow('#6B2A9C', 0.5, 24, 20)]}>
                  <Poster poster={featured.poster} style={styles.featured} glowSize={260}>
                    <View style={styles.dateBadge}>
                      <BlurView intensity={25} tint="dark" style={StyleSheet.absoluteFill} />
                      <T weight="bold" size={12} style={{ letterSpacing: 0.4 }}>
                        {featured.dateShort}
                      </T>
                    </View>
                    <LinearGradient colors={['rgba(7,7,13,0)', 'rgba(7,7,13,0.78)']} style={styles.featuredFoot}>
                      <View style={{ flex: 1, gap: 4 }}>
                        <T weight="extrabold" size={22} style={{ letterSpacing: -0.4 }}>
                          {featured.title}
                        </T>
                        <T size={13} color="rgba(255,255,255,0.82)">
                          {featured.venue} · {featured.time.split(' –')[0]}
                        </T>
                      </View>
                      <View style={styles.pricePill}>
                        <T weight="extrabold" size={14} color={colors.ink}>
                          From ${minPrice(featured)}
                        </T>
                      </View>
                    </LinearGradient>
                  </Poster>
                </View>
              )}
            </Pressable>
          </>
        ) : (
          <View style={[styles.pad, { alignItems: 'center', paddingVertical: 48, gap: 8 }]}>
            <Ionicons name="sparkles-outline" size={32} color={colors.lilac} />
            <T weight="bold" size={17}>
              Nothing matches yet
            </T>
            <T size={14} color={colors.textMuted}>
              Try another search or category.
            </T>
          </View>
        )}

        {rest.length > 0 && (
          <>
            <SectionHeader title={here ? 'Nearest to you' : 'Coming up'} onSeeAll={() => navigation.navigate('Explore')} />
            <View style={[styles.pad, { gap: 12 }]}>
              {rest.map((e) => (
                <EventRow key={e.id} event={e} onPress={() => open(e.id)} distance={away(e) !== undefined ? formatDistance(away(e)!) : undefined} />
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function SectionHeader({ title, onSeeAll }: { title: string; onSeeAll?: () => void }) {
  return (
    <View style={[styles.pad, styles.sectionHeader]}>
      <T weight="bold" size={19}>
        {title}
      </T>
      <Pressable hitSlop={8} onPress={onSeeAll} accessibilityRole="button">
        <T weight="semibold" size={14} color={colors.lilac}>
          See all
        </T>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  pad: { paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  notifBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 4,
    borderRadius: 10,
    backgroundColor: colors.pink,
    borderWidth: 2,
    borderColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  search: {
    height: 52,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  searchInput: { flex: 1, color: '#fff', fontFamily: fonts.medium, fontSize: 15, height: '100%' },
  chip: { height: 40, paddingHorizontal: 18, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  chipOff: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: colors.surface },
  sectionHeader: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  featured: { height: 230, borderRadius: radius.xxl },
  dateBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  featuredFoot: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 18,
    paddingTop: 40,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  pricePill: { paddingVertical: 9, paddingHorizontal: 14, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.94)' },
});
