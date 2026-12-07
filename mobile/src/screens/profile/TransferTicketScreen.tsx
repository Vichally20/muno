import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, Field, GradientButton, ScreenHeader, T } from '../../components/ui';
import { Poster } from '../../components/Poster';
import { getEvent } from '../../data/events';
import { useAccount } from '../../context/AccountContext';
import { ApiError, sendTicket } from '../../lib/api';
import { isEmail } from '../../lib/validate';
import { colors, gradients, radius } from '../../theme';
import type { RootProps } from '../../navigation/types';
import { success } from '../../lib/haptics';

/** Send some or all of a ticket to a friend by email. */
export default function TransferTicketScreen({ navigation, route }: RootProps<'TransferTicket'>) {
  const insets = useSafeAreaInsets();
  const { getTicket, transferTicket, profile } = useAccount();
  // Read once: after a full transfer the ticket is gone, but this screen still shows what was sent.
  const [ticket] = useState(() => getTicket(route.params.ticketId));
  const event = ticket && getEvent(ticket.eventId);
  const [email, setEmail] = useState('');
  const [qty, setQty] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{ to: string; qty: number } | null>(null);

  if (!ticket || !event) return null;

  const send = async () => {
    const to = email.trim().toLowerCase();
    if (!isEmail(to)) {
      setError(to ? 'That email doesn’t look right.' : 'Enter your friend’s email.');
      return;
    }
    if (to === profile.email.toLowerCase()) {
      setError('That’s your own email.');
      return;
    }
    setBusy(true);
    try {
      await sendTicket(ticket.id, to, qty);
      transferTicket(ticket.id, qty);
      success();
      setSent({ to, qty });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Couldn’t send it. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    const left = ticket.qty - sent.qty;
    return (
      <View style={[styles.root, { paddingTop: insets.top + 60, paddingHorizontal: 24, gap: 18 }]}>
        <Ambient />
        <LinearGradient colors={gradients.mint} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.doneIcon}>
          <Ionicons name="paper-plane" size={34} color="#fff" />
        </LinearGradient>
        <T weight="extrabold" size={28} style={{ textAlign: 'center', letterSpacing: -0.6 }} accessibilityRole="header">
          Ticket sent
        </T>
        <T size={15} color={colors.textMuted} style={{ textAlign: 'center', lineHeight: 22 }}>
          {sent.qty} × {ticket.tier} for {event.title} went to {sent.to}. They’ll get an email to claim it.
          {left > 0 ? ` You still have ${left}.` : ''}
        </T>
        <GradientButton label="Done" onPress={() => navigation.popTo('MyTickets')} style={{ marginTop: 8 }} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Ambient />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: insets.bottom + 32, gap: 22 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="Transfer ticket" onBack={busy ? undefined : () => navigation.goBack()} />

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
              You have {ticket.qty} × {ticket.tier}
            </T>
          </View>
        </View>

        <Field
          label="Friend’s email"
          placeholder="friend@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          value={email}
          editable={!busy}
          onChangeText={(t) => {
            setEmail(t);
            setError(null);
          }}
          error={error}
        />

        {ticket.qty > 1 && (
          <View style={styles.qtyRow}>
            <View style={{ flex: 1 }}>
              <T weight="bold" size={15}>
                How many?
              </T>
              <T size={12} color={colors.textMuted}>
                Up to {ticket.qty}
              </T>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fewer tickets"
              onPress={() => setQty((q) => Math.max(1, q - 1))}
              disabled={busy || qty <= 1}
              style={[styles.step, qty <= 1 && { opacity: 0.4 }]}
            >
              <T weight="bold" size={18}>
                −
              </T>
            </Pressable>
            <T weight="extrabold" size={17} style={{ minWidth: 28, textAlign: 'center' }} accessibilityLiveRegion="polite">
              {qty}
            </T>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="More tickets"
              onPress={() => setQty((q) => Math.min(ticket.qty, q + 1))}
              disabled={busy || qty >= ticket.qty}
              style={[styles.step, qty >= ticket.qty && { opacity: 0.4 }]}
            >
              <T weight="bold" size={18}>
                +
              </T>
            </Pressable>
          </View>
        )}

        <View style={styles.note}>
          <Ionicons name="information-circle-outline" size={18} color={colors.lilac} />
          <T size={13} color={colors.textMuted} style={{ flex: 1 }}>
            Transferred tickets leave your account and their QR codes stop working for you. This can’t be undone.
          </T>
        </View>

        <GradientButton label={`Send ${qty} ticket${qty === 1 ? '' : 's'}`} iconLeft="paper-plane" onPress={send} loading={busy} />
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
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  step: { width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  note: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingHorizontal: 4 },
  doneIcon: { width: 84, height: 84, borderRadius: 28, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
});
