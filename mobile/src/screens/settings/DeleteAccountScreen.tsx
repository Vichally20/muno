import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, Field, GradientButton, ScreenHeader, T } from '../../components/ui';
import { useAccount } from '../../context/AccountContext';
import { tierFor } from '../../lib/membership';
import { useApp } from '../../context/AppContext';
import { useCart } from '../../context/CartContext';
import { ApiError, deleteAccount } from '../../lib/api';
import { colors, radius } from '../../theme';
import type { RootProps } from '../../navigation/types';

const CONFIRM_WORD = 'DELETE';

/** Explains what's lost, asks the user to type DELETE, then deletes and signs out. */
export default function DeleteAccountScreen({ navigation }: RootProps<'DeleteAccount'>) {
  const insets = useSafeAreaInsets();
  const { upcoming, points, wipeDevice } = useAccount();
  const { resetApp } = useApp();
  const cart = useCart();
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const armed = typed.trim().toUpperCase() === CONFIRM_WORD;

  const remove = async () => {
    if (!armed) return;
    setBusy(true);
    try {
      await deleteAccount();
      await wipeDevice();
      resetApp();
      cart.clear();
      navigation.reset({ index: 0, routes: [{ name: 'Onboarding' }] });
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Couldn’t reach Muno. Try again.');
      setBusy(false);
    }
  };

  const losses = [
    upcoming.length > 0 ? `${upcoming.length} upcoming ticket${upcoming.length === 1 ? '' : 's'} — transfer them first if friends are going` : null,
    `${points.toLocaleString()} points and your ${tierFor(points).tier.name} status`,
    'Saved events, payment methods and order history',
  ].filter(Boolean) as string[];

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Ambient />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: insets.bottom + 32, gap: 22 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="Delete account" onBack={busy ? undefined : () => navigation.goBack()} />

        <View style={styles.warn}>
          <Ionicons name="warning" size={22} color={colors.pink} />
          <T weight="bold" size={15} color="#FFD1DE" style={{ flex: 1 }}>
            This permanently deletes your Muno account. It can’t be undone.
          </T>
        </View>

        <View style={{ gap: 10 }}>
          <T weight="bold" size={15}>
            You’ll lose
          </T>
          {losses.map((l) => (
            <View key={l} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
              <Ionicons name="close-circle" size={18} color={colors.pink} style={{ marginTop: 1 }} />
              <T size={14} color={colors.textMuted} style={{ flex: 1, lineHeight: 20 }}>
                {l}
              </T>
            </View>
          ))}
        </View>

        <Field
          label={`Type ${CONFIRM_WORD} to confirm`}
          value={typed}
          onChangeText={(t) => {
            setTyped(t);
            setError(null);
          }}
          autoCapitalize="characters"
          autoCorrect={false}
          placeholder={CONFIRM_WORD}
          error={error}
        />

        <GradientButton
          label="Delete my account"
          iconLeft="trash-outline"
          colorsOverride={['#B91C1C', '#E11D48']}
          disabled={!armed}
          loading={busy}
          onPress={remove}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  warn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,92,138,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,92,138,0.45)',
  },
});
