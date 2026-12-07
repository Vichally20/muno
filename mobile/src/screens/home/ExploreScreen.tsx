import React, { useEffect, useMemo, useState } from 'react';
import { useAccent } from '../../context/useAccent';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, Glow, T } from '../../components/ui';
import { Poster } from '../../components/Poster';
import { EventRow, minPrice } from '../../components/EventRow';
import { Category, EVENTS } from '../../data/events';
import { useApp } from '../../context/AppContext';
import { useAccount } from '../../context/AccountContext';
import { cityHasEvents, cityName } from '../../data/options';
import { colors, fonts, gradients, radius, shadow } from '../../theme';
import { TAB_BAR_SPACE } from '../../navigation/GlassTabBar';
import type { TabProps } from '../../navigation/types';

type Grad = readonly [string, string, ...string[]];

const CATEGORY_TILES: { name: Category; icon: keyof typeof Ionicons.glyphMap; colors: Grad }[] = [
  { name: 'Concerts', icon: 'musical-notes', colors: ['#5B3FF6', '#9B3BEA'] },
  { name: 'Festivals', icon: 'sparkles', colors: ['#C9307A', '#FF8A5C'] },
  { name: 'Comedy', icon: 'happy', colors: ['#0E7490', '#5B3FF6'] },
  { name: 'Sports', icon: 'football', colors: ['#047857', '#0EA5E9'] },
];

type Filter = 'under50' | 'saved' | 'late';
const FILTERS: { id: Filter; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'under50', label: 'Under $50', icon: 'pricetag-outline' },
  { id: 'late', label: 'Late night', icon: 'moon-outline' },
  { id: 'saved', label: 'Saved', icon: 'heart-outline' },
];

const SOON = ['midnight-jazz', 'laugh-riot', 'neon-tides'];
const TRENDING = ['neon-tides', 'aurora-sound', 'city-derby', 'laugh-riot'];

export default function ExploreScreen({ navigation, route }: TabProps<'Explore'>) {
  const insets = useSafeAreaInsets();
  const { isSaved } = useApp();
  const { profile } = useAccount();
  const localCity = cityHasEvents(profile.city);
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<Category | null>(null);
  const [filters, setFilters] = useState<Set<Filter>>(new Set());

  // "See all" on Home can deep-link into a category.
  useEffect(() => {
    const c = route.params?.category as Category | undefined;
    if (c) setCat(c);
  }, [route.params?.category]);

  const toggleFilter = (f: Filter) =>
    setFilters((prev) => {
      const next = new Set(prev);
      if (next.has(f)) next.delete(f);
      else next.add(f);
      return next;
    });

  const searching = !!query.trim() || !!cat || filters.size > 0;
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EVENTS.filter(
      (e) =>
        (!cat || e.category === cat) &&
        (!q || [e.title, e.venue, e.category, e.presenter].some((s) => s.toLowerCase().includes(q))) &&
        (!filters.has('under50') || minPrice(e) < 50) &&
        (!filters.has('saved') || isSaved(e.id)) &&
        (!filters.has('late') || /^(9|10|11)/.test(e.time)),
    );
  }, [query, cat, filters, isSaved]);

  const open = (id: string) => navigation.navigate('Details', { eventId: id });
  const clear = () => {
    setQuery('');
    setCat(null);
    setFilters(new Set());
  };

  return (
    <View style={styles.root}>
      <Ambient variant="left" />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: TAB_BAR_SPACE, gap: 22 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.pad, { gap: 2 }]}>
          <T size={13} color={colors.textMuted}>
            {localCity ? `${cityName(profile.city)} · ${EVENTS.length} events coming up` : `Showing San Francisco · ${cityName(profile.city)} is coming soon`}
          </T>
          <T weight="extrabold" size={28} style={{ letterSpacing: -0.7 }} accessibilityRole="header">
            Explore
          </T>
        </View>

        <View style={styles.pad}>
          <View style={styles.search}>
            <Ionicons name="search" size={20} color="rgba(255,255,255,0.7)" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Artists, venues, genres"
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
          {cat && (
            <FilterChip label={cat} icon="close" on onPress={() => setCat(null)} />
          )}
          {FILTERS.map((f) => (
            <FilterChip key={f.id} label={f.label} icon={f.icon} on={filters.has(f.id)} onPress={() => toggleFilter(f.id)} />
          ))}
        </ScrollView>

        {searching ? (
          <View style={[styles.pad, { gap: 12 }]}>
            <View style={styles.sectionHeader}>
              <T weight="bold" size={19}>
                {results.length} {results.length === 1 ? 'result' : 'results'}
              </T>
              <Pressable onPress={clear} hitSlop={8} accessibilityRole="button">
                <T weight="semibold" size={14} color={colors.lilac}>
                  Clear all
                </T>
              </Pressable>
            </View>
            {results.map((e) => (
              <EventRow key={e.id} event={e} onPress={() => open(e.id)} showSave />
            ))}
            {results.length === 0 && (
              <View style={{ alignItems: 'center', paddingVertical: 40, gap: 8 }}>
                <Ionicons name="telescope-outline" size={34} color={colors.lilac} />
                <T weight="bold" size={17}>
                  No events found
                </T>
                <T size={14} color={colors.textMuted}>
                  Try fewer filters or a different search.
                </T>
              </View>
            )}
          </View>
        ) : (
          <>
            <View style={[styles.pad, { gap: 14 }]}>
              <T weight="bold" size={19}>
                Browse by category
              </T>
              <View style={styles.grid}>
                {CATEGORY_TILES.map((c) => {
                  const count = EVENTS.filter((e) => e.category === c.name).length;
                  return (
                    <Pressable
                      key={c.name}
                      onPress={() => setCat(c.name)}
                      accessibilityRole="button"
                      accessibilityLabel={`${c.name}, ${count} events`}
                      style={({ pressed }) => [styles.tileWrap, { transform: [{ scale: pressed ? 0.97 : 1 }] }]}
                    >
                      <LinearGradient colors={c.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.tile}>
                        <Glow color="#FFFFFF" size={140} opacity={0.28} style={{ right: -50, top: -50 }} />
                        <Ionicons name={c.icon} size={26} color="#fff" />
                        <View>
                          <T weight="extrabold" size={17}>
                            {c.name}
                          </T>
                          <T size={12} color="rgba(255,255,255,0.8)">
                            {count} {count === 1 ? 'event' : 'events'}
                          </T>
                        </View>
                      </LinearGradient>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={{ gap: 14 }}>
              <View style={[styles.pad, styles.sectionHeader]}>
                <T weight="bold" size={19}>
                  This weekend
                </T>
                <T size={13} color={colors.textDim}>
                  Dec 12 – 14
                </T>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.pad, { gap: 14 }]}>
                {SOON.map((id) => {
                  const e = EVENTS.find((x) => x.id === id)!;
                  return (
                    <Pressable key={id} onPress={() => open(id)} accessibilityRole="button" accessibilityLabel={e.title}>
                      <View style={shadow('#3B1F6E', 0.45, 20, 14)}>
                        <Poster poster={e.poster} style={styles.tall} glowSize={180}>
                          <View style={styles.pricePill}>
                            <BlurView intensity={25} tint="dark" style={StyleSheet.absoluteFill} />
                            <T weight="bold" size={12}>
                              ${minPrice(e)}+
                            </T>
                          </View>
                          <LinearGradient colors={['rgba(7,7,13,0)', 'rgba(7,7,13,0.85)']} style={styles.tallFoot}>
                            <T weight="bold" size={11} color={colors.peach} style={{ letterSpacing: 0.3 }}>
                              {e.dateShort}
                            </T>
                            <T weight="extrabold" size={16} numberOfLines={2}>
                              {e.title}
                            </T>
                            <T size={12} color="rgba(255,255,255,0.75)" numberOfLines={1}>
                              {e.venue}
                            </T>
                          </LinearGradient>
                        </Poster>
                      </View>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View style={[styles.pad, { gap: 12 }]}>
              <View style={styles.sectionHeader}>
                <T weight="bold" size={19}>
                  Trending now
                </T>
                <Ionicons name="flame" size={18} color={colors.peach} />
              </View>
              {TRENDING.map((id, i) => {
                const e = EVENTS.find((x) => x.id === id)!;
                return <EventRow key={id} event={e} rank={i + 1} onPress={() => open(id)} showSave />;
              })}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function FilterChip({
  label,
  icon,
  on,
  onPress,
}: {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  on: boolean;
  onPress: () => void;
}) {
  const accent = useAccent();
  const inner = (
    <>
      <Ionicons name={icon} size={15} color={on ? '#fff' : 'rgba(255,255,255,0.7)'} />
      <T weight={on ? 'bold' : 'semibold'} size={14} color={on ? '#fff' : 'rgba(255,255,255,0.78)'}>
        {label}
      </T>
    </>
  );
  return (
    <Pressable onPress={onPress} accessibilityRole="button" aria-selected={on}>
      {on ? (
        <LinearGradient colors={accent.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.chip}>
          {inner}
        </LinearGradient>
      ) : (
        <View style={[styles.chip, styles.chipOff]}>{inner}</View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  pad: { paddingHorizontal: 20 },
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
  chip: { height: 40, paddingHorizontal: 14, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 6 },
  chipOff: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: colors.surface },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tileWrap: { width: '47.5%', flexGrow: 1 },
  tile: { height: 112, borderRadius: radius.xl, padding: 16, justifyContent: 'space-between', overflow: 'hidden' },
  tall: { width: 168, height: 230, borderRadius: radius.xl },
  pricePill: {
    position: 'absolute',
    top: 12,
    right: 12,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  tallFoot: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 14, paddingTop: 40, gap: 3 },
});
