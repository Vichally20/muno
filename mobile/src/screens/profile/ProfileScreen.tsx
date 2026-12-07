import React from 'react';
import { useAccent } from '../../context/useAccent';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, Glass, Glow, IconButton, ListGroup, ListRow, T } from '../../components/ui';
import { QRCode, ticketPayload } from '../../components/QRCode';
import { countdownLabel, getEvent } from '../../data/events';
import { tierFor } from '../../lib/membership';
import { initialsOf, useAccount } from '../../context/AccountContext';
import { useApp } from '../../context/AppContext';
import { colors, gradients, shadow } from '../../theme';
import { TAB_BAR_SPACE } from '../../navigation/GlassTabBar';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList, TabProps } from '../../navigation/types';

/** '#5B3FF6' → 'rgba(91,63,246,a)' */
const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

export default function ProfileScreen({ navigation }: TabProps<'Profile'>) {
  const accent = useAccent();
  const insets = useSafeAreaInsets();
  const { saved, unreadCount } = useApp();
  const { upcoming, points, endSession, profile } = useAccount();
  const next = upcoming[0];
  const nextEvent = next && getEvent(next.eventId);
  const { tier, next: nextTier, toNext, progress } = tierFor(points);

  // Reset the root stack (the tabs' parent) so "back" can't return to a signed-in screen.
  const logOut = () => {
    endSession();
    navigation.getParent<NativeStackNavigationProp<RootStackParamList>>()?.reset({ index: 0, routes: [{ name: 'Auth' }] });
  };

  const stats = [
    { value: '24', label: 'Attended', onPress: () => navigation.navigate('MyTickets', { tab: 'past' }) },
    { value: String(upcoming.length), label: 'Upcoming', onPress: () => navigation.navigate('MyTickets') },
    { value: String(saved.size), label: 'Saved', onPress: () => navigation.navigate('Saved') },
  ];

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[alpha(accent.primary[0], 0.55), alpha(accent.primary[accent.primary.length - 1], 0.4), 'rgba(7,7,13,0)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.6, y: 1 }}
        style={styles.topWash}
      />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: TAB_BAR_SPACE, gap: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <T weight="extrabold" size={26} style={{ letterSpacing: -0.6 }} accessibilityRole="header">
            Profile
          </T>
          <IconButton name="settings-outline" label="Settings" onPress={() => navigation.navigate('Settings')} />
        </View>

        <View style={styles.identity}>
          <Avatar initials={initialsOf(profile.name)} uri={profile.photoUri} size={84} />
          <View style={{ gap: 4, flex: 1 }}>
            <T weight="extrabold" size={22}>
              {profile.name}
            </T>
            <T size={14} color="rgba(255,255,255,0.7)">
              @{profile.handle} · {profile.city.split(',')[0]}
            </T>
            <Pressable onPress={() => navigation.navigate('EditProfile')} accessibilityRole="button" style={styles.editBtn}>
              <Ionicons name="create-outline" size={14} color="#fff" />
              <T weight="bold" size={13}>
                Edit profile
              </T>
            </Pressable>
          </View>
        </View>

        {/* Membership */}
        <Pressable onPress={() => navigation.navigate('Membership')} accessibilityRole="button" accessibilityLabel={`${tier.name} member, ${points} points. Open membership`}>
        <Glass style={styles.member}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <LinearGradient colors={tier.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.badge}>
              <Ionicons name="star" size={11} color="#1A1022" />
              <T weight="extrabold" size={11} color="#1A1022" style={{ letterSpacing: 0.4 }}>
                {tier.name.toUpperCase()} MEMBER
              </T>
            </LinearGradient>
            <T weight="bold" size={14}>
              {points.toLocaleString()} pts
            </T>
          </View>
          <View style={styles.bar}>
            <LinearGradient colors={gradients.gold} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ width: `${progress * 100}%`, height: '100%', borderRadius: 4 }} />
          </View>
          <T size={12} color={colors.textMuted}>
            {nextTier ? `${toNext.toLocaleString()} points to ${nextTier.name} — ${nextTier.perks[0].text.toLowerCase()}` : 'Top tier unlocked'}
          </T>
        </Glass>
        </Pressable>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          {stats.map((s) => (
            <Pressable key={s.label} onPress={s.onPress} accessibilityRole="button" accessibilityLabel={`${s.value} ${s.label}`} style={{ flex: 1 }}>
              <Glass style={styles.stat}>
                <T weight="extrabold" size={22}>
                  {s.value}
                </T>
                <T size={12} color="rgba(255,255,255,0.65)">
                  {s.label}
                </T>
              </Glass>
            </Pressable>
          ))}
        </View>

        {next && nextEvent && (
          <Pressable
            onPress={() => navigation.navigate('Ticket', { ticketId: next.id })}
            accessibilityRole="button"
            accessibilityLabel={`Next up: ${nextEvent.title}. Open ticket`}
            style={[{ borderRadius: 26 }, shadow('#9B3BEA', 0.35, 24, 18)]}
          >
            <LinearGradient colors={accent.primary} start={{ x: 0, y: 0.2 }} end={{ x: 1, y: 0.8 }} style={styles.nextUp}>
              <Glow color="#FFFFFF" size={200} opacity={0.35} style={{ right: -70, top: -90 }} />
              <View style={{ flex: 1, gap: 4 }}>
                <T weight="bold" size={12} color="rgba(255,255,255,0.88)" style={{ letterSpacing: 0.5 }}>
                  NEXT UP · {countdownLabel(nextEvent).toUpperCase()}
                </T>
                <T weight="extrabold" size={18}>
                  {nextEvent.title}
                </T>
                <T size={13} color="rgba(255,255,255,0.88)">
                  {next.qty} × {next.tier} · Gate {next.gate}
                </T>
              </View>
              <View style={styles.qr}>
                <QRCode value={ticketPayload(next)} size={58} />
              </View>
            </LinearGradient>
          </Pressable>
        )}

        <ListGroup>
          <ListRow icon="ticket-outline" iconColors={gradients.violet} label="My tickets" value={`${upcoming.length}`} onPress={() => navigation.navigate('MyTickets')} />
          <ListRow icon="heart-outline" iconColors={gradients.warm} label="Saved events" value={`${saved.size}`} onPress={() => navigation.navigate('Saved')} />
          <ListRow icon="card-outline" iconColors={gradients.mint} label="Payment methods" onPress={() => navigation.navigate('PaymentMethods')} />
          <ListRow
            icon="notifications-outline"
            iconColors={gradients.cool}
            label="Notifications"
            value={unreadCount ? `${unreadCount} new` : undefined}
            onPress={() => navigation.navigate('Notifications')}
          />
          <ListRow icon="help-circle-outline" iconColors={gradients.amber} label="Help & support" onPress={() => navigation.navigate('Help')} />
        </ListGroup>

        <Pressable onPress={logOut} style={styles.logout} accessibilityRole="button">
          <Ionicons name="log-out-outline" size={18} color="#FF8FB0" />
          <T weight="bold" size={15} color="#FF8FB0">
            Log out
          </T>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  topWash: { position: 'absolute', left: 0, right: 0, top: 0, height: 300 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  editBtn: {
    alignSelf: 'flex-start',
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  member: { padding: 16, gap: 12, borderRadius: 22 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 5, paddingHorizontal: 10, borderRadius: 10 },
  bar: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' },
  stat: { paddingVertical: 14, alignItems: 'center', gap: 2 },
  nextUp: { borderRadius: 26, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 16, overflow: 'hidden' },
  qr: { padding: 7, borderRadius: 14, backgroundColor: '#fff' },
  logout: {
    height: 54,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,92,138,0.4)',
    backgroundColor: 'rgba(255,92,138,0.08)',
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
