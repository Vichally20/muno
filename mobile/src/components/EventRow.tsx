import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Poster } from './Poster';
import { T } from './ui';
import { EventItem } from '../data/events';
import { useApp } from '../context/AppContext';
import { colors, radius } from '../theme';
import { tap } from '../lib/haptics';

export const minPrice = (e: EventItem) => Math.min(...e.tiers.map((t) => t.price));

/** Compact list row for an event: thumb, date, title, venue, price or save toggle. */
export function EventRow({
  event,
  onPress,
  showSave = false,
  rank,
  distance,
}: {
  event: EventItem;
  onPress: () => void;
  showSave?: boolean;
  rank?: number;
  /** e.g. "1.2 mi"; shown after the venue. */
  distance?: string;
}) {
  const { isSaved, toggleSaved } = useApp();
  const saved = isSaved(event.id);
  // The save button sits beside (not inside) the row's pressable: nested buttons are invalid on web.
  return (
    <View style={styles.row}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${event.title}, ${event.dateLabel}, ${event.venue}${distance ? `, ${distance} away` : ''}`}
        style={({ pressed }) => [styles.main, pressed && { opacity: 0.85 }]}
      >
        {rank !== undefined && (
          <T weight="extrabold" size={26} color={colors.lilac} style={{ width: 26, textAlign: 'center', opacity: 0.9 }}>
            {rank}
          </T>
        )}
        <Poster poster={event.poster} style={styles.thumb} glowSize={90} />
        <View style={{ flex: 1, gap: 4 }}>
          <T weight="bold" size={12} color={colors.peach} style={{ letterSpacing: 0.3 }}>
            {event.dateShort}
          </T>
          <T weight="bold" size={16} numberOfLines={1}>
            {event.title}
          </T>
          <T size={13} color={colors.textMuted} numberOfLines={1}>
            {showSave ? `${event.venue} · from $${minPrice(event)}` : distance ? `${event.venue} · ${distance}` : event.venue}
          </T>
        </View>
        {!showSave && (
          <T weight="extrabold" size={15} style={{ paddingRight: 6 }}>
            ${minPrice(event)}
          </T>
        )}
      </Pressable>
      {showSave && (
        <Pressable
          onPress={() => {
            tap();
            toggleSaved(event.id);
          }}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={saved ? `Remove ${event.title} from saved` : `Save ${event.title}`}
          style={styles.heart}
        >
          <Ionicons name={saved ? 'heart' : 'heart-outline'} size={20} color={saved ? colors.pink : colors.textMuted} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 10,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14 },
  thumb: { width: 72, height: 72, borderRadius: radius.md },
  heart: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
});
