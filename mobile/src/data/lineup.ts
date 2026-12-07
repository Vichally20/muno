// Sample lineups — swap for your API. The first entries match each event's `lineup` initials.

export type Act = {
  name: string;
  initials: string;
  /** Genre for artists; "Home" / "Away" for teams. */
  role: string;
  /** Set time or kick-off, in the venue's local time. */
  time: string;
  stage?: string;
  headliner?: boolean;
};

export const LINEUPS: Record<string, Act[]> = {
  'neon-tides': [
    { name: 'Kai Adeyemi', initials: 'KA', role: 'Afrobeats', time: '12:30 AM', stage: 'Main Stage', headliner: true },
    { name: 'Luna Marquez', initials: 'LM', role: 'Alt-pop', time: '11:00 PM', stage: 'Main Stage', headliner: true },
    { name: 'Sol Okafor', initials: 'SO', role: 'Electronic', time: '12:00 AM', stage: 'Harbor Stage', headliner: true },
    { name: 'Static Bloom', initials: 'SB', role: 'Indie electronic', time: '1:15 AM', stage: 'Harbor Stage' },
    { name: 'Tide Theory', initials: 'TT', role: 'Electronic', time: '10:30 PM', stage: 'Harbor Stage' },
    { name: 'Ozi & The Current', initials: 'OC', role: 'Afro-house', time: '9:30 PM', stage: 'Main Stage' },
    { name: 'Mara Vey', initials: 'MV', role: 'House', time: '9:00 PM', stage: 'Harbor Stage' },
    { name: 'Juno Park', initials: 'JP', role: 'Alt-pop', time: '8:00 PM', stage: 'Main Stage' },
    { name: 'Ade Lowe', initials: 'AL', role: 'Amapiano', time: '7:30 PM', stage: 'Harbor Stage' },
    { name: 'Nova Reyes', initials: 'NR', role: 'Synth-pop', time: '6:45 PM', stage: 'Main Stage' },
    { name: 'Kofi Blue', initials: 'KB', role: 'Afrobeats', time: '6:15 PM', stage: 'Harbor Stage' },
    { name: 'DJ Wren', initials: 'DW', role: 'Closing set', time: '1:30 AM', stage: 'Main Stage' },
  ],
  'midnight-jazz': [
    { name: 'Nia Whitfield', initials: 'NW', role: 'Vocal jazz', time: '11:00 PM', headliner: true },
    { name: 'Theo James Trio', initials: 'TJ', role: 'Piano trio', time: '10:00 PM', headliner: true },
    { name: 'Rosa Lind Quartet', initials: 'RL', role: 'Bebop', time: '9:15 PM' },
    { name: 'Marcus Bell', initials: 'MB', role: 'Late-night sax', time: '12:15 AM' },
  ],
  'laugh-riot': [
    { name: 'Rhea Banks', initials: 'RB', role: 'Headline set', time: '9:30 PM', headliner: true },
    { name: 'Dev Ellis', initials: 'DE', role: 'Stand-up', time: '9:05 PM' },
    { name: 'Maya Kline', initials: 'MK', role: 'Stand-up', time: '8:45 PM' },
    { name: 'Tom Ashby', initials: 'TA', role: 'Stand-up', time: '8:25 PM' },
    { name: 'Jules Ortega', initials: 'JO', role: 'Musical comedy', time: '8:10 PM' },
    { name: 'Priya Nair', initials: 'PN', role: 'Host', time: '8:00 PM' },
  ],
  'city-derby': [
    { name: 'Northgate FC', initials: 'NG', role: 'Home', time: 'Kick-off 4:00 PM', headliner: true },
    { name: 'Riverside Vale', initials: 'RV', role: 'Away', time: 'Kick-off 4:00 PM', headliner: true },
  ],
  'aurora-sound': [
    { name: 'Astra Vale', initials: 'AV', role: 'Ambient', time: '9:45 PM', stage: 'Dome', headliner: true },
    { name: 'Iris Okoye', initials: 'IO', role: 'Neo-soul', time: '8:45 PM', stage: 'Terrace', headliner: true },
    { name: 'Field Theory', initials: 'FT', role: 'Modular synth', time: '10:30 PM', stage: 'Dome' },
    { name: 'Mirae Song', initials: 'MS', role: 'Dream-pop', time: '8:00 PM', stage: 'Terrace' },
    { name: 'Hollow Pines', initials: 'HP', role: 'Downtempo', time: '7:30 PM', stage: 'Dome' },
  ],
};

export const lineupFor = (eventId: string): Act[] => LINEUPS[eventId] ?? [];
