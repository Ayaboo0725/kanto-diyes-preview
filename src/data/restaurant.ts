/**
 * Every fact on the site comes from this file (and menu.ts).
 * Sources checked 17 Nov 2026:
 *  - Google Maps listing "Kanto Diyes" (address, phone, hours, rating, review topics)
 *  - Kanto 10 Facebook page (logo, services, email, posts, 3rd-anniversary flyer)
 *  - Marianas Business Journal, 2 Oct 2023 & 8 Apr 2024 (opening, dishes, expansion, owner)
 *  - Marianas Press, 16 Mar 2026 (Saipan Vegas branch, hours, reservations)
 * Anything not confirmed by those sources is deliberately left out.
 */

export type Slot = { open: string; close: string } // 24h "HH:MM", close may be "24:00"

export type Branch = {
  id: string
  name: string
  short: string
  address: string[]
  landmark: string
  phone: string
  phoneHref: string
  hours: Slot[] // same every day
  hoursNote?: string
  mapsUrl: string
  directionsUrl: string
  embedUrl?: string
  since: string
}

export const RESTAURANT = {
  name: 'Kanto Diyes',
  alias: 'Kanto 10',
  tagline: 'Original Bacolod chicken inasal & charcoal BBQ',
  opened: 'September 2023',
  owner: 'Dante Suarez Conlu',
  email: 'dconlu30@gmail.com',
  facebook: 'https://www.facebook.com/profile.php?id=61551312448692',
  facebookHandle: '@kanto10',
  services: ['Dine-in', 'Takeout', 'Delivery', 'Order ahead by phone', 'Group reservations'],
  google: {
    rating: 4.9,
    reviews: 346,
    checked: '17 Nov 2026',
    url: 'https://www.google.com/maps/place/Kanto+Diyes/data=!4m2!3m1!1s0x66d8b15d4eb41457:0x2e8ac1f0d3462462',
    // Topics Google surfaces from review text, with mention counts
    topics: [
      { label: 'Friendly owner', count: 147 },
      { label: 'LA short ribs', count: 41 },
      { label: 'Pork rib BBQ', count: 20 },
      { label: 'Filipino food', count: 20 },
      { label: 'Chicken inasal', count: 16 },
    ],
  },
} as const

export const BRANCHES: Branch[] = [
  {
    id: 'garapan',
    name: 'Kanto Garapan',
    short: 'Garapan · the original',
    address: ['Flores Rosa St, corner of Alaihai Ave', 'Garapan, Saipan 96950'],
    landmark: 'Behind Dollar Days · Plus code 6P49+J68',
    phone: '(670) 233-2228',
    phoneHref: 'tel:+16702332228',
    hours: [
      { open: '11:00', close: '14:00' },
      { open: '17:00', close: '21:00' },
    ],
    mapsUrl: RESTAURANT.google.url,
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=15.2065198,145.7181307',
    embedUrl: 'https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s15.2065198,145.7181307!6i17',
    since: 'Sept 2023',
  },
  {
    id: 'vegas',
    name: 'Kanto Vegas',
    short: 'Saipan Vegas · 2nd floor',
    address: ['2nd floor, Saipan Vegas', 'Middle Road, Chalan Lau Lau, Saipan'],
    landmark: 'Wide dining room & a big parking lot',
    phone: '(670) 488-2227',
    phoneHref: 'tel:+16704882227',
    hours: [
      { open: '11:00', close: '14:00' },
      { open: '17:00', close: '24:00' },
    ],
    hoursNote: 'Dinner hours can run later on Saipan Vegas event nights.',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Saipan+Vegas+Resort+Middle+Road+Saipan',
    directionsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Saipan+Vegas+Resort,+Middle+Road,+Saipan',
    since: 'March 2026',
  },
]

export const MILESTONES = [
  {
    when: 'Sept 2023',
    title: 'A corner in Garapan',
    body: 'Kanto Diyes opens as a 20-seat hole-in-the-wall on Flores Rosa Street, cooking Ilonggo and Cebuano dishes: Bacolod chicken inasal, sugba na lukos, KBL, kansi, balbacua.',
  },
  {
    when: 'Early 2024',
    title: 'Twice the room',
    body: 'The restaurant takes over the space next door and grows to 50 seats, with group reservations. Grilled prawns, beef short ribs and a longganisa combo join the grill.',
  },
  {
    when: 'Mar 2026',
    title: 'Kanto goes upstairs',
    body: 'A second Kanto opens on the second floor of Saipan Vegas on March 8, with a wider dining room, a big parking lot and the same barbecue and Bacolod inasal.',
  },
  {
    when: 'Sept 2026',
    title: 'Three years of coals',
    body: 'Third-anniversary celebrations at both branches, and Original La Paz batchoy arrives on the menu.',
  },
] as const

export const SOURCES = [
  { label: 'Google Maps listing', url: RESTAURANT.google.url },
  { label: 'Kanto 10 on Facebook', url: RESTAURANT.facebook },
  { label: 'Marianas Business Journal, Oct 2023', url: 'https://www.mbjguam.com/businesses-open-relocate-renovate-introduce-offerings' },
  { label: 'Marianas Business Journal, Apr 2024', url: 'https://www.mbjguam.com/restaurants-juice-bar-shoe-store-expansion-and-beauty-salon-among-offerings' },
  { label: 'Marianas Press, Mar 2026', url: 'https://marianaspress.com/news/article/kanto-diyes-opens-second-branch-atop-saipan-vegas' },
] as const
