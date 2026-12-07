import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, Field, GradientButton, ScreenHeader, T } from '../../components/ui';
import { ApiError, changePassword } from '../../lib/api';
import { MIN_PASSWORD } from '../../lib/validate';
import { colors } from '../../theme';
import type { RootProps } from '../../navigation/types';

type Errors = Partial<Record<'current' | 'next' | 'confirm' | 'form', string>>;

export default function ChangePasswordScreen({ navigation }: RootProps<'ChangePassword'>) {
  const insets = useSafeAreaInsets();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const save = async () => {
    const e: Errors = {};
    if (!current) e.current = 'Enter your current password.';
    if (next.length < MIN_PASSWORD) e.next = `Use at least ${MIN_PASSWORD} characters.`;
    else if (next === current) e.next = 'Pick a password you haven’t used here.';
    if (confirm !== next) e.confirm = 'Passwords don’t match.';
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      await changePassword(current, next);
      setDone(true);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Couldn’t reach Muno. Try again.';
      setErrors(msg.toLowerCase().includes('current') ? { current: msg } : { form: msg });
    } finally {
      setBusy(false);
    }
  };

  const on = (k: keyof Errors, set: (v: string) => void) => (v: string) => {
    set(v);
    if (errors[k] || errors.form) setErrors((p) => ({ ...p, [k]: undefined, form: undefined }));
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Ambient />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: insets.bottom + 32, gap: 22 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="Password" onBack={() => navigation.goBack()} />

        {done ? (
          <View style={{ alignItems: 'center', gap: 14, paddingTop: 40 }}>
            <Ionicons name="checkmark-circle" size={64} color="#34D399" />
            <T weight="extrabold" size={24} accessibilityRole="header">
              Password changed
            </T>
            <T size={15} color={colors.textMuted} style={{ textAlign: 'center' }}>
              Other devices signed in to your account will be asked to sign in again.
            </T>
            <GradientButton label="Done" onPress={() => navigation.goBack()} style={{ alignSelf: 'stretch', marginTop: 12 }} />
          </View>
        ) : (
          <>
            <View style={{ gap: 14 }}>
              <Field label="Current password" secureTextEntry autoComplete="current-password" value={current} onChangeText={on('current', setCurrent)} error={errors.current} />
              <Field
                label="New password"
                secureTextEntry
                autoComplete="new-password"
                value={next}
                onChangeText={on('next', setNext)}
                error={errors.next}
                hint={`At least ${MIN_PASSWORD} characters.`}
              />
              <Field label="Confirm new password" secureTextEntry autoComplete="new-password" value={confirm} onChangeText={on('confirm', setConfirm)} error={errors.confirm} onSubmitEditing={save} />
            </View>
            {errors.form && (
              <T size={14} color={colors.pink} style={{ textAlign: 'center' }}>
                {errors.form}
              </T>
            )}
            <GradientButton label="Change password" iconLeft="key-outline" onPress={save} loading={busy} />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
});
