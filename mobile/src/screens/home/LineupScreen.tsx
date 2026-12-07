import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, ListGroup, ScreenHeader, SectionLabel, T } from '../../components/ui';
import { getEvent } from '../../data/events';
import { lineupFor, type Act } from '../../data/lineup';
import { colors, gradients } from '../../theme';
import type { RootProps } from '../../navigation/types';

const AVATAR_GRADIENTS = [gradients.brand, gradients.cool, gradients.gold, gradients.mint, gradients.warm];

/** Minutes into the night, so a 12:30 AM set sorts after 11 PM. */
const slot = (time: string) => {
  const m = /(\d+):(\d+)\s*(AM|PM)/.exec(time);
  if (!m) return 0;
  const mins = ((+m[1] % 12) + (m[3] === 'PM' ? 12 : 0)) * 60 + +m[2];
  return mins < 6 * 60 ? mins + 24 * 60 : mins;
};

/** Everyone on an event's bill, headliners first, then the rest grouped by stage. */
export default function LineupScreen({ navigation, route }: RootProps<'Lineup'>) {
  const insets = useSafeAreaInsets();
  const event = getEvent(route.params.eventId);
  if (!event) return null;
  const listed = lineupFor(event.id);
  const acts = [...listed].sort((a, b) => slot(a.time) - slot(b.time));
  const teams = event.category === 'Sports';
  const headliners = acts.filter((a) => a.headliner);
  const rest = acts.filter((a) => !a.headliner);
  // Stages in the order the organiser lists them; avatar colours follow that order too.
  const stages = [...new Set(listed.map((a) => a.stage ?? 'Also playing'))].filter((st) => rest.some((a) => (a.stage ?? 'Also playing') === st));
  const indexOf = (a: Act) => listed.indexOf(a);

  return (
    <View style={styles.root}>
      <Ambient />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: insets.bottom + 32, gap: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title={teams ? 'Teams' : 'Lineup'} onBack={() => navigation.goBack()} />
        <View style={{ gap: 4, paddingHorizontal: 4 }}>
          <T weight="extrabold" size={24} style={{ letterSpacing: -0.5 }}>
            {event.title}
          </T>
          <T size={14} color={colors.textMuted}>
            {event.dateLabel} · {event.time} · {event.venue}
          </T>
        </View>

        {teams ? (
          <View style={styles.versus}>
            {headliners.map((a, i) => (
              <React.Fragment key={a.name}>
                {i > 0 && (
                  <T weight="extrabold" size={18} color={colors.textDim}>
                    VS
                  </T>
                )}
                <View style={{ alignItems: 'center', gap: 8, flex: 1 }}>
                  <Avatar act={a} i={i} size={72} />
                  <T weight="bold" size={15} style={{ textAlign: 'center' }}>
                    {a.name}
                  </T>
                  <T size={12} color={colors.textMuted}>
                    {a.role}
                  </T>
                </View>
              </React.Fragment>
            ))}
          </View>
        ) : (
          <>
            <SectionLabel>Headliners</SectionLabel>
            <View style={styles.headliners}>
              {headliners.map((a) => (
                <View key={a.name} style={styles.headliner}>
                  <Avatar act={a} i={indexOf(a)} size={64} />
                  <T weight="bold" size={14} style={{ textAlign: 'center' }} numberOfLines={2}>
                    {a.name}
                  </T>
                  <T size={12} color={colors.textMuted} style={{ textAlign: 'center' }}>
                    {a.time}
                    {a.stage ? ` · ${a.stage}` : ''}
                  </T>
                </View>
              ))}
            </View>
            {stages.map((stage) => (
              <View key={stage} style={{ gap: 14 }}>
                <SectionLabel>{stages.length === 1 && stage === 'Also playing' ? 'Also on the bill' : stage}</SectionLabel>
                <ListGroup>
                  {rest
                    .filter((a) => (a.stage ?? 'Also playing') === stage)
                    .map((a) => (
                      <View key={a.name} style={styles.row}>
                        <Avatar act={a} i={indexOf(a)} size={40} />
                        <View style={{ flex: 1, gap: 2 }}>
                          <T weight="semibold" size={15}>
                            {a.name}
                          </T>
                          <T size={12} color={colors.textDim}>
                            {a.role}
                          </T>
                        </View>
                        <T size={13} color={colors.textMuted}>
                          {a.time}
                        </T>
                      </View>
                    ))}
                </ListGroup>
              </View>
            ))}
          </>
        )}

        <T size={12} color={colors.textDim} style={{ textAlign: 'center', paddingHorizontal: 12 }}>
          {teams ? `Kick-off is at ${event.time.split(' –')[0]}, venue time.` : 'Set times are in the venue’s local time and can change on the day.'}
        </T>
      </ScrollView>
    </View>
  );
}

function Avatar({ act, i, size }: { act: Act; i: number; size: number }) {
  return (
    <LinearGradient
      colors={AVATAR_GRADIENTS[i % AVATAR_GRADIENTS.length]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center' }}
    >
      <T weight="extrabold" size={Math.round(size * 0.32)}>
        {act.initials}
      </T>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  headliners: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  headliner: {
    flexGrow: 1,
    flexBasis: '30%',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  versus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 24,
    paddingHorizontal: 12,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 16 },
});
