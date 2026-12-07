# Muno — ticketing app (Expo / React Native)

Dark "Aurora" look: night ground, violet → magenta → peach gradients, glass surfaces, Plus Jakarta Sans.

## Run

```bash
npm install
npx expo start        # scan the QR with Expo Go, or press i / a
```

## Screens by category

Tabs (floating glass bar): **Home · Explore · Cart · Profile**. Everything else is a stack screen.

| Category | Screens |
| --- | --- |
| Onboarding | Splash (auto-advances, tap to skip) → Onboarding (3-slide carousel) → Auth |
| Home | Home (bell → Notifications, "See all" → Explore), Explore (categories, filters, trending), Event details |
| Checkout | Cart — steppers, hold timer, promo `MUNO10` = 10% off, 5% service fee |
| Profile | Profile hub, Edit profile, My tickets (upcoming / past), Ticket pass (QR), Saved events, Payment methods, Help & support |
| Settings | Settings — account, notification toggles, accent gradient, region, privacy, log out |
| Notifications | Notifications — All / Tickets / Offers, unread state, mark all read |

## Structure

```
src/
  theme.ts                  colors, gradients, fonts, shadow helper
  data/events.ts            sample events (swap for your API)
  data/user.ts              sample account, tickets, notifications, cards, FAQ
  context/CartContext.tsx   cart lines and totals
  context/AppContext.tsx    saved events + notification read state
  components/ui.tsx         T, Glow, buttons, Glass, IconChip, ScreenHeader, ListGroup/ListRow,
                            Segmented, GradientSwitch, Avatar, Ambient
  components/Poster.tsx     generated gradient event art (replace with cover images)
  components/EventRow.tsx   list row with optional save heart
  components/QRCode.tsx     decorative QR (swap for a real QR library)
  navigation/               root stack + custom GlassTabBar
  screens/
    onboarding/             SplashScreen, OnboardingScreen, AuthScreen
    home/                   HomeScreen, ExploreScreen, DetailsScreen
    checkout/               CartScreen
    profile/                ProfileScreen, EditProfileScreen, MyTicketsScreen, TicketScreen,
                            SavedScreen, PaymentMethodsScreen, HelpScreen
    settings/               SettingsScreen
    notifications/          NotificationsScreen
```
