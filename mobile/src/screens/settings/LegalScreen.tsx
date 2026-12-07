import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, ScreenHeader, T } from '../../components/ui';
import { colors, radius } from '../../theme';
import type { RootProps } from '../../navigation/types';

// Placeholder outlines. Replace with your real documents, or set LEGAL_URLS in src/config.ts
// to open hosted pages instead of this screen.
const DOCS = {
  terms: {
    title: 'Terms of service',
    sections: [
      ['Using Muno', 'Who can use the app, account rules, and what you agree to when you sign up.'],
      ['Buying tickets', 'Prices, fees, holds, payment, and when a purchase is final.'],
      ['Refunds and cancellations', 'What happens when an event is cancelled, moved or you can’t go.'],
      ['Transfers', 'How ticket transfers work and the limits on resale.'],
      ['Points and membership', 'How points are earned, when they expire, and what tiers include.'],
      ['Ending your account', 'How you or Muno can close an account, and what happens to tickets.'],
    ],
  },
  privacy: {
    title: 'Privacy policy',
    sections: [
      ['What we collect', 'Account details, orders, device info, and location if you turn it on.'],
      ['How we use it', 'Running your account, sending tickets and reminders, and personalised picks if enabled.'],
      ['Who we share it with', 'Event organisers for entry, payment partners for checkout, and nobody else without your say-so.'],
      ['Payments', 'Card details are handled by our payment partner; Muno keeps only the last 4 digits.'],
      ['Your choices', 'Turn off personalisation, location and notifications in Settings, download your data, or delete your account.'],
      ['Contact', 'How to reach the privacy team with questions or requests.'],
    ],
  },
} as const;

export default function LegalScreen({ navigation, route }: RootProps<'Legal'>) {
  const insets = useSafeAreaInsets();
  const doc = DOCS[route.params.doc];

  return (
    <View style={styles.root}>
      <Ambient />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: insets.bottom + 32, gap: 18 }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title={doc.title} onBack={() => navigation.goBack()} />
        <View style={styles.draft}>
          <Ionicons name="construct-outline" size={18} color={colors.peach} />
          <T size={13} color={colors.textMuted} style={{ flex: 1 }}>
            Draft outline. The full {doc.title.toLowerCase()} will be published before launch.
          </T>
        </View>
        {doc.sections.map(([h, body], i) => (
          <View key={h} style={{ gap: 6 }}>
            <T weight="bold" size={16} accessibilityRole="header">
              {i + 1}. {h}
            </T>
            <T size={14} color="rgba(255,255,255,0.72)" style={{ lineHeight: 21 }}>
              {body}
            </T>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  draft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,179,138,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,179,138,0.3)',
  },
});
