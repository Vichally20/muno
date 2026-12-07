import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ambient, GlassButton, GradientButton, LogoMark, T } from '../../components/ui';
import { useAccount } from '../../context/AccountContext';
import { biometricLabel, unlockWithBiometrics } from '../../lib/biometrics';
import { colors } from '../../theme';
import type { RootProps } from '../../navigation/types';

/** Shown at launch when app lock is on. Asks for Face ID / fingerprint straight away. */
export default function LockedScreen({ navigation }: RootProps<'Locked'>) {
  const insets = useSafeAreaInsets();
  const { endSession } = useAccount();
  const [failed, setFailed] = useState(false);

  const unlock = useCallback(async () => {
    const ok = await unlockWithBiometrics().catch(() => false);
    if (ok) navigation.reset({ index: 0, routes: [{ name: 'Main', params: { screen: 'Home' } }] });
    else setFailed(true);
  }, [navigation]);

  useEffect(() => {
    unlock();
  }, [unlock]);

  const signInWithPassword = async () => {
    await endSession();
    navigation.reset({ index: 0, routes: [{ name: 'Auth' }] });
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + 80, paddingBottom: insets.bottom + 32 }]}>
      <Ambient variant="splash" />
      <View style={{ alignItems: 'center', gap: 18, flex: 1 }}>
        <LogoMark size={84} />
        <T weight="extrabold" size={26} accessibilityRole="header">
          Muno is locked
        </T>
        <T size={15} color={colors.textMuted} style={{ textAlign: 'center' }}>
          {failed ? `That didn’t work. Try ${biometricLabel} again.` : `Use ${biometricLabel} to open your tickets.`}
        </T>
      </View>
      <View style={{ gap: 12 }}>
        <GradientButton label={`Unlock with ${biometricLabel}`} iconLeft="scan-outline" onPress={unlock} />
        <GlassButton label="Sign in with password" onPress={signInWithPassword} />
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 4 }}>
          <Ionicons name="lock-closed" size={13} color={colors.textDim} />
          <T size={12} color={colors.textDim}>
            Turn this off in Settings → Account
          </T>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden', paddingHorizontal: 24 },
});
