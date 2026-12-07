import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, GradientButton, ScreenHeader, T } from '../../components/ui';
import { Poster } from '../../components/Poster';
import { minPrice } from '../../components/EventRow';
import { EVENTS } from '../../data/events';
import { useApp } from '../../context/AppContext';
import { colors, radius } from '../../theme';
import type { RootProps } from '../../navigation/types';

export default function SavedScreen({ navigation }: RootProps<'Saved'>) {
  const insets = useSafeAreaInsets();
  const { saved, toggleSaved } = useApp();
  const list = EVENTS.filter((e) => saved.has(e.id));

  return (
    <View style={styles.root}>
      <Ambient variant="left" />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: insets.bottom + 32, gap: 18 }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="Saved events" onBack={() => navigation.goBack()} />
        {list.length > 0 && (
          <T size={14} color={colors.textMuted}>
            {list.length} saved · we’ll tell you about price drops and presales.
          </T>
        )}

        <View style={styles.grid}>
          {list.map((e) => (
            <View key={e.id} style={styles.cell}>
              <Pressable
                onPress={() => navigation.navigate('Details', { eventId: e.id })}
                accessibilityRole="button"
                accessibilityLabel={e.title}
                style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.97 : 1 }] })}
              >
                <Poster poster={e.poster} style={styles.card} glowSize={170}>
                  <LinearGradient colors={['rgba(7,7,13,0)', 'rgba(7,7,13,0.88)']} style={styles.foot}>
                    <T weight="bold" size={11} color={colors.peach}>
                      {e.dateShort}
                    </T>
                    <T weight="extrabold" size={15} numberOfLines={2}>
                      {e.title}
                    </T>
                    <T size={12} color="rgba(255,255,255,0.75)">
                      from ${minPrice(e)}
                    </T>
                  </LinearGradient>
                </Poster>
              </Pressable>
              {/* Sibling, not child, of the card's pressable: nested buttons are invalid on web. */}
              <Pressable
                onPress={() => toggleSaved(e.id)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${e.title} from saved`}
                style={styles.heart}
              >
                <BlurView intensity={25} tint="dark" style={StyleSheet.absoluteFill} />
                <Ionicons name="heart" size={18} color={colors.pink} />
              </Pressable>
            </View>
          ))}
        </View>

        {list.length === 0 && (
          <View style={{ alignItems: 'center', paddingVertical: 60, gap: 10 }}>
            <Ionicons name="heart-outline" size={38} color={colors.pink} />
            <T weight="bold" size={18}>
              Nothing saved yet
            </T>
            <T size={14} color={colors.textMuted} style={{ textAlign: 'center' }}>
              Tap the heart on any event to keep it here.
            </T>
            <GradientButton label="Explore events" onPress={() => navigation.navigate('Main', { screen: 'Explore' })} style={{ alignSelf: 'stretch', marginTop: 10 }} />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  cell: { width: '48%' },
  card: { height: 220, borderRadius: radius.xl },
  heart: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: 12,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  foot: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 12, paddingTop: 36, gap: 3 },
});
