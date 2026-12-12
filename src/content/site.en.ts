/**
 * site.en.ts — the English version of site.id.ts (same keys, same facts).
 * Event data typed by admins (titles, descriptions, notes) stays in Indonesian.
 */
import type { SiteCopy } from './site.id'

export const en: SiteCopy = {
  name: 'Citravel',
  locale: 'en-AU',
  timeZone: 'Asia/Jakarta',

  meta: {
    title: 'Citravel — Concert trips to Jakarta',
    description:
      'Group trips to concerts in Jakarta with pickup points across Greater Jakarta. Choose a concert, choose your pickup point, register with a form.',
  },

  nav: [
    { to: '/', label: 'Home' },
    { to: '/events', label: 'Schedule' },
    { to: '/past-events', label: 'Past trips' },
  ],
  navContactLabel: 'Chat with us',
  navLabel: 'Main',
  menuOpenLabel: 'Open menu',
  menuCloseLabel: 'Close menu',
  homeLinkLabel: 'Citravel, home',
  languageLabel: 'Language',
  otherCity: 'Other',

  home: {
    title: 'Go to the concert together, from your city.',
    titleLead: 'Go to the concert together,',
    titleAccent: 'from your city.',
    intro: 'Group trips to concerts in Jakarta, with pickup points across Greater Jakarta.',
    citiesChip: (n: number) => `Pickup in ${n} cities`,
    tripsChip: (n: number) => (n === 1 ? '1 upcoming concert' : `${n} upcoming concerts`),
    priceChip: (p: string) => `From ${p}`,
    cities: (n: number) => (n === 1 ? '1 city' : `${n} cities`),
    factsLabel: 'At a glance',
    priceFrom: (price: string) => `from ${price}`,
    extraDays: (n: number) => (n === 1 ? '+1 day' : `+${n} days`),
    nearestBadge: 'Coming up next',
    nearestCta: 'See pickups & register',
    upcomingHeading: 'Trip schedule',
    allUpcoming: 'See full schedule',
    pastHeading: 'Past trips',
    allPast: 'See all',
    noUpcoming: 'No new trips yet. Follow Citravel on Instagram for the next one.',
  },

  howTo: {
    heading: 'How to join',
    steps: [
      'Choose a concert and your nearest pickup point.',
      'Fill in the registration form (Google Form).',
      'Questions? Chat with us on WhatsApp.',
    ],
    cta: 'Chat with us on WhatsApp',
  },

  events: {
    title: 'Trip schedule',
    intro: 'Every concert trip still open for registration, nearest first.',
    empty: 'No new trips yet.',
  },

  past: {
    title: 'Past trips',
    intro: 'Concerts we have been to with our travellers.',
    empty: 'No past trips yet.',
    photos: (n: number) => (n === 1 ? '1 photo' : `${n} photos`),
  },

  detail: {
    back: 'Full schedule',
    backPast: 'Past trips',
    date: 'Date',
    priceFrom: 'From',
    venue: 'Venue',
    about: 'About this trip',
    pickup: 'Choose a pickup point',
    cityPickerLabel: 'City',
    pickupPast: 'Pickup points',
    priceFromShort: 'from',
    register: 'Register now',
    registerNote: 'The registration form opens in a new tab.',
    documentation: 'Photos',
    includes: "What's included",
    notes: 'Good to know',
    deadline: 'Register by',
    full: 'Fully booked',
    fullBody: 'This trip is fully booked. Chat with us to join the waitlist.',
    closed: 'Registration closed',
    closedBody: 'Registration for this trip has closed.',
    departs: 'departs',
    routeFull: 'Full',
    pastNotice: 'This trip has finished.',
    notFoundTitle: 'Trip not found',
    notFoundBody: 'The link may be wrong, or the trip has been removed.',
  },

  footer: {
    areaLabel: 'Contact',
    rights: 'Citravel',
  },

  imageFallbackLabel: 'Citravel',
}
