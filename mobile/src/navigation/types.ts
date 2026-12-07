import type { HelpTopicId } from '../data/help';
import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';

export type TabParamList = {
  Home: undefined;
  Explore: { category?: string } | undefined;
  Cart: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  // Onboarding
  Splash: undefined;
  Onboarding: undefined;
  Auth: undefined;
  ForgotPassword: { email?: string } | undefined;
  Locked: undefined;
  // App shell (tabs: Home, Explore, Cart, Profile)
  Main: NavigatorScreenParams<TabParamList>;
  // Home
  Details: { eventId: string };
  // Checkout
  Checkout: undefined;
  OrderConfirmation: { orderId: string };
  AddCard: undefined;
  // Profile
  EditProfile: undefined;
  MyTickets: { tab?: 'upcoming' | 'past' } | undefined;
  Ticket: { ticketId: string };
  TransferTicket: { ticketId: string };
  Saved: undefined;
  PaymentMethods: undefined;
  Help: undefined;
  Membership: undefined;
  RateEvent: { ticketId: string };
  Lineup: { eventId: string };
  HelpArticle: { topic: HelpTopicId };
  SupportChat: undefined;
  Picker: { kind: 'language' | 'currency' | 'city' };
  // Settings
  Settings: undefined;
  ChangePassword: undefined;
  DeleteAccount: undefined;
  Legal: { doc: 'terms' | 'privacy' };
  // Notifications
  Notifications: undefined;
};

export type RootProps<K extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, K>;

export type TabProps<K extends keyof TabParamList> = CompositeScreenProps<
  BottomTabScreenProps<TabParamList, K>,
  NativeStackScreenProps<RootStackParamList>
>;
