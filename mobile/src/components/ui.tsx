import React, { useState } from 'react';
import { useAccent } from '../context/useAccent';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextProps,
  View,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { colors, fonts, gradients, radius, shadow } from '../theme';
import { tap } from '../lib/haptics';

/* ---------- Text ---------- */

type Weight = keyof typeof fonts;
type TProps = TextProps & { weight?: Weight; size?: number; color?: string };

export function T({ weight = 'medium', size = 15, color = colors.text, style, ...rest }: TProps) {
  return <Text {...rest} style={[{ fontFamily: fonts[weight], fontSize: size, color }, style]} />;
}

/* ---------- Glow: soft radial light blob ---------- */

export function Glow({
  color,
  size,
  opacity = 0.8,
  style,
}: {
  color: string;
  size: number;
  opacity?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const id = `g${color.replace(/[^a-z0-9]/gi, '')}${size}`;
  // The clipping layer keeps the blob's overflow out of the parent's scroll size. On web an
  // overflow:hidden parent can still be scrolled sideways (e.g. when an input takes focus).
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <View style={[{ position: 'absolute', width: size, height: size }, style]}>
        <Svg width={size} height={size}>
          <Defs>
            <RadialGradient id={id} cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor={color} stopOpacity={opacity} />
              <Stop offset="1" stopColor={color} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width={size} height={size} fill={`url(#${id})`} />
        </Svg>
      </View>
    </View>
  );
}

/* ---------- Buttons ---------- */

export function GradientButton({
  label,
  onPress,
  icon,
  iconLeft,
  style,
  height = 58,
  colorsOverride,
  loading = false,
  disabled = false,
}: {
  label: string;
  onPress?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  iconLeft?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
  height?: number;
  colorsOverride?: readonly [string, string, ...string[]];
  /** Shows a spinner and ignores taps (e.g. while a request is in flight). */
  loading?: boolean;
  disabled?: boolean;
}) {
  const accent = useAccent();
  const off = loading || disabled;
  return (
    <Pressable
      onPress={off ? undefined : onPress}
      disabled={off}
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-disabled={off}
      aria-busy={loading}
      style={({ pressed }) => [
        { borderRadius: radius.lg, transform: [{ scale: pressed && !off ? 0.98 : 1 }], opacity: disabled && !loading ? 0.55 : 1 },
        shadow(),
        style,
      ]}
    >
      <LinearGradient
        colors={colorsOverride ?? accent.primary}
        start={{ x: 0, y: 0.2 }}
        end={{ x: 1, y: 0.8 }}
        style={[styles.gradBtn, { height }]}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            {iconLeft && <Ionicons name={iconLeft} size={20} color="#fff" />}
            <T weight="bold" size={17}>
              {label}
            </T>
            {icon && <Ionicons name={icon} size={20} color="#fff" />}
          </>
        )}
      </LinearGradient>
    </Pressable>
  );
}

export function GlassButton({
  label,
  onPress,
  icon,
  style,
}: {
  label: string;
  onPress?: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={[styles.glassBtnWrap, style]}>
      <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
      <View style={styles.glassBtnInner}>
        <T weight="bold" size={17}>
          {label}
        </T>
        {icon && <Ionicons name={icon} size={20} color="#fff" />}
      </View>
    </Pressable>
  );
}

export function IconButton({
  name,
  onPress,
  label,
  color = '#fff',
  blur = false,
  style,
}: {
  name: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  label: string;
  color?: string;
  blur?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      style={[styles.iconBtn, blur && { backgroundColor: 'rgba(0,0,0,0.28)', borderColor: 'rgba(255,255,255,0.2)' }, style]}
    >
      {blur && <BlurView intensity={25} tint="dark" style={StyleSheet.absoluteFill} />}
      <Ionicons name={name} size={21} color={color} />
    </Pressable>
  );
}

/* ---------- Surfaces ---------- */

export function Glass({ style, children }: { style?: StyleProp<ViewStyle>; children?: React.ReactNode }) {
  return <View style={[styles.glass, style]}>{children}</View>;
}

export function IconChip({
  name,
  colors: c,
  size = 38,
}: {
  name: keyof typeof Ionicons.glyphMap;
  colors: readonly [string, string, ...string[]];
  size?: number;
}) {
  return (
    <LinearGradient
      colors={c}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ width: size, height: size, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}
    >
      <Ionicons name={name} size={size * 0.47} color="#fff" />
    </LinearGradient>
  );
}

/* ---------- Brand mark ---------- */

export function LogoMark({ size = 112 }: { size?: number }) {
  const accent = useAccent();
  return (
    <LinearGradient
      colors={accent.brand}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        {
          width: size,
          height: size,
          borderRadius: size * 0.3,
          alignItems: 'center',
          justifyContent: 'center',
        },
        shadow('#7C5CFF', 0.5, size * 0.25, size * 0.2),
      ]}
    >
      <Ionicons name="ticket-outline" size={size * 0.5} color="#fff" />
    </LinearGradient>
  );
}

/* ---------- Ambient screen background ---------- */

export function Ambient({ variant = 'top' }: { variant?: 'top' | 'splash' | 'left' }) {
  if (variant === 'splash') {
    return (
      <>
        <Glow color="#7C5CFF" size={460} opacity={0.85} style={{ left: -160, top: -140 }} />
        <Glow color="#FF5C8A" size={420} opacity={0.7} style={{ right: -170, top: 250 }} />
        <Glow color="#FFAA5A" size={400} opacity={0.5} style={{ left: -80, bottom: -180 }} />
      </>
    );
  }
  if (variant === 'left') {
    return <Glow color="#C9307A" size={420} opacity={0.5} style={{ left: -180, top: -140 }} />;
  }
  return <Glow color="#7C5CFF" size={440} opacity={0.55} style={{ right: -170, top: -160 }} />;
}

/* ---------- Gradient switch ---------- */

export function GradientSwitch({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  const accent = useAccent();
  return (
    <Pressable
      onPress={() => {
        tap();
        onChange(!value);
      }}
      accessibilityRole="switch"
      aria-checked={value}
      accessibilityLabel={label}
      hitSlop={6}
    >
      {value ? (
        <LinearGradient colors={accent.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.track, { alignItems: 'flex-end' }]}>
          <View style={styles.knob} />
        </LinearGradient>
      ) : (
        <View style={[styles.track, { backgroundColor: 'rgba(255,255,255,0.18)' }]}>
          <View style={styles.knob} />
        </View>
      )}
    </Pressable>
  );
}

/* ---------- Text field ---------- */

export function Field({
  label,
  error,
  hint,
  style,
  ...input
}: TextInputProps & { label: string; error?: string | null; hint?: string; style?: StyleProp<ViewStyle> }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[{ gap: 8 }, style]}>
      <T weight="semibold" size={13} color="rgba(255,255,255,0.75)">
        {label}
      </T>
      <TextInput
        {...input}
        accessibilityLabel={label}
        accessibilityHint={error ?? hint}
        placeholderTextColor="rgba(255,255,255,0.45)"
        selectionColor={colors.violet}
        onFocus={(e) => {
          setFocused(true);
          input.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          input.onBlur?.(e);
        }}
        style={[
          styles.input,
          input.multiline && { height: 96, paddingTop: 14, textAlignVertical: 'top' },
          focused && styles.inputFocused,
          !!error && styles.inputError,
        ]}
      />
      {error ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }} accessibilityLiveRegion="polite">
          <Ionicons name="alert-circle" size={14} color={colors.pink} />
          <T size={13} color={colors.pink} style={{ flex: 1 }}>
            {error}
          </T>
        </View>
      ) : hint ? (
        <T size={12} color={colors.textDim}>
          {hint}
        </T>
      ) : null}
    </View>
  );
}

/* ---------- Screen header (stack screens) ---------- */

export function ScreenHeader({
  title,
  onBack,
  right,
}: {
  title: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.header}>
      {onBack ? <IconButton name="chevron-back" label="Back" onPress={onBack} /> : <View style={{ width: 46 }} />}
      <T weight="bold" size={17} numberOfLines={1} style={{ flex: 1, textAlign: 'center' }} accessibilityRole="header">
        {title}
      </T>
      {right ?? <View style={{ width: 46 }} />}
    </View>
  );
}

/* ---------- Grouped list ---------- */

export function SectionLabel({ children, style }: { children: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ paddingHorizontal: 4, marginBottom: -6 }, style]}>
      <T weight="bold" size={12} color={colors.textDim} style={{ letterSpacing: 0.8 }}>
        {children.toUpperCase()}
      </T>
    </View>
  );
}

export function ListGroup({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <Glass style={[{ borderRadius: radius.xl, overflow: 'hidden' }, style]}>
      {items.map((child, i) => (
        <View key={i} style={i < items.length - 1 && styles.divider}>
          {child}
        </View>
      ))}
    </Glass>
  );
}

export function ListRow({
  icon,
  iconColors,
  label,
  sub,
  value,
  onPress,
  right,
  danger,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  iconColors?: readonly [string, string, ...string[]];
  label: string;
  sub?: string;
  value?: string;
  onPress?: () => void;
  right?: React.ReactNode;
  danger?: boolean;
}) {
  const body = (
    <>
      {icon && iconColors && <IconChip name={icon} colors={iconColors} size={36} />}
      <View style={{ flex: 1, gap: 2 }}>
        <T weight="semibold" size={15} color={danger ? '#FF8FB0' : colors.text}>
          {label}
        </T>
        {!!sub && (
          <T size={12} color={colors.textDim}>
            {sub}
          </T>
        )}
      </View>
      {!!value && (
        <T size={14} color={colors.textMuted}>
          {value}
        </T>
      )}
      {right ?? (onPress && <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.45)" />)}
    </>
  );
  if (!onPress) return <View style={styles.row}>{body}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surface }]}
    >
      {body}
    </Pressable>
  );
}

/* ---------- Segmented tabs ---------- */

export function Segmented<V extends string>({
  options,
  value,
  onChange,
  style,
}: {
  options: { value: V; label: string; badge?: number }[];
  value: V;
  onChange: (v: V) => void;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.segment, style]} accessibilityRole="tablist">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => {
              if (o.value !== value) tap();
              onChange(o.value);
            }}
            accessibilityRole="tab"
            aria-selected={on}
            style={styles.segItem}
          >
            {on && (
              <LinearGradient colors={gradients.violet} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[StyleSheet.absoluteFill, { borderRadius: 13 }]} />
            )}
            <T weight={on ? 'bold' : 'semibold'} size={14} color={on ? '#fff' : colors.textMuted}>
              {o.label}
            </T>
            {!!o.badge && (
              <View style={[styles.segBadge, on && { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
                <T weight="extrabold" size={11}>
                  {o.badge}
                </T>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

/* ---------- Avatar with gradient ring ---------- */

export function Avatar({
  initials,
  size = 84,
  ring = true,
  uri,
}: {
  initials: string;
  size?: number;
  ring?: boolean;
  /** Profile photo; falls back to initials. */
  uri?: string | null;
}) {
  const accent = useAccent();
  const inner = (
    <LinearGradient
      colors={['#2A1B6E', '#6B2A9C']}
      style={{
        flex: 1,
        borderRadius: size,
        borderWidth: ring ? 3 : 0,
        borderColor: colors.bg,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      {uri ? (
        <Image source={{ uri }} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityLabel="Profile photo" />
      ) : (
        <T weight="extrabold" size={size * 0.3}>
          {initials}
        </T>
      )}
    </LinearGradient>
  );
  if (!ring) return <View style={{ width: size, height: size }}>{inner}</View>;
  return (
    <LinearGradient colors={accent.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: size, height: size, borderRadius: size / 2, padding: 3 }}>
      {inner}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  input: {
    height: 54,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    backgroundColor: colors.surface,
    color: '#fff',
    paddingHorizontal: 16,
    fontFamily: fonts.medium,
    fontSize: 16,
  },
  inputFocused: { borderColor: 'rgba(139,108,255,0.8)', backgroundColor: 'rgba(139,108,255,0.1)' },
  inputError: { borderColor: 'rgba(255,92,138,0.85)' },
  gradBtn: {
    borderRadius: radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 20,
  },
  glassBtnWrap: {
    height: 58,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },
  glassBtnInner: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  iconBtn: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  glass: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
  },
  track: { width: 52, height: 32, borderRadius: 16, padding: 3, justifyContent: 'center' },
  knob: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 52 },
  divider: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 16, minHeight: 60 },
  segment: {
    flexDirection: 'row',
    padding: 4,
    gap: 4,
    borderRadius: 17,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segItem: {
    flex: 1,
    height: 40,
    borderRadius: 13,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  segBadge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    backgroundColor: colors.pink,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
