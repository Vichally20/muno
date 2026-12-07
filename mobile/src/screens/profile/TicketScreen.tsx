import React, { useEffect } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import * as Brightness from 'expo-brightness';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GlassButton, Glow, IconButton, T } from '../../components/ui';
import { Poster } from '../../components/Poster';
import { QRCode, ticketPayload } from '../../components/QRCode';
import { getEvent } from '../../data/events';
import { isPastTicket, useAccount } from '../../context/AccountContext';
import { openDirections } from '../../lib/device';
import { colors, gradients, radius, shadow } from '../../theme';
import type { RootProps } from '../../navigation/types';
import { shareText, eventUrl } from '../../lib/share';

/**
 * Screen brightness to full while a pass is open, so gate scanners read the QR,
 * then back to what it was. App-level only; needs no permission.
 */
function useFullBrightness(active: boolean) {
  useEffect(() => {
    if (!active || Platform.OS === 'web') return;
    let previous: number | null = null;
    let alive = true;
    Brightness.getBrightnessAsync()
      .then((b) => {
        previous = b;
        if (alive) return Brightness.setBrightnessAsync(1);
      })
      .catch(() => {});
    return () => {
      alive = false;
      if (previous !== null) Brightness.setBrightnessAsync(previous).catch(() => {});
    };
  }, [active]);
}

/** Full-screen entry pass with QR code. */
export default function TicketScreen({ navigation, route }: RootProps<'Ticket'>) {
  const insets = useSafeAreaInsets();
  const { getTicket, ratings } = useAccount();
  const ticket = getTicket(route.params.ticketId);
  const event = ticket && getEvent(ticket.eventId);
  const past = !ticket || isPastTicket(ticket);
  const rating = ticket ? ratings[ticket.id] : undefined;
  useFullBrightness(!past);
  if (!ticket || !event) return null;

  const details = [
    { label: 'Gate', value: ticket.gate },
    { label: 'Section', value: ticket.section },
    { label: 'Row', value: ticket.row },
    { label: 'Seat', value: ticket.seat },
  ];

  return (
    <View style={styles.root}>
      <Glow color={event.poster.glow} size={520} opacity={0.35} style={{ left: -120, top: -160 }} />
      <Glow color="#7C5CFF" size={420} opacity={0.4} style={{ right: -180, bottom: 40 }} />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: insets.bottom + 28, gap: 18 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <IconButton name="chevron-down" label="Close" onPress={() => navigation.goBack()} />
          <T weight="bold" size={17}>
            {past ? 'Past ticket' : 'Your pass'}
          </T>
          <IconButton
            name="share-outline"
            label="Share"
            onPress={() => shareText(`I’m going to ${event.title} — ${event.dateLabel} at ${event.venue}`, eventUrl(event))}
          />
        </View>

        <View style={[{ borderRadius: 30 }, shadow('#6B2A9C', 0.5, 30, 22)]}>
          <View style={styles.pass}>
            <Poster poster={event.poster} style={styles.passTop} glowSize={260}>
              <LinearGradient colors={['rgba(7,7,13,0)', 'rgba(7,7,13,0.75)']} style={styles.passTopFoot}>
                <View style={styles.admit}>
                  <T weight="extrabold" size={11} style={{ letterSpacing: 0.8 }}>
                    ADMIT {ticket.qty === 1 ? 'ONE' : ticket.qty === 2 ? 'TWO' : ticket.qty} · {ticket.tier.toUpperCase()}
                  </T>
                </View>
                <T weight="extrabold" size={24} style={{ letterSpacing: -0.5 }}>
                  {event.title}
                </T>
                <T size={13} color="rgba(255,255,255,0.85)">
                  {event.dateLabel} · {event.time.split(' –')[0]} · {event.venue}
                </T>
              </LinearGradient>
            </Poster>

            <View style={styles.grid}>
              {details.map((d) => (
                <View key={d.label} style={{ flex: 1, gap: 2 }}>
                  <T size={11} color="#6B6880" style={{ letterSpacing: 0.6 }}>
                    {d.label.toUpperCase()}
                  </T>
                  <T weight="extrabold" size={17} color={colors.ink}>
                    {d.value}
                  </T>
                </View>
              ))}
            </View>

            <View style={styles.perf}>
              <View style={[styles.notch, { left: -15 }]} />
              <View style={styles.dash} />
              <View style={[styles.notch, { right: -15 }]} />
            </View>

            <View style={{ alignItems: 'center', gap: 10, paddingBottom: 22 }}>
              <View style={{ opacity: past ? 0.25 : 1 }}>
                <QRCode value={ticketPayload(ticket)} size={196} />
              </View>
              <T weight="bold" size={13} color="#6B6880" style={{ letterSpacing: 1 }}>
                {ticket.order}
              </T>
              {past && (
                <View style={styles.usedPill}>
                  <T weight="extrabold" size={12} color="#fff">
                    SCANNED · {event.dateLabel.toUpperCase()}
                  </T>
                </View>
              )}
            </View>
          </View>
        </View>

        {!past ? (
          <>
            <View style={styles.hint}>
              <Ionicons name="sunny-outline" size={18} color={colors.peach} />
              <T size={13} color={colors.textMuted} style={{ flex: 1 }}>
                {Platform.OS === 'web'
                  ? 'Turn your brightness up at the gate. Doors open 30 min before start.'
                  : 'We’ve turned your brightness up for scanning. Doors open 30 min before start.'}
              </T>
            </View>
            <Pressable style={styles.wallet} accessibilityRole="button">
              <Ionicons name="wallet" size={20} color="#fff" />
              <T weight="bold" size={16}>
                Add to Apple Wallet
              </T>
            </Pressable>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <GlassButton
                label="Transfer"
                icon="paper-plane-outline"
                style={{ flex: 1 }}
                onPress={() => navigation.navigate('TransferTicket', { ticketId: ticket.id })}
              />
              <GlassButton label="Directions" icon="navigate-outline" style={{ flex: 1 }} onPress={() => openDirections(event)} />
            </View>
          </>
        ) : (
          <Pressable style={styles.rate} accessibilityRole="button" onPress={() => navigation.navigate('RateEvent', { ticketId: ticket.id })}>
            <LinearGradient colors={gradients.gold} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
            <Ionicons name="star" size={18} color="#1A1022" />
            <T weight="bold" size={16} color="#1A1022">
              {rating ? `You rated it ${rating.stars}/5 · Edit` : 'Rate this event'}
            </T>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 52 },
  pass: { borderRadius: 30, backgroundColor: '#FBFAFF', overflow: 'hidden' },
  passTop: { height: 190 },
  passTopFoot: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 18, paddingTop: 40, gap: 4 },
  admit: {
    alignSelf: 'flex-start',
    marginBottom: 6,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 9,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  grid: { flexDirection: 'row', paddingHorizontal: 20, paddingTop: 18, paddingBottom: 6, gap: 8 },
  perf: { height: 30, justifyContent: 'center' },
  dash: { marginHorizontal: 22, borderTopWidth: 2, borderStyle: 'dashed', borderColor: '#DAD6E8' },
  notch: { position: 'absolute', width: 30, height: 30, borderRadius: 15, backgroundColor: colors.bg },
  usedPill: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 10, backgroundColor: colors.ink },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,179,138,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,179,138,0.22)',
  },
  wallet: {
    height: 58,
    borderRadius: radius.lg,
    backgroundColor: '#000',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  rate: {
    height: 58,
    borderRadius: radius.lg,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
