import openHouseFlyer from '../assets/images/urban/openhouse-flyer.webp';
import { OPEN_HOUSE, openHouseIsUpcoming } from './openHouse';

// Everything the Social page shows comes from this list. To open or close
// an event's ticket sales, flip `open`. Pass ids must match PASS options in
// danceData.ts / TicketModal.tsx (prices are enforced on the server in
// api/_lib/priceCatalog.js — changing a price here alone changes nothing).
export interface SocialEvent {
  id: 'openhouse' | 'invasion' | 'locura' | 'labnight';
  name: string;
  tagline: string;
  month: string; // big date block, e.g. "NOV"
  day: string; // e.g. "22" or "3RD FRI"
  dateLine: string; // e.g. "Sunday, Nov 22 · 4–9 PM"
  open: boolean;
  closedLabel?: string; // shown instead of the price when open is false
  flyer?: string; // closed events show a greyed-out name card instead
  rsvpUrl?: string; // free RSVP event: buttons open this page instead of checkout
  passId: string;
  price: number;
  cta: string;
  priceNote?: string;
  lineup: { time: string; title: string; who?: string }[];
  perks?: string[];
  addOn?: { title: string; detail: string; price: number; passId: string; cta: string };
}

const ALL_EVENTS: SocialEvent[] = [
  {
    id: 'openhouse',
    name: 'Open House',
    tagline: 'New year. New moves.',
    month: 'JAN',
    day: '13',
    dateLine: `Wednesday, Jan 13 · ${OPEN_HOUSE.time}`,
    open: true,
    flyer: openHouseFlyer,
    rsvpUrl: OPEN_HOUSE.url,
    passId: '',
    price: 0,
    cta: 'RSVP free',
    lineup: [],
  },
  {
    id: 'invasion',
    name: 'Bachata Invasion',
    tagline: '90% bachata · 10% salsa',
    month: 'NEXT',
    day: 'TBA',
    dateLine: 'Date TBA',
    open: false,
    closedLabel: 'Date TBA',
    passId: 'social-invasion-10',
    price: 12,
    cta: 'Buy ticket',
    lineup: [
      { time: '8–9 PM', title: 'Class', who: 'Albina & Isaac (AI Urbano / ODT)' },
      { time: '9 PM–1 AM', title: 'Social dancing' },
    ],
  },
  {
    id: 'labnight',
    name: 'Lab Night',
    tagline: 'Practice. Connect. Unwind.',
    month: '3RD',
    day: 'FRI',
    dateLine: 'Date TBA',
    open: false,
    closedLabel: 'Date TBA',
    passId: 'social-labnight',
    price: 12,
    cta: 'Buy pass',
    priceNote: 'Free for active tier members, show your account at the door',
    lineup: [
      { time: '7 PM', title: 'Practice', who: 'Open bachata, salsa & zouk floor' },
      { time: 'All night', title: 'Connect & potluck', who: 'Bring a dish to share' },
      { time: 'Late', title: 'Play', who: 'Bring a board game' },
    ],
  },
  {
    id: 'locura',
    name: 'Bachata Locura',
    tagline: 'Velvet After Dark edition',
    month: 'NEXT',
    day: 'TBA',
    dateLine: 'Date TBA',
    open: false,
    closedLabel: 'Date TBA',
    passId: 'social-locura-door',
    price: 20,
    cta: 'Buy ticket',
    lineup: [
      { time: '4 PM', title: 'Presocial class', who: 'Albina & Isaac' },
      { time: '4–9 PM', title: 'Social dancing' },
    ],
  },
];

export const SOCIAL_EVENTS: SocialEvent[] = ALL_EVENTS.filter((e) => e.id !== 'openhouse' || openHouseIsUpcoming());
