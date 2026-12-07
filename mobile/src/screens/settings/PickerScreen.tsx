import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, Glass, ScreenHeader, T } from '../../components/ui';
import { useApp } from '../../context/AppContext';
import { useAccount } from '../../context/AccountContext';
import { CITIES, CURRENCIES, LANGUAGES, type Option } from '../../data/options';
import { tap } from '../../lib/haptics';
import { colors, radius } from '../../theme';
import type { RootProps } from '../../navigation/types';

/** One list screen for Language, Currency and Home city. */
export default function PickerScreen({ navigation, route }: RootProps<'Picker'>) {
  const insets = useSafeAreaInsets();
  const { prefs, setPref } = useApp();
  const { profile, updateProfile } = useAccount();
  const { kind } = route.params;

  const config: { title: string; options: Option[]; value: string; set: (id: string) => void; note: string; unavailable: string } =
    kind === 'language'
      ? {
          title: 'Language',
          options: LANGUAGES,
          value: prefs.language,
          set: (id) => setPref('language', id),
          note: 'More languages are on the way.',
          unavailable: 'Coming soon',
        }
      : kind === 'currency'
        ? {
            title: 'Currency',
            options: CURRENCIES,
            value: prefs.currency,
            set: (id) => setPref('currency', id),
            note: 'Prices are charged in the event’s local currency.',
            unavailable: 'Coming soon',
          }
        : {
            title: 'Home city',
            options: CITIES,
            value: profile.city,
            set: (id) => updateProfile({ city: id }),
            note: 'Your home city sets what Explore shows first. Muno lists events in San Francisco for now.',
            unavailable: 'No events yet',
          };

  // Cities can always be chosen; languages and currencies only when they're available.
  const selectable = (o: Option) => kind === 'city' || o.available;

  return (
    <View style={styles.root}>
      <Ambient />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: insets.bottom + 32, gap: 18 }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title={config.title} onBack={() => navigation.goBack()} />
        <Glass style={{ borderRadius: radius.xl, overflow: 'hidden' }}>
          <View accessibilityRole="radiogroup" accessibilityLabel={config.title}>
            {config.options.map((o, i) => {
              const on = o.id === config.value;
              const enabled = selectable(o);
              return (
                <Pressable
                  key={o.id}
                  accessibilityRole="radio"
                  accessibilityLabel={`${o.label}${o.sub ? `, ${o.sub}` : ''}${o.available ? '' : `, ${config.unavailable}`}`}
                  aria-checked={on}
                  aria-disabled={!enabled}
                  disabled={!enabled}
                  onPress={() => {
                    tap();
                    config.set(o.id);
                    navigation.goBack();
                  }}
                  style={({ pressed }) => [
                    styles.row,
                    i < config.options.length - 1 && styles.divider,
                    pressed && { backgroundColor: colors.surface },
                  ]}
                >
                  <View style={{ flex: 1, gap: 2, opacity: enabled ? 1 : 0.45 }}>
                    <T weight="semibold" size={15}>
                      {o.label}
                    </T>
                    {!!o.sub && (
                      <T size={12} color={colors.textDim}>
                        {o.sub}
                      </T>
                    )}
                  </View>
                  {!o.available && (
                    <View style={styles.soon}>
                      <T weight="semibold" size={11} color={colors.textMuted}>
                        {config.unavailable}
                      </T>
                    </View>
                  )}
                  {on && <Ionicons name="checkmark" size={20} color={colors.lilac} />}
                </Pressable>
              );
            })}
          </View>
        </Glass>
        <T size={12} color={colors.textDim} style={{ paddingHorizontal: 8, lineHeight: 18 }}>
          {config.note}
        </T>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16, minHeight: 60 },
  divider: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  soon: { paddingVertical: 4, paddingHorizontal: 8, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)' },
});
