import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, Field, GradientButton, ScreenHeader, T } from '../../components/ui';
import { Poster } from '../../components/Poster';
import { getEvent } from '../../data/events';
import { RATING_POINTS, useAccount } from '../../context/AccountContext';
import { success, tap } from '../../lib/haptics';
import { colors, gradients } from '../../theme';
import type { RootProps } from '../../navigation/types';

const LABELS = ['', 'Poor', 'Not great', 'Good', 'Great', 'Unforgettable'];
const TAGS = ['Sound', 'Atmosphere', 'Venue', 'Entry & queues', 'Value', 'Food & drink'];

/** Star rating plus what stood out, for a ticket the user has used. */
export default function RateEventScreen({ navigation, route }: RootProps<'RateEvent'>) {
  const insets = useSafeAreaInsets();
  const { getTicket, ratings, rateTicket } = useAccount();
  const ticket = getTicket(route.params.ticketId);
  const event = ticket && getEvent(ticket.eventId);
  const existing = ratings[route.params.ticketId];
  const [stars, setStars] = useState(existing?.stars ?? 0);
  const [tags, setTags] = useState<string[]>(existing?.tags ?? []);
  const [note, setNote] = useState(existing?.note ?? '');
  const [done, setDone] = useState<{ earned: boolean } | null>(null);

  if (!ticket || !event) return null;

  const submit = () => {
    rateTicket(ticket.id, { stars, tags, note: note.trim() });
    success();
    setDone({ earned: !existing });
  };

  if (done) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + 60, paddingHorizontal: 24, gap: 18 }]}>
        <Ambient />
        <LinearGradient colors={gradients.gold} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.doneIcon}>
          <Ionicons name="star" size={36} color="#1A1022" />
        </LinearGradient>
        <T weight="extrabold" size={28} style={{ textAlign: 'center', letterSpacing: -0.6 }} accessibilityRole="header">
          Thanks for rating
        </T>
        <T size={15} color={colors.textMuted} style={{ textAlign: 'center', lineHeight: 22 }}>
          {done.earned
            ? `You earned ${RATING_POINTS} points. Your rating helps us pick what to show you next.`
            : 'Your rating for this event is updated.'}
        </T>
        <GradientButton label="Done" onPress={() => navigation.goBack()} style={{ marginTop: 8 }} />
        {done.earned && (
          <Pressable accessibilityRole="button" onPress={() => navigation.replace('Membership')} style={{ alignSelf: 'center', padding: 8 }}>
            <T weight="bold" size={14} color={colors.lilac}>
              See your points
            </T>
          </Pressable>
        )}
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Ambient />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: insets.bottom + 32, gap: 24 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title={existing ? 'Your rating' : 'Rate this event'} onBack={() => navigation.goBack()} />

        <View style={styles.event}>
          <Poster poster={event.poster} style={styles.thumb} glowSize={80} />
          <View style={{ flex: 1, gap: 3 }}>
            <T weight="bold" size={12} color={colors.peach}>
              {event.dateShort}
            </T>
            <T weight="bold" size={16} numberOfLines={1}>
              {event.title}
            </T>
            <T size={13} color={colors.textMuted}>
              {event.venue}
            </T>
          </View>
        </View>

        <View style={{ alignItems: 'center', gap: 12 }}>
          <T weight="bold" size={17}>
            How was it?
          </T>
          <View style={styles.stars} accessibilityRole="radiogroup" accessibilityLabel="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable
                key={n}
                accessibilityRole="radio"
                accessibilityLabel={`${n} star${n === 1 ? '' : 's'}`}
                aria-checked={stars === n}
                hitSlop={4}
                onPress={() => {
                  tap();
                  setStars(n);
                }}
                style={({ pressed }) => [styles.star, pressed && { transform: [{ scale: 0.9 }] }]}
              >
                <Ionicons name={n <= stars ? 'star' : 'star-outline'} size={38} color={n <= stars ? '#FFB35C' : 'rgba(255,255,255,0.35)'} />
              </Pressable>
            ))}
          </View>
          <T size={14} color={stars ? colors.text : colors.textDim} accessibilityLiveRegion="polite">
            {stars ? LABELS[stars] : 'Tap a star'}
          </T>
        </View>

        <View style={{ gap: 12 }}>
          <T weight="bold" size={15}>
            What stood out? <T size={13} color={colors.textDim}>Optional</T>
          </T>
          <View style={styles.tags}>
            {TAGS.map((t) => {
              const on = tags.includes(t);
              return (
                <Pressable
                  key={t}
                  accessibilityRole="checkbox"
                  aria-checked={on}
                  onPress={() => setTags((prev) => (on ? prev.filter((x) => x !== t) : [...prev, t]))}
                  style={[styles.tag, on && styles.tagOn]}
                >
                  <T weight="semibold" size={13} color={on ? '#fff' : colors.textMuted}>
                    {t}
                  </T>
                </Pressable>
              );
            })}
          </View>
        </View>

        <Field
          label="Anything else?"
          placeholder="Tell other fans what it was like"
          multiline
          maxLength={500}
          value={note}
          onChangeText={setNote}
          hint={`${note.length}/500`}
        />

        <GradientButton
          label={existing ? 'Update rating' : stars ? `Submit · +${RATING_POINTS} points` : 'Choose a rating'}
          iconLeft="star"
          onPress={submit}
          disabled={!stars}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  event: {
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
  stars: { flexDirection: 'row', gap: 6 },
  star: { padding: 4 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  tagOn: { backgroundColor: 'rgba(155,59,234,0.35)', borderColor: 'rgba(196,160,255,0.6)' },
  doneIcon: { width: 84, height: 84, borderRadius: 28, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
});
