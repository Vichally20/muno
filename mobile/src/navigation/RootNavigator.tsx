import React from 'react';
import { DarkTheme, NavigationContainer, Theme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { colors } from '../theme';
import type { RootStackParamList, TabParamList } from './types';
import { GlassTabBar } from './GlassTabBar';
// Onboarding
import SplashScreen from '../screens/onboarding/SplashScreen';
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';
import AuthScreen from '../screens/onboarding/AuthScreen';
import ForgotPasswordScreen from '../screens/onboarding/ForgotPasswordScreen';
import LockedScreen from '../screens/onboarding/LockedScreen';
// Home
import HomeScreen from '../screens/home/HomeScreen';
import ExploreScreen from '../screens/home/ExploreScreen';
import DetailsScreen from '../screens/home/DetailsScreen';
// Checkout
import CartScreen from '../screens/checkout/CartScreen';
import CheckoutScreen from '../screens/checkout/CheckoutScreen';
import OrderConfirmationScreen from '../screens/checkout/OrderConfirmationScreen';
import AddCardScreen from '../screens/checkout/AddCardScreen';
// Profile
import ProfileScreen from '../screens/profile/ProfileScreen';
import EditProfileScreen from '../screens/profile/EditProfileScreen';
import MyTicketsScreen from '../screens/profile/MyTicketsScreen';
import TicketScreen from '../screens/profile/TicketScreen';
import TransferTicketScreen from '../screens/profile/TransferTicketScreen';
import SavedScreen from '../screens/profile/SavedScreen';
import PaymentMethodsScreen from '../screens/profile/PaymentMethodsScreen';
import HelpScreen from '../screens/profile/HelpScreen';
// Settings
import SettingsScreen from '../screens/settings/SettingsScreen';
import ChangePasswordScreen from '../screens/settings/ChangePasswordScreen';
import DeleteAccountScreen from '../screens/settings/DeleteAccountScreen';
import LegalScreen from '../screens/settings/LegalScreen';
import MembershipScreen from '../screens/profile/MembershipScreen';
import RateEventScreen from '../screens/profile/RateEventScreen';
import LineupScreen from '../screens/home/LineupScreen';
import HelpArticleScreen from '../screens/profile/HelpArticleScreen';
import SupportChatScreen from '../screens/profile/SupportChatScreen';
import PickerScreen from '../screens/settings/PickerScreen';
// Notifications
import NotificationsScreen from '../screens/notifications/NotificationsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<TabParamList>();

const navTheme: Theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: colors.bg, card: colors.bg, primary: colors.violet },
};

function MainTabs() {
  return (
    <Tabs.Navigator
      tabBar={(props) => <GlassTabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
    >
      <Tabs.Screen name="Home" component={HomeScreen} />
      <Tabs.Screen name="Explore" component={ExploreScreen} />
      <Tabs.Screen name="Cart" component={CartScreen} />
      <Tabs.Screen name="Profile" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}

export default function RootNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'slide_from_right' }}
      >
        <Stack.Group screenOptions={{ animation: 'fade' }}>
          <Stack.Screen name="Splash" component={SplashScreen} />
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="Auth" component={AuthScreen} />
          <Stack.Screen name="Locked" component={LockedScreen} options={{ gestureEnabled: false }} />
          <Stack.Screen name="Main" component={MainTabs} />
        </Stack.Group>

        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />

        <Stack.Screen name="Details" component={DetailsScreen} />

        <Stack.Screen name="Checkout" component={CheckoutScreen} />
        {/* No swipe-back: the order is done, so leave via the buttons. */}
        <Stack.Screen name="OrderConfirmation" component={OrderConfirmationScreen} options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="AddCard" component={AddCardScreen} options={{ animation: 'slide_from_bottom' }} />

        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="MyTickets" component={MyTicketsScreen} />
        <Stack.Screen name="Ticket" component={TicketScreen} options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="TransferTicket" component={TransferTicketScreen} />
        <Stack.Screen name="Saved" component={SavedScreen} />
        <Stack.Screen name="PaymentMethods" component={PaymentMethodsScreen} />
        <Stack.Screen name="Help" component={HelpScreen} />
        <Stack.Screen name="Membership" component={MembershipScreen} />
        <Stack.Screen name="RateEvent" component={RateEventScreen} options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="Lineup" component={LineupScreen} />
        <Stack.Screen name="HelpArticle" component={HelpArticleScreen} />
        <Stack.Screen name="SupportChat" component={SupportChatScreen} />
        <Stack.Screen name="Picker" component={PickerScreen} />

        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
        <Stack.Screen name="DeleteAccount" component={DeleteAccountScreen} />
        <Stack.Screen name="Legal" component={LegalScreen} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
