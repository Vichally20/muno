import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, IconButton, IconChip, ScreenHeader, Segmented, T } from '../../components/ui';
import { NOTIFICATION_STYLE, NOTIFICATIONS, NotificationItem } from '../../data/user';
import { useApp } from '../../context/AppContext';
import { colors } from '../../theme';
import type { RootProps } from '../../navigation/types';

type Filter = 'all' | 'tickets' | 'offers';
const GROUPS = ['Today', 'This week', 'Earlier'] as const;

const matches = (n: NotificationItem, f: Filter) =>
  f === 'all' || (f === 'tickets' ? n.kind === 'ticket' || n.kind === 'reminder' : n.kind === 'offer' || n.kind === 'system');

export default function NotificationsScreen({ navigation }: RootProps<'Notifications'>) {
  const insets = useSafeAreaInsets();
  const { readIds, markRead, markAllRead, unreadCount } = useApp();
  const [filter, setFilter] = useState<Filter>('all');
  const list = NOTIFICATIONS.filter((n) => matches(n, filter));

  const open = (n: NotificationItem) => {
    markRead(n.id);
    if (n.screen) navigation.navigate(n.screen);
    else if (n.ticketId) navigation.navigate('Ticket', { ticketId: n.ticketId });
    else if (n.eventId) navigation.navigate('Details', { eventId: n.eventId });
  };

  return (
    <View style={styles.root}>
      <Ambient />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingHorizontal: 20, paddingBottom: insets.bottom + 32, gap: 18 }}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader
          title="Notifications"
          onBack={() => navigation.goBack()}
          right={
            <IconButton
              name="checkmark-done"
              label="Mark all as read"
              color={unreadCount ? colors.lilac : colors.textDim}
              onPress={markAllRead}
            />
          }
        />

        <Segmented<Filter>
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'All', badge: unreadCount || undefined },
            { value: 'tickets', label: 'Tickets' },
            { value: 'offers', label: 'Offers' },
          ]}
        />

        {GROUPS.map((g) => {
          const items = list.filter((n) => n.group === g);
          if (!items.length) return null;
          return (
            <View key={g} style={{ gap: 10 }}>
              <T weight="bold" size={13} color={colors.textDim} style={{ letterSpacing: 0.8, paddingHorizontal: 4 }}>
                {g.toUpperCase()}
              </T>
              {items.map((n) => (
                <NotificationCard key={n.id} item={n} unread={!readIds.has(n.id)} onPress={() => open(n)} />
              ))}
            </View>
          );
        })}

        {list.length === 0 && (
          <View style={{ alignItems: 'center', paddingVertical: 60, gap: 8 }}>
            <Ionicons name="notifications-off-outline" size={36} color={colors.lilac} />
            <T weight="bold" size={17}>
              You’re all caught up
            </T>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function NotificationCard({ item, unread, onPress }: { item: NotificationItem; unread: boolean; onPress: () => void }) {
  const style = NOTIFICATION_STYLE[item.kind];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${unread ? 'Unread. ' : ''}${item.title}. ${item.body}`}
      style={({ pressed }) => [styles.card, unread && styles.cardUnread, pressed && { opacity: 0.85 }]}
    >
      <IconChip name={style.icon} colors={style.colors} size={44} />
      <View style={{ flex: 1, gap: 4 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <T weight={unread ? 'bold' : 'semibold'} size={15} style={{ flex: 1 }} numberOfLines={1}>
            {item.title}
          </T>
          <T size={12} color={colors.textDim}>
            {item.time}
          </T>
        </View>
        <T size={13} color={unread ? 'rgba(255,255,255,0.78)' : colors.textMuted} style={{ lineHeight: 19 }}>
          {item.body}
        </T>
        {item.action && (
          <View style={styles.action}>
            <T weight="bold" size={13} color={colors.lilac}>
              {item.action}
            </T>
            <Ionicons name="arrow-forward" size={14} color={colors.lilac} />
          </View>
        )}
      </View>
      {unread && <View style={styles.dot} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    padding: 14,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  cardUnread: { backgroundColor: 'rgba(139,108,255,0.10)', borderColor: 'rgba(139,108,255,0.28)' },
  action: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  dot: { position: 'absolute', top: 14, left: 10, width: 10, height: 10, borderRadius: 5, backgroundColor: colors.pink, borderWidth: 2, borderColor: colors.bg },
});
