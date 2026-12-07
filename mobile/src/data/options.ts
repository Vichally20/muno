// Choices for Settings → Language, Currency and Home city.
// Only options marked `available` can be picked today; the rest show as "Coming soon"
// until the app has translations, multi-currency pricing or events in that city.

export type Option = { id: string; label: string; sub?: string; available: boolean };

export const LANGUAGES: Option[] = [
  { id: 'en', label: 'English', sub: 'English (US)', available: true },
  { id: 'es', label: 'Español', sub: 'Spanish', available: false },
  { id: 'fr', label: 'Français', sub: 'French', available: false },
  { id: 'pt', label: 'Português', sub: 'Portuguese', available: false },
  { id: 'de', label: 'Deutsch', sub: 'German', available: false },
  { id: 'yo', label: 'Yorùbá', sub: 'Yoruba', available: false },
];

export const CURRENCIES: Option[] = [
  { id: 'USD', label: 'US dollar', sub: 'USD $', available: true },
  { id: 'EUR', label: 'Euro', sub: 'EUR €', available: false },
  { id: 'GBP', label: 'British pound', sub: 'GBP £', available: false },
  { id: 'CAD', label: 'Canadian dollar', sub: 'CAD $', available: false },
  { id: 'NGN', label: 'Nigerian naira', sub: 'NGN ₦', available: false },
];

// Every city can be chosen as home; only those with `available` have events listed yet.
export const CITIES: Option[] = [
  { id: 'San Francisco, CA', label: 'San Francisco', sub: 'California', available: true },
  { id: 'Oakland, CA', label: 'Oakland', sub: 'California', available: false },
  { id: 'Los Angeles, CA', label: 'Los Angeles', sub: 'California', available: false },
  { id: 'Seattle, WA', label: 'Seattle', sub: 'Washington', available: false },
  { id: 'New York, NY', label: 'New York', sub: 'New York', available: false },
  { id: 'Chicago, IL', label: 'Chicago', sub: 'Illinois', available: false },
  { id: 'London, UK', label: 'London', sub: 'United Kingdom', available: false },
  { id: 'Lagos, NG', label: 'Lagos', sub: 'Nigeria', available: false },
];

export const cityHasEvents = (city: string) => CITIES.some((c) => c.id === city && c.available);
export const cityName = (city: string) => city.split(',')[0];
export const optionLabel = (list: Option[], id: string) => list.find((o) => o.id === id)?.label ?? id;
