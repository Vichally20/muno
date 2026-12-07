import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  LayoutChangeEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Field, Glow, GradientButton, LogoMark, T } from '../../components/ui';
import { useAccount } from '../../context/AccountContext';
import { ApiError, signIn, signUp } from '../../lib/api';
import { isEmail, MIN_PASSWORD } from '../../lib/validate';
import { USER } from '../../data/user';
import { openLegal } from '../../lib/legal';
import { colors, gradients, radius } from '../../theme';
import type { RootProps } from '../../navigation/types';

type Mode = 'in' | 'up';
type Errors = Partial<Record<'name' | 'email' | 'password' | 'form', string>>;

export default function AuthScreen({ navigation }: RootProps<'Auth'>) {
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState<Mode>('in');
  const [segW, setSegW] = useState(0);
  const slide = useRef(new Animated.Value(0)).current;
  const isIn = mode === 'in';

  useEffect(() => {
    Animated.spring(slide, { toValue: isIn ? 0 : 1, friction: 8, tension: 80, useNativeDriver: true }).start();
  }, [isIn, slide]);

  const { startSession } = useAccount();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  const enter = () => navigation.reset({ index: 0, routes: [{ name: 'Main', params: { screen: 'Home' } }] });

  const switchMode = (m: Mode) => {
    setMode(m);
    setErrors({});
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (!isIn && !name.trim()) e.name = 'Enter your name.';
    if (!email.trim()) e.email = 'Enter your email.';
    else if (!isEmail(email)) e.email = 'That email doesn’t look right.';
    if (!password) e.password = 'Enter your password.';
    else if (!isIn && password.length < MIN_PASSWORD) e.password = `Use at least ${MIN_PASSWORD} characters.`;
    return e;
  };

  const submit = async () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      const session = isIn ? await signIn(email, password) : await signUp(name, email, password);
      await startSession(session);
      enter();
    } catch (err) {
      setErrors({ form: err instanceof ApiError ? err.message : 'Couldn’t reach Muno. Check your connection and try again.' });
      setBusy(false);
    }
  };

  // Placeholder until Apple / Google sign-in is wired up (expo-apple-authentication, expo-auth-session):
  // signs in to the demo account so the rest of the app can be tried.
  const demoSocial = async () => {
    await startSession({ token: 'demo', email: USER.email, name: USER.name });
    enter();
  };

  const field = (k: 'name' | 'email' | 'password', set: (v: string) => void) => (v: string) => {
    set(v);
    if (errors[k] || errors.form) setErrors((p) => ({ ...p, [k]: undefined, form: undefined }));
  };
  const onSegLayout = (e: LayoutChangeEvent) => setSegW((e.nativeEvent.layout.width - 8) / 2);

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Glow color="#7C5CFF" size={480} opacity={0.7} style={{ left: -40, top: -260 }} />
      <Glow color="#FF5C8A" size={320} opacity={0.35} style={{ right: -120, top: -120 }} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ gap: 18 }}>
          <LogoMark size={52} />
          <View style={{ gap: 6 }}>
            <T weight="extrabold" size={32} style={{ letterSpacing: -1 }}>
              {isIn ? 'Welcome back' : 'Join the crowd'}
            </T>
            <T size={15} color={colors.textMuted}>
              {isIn ? 'Sign in to grab your next tickets.' : 'Create an account in under a minute.'}
            </T>
          </View>
        </View>

        <View style={styles.segment} onLayout={onSegLayout} accessibilityRole="tablist">
          {segW > 0 && (
            <Animated.View
              style={[
                styles.segThumb,
                { width: segW, transform: [{ translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [0, segW] }) }] },
              ]}
            >
              <LinearGradient colors={gradients.violet} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
            </Animated.View>
          )}
          {(['in', 'up'] as Mode[]).map((m) => (
            <Pressable
              key={m}
              onPress={() => switchMode(m)}
              style={styles.segItem}
              accessibilityRole="tab"
              aria-selected={mode === m}
            >
              <T weight={mode === m ? 'bold' : 'semibold'} size={14} color={mode === m ? '#fff' : colors.textMuted}>
                {m === 'in' ? 'Sign in' : 'Create account'}
              </T>
            </Pressable>
          ))}
        </View>

        <View style={{ gap: 14 }}>
          {!isIn && (
            <Field label="Full name" placeholder="Ada Morgan" autoComplete="name" value={name} onChangeText={field('name', setName)} error={errors.name} />
          )}
          <Field
            label="Email"
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            value={email}
            onChangeText={field('email', setEmail)}
            error={errors.email}
          />
          <Field
            label="Password"
            placeholder="••••••••"
            secureTextEntry
            autoComplete={isIn ? 'password' : 'new-password'}
            value={password}
            onChangeText={field('password', setPassword)}
            onSubmitEditing={submit}
            error={errors.password}
            hint={isIn ? undefined : `At least ${MIN_PASSWORD} characters.`}
          />
          {isIn && (
            <Pressable
              style={{ alignSelf: 'flex-end' }}
              hitSlop={8}
              accessibilityRole="button"
              onPress={() => navigation.navigate('ForgotPassword', { email: email.trim() || undefined })}
            >
              <T weight="semibold" size={14} color={colors.lilac}>
                Forgot password?
              </T>
            </Pressable>
          )}
        </View>

        <View style={{ gap: 18 }}>
          {errors.form && (
            <T size={14} color={colors.pink} style={{ textAlign: 'center' }} accessibilityLiveRegion="assertive">
              {errors.form}
            </T>
          )}
          <GradientButton label={isIn ? 'Sign in' : 'Create account'} onPress={submit} loading={busy} />
          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <T size={13} color={colors.textMuted}>
              or continue with
            </T>
            <View style={styles.divider} />
          </View>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {(['logo-apple', 'logo-google'] as const).map((icon) => (
              <Pressable key={icon} onPress={demoSocial} disabled={busy} style={styles.social} accessibilityRole="button">
                <Ionicons name={icon} size={18} color="#fff" />
                <T weight="semibold" size={15}>
                  {icon === 'logo-apple' ? 'Apple' : 'Google'}
                </T>
              </Pressable>
            ))}
          </View>
        </View>

        <T size={12} color={colors.textMuted} style={{ textAlign: 'center', marginTop: 'auto', lineHeight: 18 }}>
          By continuing you agree to the{' '}
          <T size={12} weight="bold" color={colors.lilac} onPress={() => openLegal(navigation, 'terms')} accessibilityRole="link">
            Terms
          </T>{' '}
          and{' '}
          <T size={12} weight="bold" color={colors.lilac} onPress={() => openLegal(navigation, 'privacy')} accessibilityRole="link">
            Privacy Policy
          </T>
          .
        </T>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  content: { flexGrow: 1, paddingHorizontal: 24, gap: 24 },
  segment: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  segThumb: { position: 'absolute', top: 4, left: 4, bottom: 4, borderRadius: 12, overflow: 'hidden' },
  segItem: { flex: 1, height: 42, alignItems: 'center', justifyContent: 'center' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  divider: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.14)' },
  social: {
    flex: 1,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
