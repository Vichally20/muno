import React from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { CartProvider } from './src/context/CartContext';
import { AppProvider } from './src/context/AppContext';
import { AccountProvider } from './src/context/AccountContext';
import RootNavigator from './src/navigation/RootNavigator';
import { ReminderSync } from './src/components/ReminderSync';
import { colors } from './src/theme';

export default function App() {
  const [loaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
  });

  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.bg }} />;

  return (
    <SafeAreaProvider>
      <AccountProvider>
        <AppProvider>
          <CartProvider>
            <StatusBar style="light" />
            <ReminderSync />
            <RootNavigator />
          </CartProvider>
        </AppProvider>
      </AccountProvider>
    </SafeAreaProvider>
  );
}
