/**
 * Things to fill in before launch.
 *
 * LEGAL_URLS: when set, Terms / Privacy open that page; while null they open the
 * in-app Legal screen, which shows placeholder text.
 */
export const LEGAL_URLS: Record<'terms' | 'privacy', string | null> = {
  terms: null,
  privacy: null,
};

/** Where "Email us" sends mail. Placeholder: replace with your support inbox. */
export const SUPPORT_EMAIL = 'support@example.com';

/** The public website, used for share links (e.g. 'https://example.com'). Null: shares send text only. */
export const WEB_URL: string | null = null;
