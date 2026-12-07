import React, { useEffect, useRef } from 'react';
import { useAccent } from '../../context/useAccent';
import { Animated, Easing, Platform, Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, LogoMark, T } from '../../components/ui';
import { colors, fonts, gradients } from '../../theme';
import { useAccount } from '../../context/AccountContext';
import { useApp } from '../../context/AppContext';
import type { RootProps } from '../../navigation/types';

const DURATION = 2400;

/** Brand moment: animates in, fills the loader, then hands off — to Home if signed in, else onboarding. Tap to skip. */
export default function SplashScreen({ navigation }: RootProps<'Splash'>) {
  const accent = useAccent();
  const insets = useSafeAreaInsets();
  const logo = useRef(new Animated.Value(0)).current;
  const text = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const done = useRef(false);
  const account = useAccount();
  const app = useApp();
  // Read at hand-off time, not when the effect started: the session and settings load from storage meanwhile.
  const stateRef = useRef({ account, app });
  stateRef.current = { account, app };

  const leave = () => {
    const { account: a, app: s } = stateRef.current;
    if (!a.ready || !s.ready) {
      setTimeout(leave, 150);
      return;
    }
    if (a.session && s.prefs.faceId && Platform.OS !== 'web') navigation.replace('Locked');
    else if (a.session) navigation.reset({ index: 0, routes: [{ name: 'Main', params: { screen: 'Home' } }] });
    else navigation.replace('Onboarding');
  };

  useEffect(() => {
    const go = () => {
      if (done.current) return;
      done.current = true;
      leave();
    };
    Animated.sequence([
      Animated.spring(logo, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }),
      Animated.timing(text, { toValue: 1, duration: 450, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
    Animated.timing(progress, { toValue: 1, duration: DURATION, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }).start(
      ({ finished }) => finished && go(),
    );
    // Backstop: animation frames can be throttled (background tabs, low-power mode), so never wait on them alone.
    const timer = setTimeout(go, DURATION + 800);
    return () => {
      clearTimeout(timer);
      done.current = true;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once; `leave` reads the latest account via a ref.
  }, [logo, text, progress, navigation]);

  const skip = () => {
    if (done.current) return;
    done.current = true;
    leave();
  };

  return (
    <Pressable style={styles.root} onPress={skip} accessibilityLabel="Skip intro">
      <Ambient variant="splash" />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 28 }}>
        <Animated.View
          style={{
            opacity: logo,
            transform: [
              { scale: logo.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) },
              { rotate: logo.interpolate({ inputRange: [0, 1], outputRange: ['-12deg', '0deg'] }) },
            ],
          }}
        >
          <LogoMark size={116} />
        </Animated.View>
        <Animated.View
          style={{
            alignItems: 'center',
            gap: 10,
            opacity: text,
            transform: [{ translateY: text.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
          }}
        >
          <T weight="extrabold" size={58} style={styles.wordmark}>
            muno
          </T>
          <T size={16} color="rgba(255,255,255,0.72)">
            Every night out, one tap away.
          </T>
        </Animated.View>
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 36 }]}>
        <View style={styles.track}>
          <Animated.View style={{ width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }), height: '100%' }}>
            <LinearGradient colors={accent.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
          </Animated.View>
        </View>
        <T size={12} color={colors.textDim} style={{ letterSpacing: 1.2 }}>
          CONCERTS · FESTIVALS · COMEDY · SPORTS
        </T>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  wordmark: { letterSpacing: -2, lineHeight: 62, fontFamily: fonts.extrabold },
  footer: { alignItems: 'center', gap: 18 },
  track: { width: 120, height: 4, borderRadius: 2, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.14)' },
});
