/**
 * site.id.ts — every piece of fixed public copy on the Citravel site, in Indonesian.
 * site.en.ts mirrors this file in English; site.ts picks one by the chosen language.
 * Components read their words from here; event data (titles, dates, prices,
 * routes) comes from Supabase. Keep claims factual: no numbers or reviews
 * that are not real.
 */

export const id = {
  name: 'Citravel',
  locale: 'id-ID',
  timeZone: 'Asia/Jakarta',

  meta: {
    title: 'Citravel — Open trip konser ke Jakarta',
    description:
      'Open trip konser ke Jakarta dengan titik jemput di Jabodetabek. Pilih konser, pilih titik jemput, daftar lewat formulir.',
  },

  nav: [
    { to: '/', label: 'Beranda' },
    { to: '/events', label: 'Jadwal' },
    { to: '/past-events', label: 'Trip sebelumnya' },
  ],
  navContactLabel: 'Chat admin',
  navLabel: 'Utama',
  menuOpenLabel: 'Buka menu',
  menuCloseLabel: 'Tutup menu',
  homeLinkLabel: 'Citravel, ke beranda',
  languageLabel: 'Bahasa',
  otherCity: 'Lainnya',

  home: {
    title: 'Berangkat konser bareng, dari kotamu.',
    titleLead: 'Berangkat konser bareng,',
    titleAccent: 'dari kotamu.',
    intro: 'Open trip ke konser di Jakarta, dengan titik jemput di Jabodetabek.',
    citiesChip: (n: number) => `Jemput dari ${n} kota`,
    tripsChip: (n: number) => `${n} jadwal konser`,
    priceChip: (p: string) => `Mulai ${p}`,
    cities: (n: number) => `${n} kota`,
    factsLabel: 'Sekilas',
    priceFrom: (price: string) => `mulai ${price}`,
    extraDays: (n: number) => `+${n} hari`,
    nearestBadge: 'Paling dekat',
    nearestCta: 'Lihat rute & daftar',
    upcomingHeading: 'Jadwal trip',
    allUpcoming: 'Lihat semua jadwal',
    pastHeading: 'Trip sebelumnya',
    allPast: 'Lihat semua',
    noUpcoming: 'Belum ada jadwal trip baru. Ikuti Instagram Citravel untuk info berikutnya.',
  },

  howTo: {
    heading: 'Cara ikut trip',
    steps: [
      'Pilih konser dan titik jemput terdekat.',
      'Isi formulir pendaftaran (Google Form).',
      'Ada pertanyaan? Chat admin di WhatsApp.',
    ],
    cta: 'Chat admin di WhatsApp',
  },

  events: {
    title: 'Jadwal trip',
    intro: 'Semua open trip konser yang masih bisa didaftar, diurutkan dari yang paling dekat.',
    empty: 'Belum ada jadwal trip baru.',
  },

  past: {
    title: 'Trip sebelumnya',
    intro: 'Konser yang sudah kami datangi bareng peserta.',
    empty: 'Belum ada trip sebelumnya.',
    photos: (n: number) => `${n} foto`,
  },

  detail: {
    back: 'Semua jadwal',
    backPast: 'Trip sebelumnya',
    date: 'Tanggal',
    priceFrom: 'Harga mulai',
    venue: 'Venue',
    about: 'Tentang trip ini',
    pickup: 'Pilih titik jemput',
    cityPickerLabel: 'Kota',
    pickupPast: 'Titik jemput',
    priceFromShort: 'mulai',
    register: 'Daftar sekarang',
    registerNote: 'Formulir pendaftaran dibuka di tab baru.',
    documentation: 'Dokumentasi',
    includes: 'Sudah termasuk',
    notes: 'Catatan penting',
    deadline: 'Daftar sampai',
    full: 'Slot penuh',
    fullBody: 'Slot trip ini sudah penuh. Chat admin untuk info daftar tunggu.',
    closed: 'Pendaftaran ditutup',
    closedBody: 'Pendaftaran untuk trip ini sudah ditutup.',
    departs: 'berangkat',
    routeFull: 'Penuh',
    pastNotice: 'Trip ini sudah selesai.',
    notFoundTitle: 'Event tidak ditemukan',
    notFoundBody: 'Mungkin tautannya salah atau event sudah dihapus.',
  },

  footer: {
    areaLabel: 'Kontak',
    rights: 'Citravel',
  },

  imageFallbackLabel: 'Citravel',
}

export type SiteCopy = typeof id
