import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, Glass, ListGroup, ListRow, ScreenHeader, SectionLabel, T } from '../../components/ui';
import { HELP_TOPICS } from '../../data/help';
import { useAccount } from '../../context/AccountContext';
import { composeEmail } from '../../lib/device';
import { SUPPORT_EMAIL } from '../../config';
import { colors, gradients, radius } from '../../theme';
import type { RootProps } from '../../navigation/types';

/** One help topic: short answers plus shortcuts to the screens that fix the problem. */
export default function HelpArticleScreen({ navigation, route }: RootProps<'HelpArticle'>) {
  const insets = useSafeAreaInsets();
  const { profile } = useAccount();
  const topic = HELP_TOPICS[route.params.topic];
  if (!topic) return null;

  return (
    <View style={styles.root}>
      <Ambient variant="left" />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: insets.bottom + 32, gap: 20 }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title={topic.title} onBack={() => navigation.goBack()} />
        <T size={15} color={colors.textMuted} style={{ paddingHorizontal: 4, lineHeight: 22 }}>
          {topic.intro}
        </T>

        <Glass style={{ borderRadius: radius.xl, overflow: 'hidden' }}>
          {topic.sections.map((s, i) => (
            <View key={s.h} style={[styles.section, i < topic.sections.length - 1 && styles.divider]}>
              <T weight="bold" size={15} accessibilityRole="header">
                {s.h}
              </T>
              <T size={14} color={colors.textMuted} style={{ lineHeight: 21 }}>
                {s.body}
              </T>
            </View>
          ))}
        </Glass>

        <SectionLabel>Still need help?</SectionLabel>
        <ListGroup>
          {topic.links.map((l) => (
            <ListRow
              key={l.label}
              icon={l.icon}
              iconColors={l.screen === 'email' ? gradients.cool : gradients.violet}
              label={l.label}
              onPress={() =>
                l.screen === 'email'
                  ? composeEmail(SUPPORT_EMAIL, `${topic.title}: help`, `\n\n—\nMuno account: ${profile.email}`)
                  : navigation.navigate(l.screen)
              }
            />
          ))}
          <ListRow icon="chatbubbles-outline" iconColors={gradients.brand} label="Chat with us" onPress={() => navigation.navigate('SupportChat')} />
        </ListGroup>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  section: { padding: 16, gap: 6 },
  divider: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
});
