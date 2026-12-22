import { ClassItem, PassOption, SpecialEvent, FAQItem, StudioInfo } from '../types';

export const STUDIO_INFO: StudioInfo = {
  name: 'Dance Factory',
  mallName: 'WestShore Plaza Mall',
  address: '334 Westshore Plaza A10',
  cityStateZip: 'Tampa, FL 33609',
  fullAddress: '334 Westshore Plaza A10, Tampa, FL 33609',
  parkingInfo: 'Free Mall Parking right outside the main mall entrance near Dance Factory studio (A10 suite).',
  instagram: '@AI.URBANO',
  instagramUrl: 'https://www.instagram.com/ai.urbano/',
  whatsappLink: 'https://chat.whatsapp.com/IyKDtYQCAf44qtuYW7etiU?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAcGRvZgJleHRuA2FlbQIxMQBzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAacPtCM2gsXFFtGsj4gUK0hrWwuA_MFJPWCxeCOuxeZF6nSUSbKq_hm3nAOE0w_aem_e0SV09i_86LWoQO9SP46Tw',
  googleMapsUrl: 'https://www.google.com/maps/place/AI+Urbano/@27.9464832,-82.5272046,17z/data=!4m18!1m9!3m8!1s0x88c2c34d346e81f9:0xb7e00c082c6ea9c6!2sAI+Urbano!8m2!3d27.9464832!4d-82.5272046!9m1!1b1!16s%2Fg%2F11z9n2wb01!3m7!1s0x88c2c34d346e81f9:0xb7e00c082c6ea9c6!8m2!3d27.9464832!4d-82.5272046!9m1!1b1!16s%2Fg%2F11z9n2wb01?entry=ttu&g_ep=EgoyMDI2MDcyMS4wIKXMDSoASAFQAw%3D%3D',
  googleReviewUrl: 'https://www.google.com/maps/place/AI+Urbano/@27.9464832,-82.5272046,17z/data=!4m18!1m9!3m8!1s0x88c2c34d346e81f9:0xb7e00c082c6ea9c6!2sAI+Urbano!8m2!3d27.9464832!4d-82.5272046!9m1!1b1!16s%2Fg%2F11z9n2wb01!3m7!1s0x88c2c34d346e81f9:0xb7e00c082c6ea9c6!8m2!3d27.9464832!4d-82.5272046!9m1!1b1!16s%2Fg%2F11z9n2wb01?entry=ttu&g_ep=EgoyMDI2MDcyMS4wIKXMDSoASAFQAw%3D%3D',
  phone: '(813) 555-URBAN',
  amenities: [
    'Sprung Hardwood Dance Floor',
    'Full Wall Mirrors & Studio Lighting',
    'Climate Controlled Air Conditioning',
    'Free Ample Mall Parking',
    'Restrooms & Changing Area',
    'Surround Sound Audio System'
  ]
};

export const CLASSES_DATA: ClassItem[] = [
  {
    id: 'skills-drills',
    time: '8:00 PM - 9:00 PM',
    title: 'Skills & Drills',
    level: 'Open Level',
    tag: 'Technique & Styling',
    description: 'An all-levels training hour focused on solo movement, refining lead & follow technique, and footwork that translates directly to the social dance floor.',
    focus: [
      'Solo movement & body control',
      'Lead & follow technique refinement',
      'Urban footwork & syncopated pasitos',
      'Practical social-floor skills'
    ],
    recommendedFor: 'All levels wanting to improve body movement, control, confidence, and musicality.',
    instructorNote: 'High energy drills session that translates directly into social dancing smoothness.',
    iconName: 'Zap'
  },
  {
    id: 'urban-flow',
    time: '9:00 PM - 10:00 PM',
    title: 'Urban Flow Partner Work',
    level: 'Intermediate',
    tag: 'Sensual & Combinations',
    description: 'A progressive intermediate course blending traditional and modern bachata — refining technique, musical creativity, and footwork into effortless flow.',
    focus: [
      'Musicality & creative interpretation',
      'Urban flow turn combinations',
      'Dip safety & weight support',
      'Footwork & flow on the floor'
    ],
    recommendedFor: 'Dancers comfortable with basics ready for intermediate combos and sensual urban dynamics.',
    instructorNote: 'Must have basic timing and turns down. We focus heavily on musicality and smooth flow!',
    iconName: 'Flame'
  }
];

// Classes now run in 6-week cycles. The old 4-week tier passes below stay
// defined for past buyers but are no longer offered.
// For the next cycle, update the dates here, in the cycle-* passes below,
// in api/_lib/cycle.js and in api/_lib/notify.js.
export const CYCLE = { dates: 'Jan 20 – Feb 24', startsAt: '2027-01-20T05:00:00Z', endsAt: '2027-02-25T04:59:59Z' };

// A Wednesday with no class: greys out the lineup and drop-ins until that
// night is over, then everything reopens by itself. Keep in sync with
// NO_CLASS_UNTIL in api/_lib/noClass.js. 6-week passes stay on sale.
export const NO_CLASS = { date: 'Wed, Dec 23', until: '2026-12-24T05:00:00Z' };
export const noClassThisWeek = (now: Date = new Date()): boolean => now < new Date(NO_CLASS.until);

// The 7 PM beginner class. It starts with the cycle on Jan 20 (7 PM is
// free practice before then).
export const FOUNDATIONS_CLASS = {
  id: 'foundations',
  time: '7:00 PM - 8:00 PM',
  title: 'Bachata Foundations',
  level: 'Beginner',
  note: 'starts Jan 20'
};

// 7:00-8:00 PM Wednesday is NOT a ticketed class: it's a free practice
// social, with optional 10-minute private lessons ($10 each) booked by slot
// in ScheduleSection (see src/utils/privateLessons.ts). Kept separate from
// CLASSES_DATA on purpose so it can't be picked in any class/tier selector.
export const PRACTICE_HOUR = {
  time: '7:00 PM - 8:00 PM',
  title: 'FREE PRACTICE SOCIAL',
  subtitle: '(10-minute private lessons for $10)',
  note: 'Come practice for free. Want one-on-one feedback? Grab a 10-minute private lesson slot below.'
};

export const PRIVATE_LESSON_PASS_OPTION: PassOption = {
  id: 'private-lesson',
  name: 'Private Lesson (10 min)',
  price: 10,
  tagline: 'Wednesday, 7:00 PM - 8:00 PM @ Dance Factory Tampa',
  classesCount: 1,
  popular: false,
  features: [
    '10-minute one-on-one private lesson',
    'Your time slot is reserved just for you',
    'Held during our Free Practice Social'
  ],
  type: 'drop_in_1'
};

export const BACHATA_INVASION_PASS_OPTION: PassOption = {
  id: 'social-invasion-10',
  name: 'Bachata Invasion Social Pass',
  price: 12,
  tagline: 'Friday, December 18th @ Dance Factory Tampa (8:00 PM - 1:00 AM)',
  classesCount: 1,
  popular: true,
  features: [
    '8:00 - 9:00 PM Urban Bachata Class by Albina & Isaac (AI Urbano / ODT)',
    '9:00 PM - 1:00 AM Social Dancing with DJ Mambo Tribe (90% Bachata / 10% Salsa)',
    'Dance Factory Tampa (Westshore Plaza Mall Unit A10)',
    'Free Ample Mall Parking',
    'Digital Mobile Pass with Instant Check-In'
  ],
  type: 'drop_in_1'
};

export const SOCIAL_PASS_OPTION: PassOption = {
  id: 'social-presale',
  name: 'Bachata Locura Social Pass',
  price: 15,
  tagline: 'Sunday, November 22nd @ Westshore Plaza Mall (Presocial Class + Social)',
  classesCount: 1,
  popular: true,
  features: [
    'Presocial Class with Albina & Isaac (4:00 PM)',
    'Social Dancing with DJ JR (4:00 PM - 9:00 PM)',
    'Westshore Plaza Mall Venue (334 Westshore Plaza, Unit A10)',
    'Digital Mobile Pass with Instant Check-In'
  ],
  type: 'drop_in_1'
};

// The regular ($20) Locura price, sold online — this is what's
// purchasable now that the $15 pre-sale window has ended (pre-sale
// closed 9/19; the event itself is 9/20). Same real event as
// SOCIAL_PASS_OPTION above (same admission, same night) — deliberately
// keeps "Bachata Locura Social Pass" as a prefix in its own `name` so
// every place that matches on "contains Locura" (email theming, past-
// event detection, check-in filtering, etc.) keeps working automatically
// — see api/_lib/priceCatalog.js and api/_lib/discountEvents.js for the
// two places that needed an explicit new entry for this exact name
// (server-side price + the once-per-event discount key).
export const SOCIAL_PASS_DOOR_OPTION: PassOption = {
  id: 'social-locura-door',
  name: 'Bachata Locura Social Pass - Regular Price',
  price: 20,
  tagline: 'Sunday, November 22nd @ Westshore Plaza Mall (Presocial Class + Social)',
  classesCount: 1,
  popular: true,
  features: [
    'Presocial Class with Albina & Isaac (4:00 PM)',
    'Social Dancing with DJ JR (4:00 PM - 9:00 PM)',
    'Westshore Plaza Mall Venue (334 Westshore Plaza, Unit A10)',
    'Digital Mobile Pass with Instant Check-In'
  ],
  type: 'drop_in_1'
};

export const BOOT_CAMP_PASS_OPTION: PassOption = {
  id: 'social-bootcamp',
  name: 'Bachata Battle Boot Camp',
  price: 45,
  tagline: 'Sunday, November 22nd @ Dance Factory Tampa (1:30 PM - 3:30 PM) — Before Bachata Locura',
  classesCount: 1,
  popular: false,
  features: [
    'Technique, Musicality & Partnerwork Workshop',
    'Taught by Albina & Isaac',
    'Full Day Pass — Same Day as Bachata Locura',
    'Dance Factory Tampa (334 Westshore Plaza, Unit A10)',
    'Digital Mobile Pass with Instant Check-In'
  ],
  type: 'drop_in_1'
};

export const LAB_NIGHT_PASS_OPTION: PassOption = {
  id: 'social-labnight',
  name: 'AI Urbano Lab Night',
  price: 12,
  tagline: 'Every 3rd Friday of the Month @ Westshore Plaza Mall (7:00 PM - 10:30 PM)',
  classesCount: 1,
  popular: false,
  features: [
    'Free for Active Tier Members (Show Your Account at the Door)',
    'Free for Current Dance Factory Students (Show ID at Door)',
    'Practice: Open Salsa, Bachata & Zouk Floor',
    'Connect: Social Dancing with the Community',
    'Potluck: Bring a Dish to Share',
    'Play: Board Games — Bring Your Favorite!',
    'Westshore Plaza Mall (334 Westshore Plaza, Unit A10)'
  ],
  type: 'drop_in_1'
};

export const PASS_OPTIONS: PassOption[] = [
  // 6-week cycle, priced by classes per week. Names and prices must match
  // api/_lib/priceCatalog.js; the "Tier N:" prefix activates membership.
  {
    id: 'cycle-1',
    name: 'Tier 1: 6-Week Cycle (1 Class)',
    price: 100,
    tagline: 'Every Wednesday, Jan 20 – Feb 24',
    classesCount: 1,
    popular: false,
    features: [
      '1 class every Wednesday, Jan 20 – Feb 24',
      '20% off ODT socials'
    ],
    type: 'cycle_4week'
  },
  {
    id: 'cycle-2',
    name: 'Tier 2: 6-Week Cycle (2 Classes)',
    price: 120,
    tagline: 'Every Wednesday, Jan 20 – Feb 24',
    classesCount: 2,
    popular: false,
    features: [
      '2 classes every Wednesday, Jan 20 – Feb 24',
      '20% off ODT socials'
    ],
    type: 'cycle_4week'
  },
  {
    id: 'cycle-3',
    name: 'Tier 3: 6-Week Cycle (3 Classes)',
    price: 140,
    tagline: 'Every Wednesday, Jan 20 – Feb 24',
    classesCount: 3,
    popular: false,
    features: [
      'All 3 classes every Wednesday, Jan 20 – Feb 24',
      '20% off ODT socials'
    ],
    type: 'cycle_4week'
  },
  {
    id: 'track-skills',
    name: 'Tier 1: Skills & Drills',
    price: 80,
    tagline: 'Skills & Drills every Wednesday for 4 weeks.',
    classesCount: 4,
    popular: false,
    features: [
      '4 weeks of Skills & Drills (8:00-9:00 PM)',
      'Free practice time every Wednesday (7:00-8:00 PM)',
      'Access to our monthly Lab Night Practice Social',
      '20% off ODT socials',
      '10% off private lessons'
    ],
    type: 'cycle_4week'
  },
  {
    id: 'track-urbanflow',
    name: 'Tier 2: Urban Flow Style',
    price: 80,
    tagline: 'Urban Flow Partner Work every Wednesday for 4 weeks.',
    classesCount: 4,
    popular: false,
    features: [
      '4 weeks of Urban Flow Partner Work (9:00-10:00 PM)',
      'Free practice time every Wednesday (7:00-8:00 PM)',
      'Access to our monthly Lab Night Practice Social',
      '20% off ODT socials',
      '10% off private lessons'
    ],
    type: 'cycle_4week'
  },
  {
    id: 'dropin-1',
    name: '1 Class Drop-In',
    price: 20,
    tagline: 'Any 1 Wednesday class',
    classesCount: 1,
    popular: false,
    features: [
      'Valid for 1 class of your choice',
      'Digital Ticket on your phone'
    ],
    type: 'drop_in_1'
  },
  {
    id: 'dropin-2',
    name: '2 Class Drop-In',
    price: 35,
    tagline: 'Any 2 Wednesday classes',
    classesCount: 2,
    popular: false,
    features: [
      'Valid for 2 classes of your choice',
      'Flexible drop-in attendance',
      'Digital Ticket on your phone'
    ],
    type: 'drop_in_2'
  },
  {
    id: 'dropin-3',
    name: '3 Class Drop-In',
    price: 50,
    tagline: 'All 3 Wednesday classes in one night',
    classesCount: 3,
    popular: false,
    features: [
      'Foundations, Skills & Drills and Urban Flow Partner Work',
      'Digital Ticket on your phone'
    ],
    type: 'drop_in_full'
  }
];

// Bachata X1 — private/semi-private 90-minute training sessions with
// Albina & Antonio. Kept separate from PASS_OPTIONS (the weekly group
// tiers) since this is a distinct offering with its own page.
export const X1_MONTHLY_PASS_OPTION: PassOption = {
  id: 'x1-monthly',
  name: 'Bachata X1 Monthly',
  price: 100,
  tagline: '90-minute private training sessions with Albina & Antonio',
  classesCount: 4,
  popular: true,
  features: [
    'Weekly 90-minute private session',
    'Direct coaching from Albina & Antonio',
    'Warm Up, Mobility, Isolation, Train, Concept, Movement, Apply',
    'Digital Ticket on your phone'
  ],
  type: 'cycle_4week'
};

export const X1_DROPIN_PASS_OPTION: PassOption = {
  id: 'x1-dropin',
  name: 'Bachata X1 Drop-In',
  price: 30,
  tagline: 'One 90-minute private session with Albina & Antonio',
  classesCount: 1,
  features: [
    'One 90-minute private session',
    'Direct coaching from Albina & Antonio',
    'Digital Ticket on your phone'
  ],
  type: 'drop_in_1'
};

export const SPECIAL_EVENTS: SpecialEvent[] = [
  {
    id: 'cycle-1',
    title: '4-WEEK URBAN BACHATA TRACKS',
    badge: 'PROGRESSIVE COURSES',
    dateString: 'Starts the day you enroll — every Wednesday for 4 weeks',
    isoDate: '',
    description: 'Structured 4-week tracks (Tier 1 Skills & Drills $80, Tier 2 Urban Flow Style $80) designed to elevate your social dancing confidence, technique, connection, and urban flow. Your 4 weeks start the moment you enroll — not on a fixed shared schedule.',
    highlightText: '4-Week Tiers • Skills & Drills ($80) • Urban Flow Style ($80)',
    isFree: false,
    ctaText: 'Register for 4-Week Tracks'
  }
];

export const FAQ_DATA: FAQItem[] = [
  {
    question: 'Where can I learn bachata in Tampa?',
    answer: 'AI Urbano, inside Dance Factory at WestShore Plaza Mall (334 Westshore Plaza A10, Tampa, FL 33609) — free parking, every Wednesday.',
    category: 'Location'
  },
  {
    question: 'How much do bachata classes cost in Tampa?',
    answer: 'Drop-ins are $20 for 1 class, $35 for 2 and $50 for all 3. Our next 6-week cycle runs Jan 20 to Feb 24: $100 for 1 class a week, $120 for 2, $140 for all 3.',
    category: 'Pricing'
  },
  {
    question: 'Do I need a partner to take bachata classes?',
    answer: 'No — we rotate partners all class so everyone gets to practice leading and following.',
    category: 'Classes'
  },
  {
    question: 'Is bachata hard to learn for beginners?',
    answer: 'Not at all. It runs on a simple 8-count rhythm, so most beginners pick up the basics within their first couple classes.',
    category: 'Classes'
  },
  {
    question: 'What should I wear to a bachata class?',
    answer: 'Comfortable athletic wear and smooth-soled shoes for easy pivots. Skip heavy boots or high-grip sneakers.',
    category: 'General'
  },
  {
    question: 'How long does it take to learn bachata?',
    answer: 'Basic timing and connection click within 1–2 classes; smooth, confident flow usually takes 2–3 months of consistent practice.',
    category: 'General'
  },
  {
    question: 'Where is Dance Factory located inside WestShore Plaza Mall?',
    answer: 'Suite A10 (334 Westshore Plaza A10, Tampa, FL 33609) — park in the main mall lot near the exterior entrance.',
    category: 'Location'
  }
];

export const INSTAGRAM_HIGHLIGHTS = [
  {
    caption: 'Sensual body waves & urban connection in flow class! 🔥 #UrbanBachata #AIBachata #TampaDance',
    likes: '428',
    tag: 'Urban Flow'
  },
  {
    caption: 'Skills & Drills night! Working on clean pasitos and isolations. 👟🕺 #BachataTampa',
    likes: '312',
    tag: 'Drills'
  },
  {
    caption: 'Foundations squad locking in that 8-count rhythm! Everyone killed it tonight. 👑',
    likes: '580',
    tag: 'Beginners'
  }
];
