import type { Ionicons } from '@expo/vector-icons';

// Help centre articles shown from Help → Quick help. Swap for your CMS.

export type HelpTopicId = 'tickets' | 'refunds' | 'account';

/** A screen to open, or 'email' to write to support. */
type Link = { label: string; icon: keyof typeof Ionicons.glyphMap; screen: 'MyTickets' | 'ChangePassword' | 'EditProfile' | 'Settings' | 'email' };

export type HelpTopic = {
  id: HelpTopicId;
  title: string;
  intro: string;
  sections: { h: string; body: string }[];
  links: Link[];
};

export const HELP_TOPICS: Record<HelpTopicId, HelpTopic> = {
  tickets: {
    id: 'tickets',
    title: 'Ticket issues',
    intro: 'Most ticket problems are fixed from My tickets in a few taps.',
    sections: [
      {
        h: 'I can’t find my ticket',
        body: 'Tickets appear in My tickets as soon as payment goes through. Check you’re signed in with the email you bought with. Tickets a friend sent you appear once you claim them from their email.',
      },
      {
        h: 'The QR code won’t scan',
        body: 'Turn your screen brightness up and hold the phone flat, about 15 cm from the scanner. On iPhone and Android, Muno turns brightness up for you when the pass is open. Screenshots work too, but a transferred ticket’s old QR stops working.',
      },
      {
        h: 'Sending a ticket to a friend',
        body: 'Open the ticket, tap Transfer, then enter their email and how many to send. Transfers can’t be undone, and the QR code moves to their account.',
      },
      {
        h: 'Wrong date or seat',
        body: 'Seats and dates come from the organiser. If something looks wrong, email us with your order number (it starts with MU-) and we’ll check with them.',
      },
    ],
    links: [
      { label: 'Open My tickets', icon: 'ticket-outline', screen: 'MyTickets' },
      { label: 'Email us', icon: 'mail-outline', screen: 'email' },
    ],
  },
  refunds: {
    id: 'refunds',
    title: 'Refunds',
    intro: 'Refunds follow the organiser’s policy shown on each event page.',
    sections: [
      {
        h: 'Cancelled events',
        body: 'If an event is cancelled you don’t need to do anything. We refund the full amount, fees included, to the card you paid with within 5–7 working days.',
      },
      {
        h: 'Postponed or moved events',
        body: 'Your ticket stays valid for the new date. If you can’t make it, you can ask for a refund within 14 days of the change.',
      },
      {
        h: 'Changed your mind?',
        body: 'Some organisers allow refunds up to 7 days before the event. Others don’t, but you can still transfer the ticket to a friend.',
      },
      {
        h: 'When will I see the money?',
        body: 'Refunds reach most cards in 5–7 working days. Your bank may take a little longer to show it.',
      },
    ],
    links: [{ label: 'Ask about a refund', icon: 'mail-outline', screen: 'email' }],
  },
  account: {
    id: 'account',
    title: 'Account',
    intro: 'Manage your sign-in, profile and data.',
    sections: [
      {
        h: 'Change your password',
        body: 'Go to Settings → Change password. You’ll need your current password. If you’ve forgotten it, sign out and use “Forgot password”.',
      },
      {
        h: 'Update your name, email or photo',
        body: 'Open Profile and tap Edit. Changes save to your account straight away.',
      },
      {
        h: 'Get a copy of your data',
        body: 'Settings → Download my data. We email you a link to a file with your profile, orders and tickets.',
      },
      {
        h: 'Delete your account',
        body: 'Settings → Delete account. Upcoming tickets are cancelled without a refund and your points are lost, so transfer tickets you won’t use first.',
      },
    ],
    links: [
      { label: 'Change password', icon: 'key-outline', screen: 'ChangePassword' },
      { label: 'Edit profile', icon: 'person-outline', screen: 'EditProfile' },
      { label: 'Settings', icon: 'settings-outline', screen: 'Settings' },
    ],
  },
};
