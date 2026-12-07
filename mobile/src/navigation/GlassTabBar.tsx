import React from 'react';
import { useAccent } from '../context/useAccent';
import { Pressable, StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, gradients } from '../theme';
import { useCart } from '../context/CartContext';
import { T } from '../components/ui';

const ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  Home: 'home',
  Explore: 'compass-outline',
  Cart: 'bag-handle-outline',
  Profile: 'person-outline',
};

export const TAB_BAR_SPACE = 120;

export function GlassTabBar({ state, navigation }: BottomTabBarProps) {
  const accent = useAccent();
  const insets = useSafeAreaInsets();
  const { count } = useCart();

  return (
    <View style={[styles.wrap, { bottom: Math.max(insets.bottom, 16) + 4 }]}>
      <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
      <View style={styles.row}>
        {state.routes.map((route, i) => {
          const focused = state.index === i;
          const onPress = () => {
            const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !e.defaultPrevented) navigation.navigate(route.name);
          };
          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              aria-selected={focused}
              accessibilityLabel={route.name}
              style={styles.tab}
            >
              {focused ? (
                <LinearGradient colors={accent.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.active}>
                  <Ionicons name={ICONS[route.name]} size={22} color="#fff" />
                </LinearGradient>
              ) : (
                <Ionicons name={ICONS[route.name]} size={24} color={colors.textMuted} />
              )}
              {route.name === 'Cart' && count > 0 && (
                <View style={styles.badge}>
                  <T weight="extrabold" size={11} color={colors.ink}>
                    {count}
                  </T>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 20,
    right: 20,
    height: 68,
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: 'rgba(28,26,40,0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  row: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', height: '100%' },
  active: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: 4,
    left: '62%',
    borderWidth: 2,
    borderColor: '#1C1A28',
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: colors.pink,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
