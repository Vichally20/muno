import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, Glow, GradientButton, ListGroup, ListRow, ScreenHeader, SectionLabel, T } from '../../components/ui';
import type { Card } from '../../data/user';
import { useAccount } from '../../context/AccountContext';
import { colors, shadow } from '../../theme';
import type { RootProps } from '../../navigation/types';

export default function PaymentMethodsScreen({ navigation }: RootProps<'PaymentMethods'>) {
  const insets = useSafeAreaInsets();
  const { cards, defaultCardId: def, setDefaultCard: setDef } = useAccount();

  return (
    <View style={styles.root}>
      <Ambient />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: insets.bottom + 32, gap: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="Payment methods" onBack={() => navigation.goBack()} />

        <SectionLabel>Cards</SectionLabel>
        {cards.map((c) => (
          <CreditCard key={c.id} card={c} isDefault={c.id === def} onPress={() => setDef(c.id)} />
        ))}

        <Pressable style={styles.addCard} accessibilityRole="button" onPress={() => navigation.navigate('AddCard')}>
          <Ionicons name="add-circle-outline" size={22} color={colors.lilac} />
          <T weight="bold" size={15} color={colors.lilac}>
            Add a new card
          </T>
        </Pressable>

        <SectionLabel>Wallets</SectionLabel>
        <ListGroup>
          <ListRow icon="logo-apple" iconColors={['#2A2A33', '#000000']} label="Apple Pay" sub="Default for quick checkout" right={<Connected />} />
          <ListRow icon="logo-paypal" iconColors={['#0EA5E9', '#1D4ED8']} label="PayPal" sub="Not connected" onPress={() => {}} />
        </ListGroup>

        <View style={styles.secure}>
          <Ionicons name="lock-closed" size={16} color="#34D399" />
          <T size={13} color={colors.textMuted} style={{ flex: 1 }}>
            Card details are encrypted and stored by our payment partner. Muno never sees your full card number.
          </T>
        </View>

        <GradientButton label="Done" onPress={() => navigation.goBack()} />
      </ScrollView>
    </View>
  );
}

function Connected() {
  return (
    <View style={styles.connected}>
      <Ionicons name="checkmark" size={13} color="#34D399" />
      <T weight="bold" size={12} color="#34D399">
        On
      </T>
    </View>
  );
}

function CreditCard({ card, isDefault, onPress }: { card: Card; isDefault: boolean; onPress: () => void }) {
  const holder = useAccount().profile.name;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      aria-checked={isDefault}
      accessibilityLabel={`${card.brand} ending ${card.last4}${isDefault ? ', default' : ''}`}
      style={isDefault ? shadow(card.colors[1], 0.45, 24, 16) : undefined}
    >
      <LinearGradient colors={card.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.card, !isDefault && { opacity: 0.75 }]}>
        <Glow color="#FFFFFF" size={260} opacity={0.22} style={{ right: -90, top: -120 }} />
        <View style={styles.cardTop}>
          <View style={styles.chip} />
          {isDefault ? (
            <View style={styles.defaultPill}>
              <T weight="extrabold" size={11} color={colors.ink}>
                DEFAULT
              </T>
            </View>
          ) : (
            <T weight="semibold" size={12} color="rgba(255,255,255,0.8)">
              Tap to make default
            </T>
          )}
        </View>
        <T weight="bold" size={20} style={{ letterSpacing: 3 }}>
          ••••  ••••  ••••  {card.last4}
        </T>
        <View style={styles.cardBottom}>
          <View>
            <T size={10} color="rgba(255,255,255,0.7)" style={{ letterSpacing: 0.8 }}>
              CARDHOLDER
            </T>
            <T weight="bold" size={14}>
              {holder}
            </T>
          </View>
          <View>
            <T size={10} color="rgba(255,255,255,0.7)" style={{ letterSpacing: 0.8 }}>
              EXPIRES
            </T>
            <T weight="bold" size={14}>
              {card.exp}
            </T>
          </View>
          <T weight="extrabold" size={18} style={{ fontStyle: 'italic' }}>
            {card.brand.toUpperCase()}
          </T>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  card: { height: 196, borderRadius: 26, padding: 20, justifyContent: 'space-between', overflow: 'hidden' },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chip: { width: 40, height: 30, borderRadius: 7, backgroundColor: 'rgba(255,230,180,0.85)' },
  defaultPill: { paddingVertical: 4, paddingHorizontal: 9, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.92)' },
  cardBottom: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  addCard: {
    height: 58,
    borderRadius: 20,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(201,184,255,0.45)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  connected: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: 9,
    backgroundColor: 'rgba(52,211,153,0.12)',
  },
  secure: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingHorizontal: 4 },
});

