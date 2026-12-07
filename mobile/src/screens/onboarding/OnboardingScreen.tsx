import React, { useRef, useState } from 'react';
import {
  Animated,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollViewInstance,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Glow, GradientButton, IconChip, LogoMark, T } from '../../components/ui';
import { Poster } from '../../components/Poster';
import { QRCode } from '../../components/QRCode';
import { EVENTS } from '../../data/events';
import { colors, gradients, shadow } from '../../theme';
import type { RootProps } from '../../navigation/types';

const SLIDES = [
  {
    key: 'discover',
    eyebrow: 'DISCOVER',
    title: 'Every night out,\nin one place',
    body: 'Concerts, festivals, comedy and match days near you — picked for what you love.',
    glow: '#7C5CFF',
  },
  {
    key: 'book',
    eyebrow: 'BOOK',
    title: 'Tap, pay,\nyou’re in',
    body: 'Pick your tier, check out in seconds and keep every pass in your pocket.',
    glow: '#E0407A',
  },
  {
    key: 'alerts',
    eyebrow: 'STAY IN THE LOOP',
    title: 'Never miss\nthe drop',
    body: 'Get alerts for presales, price drops and when friends are going.',
    glow: '#FFAA5A',
  },
] as const;

export default function OnboardingScreen({ navigation }: RootProps<'Onboarding'>) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const scrollX = useRef(new Animated.Value(0)).current;
  const ref = useRef<ScrollViewInstance>(null);
  const [index, setIndex] = useState(0);
  const last = index === SLIDES.length - 1;

  const toAuth = () => navigation.replace('Auth');

  // Page under the scroll position, plus the page a Next tap is scrolling to (so quick double taps don't skip or stall).
  const page = useRef(0);
  const pending = useRef<number | null>(null);
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const x = e.nativeEvent.contentOffset.x;
    page.current = Math.round(x / width);
    if (pending.current !== null && Math.abs(x - pending.current * width) < 2) pending.current = null;
    setIndex(pending.current ?? page.current);
  };
  const next = () => {
    const from = pending.current ?? page.current;
    if (from >= SLIDES.length - 1) return toAuth();
    pending.current = from + 1;
    setIndex(from + 1);
    ref.current?.scrollTo({ x: width * (from + 1), animated: true });
  };

  return (
    <View style={styles.root}>
      {SLIDES.map((s, i) => (
        <Animated.View
          key={s.key}
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { opacity: scrollX.interpolate({ inputRange: [(i - 1) * width, i * width, (i + 1) * width], outputRange: [0, 1, 0], extrapolate: 'clamp' }) },
          ]}
        >
          <Glow color={s.glow} size={520} opacity={0.6} style={{ left: -120, top: -120 }} />
        </Animated.View>
      ))}

      <View style={[styles.topBar, { paddingTop: insets.top + 8 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <LogoMark size={34} />
          <T weight="extrabold" size={20} style={{ letterSpacing: -0.6 }}>
            muno
          </T>
        </View>
        {!last && (
          <Pressable onPress={toAuth} hitSlop={10} accessibilityRole="button" style={styles.skip}>
            <T weight="semibold" size={14} color={colors.textMuted}>
              Skip
            </T>
          </Pressable>
        )}
      </View>

      <Animated.ScrollView
        ref={ref}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
          useNativeDriver: false,
          listener: onScroll,
        })}
        scrollEventThrottle={16}
        style={{ flex: 1 }}
      >
        {SLIDES.map((s, i) => (
          <View key={s.key} style={[styles.slide, { width }]}>
            <View style={styles.art}>{i === 0 ? <DiscoverArt /> : i === 1 ? <BookArt /> : <AlertsArt />}</View>
            <View style={{ gap: 12 }}>
              <T weight="bold" size={12} color={colors.peach} style={{ letterSpacing: 1.4 }}>
                {s.eyebrow}
              </T>
              <T weight="extrabold" size={34} style={{ letterSpacing: -1, lineHeight: 40 }}>
                {s.title}
              </T>
              <T size={16} color={colors.textMuted} style={{ lineHeight: 23 }}>
                {s.body}
              </T>
            </View>
          </View>
        ))}
      </Animated.ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
        <View style={styles.dots}>
          {SLIDES.map((s, i) => {
            const range = [(i - 1) * width, i * width, (i + 1) * width];
            return (
              <Animated.View
                key={s.key}
                style={[
                  styles.dot,
                  {
                    width: scrollX.interpolate({ inputRange: range, outputRange: [6, 26, 6], extrapolate: 'clamp' }),
                    opacity: scrollX.interpolate({ inputRange: range, outputRange: [0.35, 1, 0.35], extrapolate: 'clamp' }),
                  },
                ]}
              >
                <LinearGradient colors={['#8B6CFF', '#FF5C8A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
              </Animated.View>
            );
          })}
        </View>
        <GradientButton label={last ? 'Get started' : 'Next'} icon="arrow-forward" onPress={next} />
        <Pressable onPress={toAuth} hitSlop={8} accessibilityRole="button" style={{ alignSelf: 'center' }}>
          <T size={14} color={colors.textMuted}>
            Already have an account? <T weight="bold" size={14} color={colors.lilac}>Sign in</T>
          </T>
        </Pressable>
      </View>
    </View>
  );
}

/* ---------- Slide illustrations ---------- */

function DiscoverArt() {
  const [a, b, c] = [EVENTS[1], EVENTS[0], EVENTS[2]];
  return (
    <View style={{ width: 280, height: 270, alignItems: 'center', justifyContent: 'center' }}>
      <Poster poster={a.poster} glowSize={140} style={[styles.card, { transform: [{ rotate: '-12deg' }, { translateX: -70 }, { translateY: 14 }] }]} />
      <Poster poster={c.poster} glowSize={140} style={[styles.card, { transform: [{ rotate: '12deg' }, { translateX: 70 }, { translateY: 14 }] }]} />
      <View style={shadow('#6B2A9C', 0.6, 30, 20)}>
        <Poster poster={b.poster} glowSize={180} style={[styles.card, { position: 'relative', width: 170, height: 240 }]}>
          <LinearGradient colors={['rgba(7,7,13,0)', 'rgba(7,7,13,0.8)']} style={styles.cardFoot}>
            <T weight="bold" size={11} color={colors.peach}>
              {b.dateShort}
            </T>
            <T weight="extrabold" size={16}>
              {b.title}
            </T>
          </LinearGradient>
        </Poster>
      </View>
    </View>
  );
}

function BookArt() {
  return (
    <View style={[{ width: 230, borderRadius: 28 }, shadow('#C9307A', 0.45, 30, 22)]}>
      <LinearGradient colors={gradients.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.ticket}>
        <Glow color="#FFFFFF" size={220} opacity={0.3} style={{ right: -90, top: -100 }} />
        <T weight="bold" size={11} color="rgba(255,255,255,0.85)" style={{ letterSpacing: 1 }}>
          ADMIT TWO · VIP
        </T>
        <T weight="extrabold" size={20}>
          Neon Tides Festival
        </T>
        <T size={13} color="rgba(255,255,255,0.85)">
          Sun, Dec 20 · Harbor Arena
        </T>
        <View style={styles.perf}>
          <View style={[styles.notch, { left: -32 }]} />
          <View style={styles.dash} />
          <View style={[styles.notch, { right: -32 }]} />
        </View>
        <View style={styles.qrBox}>
          <QRCode value="MUNO-SAMPLE-TICKET" size={92} label="Sample ticket QR code" />
        </View>
      </LinearGradient>
      <View style={styles.paidPill}>
        <Ionicons name="checkmark-circle" size={18} color="#34D399" />
        <T weight="bold" size={13}>
          Paid with Apple Pay
        </T>
      </View>
    </View>
  );
}

function AlertsArt() {
  const items = [
    { icon: 'flash' as const, c: gradients.gold, t: 'Presale is live', s: 'Aurora Sound Night · 2 min ago' },
    { icon: 'trending-down' as const, c: gradients.mint, t: 'Price drop · $60', s: 'City Derby Finals · 1 h ago' },
    { icon: 'people' as const, c: gradients.warm, t: 'Kemi is going', s: 'Neon Tides Festival · Today' },
  ];
  return (
    <View style={{ width: 300, gap: 12, alignItems: 'center' }}>
      <View style={[{ marginBottom: 8 }, shadow('#FFAA5A', 0.5, 30, 14)]}>
        <IconChip name="notifications" colors={gradients.brand} size={84} />
      </View>
      {items.map((n, i) => (
        <View key={n.t} style={[styles.notif, { width: 300 - i * 22, opacity: 1 - i * 0.18 }]}>
          <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
          <IconChip name={n.icon} colors={n.c} size={36} />
          <View style={{ flex: 1 }}>
            <T weight="bold" size={14}>
              {n.t}
            </T>
            <T size={12} color={colors.textDim} numberOfLines={1}>
              {n.s}
            </T>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24 },
  skip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 12, backgroundColor: colors.surface },
  slide: { paddingHorizontal: 28, justifyContent: 'flex-end', paddingBottom: 12, gap: 28 },
  art: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  footer: { paddingHorizontal: 24, gap: 18 },
  dots: { flexDirection: 'row', gap: 8 },
  dot: { height: 6, borderRadius: 3, overflow: 'hidden' },
  card: { position: 'absolute', width: 140, height: 196, borderRadius: 22, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)' },
  cardFoot: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 14, paddingTop: 30, gap: 4 },
  ticket: { borderRadius: 28, padding: 20, paddingBottom: 30, gap: 6, overflow: 'hidden', alignItems: 'flex-start' },
  perf: { alignSelf: 'stretch', height: 28, justifyContent: 'center', marginVertical: 6 },
  dash: { borderTopWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.4)' },
  notch: { position: 'absolute', width: 28, height: 28, borderRadius: 14, backgroundColor: colors.bg },
  qrBox: { alignSelf: 'center', padding: 12, borderRadius: 18, backgroundColor: '#fff' },
  paidPill: {
    position: 'absolute',
    bottom: -18,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: '#1C1A28',
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  notif: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: colors.border,
  },
});
