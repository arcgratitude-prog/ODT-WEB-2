import invasionFlyer from '../assets/images/bachata_invasion_flyer.jpg';
import locuraFlyer from '../assets/images/bachata_locura_flyer.jpg';
import labNightFlyer from '../assets/images/lab_night_flyer.jpg';

// Everything the Social page shows comes from this list. To open or close
// an event's ticket sales, flip `open`. Pass ids must match PASS options in
// danceData.ts / TicketModal.tsx (prices are enforced on the server in
// api/_lib/priceCatalog.js — changing a price here alone changes nothing).
export interface SocialEvent {
  id: 'invasion' | 'locura' | 'labnight';
  name: string;
  tagline: string;
  month: string; // big date block, e.g. "NOV"
  day: string; // e.g. "22" or "3RD FRI"
  dateLine: string; // e.g. "Sunday, Nov 22 · 4–9 PM"
  open: boolean;
  flyer: string;
  passId: string;
  price: number;
  cta: string;
  priceNote?: string;
  lineup: { time: string; title: string; who?: string }[];
  perks?: string[];
  addOn?: { title: string; detail: string; price: number; passId: string; cta: string };
}

export const SOCIAL_EVENTS: SocialEvent[] = [
  {
    id: 'locura',
    name: 'Bachata Locura',
    tagline: 'Velvet After Dark edition',
    month: 'NOV',
    day: '22',
    dateLine: 'Sunday, Nov 22 · 4–9 PM',
    open: true,
    flyer: locuraFlyer,
    passId: 'social-locura-door',
    price: 20,
    cta: 'Get tickets',
    priceNote: 'College students $15 with ID at the door',
    lineup: [
      { time: '4 PM', title: 'Presocial class', who: 'Albina & Isaac' },
      { time: '4–9 PM', title: 'Social dancing', who: 'DJ JR' },
      { time: 'Live', title: 'Performances', who: 'Xavier & Jairo · Victoria & Shane' },
    ],
    addOn: {
      title: 'Bachata Battle Boot Camp',
      detail: '1:30–3:30 PM, same day · Albina & Isaac · includes the Locura social after',
      price: 45,
      passId: 'social-bootcamp',
      cta: 'Add boot camp',
    },
  },
  {
    id: 'invasion',
    name: 'Bachata Invasion',
    tagline: '90% bachata · 10% salsa',
    month: 'DEC',
    day: '11',
    dateLine: 'Friday, Dec 11 · 8 PM–1 AM',
    open: false,
    flyer: invasionFlyer,
    passId: 'social-invasion-10',
    price: 12,
    cta: 'Get tickets',
    lineup: [
      { time: '8 PM', title: 'Class', who: 'Albina & Isaac' },
      { time: '9 PM–1 AM', title: 'Social dancing', who: 'DJ JR' },
    ],
  },
  {
    id: 'labnight',
    name: 'Lab Night',
    tagline: 'Practice. Connect. Unwind.',
    month: '3RD',
    day: 'FRI',
    dateLine: 'Every 3rd Friday · 7–10:30 PM',
    open: false,
    flyer: labNightFlyer,
    passId: 'social-labnight',
    price: 12,
    cta: 'Get pass',
    priceNote: 'Free for active tier members, show your account at the door',
    lineup: [
      { time: '7 PM', title: 'Practice', who: 'Open bachata, salsa & zouk floor' },
      { time: 'All night', title: 'Connect & potluck', who: 'Bring a dish to share' },
      { time: 'Late', title: 'Play', who: 'Bring a board game' },
    ],
  },
];
