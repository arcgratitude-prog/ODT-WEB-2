// The free AI Urbano open house. The page itself is OpenHousePage.tsx;
// everything that links to it across the site reads from here.
export const OPEN_HOUSE = {
  url: '/openhouse',
  photo: '/openhouse/hero.jpg',
  shortDate: 'Wed, Jan 13',
  time: '7–10 PM',
  date: new Date(2027, 0, 13),
  endsAt: '2027-01-13T22:00:00-05:00', // links disappear after this
};

export const openHouseIsUpcoming = (now: Date = new Date()): boolean => now < new Date(OPEN_HOUSE.endsAt);
