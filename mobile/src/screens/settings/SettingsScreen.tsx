import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import * as Location from 'expo-location';
import * as StoreReview from 'expo-store-review';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Ambient,
  Avatar,
  Glass,
  GradientSwitch,
  ListGroup,
  ListRow,
  ScreenHeader,
  SectionLabel,
  T,
} from '../../components/ui';
import { initialsOf, useAccount } from '../../context/AccountContext';
import { useApp, type Prefs } from '../../context/AppContext';
import { confirm, notice } from '../../lib/device';
import { requestDataExport } from '../../lib/api';
import { CURRENCIES, LANGUAGES, cityName, optionLabel } from '../../data/options';
import { openLegal } from '../../lib/legal';
import { biometricLabel, canUseBiometrics, unlockWithBiometrics } from '../../lib/biometrics';
import { ensureNotificationPermission, notificationsSupported } from '../../lib/notifications';
import { ACCENTS, colors, gradients, type AccentId } from '../../theme';
import type { RootProps } from '../../navigation/types';

// Swatches show each accent's brand gradient; the choice recolours buttons, chips and switches app-wide.
const ACCENT_CHOICES = (Object.keys(ACCENTS) as AccentId[]).map((id) => ({ id, label: ACCENTS[id].label, colors: ACCENTS[id].brand }));

export default function SettingsScreen({ navigation }: RootProps<'Settings'>) {
  const insets = useSafeAreaInsets();
  const { prefs, setPref } = useApp();
  const accent = prefs.accent;
  const { endSession, profile } = useAccount();

  type Toggle = { [K in keyof Prefs]: Prefs[K] extends boolean ? K : never }[keyof Prefs];

  // Switching off is always allowed. Switching on asks for the OS permission first
  // and only flips the switch if it's granted.
  const toggle = async (key: Toggle, on: boolean) => {
    if (!on) {
      setPref(key, false);
      return;
    }
    try {
      if (key === 'faceId') {
        const check = await canUseBiometrics();
        if (!check.ok) return notice('App lock isn’t available', check.reason);
        if (await unlockWithBiometrics(`Turn on ${biometricLabel} unlock`)) setPref('faceId', true);
        return;
      }
      if (key === 'push' || key === 'reminders' || key === 'presales') {
        if (!notificationsSupported) return notice('Notifications work in the Muno app on your phone.');
        if (!(await ensureNotificationPermission()))
          return notice('Notifications are off for Muno', 'Turn them on in your phone’s Settings, then try again.');
        setPref(key, true);
        return;
      }
      if (key === 'location') {
        const perm = await Location.requestForegroundPermissionsAsync();
        if (!perm.granted) return notice('Location is off for Muno', 'Turn it on in your phone’s Settings to see events near you.');
        setPref('location', true);
        return;
      }
      setPref(key, true);
    } catch {
      notice('Something went wrong', 'Please try again.');
    }
  };
  const sw = (k: Toggle, label: string) => <GradientSwitch value={prefs[k]} onChange={(v) => toggle(k, v)} label={label} />;

  const rate = async () => {
    if (Platform.OS !== 'web' && (await StoreReview.isAvailableAsync().catch(() => false))) {
      await StoreReview.requestReview().catch(() => {});
    } else {
      notice('Thanks for wanting to rate Muno!', 'Ratings open once Muno is in the App Store and Google Play.');
    }
  };

  const [exporting, setExporting] = useState(false);
  const downloadData = async () => {
    if (exporting) return;
    const ok = await confirm(
      'Download your data?',
      `We’ll put together a file with your profile, orders, tickets and settings, and email a download link to ${profile.email}. It can take up to 24 hours.`,
      'Send link',
    );
    if (!ok) return;
    setExporting(true);
    try {
      await requestDataExport(profile.email);
      notice('Request received', `We’ll email ${profile.email} when your file is ready.`);
    } catch {
      notice('Couldn’t request your data', 'Check your connection and try again.');
    } finally {
      setExporting(false);
    }
  };

  const logOut = () => {
    endSession();
    navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
  };

  return (
    <View style={styles.root}>
      <Ambient />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: insets.bottom + 40, gap: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="Settings" onBack={() => navigation.goBack()} />

        <Pressable onPress={() => navigation.navigate('EditProfile')} accessibilityRole="button">
          <Glass style={styles.account}>
            <Avatar initials={initialsOf(profile.name)} uri={profile.photoUri} size={56} />
            <View style={{ flex: 1, gap: 2 }}>
              <T weight="bold" size={17}>
                {profile.name}
              </T>
              <T size={13} color={colors.textMuted}>
                {profile.email}
              </T>
            </View>
            <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.45)" />
          </Glass>
        </Pressable>

        <SectionLabel>Account</SectionLabel>
        <ListGroup>
          <ListRow icon="person-outline" iconColors={gradients.violet} label="Personal info" onPress={() => navigation.navigate('EditProfile')} />
          <ListRow icon="card-outline" iconColors={gradients.mint} label="Payment methods" onPress={() => navigation.navigate('PaymentMethods')} />
          <ListRow icon="key-outline" iconColors={gradients.amber} label="Password" onPress={() => navigation.navigate('ChangePassword')} />
          <ListRow icon="scan-outline" iconColors={gradients.cool} label={`Unlock with ${biometricLabel}`} sub="Ask when Muno opens" right={sw('faceId', `Unlock with ${biometricLabel}`)} />
        </ListGroup>

        <SectionLabel>Notifications</SectionLabel>
        <ListGroup>
          <ListRow icon="notifications-outline" iconColors={gradients.warm} label="Push notifications" right={sw('push', 'Push notifications')} />
          <ListRow icon="alarm-outline" iconColors={gradients.cool} label="Event reminders" sub="1 day and 2 hours before" right={sw('reminders', 'Event reminders')} />
          <ListRow icon="flash-outline" iconColors={gradients.gold} label="Presales & price drops" right={sw('presales', 'Presales and price drops')} />
          <ListRow icon="mail-outline" iconColors={gradients.violet} label="Email newsletter" right={sw('email', 'Email newsletter')} />
        </ListGroup>

        <SectionLabel>Appearance</SectionLabel>
        <Glass style={styles.accentCard}>
          <T weight="semibold" size={15}>
            Accent gradient
          </T>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {ACCENT_CHOICES.map((a) => {
              const on = a.id === accent;
              return (
                <Pressable
                  key={a.id}
                  onPress={() => setPref('accent', a.id)}
                  accessibilityRole="radio"
                  aria-checked={on}
                  accessibilityLabel={`${a.label} accent`}
                  style={{ alignItems: 'center', gap: 8 }}
                >
                  <View style={[styles.swatchRing, on && { borderColor: '#fff' }]}>
                    <LinearGradient colors={a.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.swatch}>
                      {on && <Ionicons name="checkmark" size={20} color="#fff" />}
                    </LinearGradient>
                  </View>
                  <T weight={on ? 'bold' : 'medium'} size={12} color={on ? '#fff' : colors.textMuted}>
                    {a.label}
                  </T>
                </Pressable>
              );
            })}
          </View>
        </Glass>
        <ListGroup>
          <ListRow icon="globe-outline" iconColors={gradients.cool} label="Language" value={optionLabel(LANGUAGES, prefs.language)} onPress={() => navigation.navigate('Picker', { kind: 'language' })} />
          <ListRow icon="cash-outline" iconColors={gradients.mint} label="Currency" value={CURRENCIES.find((c) => c.id === prefs.currency)?.sub ?? prefs.currency} onPress={() => navigation.navigate('Picker', { kind: 'currency' })} />
          <ListRow icon="location-outline" iconColors={gradients.warm} label="Home city" value={cityName(profile.city)} onPress={() => navigation.navigate('Picker', { kind: 'city' })} />
        </ListGroup>

        <SectionLabel>Privacy</SectionLabel>
        <ListGroup>
          <ListRow icon="navigate-outline" iconColors={gradients.violet} label="Location services" sub="For events near you" right={sw('location', 'Location services')} />
          <ListRow icon="sparkles-outline" iconColors={gradients.brand} label="Personalised picks" right={sw('personalised', 'Personalised picks')} />
          <ListRow icon="download-outline" iconColors={gradients.amber} label="Download my data" sub="We’ll email you a link" value={exporting ? 'Requesting…' : undefined} onPress={downloadData} />
        </ListGroup>

        <SectionLabel>Support</SectionLabel>
        <ListGroup>
          <ListRow icon="help-circle-outline" iconColors={gradients.amber} label="Help centre" onPress={() => navigation.navigate('Help')} />
          <ListRow icon="star-outline" iconColors={gradients.gold} label="Rate Muno" onPress={rate} />
          <ListRow icon="document-text-outline" iconColors={gradients.violet} label="Terms of service" onPress={() => openLegal(navigation, 'terms')} />
          <ListRow icon="shield-checkmark-outline" iconColors={gradients.mint} label="Privacy policy" onPress={() => openLegal(navigation, 'privacy')} />
        </ListGroup>

        <ListGroup>
          <ListRow label="Log out" danger onPress={logOut} right={<Ionicons name="log-out-outline" size={20} color="#FF8FB0" />} />
          <ListRow label="Delete account" danger onPress={() => navigation.navigate('DeleteAccount')} right={<Ionicons name="trash-outline" size={20} color="#FF8FB0" />} />
        </ListGroup>

        <T size={12} color={colors.textDim} style={{ textAlign: 'center' }}>
          Muno 1.0.0 · Made for nights out
        </T>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  account: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 24 },
  accentCard: { padding: 16, gap: 16, borderRadius: 24 },
  swatchRing: { padding: 3, borderRadius: 22, borderWidth: 2, borderColor: 'transparent' },
  swatch: { width: 50, height: 50, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
