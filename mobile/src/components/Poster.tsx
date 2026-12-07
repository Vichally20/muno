import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { PosterStyle } from '../data/events';
import { Glow } from './ui';

/** Generative gradient artwork for an event (stand-in for real cover photos). */
export function Poster({
  poster,
  style,
  glowSize = 240,
  children,
}: {
  poster: PosterStyle;
  style?: StyleProp<ViewStyle>;
  glowSize?: number;
  children?: React.ReactNode;
}) {
  return (
    <View style={[styles.wrap, style]}>
      <LinearGradient
        colors={poster.colors}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Glow color={poster.glow} size={glowSize} opacity={0.85} style={{ right: -glowSize * 0.25, top: -glowSize * 0.25 }} />
      {poster.arcs && (
        <>
          <View pointerEvents="none" style={[styles.arc, { bottom: '28%', borderColor: 'rgba(255,255,255,0.35)' }]} />
          <View pointerEvents="none" style={[styles.arc, { bottom: '18%', borderColor: 'rgba(255,255,255,0.2)' }]} />
        </>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { overflow: 'hidden' },
  arc: {
    position: 'absolute',
    left: '-12%',
    right: '-12%',
    height: 140,
    borderTopWidth: 2,
    borderRadius: 400,
  },
});
