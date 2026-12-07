import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, GradientButton, ScreenHeader, Segmented, T } from '../../components/ui';
import { Poster } from '../../components/Poster';
import { countdownLabel, getEvent } from '../../data/events';
import type { Ticket } from '../../data/user';
import { isPastTicket, useAccount } from '../../context/AccountContext';
import { colors, radius } from '../../theme';
import type { RootProps } from '../../navigation/types';

type Tab = 'upcoming' | 'past';

export default function MyTicketsScreen({ navigation, route }: RootProps<'MyTickets'>) {
  const insets = useSafeAreaInsets();
  const { upcoming, past } = useAccount();
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'upcoming');
  const list = tab === 'upcoming' ? upcoming : past;
  const upcomingCount = upcoming.length;

  return (
    <View style={styles.root}>
      <Ambient />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: insets.bottom + 32, gap: 18 }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="My tickets" onBack={() => navigation.goBack()} />
        <Segmented<Tab>
          value={tab}
          onChange={setTab}
          options={[
            { value: 'upcoming', label: 'Upcoming', badge: upcomingCount },
            { value: 'past', label: 'Past' },
          ]}
        />
        {list.map((t) => (
          <TicketStub key={t.id} ticket={t} onPress={() => navigation.navigate('Ticket', { ticketId: t.id })} />
        ))}
        {list.length === 0 && (
          <View style={{ alignItems: 'center', paddingVertical: 48, gap: 10 }}>
            <Ionicons name="ticket-outline" size={36} color={colors.lilac} />
            <T weight="bold" size={17}>
              No tickets yet
            </T>
            <GradientButton label="Find events" onPress={() => navigation.navigate('Main', { screen: 'Explore' })} style={{ alignSelf: 'stretch' }} />
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function TicketStub({ ticket, onPress }: { ticket: Ticket; onPress: () => void }) {
  const event = getEvent(ticket.eventId);
  if (!event) return null;
  const past = isPastTicket(ticket);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${event.title}, ${ticket.qty} × ${ticket.tier}. Open ticket`}
      style={({ pressed }) => [{ transform: [{ scale: pressed ? 0.98 : 1 }], opacity: past ? 0.78 : 1 }]}
    >
      <View style={styles.stub}>
        <Poster poster={event.poster} style={styles.stubTop} glowSize={200}>
          <LinearGradient colors={['rgba(7,7,13,0)', 'rgba(7,7,13,0.7)']} style={styles.stubTopFoot}>
            <View style={{ flex: 1 }}>
              <T weight="bold" size={11} color="rgba(255,255,255,0.85)" style={{ letterSpacing: 0.5 }}>
                {event.dateShort}
              </T>
              <T weight="extrabold" size={19} numberOfLines={1}>
                {event.title}
              </T>
            </View>
            <View style={styles.statusPill}>
              <T weight="extrabold" size={11} color={colors.ink}>
                {past ? 'ATTENDED' : countdownLabel(event).toUpperCase()}
              </T>
            </View>
          </LinearGradient>
        </Poster>

        <View style={styles.perf}>
          <View style={[styles.notch, { left: -13 }]} />
          <View style={styles.dash} />
          <View style={[styles.notch, { right: -13 }]} />
        </View>

        <View style={styles.stubBottom}>
          <Info label="Tickets" value={`${ticket.qty} × ${ticket.tier}`} flex={2} />
          <Info label="Gate" value={ticket.gate} />
          <View style={styles.qrIcon}>
            <Ionicons name={past ? 'star-outline' : 'qr-code'} size={20} color="#fff" />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

function Info({ label, value, flex = 1 }: { label: string; value: string; flex?: number }) {
  return (
    <View style={{ flex, gap: 2 }}>
      <T size={11} color={colors.textDim} style={{ letterSpacing: 0.5 }}>
        {label.toUpperCase()}
      </T>
      <T weight="bold" size={14} numberOfLines={1}>
        {value}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  stub: {
    borderRadius: radius.xl,
    backgroundColor: '#15131F',
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  stubTop: { height: 128 },
  stubTopFoot: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
    paddingTop: 30,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  statusPill: { paddingVertical: 5, paddingHorizontal: 9, borderRadius: 9, backgroundColor: 'rgba(255,255,255,0.92)' },
  perf: { height: 20, justifyContent: 'center' },
  dash: { marginHorizontal: 18, borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.22)' },
  notch: { position: 'absolute', width: 26, height: 26, borderRadius: 13, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.border },
  stubBottom: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingBottom: 16, paddingTop: 2 },
  qrIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(139,108,255,0.22)',
    borderWidth: 1,
    borderColor: 'rgba(139,108,255,0.45)',
  },
});
