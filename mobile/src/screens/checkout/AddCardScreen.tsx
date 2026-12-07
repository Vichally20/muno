import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, Field, Glow, GradientButton, ScreenHeader, T } from '../../components/ui';
import { useAccount } from '../../context/AccountContext';
import {
  cardBrand,
  cardLength,
  digits,
  formatCardNumber,
  formatExpiry,
  luhn,
  validExpiry,
} from '../../lib/validate';
import { colors, shadow } from '../../theme';
import type { RootProps } from '../../navigation/types';

type Errors = Partial<Record<'number' | 'exp' | 'cvc' | 'name', string>>;

/**
 * Card entry. Only the brand, last 4 digits and expiry are kept — the full number
 * and CVC never leave this screen. In production, replace these fields with
 * Stripe's CardField (@stripe/stripe-react-native) so the number goes straight to Stripe.
 */
export default function AddCardScreen({ navigation }: RootProps<'AddCard'>) {
  const insets = useSafeAreaInsets();
  const { addCard, profile } = useAccount();
  const [number, setNumber] = useState('');
  const [exp, setExp] = useState('');
  const [cvc, setCvc] = useState('');
  const [name, setName] = useState(profile.name);
  const [errors, setErrors] = useState<Errors>({});

  const brand = cardBrand(number);
  const cvcLen = brand === 'Amex' ? 4 : 3;
  const last4 = digits(number).slice(-4);

  const validate = (): Errors => {
    const e: Errors = {};
    const d = digits(number);
    if (!brand) e.number = 'We accept Visa, Mastercard and Amex.';
    else if (d.length !== cardLength(brand) || !luhn(d)) e.number = 'That card number doesn’t look right.';
    if (!validExpiry(exp)) e.exp = exp.length < 5 ? 'Enter the expiry as MM/YY.' : 'This card has expired.';
    if (digits(cvc).length !== cvcLen) e.cvc = `Enter the ${cvcLen}-digit code.`;
    if (!name.trim()) e.name = 'Enter the name on the card.';
    return e;
  };

  const save = () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length || !brand) return;
    addCard({ brand, last4, exp });
    navigation.goBack();
  };

  const clear = (k: keyof Errors) => errors[k] && setErrors((p) => ({ ...p, [k]: undefined }));

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Ambient />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: insets.bottom + 32, gap: 20 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="Add a card" onBack={() => navigation.goBack()} />

        {/* Live preview */}
        <View style={shadow('#9B3BEA', 0.45, 24, 16)}>
          <LinearGradient colors={['#5B3FF6', '#9B3BEA', '#C9307A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.card}>
            <Glow color="#FFFFFF" size={260} opacity={0.22} style={{ right: -90, top: -120 }} />
            <View style={styles.cardTop}>
              <View style={styles.chip} />
              <T weight="extrabold" size={18} style={{ fontStyle: 'italic' }}>
                {brand?.toUpperCase() ?? ''}
              </T>
            </View>
            <T weight="bold" size={20} style={{ letterSpacing: 2 }}>
              {formatCardNumber(number) || '•••• •••• •••• ••••'}
            </T>
            <View style={styles.cardBottom}>
              <T weight="bold" size={14} numberOfLines={1} style={{ flex: 1 }}>
                {name.toUpperCase() || 'YOUR NAME'}
              </T>
              <T weight="bold" size={14}>
                {exp || 'MM/YY'}
              </T>
            </View>
          </LinearGradient>
        </View>

        <View style={{ gap: 14 }}>
          <Field
            label="Card number"
            value={formatCardNumber(number)}
            onChangeText={(t) => {
              setNumber(digits(t));
              clear('number');
            }}
            placeholder="1234 5678 9012 3456"
            keyboardType="number-pad"
            autoComplete="cc-number"
            textContentType="creditCardNumber"
            maxLength={19}
            error={errors.number}
          />
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Field
              label="Expiry"
              value={exp}
              onChangeText={(t) => {
                setExp(formatExpiry(t));
                clear('exp');
              }}
              placeholder="MM/YY"
              keyboardType="number-pad"
              autoComplete="cc-exp"
              maxLength={5}
              error={errors.exp}
              style={{ flex: 1 }}
            />
            <Field
              label="CVC"
              value={cvc}
              onChangeText={(t) => {
                setCvc(digits(t).slice(0, cvcLen));
                clear('cvc');
              }}
              placeholder={brand === 'Amex' ? '1234' : '123'}
              keyboardType="number-pad"
              autoComplete="cc-csc"
              secureTextEntry
              maxLength={cvcLen}
              error={errors.cvc}
              style={{ flex: 1 }}
            />
          </View>
          <Field
            label="Name on card"
            value={name}
            onChangeText={(t) => {
              setName(t);
              clear('name');
            }}
            autoComplete="cc-name"
            autoCapitalize="words"
            error={errors.name}
          />
        </View>

        <View style={styles.secure}>
          <Ionicons name="lock-closed" size={16} color="#34D399" />
          <T size={13} color={colors.textMuted} style={{ flex: 1 }}>
            Muno only keeps the last 4 digits and expiry. Your card number and CVC are never stored.
          </T>
        </View>

        <GradientButton label="Save card" iconLeft="card-outline" onPress={save} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  card: { height: 196, borderRadius: 26, padding: 20, justifyContent: 'space-between', overflow: 'hidden' },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chip: { width: 40, height: 30, borderRadius: 7, backgroundColor: 'rgba(255,230,180,0.85)' },
  cardBottom: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  secure: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingHorizontal: 4 },
});
