import React, { useState } from 'react';
import { useAccent } from '../../context/useAccent';
import { LayoutAnimation, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, Glass, Glow, IconChip, ListGroup, ListRow, ScreenHeader, SectionLabel, T } from '../../components/ui';
import { FAQ } from '../../data/user';
import { useAccount } from '../../context/AccountContext';
import { composeEmail } from '../../lib/device';
import { openLegal } from '../../lib/legal';
import { SUPPORT_EMAIL } from '../../config';
import { colors, gradients, radius } from '../../theme';
import type { RootProps } from '../../navigation/types';

export default function HelpScreen({ navigation }: RootProps<'Help'>) {
  const accent = useAccent();
  const { profile } = useAccount();
  const emailUs = () => composeEmail(SUPPORT_EMAIL, 'Help with Muno', `

—
Muno account: ${profile.email}`);
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState<number | null>(0);
  const toggle = (i: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpen((o) => (o === i ? null : i));
  };

  return (
    <View style={styles.root}>
      <Ambient variant="left" />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: insets.bottom + 32, gap: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title="Help & support" onBack={() => navigation.goBack()} />

        <LinearGradient colors={accent.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
          <Glow color="#FFFFFF" size={220} opacity={0.3} style={{ right: -80, top: -90 }} />
          <T weight="extrabold" size={22}>
            How can we help?
          </T>
          <T size={14} color="rgba(255,255,255,0.88)">
            Chat for quick answers, or email the team.
          </T>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
            <Pressable style={styles.heroBtn} accessibilityRole="button" onPress={() => navigation.navigate('SupportChat')}>
              <Ionicons name="chatbubbles" size={18} color={colors.ink} />
              <T weight="bold" size={14} color={colors.ink}>
                Live chat
              </T>
            </Pressable>
            <Pressable style={[styles.heroBtn, styles.heroBtnGhost]} accessibilityRole="button" onPress={emailUs}>
              <Ionicons name="mail-outline" size={18} color="#fff" />
              <T weight="bold" size={14}>
                Email us
              </T>
            </Pressable>
          </View>
        </LinearGradient>

        <SectionLabel>Quick help</SectionLabel>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {[
            { icon: 'ticket' as const, label: 'Ticket issues', c: gradients.violet, topic: 'tickets' as const },
            { icon: 'cash' as const, label: 'Refunds', c: gradients.mint, topic: 'refunds' as const },
            { icon: 'person' as const, label: 'Account', c: gradients.warm, topic: 'account' as const },
          ].map((q) => (
            <Pressable key={q.label} style={{ flex: 1 }} accessibilityRole="button" onPress={() => navigation.navigate('HelpArticle', { topic: q.topic })}>
              <Glass style={styles.quick}>
                <IconChip name={q.icon} colors={q.c} size={40} />
                <T weight="semibold" size={13} style={{ textAlign: 'center' }}>
                  {q.label}
                </T>
              </Glass>
            </Pressable>
          ))}
        </View>

        <SectionLabel>Frequently asked</SectionLabel>
        <Glass style={{ borderRadius: radius.xl, overflow: 'hidden' }}>
          {FAQ.map((f, i) => {
            const on = open === i;
            return (
              <View key={f.q} style={i < FAQ.length - 1 && styles.divider}>
                <Pressable
                  onPress={() => toggle(i)}
                  accessibilityRole="button"
                  aria-expanded={on}
                  style={styles.faqQ}
                >
                  <T weight="semibold" size={15} style={{ flex: 1 }}>
                    {f.q}
                  </T>
                  <Ionicons name={on ? 'remove' : 'add'} size={20} color={on ? colors.lilac : colors.textMuted} />
                </Pressable>
                {on && (
                  <T size={14} color={colors.textMuted} style={styles.faqA}>
                    {f.a}
                  </T>
                )}
              </View>
            );
          })}
        </Glass>

        <ListGroup>
          <ListRow icon="document-text-outline" iconColors={gradients.cool} label="Terms of service" onPress={() => openLegal(navigation, 'terms')} />
          <ListRow icon="shield-checkmark-outline" iconColors={gradients.mint} label="Privacy policy" onPress={() => openLegal(navigation, 'privacy')} />
        </ListGroup>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  hero: { borderRadius: 26, padding: 20, gap: 4, overflow: 'hidden' },
  heroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: '#fff',
  },
  heroBtnGhost: { backgroundColor: 'rgba(255,255,255,0.16)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' },
  quick: { alignItems: 'center', gap: 10, paddingVertical: 16, paddingHorizontal: 8 },
  divider: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  faqQ: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 16, paddingHorizontal: 16 },
  faqA: { paddingHorizontal: 16, paddingBottom: 16, marginTop: -6, lineHeight: 21 },
});
