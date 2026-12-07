import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, ScreenHeader, T } from '../../components/ui';
import { useAccount } from '../../context/AccountContext';
import { useAccent } from '../../context/useAccent';
import { sendSupportMessage } from '../../lib/api';
import { usePersistentState } from '../../lib/storage';
import { tap } from '../../lib/haptics';
import { colors } from '../../theme';
import type { RootProps } from '../../navigation/types';

type Message = { id: string; from: 'me' | 'support'; text: string; at: string };

const SUGGESTIONS = ['How do refunds work?', 'Transfer a ticket', 'My QR won’t scan', 'How do points work?'];

const greeting = (name: string): Message => ({
  id: 'hello',
  from: 'support',
  text: `Hi ${name}! I’m the Muno assistant. Ask me about tickets, refunds or your account, and I’ll pass anything else to the team.`,
  at: new Date().toISOString(),
});

/** Support chat. Replies come from `sendSupportMessage` (a stand-in until a support provider is connected). */
export default function SupportChatScreen({ navigation }: RootProps<'SupportChat'>) {
  const insets = useSafeAreaInsets();
  const accent = useAccent();
  const { profile } = useAccount();
  const first = profile.name.split(' ')[0] || 'there';
  const [messages, setMessages] = usePersistentState<Message[]>('chat', []);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const thread = messages.length ? messages : [greeting(first)];

  useEffect(() => {
    const id = setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50);
    return () => clearTimeout(id);
  }, [thread.length, typing]);

  const send = async (text: string) => {
    const body = text.trim();
    if (!body || typing) return;
    tap();
    const now = new Date().toISOString();
    setDraft('');
    setMessages((prev) => [...(prev.length ? prev : [greeting(first)]), { id: `m-${Date.now()}`, from: 'me', text: body, at: now }]);
    setTyping(true);
    try {
      const reply = await sendSupportMessage(body, profile.email);
      setMessages((prev) => [...prev, { id: `s-${Date.now()}`, from: 'support', text: reply, at: new Date().toISOString() }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `e-${Date.now()}`, from: 'support', text: 'That didn’t send. Check your connection and try again.', at: new Date().toISOString() },
      ]);
    } finally {
      setTyping(false);
    }
  };

  const time = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Ambient />
      <View style={{ paddingTop: insets.top + 4, paddingHorizontal: 20 }}>
        <ScreenHeader
          title="Chat with us"
          onBack={() => navigation.goBack()}
          right={
            messages.length ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Clear chat" onPress={() => setMessages([])} hitSlop={8} style={{ padding: 6 }}>
                <Ionicons name="trash-outline" size={20} color={colors.textMuted} />
              </Pressable>
            ) : undefined
          }
        />
      </View>

      <ScrollView
        ref={scroll}
        contentContainerStyle={{ padding: 20, gap: 10, flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {thread.map((m) => {
          const mine = m.from === 'me';
          const bubble = (
            <>
              <T size={15} color="#fff" style={{ lineHeight: 21 }}>
                {m.text}
              </T>
              <T size={11} color="rgba(255,255,255,0.6)" style={{ alignSelf: 'flex-end' }}>
                {time(m.at)}
              </T>
            </>
          );
          return mine ? (
            <LinearGradient key={m.id} colors={accent.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.bubble, styles.mine]}>
              {bubble}
            </LinearGradient>
          ) : (
            <View key={m.id} style={[styles.bubble, styles.theirs]}>
              {bubble}
            </View>
          );
        })}
        {typing && (
          <View style={[styles.bubble, styles.theirs]} accessibilityLiveRegion="polite" accessibilityLabel="Support is typing">
            <T size={15} color={colors.textMuted}>
              Typing…
            </T>
          </View>
        )}
        {!messages.length && (
          <View style={styles.suggestions}>
            {SUGGESTIONS.map((s) => (
              <Pressable key={s} accessibilityRole="button" onPress={() => send(s)} style={styles.suggestion}>
                <T weight="semibold" size={13} color={colors.lilac}>
                  {s}
                </T>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      <View style={[styles.composer, { paddingBottom: insets.bottom + 10 }]}>
        <TextInput
          value={draft}
          onChangeText={setDraft}
          placeholder="Write a message"
          placeholderTextColor={colors.textDim}
          style={styles.input}
          multiline
          maxLength={1000}
          accessibilityLabel="Message"
          onSubmitEditing={() => send(draft)}
          blurOnSubmit={false}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send"
          aria-disabled={!draft.trim() || typing}
          disabled={!draft.trim() || typing}
          onPress={() => send(draft)}
          style={{ opacity: !draft.trim() || typing ? 0.4 : 1 }}
        >
          <LinearGradient colors={accent.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.sendBtn}>
            <Ionicons name="arrow-up" size={20} color="#fff" />
          </LinearGradient>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  bubble: { maxWidth: '82%', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 20, gap: 4 },
  mine: { alignSelf: 'flex-end', borderBottomRightRadius: 6 },
  theirs: {
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  suggestion: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(196,160,255,0.45)',
    backgroundColor: 'rgba(155,59,234,0.12)',
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.08)',
    backgroundColor: 'rgba(10,8,20,0.85)',
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.08)',
    color: colors.text,
    fontSize: 15,
  },
  sendBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
