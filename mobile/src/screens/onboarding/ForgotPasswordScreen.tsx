import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Field, GlassButton, Glow, GradientButton, ScreenHeader, T } from '../../components/ui';
import { ApiError, requestPasswordReset } from '../../lib/api';
import { isEmail } from '../../lib/validate';
import { colors, gradients } from '../../theme';
import type { RootProps } from '../../navigation/types';

/** Email entry → "check your inbox". */
export default function ForgotPasswordScreen({ navigation, route }: RootProps<'ForgotPassword'>) {
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const send = async () => {
    if (!isEmail(email)) {
      setError(email.trim() ? 'That email doesn’t look right.' : 'Enter the email you signed up with.');
      return;
    }
    setBusy(true);
    try {
      await requestPasswordReset(email);
      setSent(true);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Couldn’t reach Muno. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Glow color="#7C5CFF" size={480} opacity={0.6} style={{ left: -40, top: -260 }} />
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 4, paddingHorizontal: 24, paddingBottom: insets.bottom + 24, gap: 28 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="" onBack={() => navigation.goBack()} />

        <View style={{ gap: 16 }}>
          <LinearGradient colors={sent ? gradients.mint : gradients.violet} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.icon}>
            <Ionicons name={sent ? 'mail-open-outline' : 'key-outline'} size={30} color="#fff" />
          </LinearGradient>
          <T weight="extrabold" size={30} style={{ letterSpacing: -0.8 }} accessibilityRole="header">
            {sent ? 'Check your inbox' : 'Reset your password'}
          </T>
          <T size={15} color={colors.textMuted} style={{ lineHeight: 22 }}>
            {sent
              ? `If an account exists for ${email.trim()}, you’ll get a link to choose a new password. It expires in 30 minutes.`
              : 'Enter the email you use for Muno and we’ll send you a reset link.'}
          </T>
        </View>

        {sent ? (
          <View style={{ gap: 12 }}>
            <GradientButton label="Back to sign in" onPress={() => navigation.goBack()} />
            <GlassButton
              label="Use a different email"
              onPress={() => {
                setSent(false);
                setEmail('');
              }}
            />
          </View>
        ) : (
          <View style={{ gap: 20 }}>
            <Field
              label="Email"
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              autoFocus
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                setError(null);
              }}
              onSubmitEditing={send}
              error={error}
            />
            <GradientButton label="Send reset link" onPress={send} loading={busy} />
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  icon: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
