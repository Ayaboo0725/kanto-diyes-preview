/**
 * MENU: dish names and descriptions are limited to what the restaurant, local
 * press or its own photos confirm. Prices are NOT published anywhere online, so
 * `price` is left empty on purpose. Add a value (e.g. '$12.95') and it appears
 * automatically on the site.
 */
import type { ImageName } from '../components/Img'

export type MenuCategory = 'grill' | 'visayan' | 'sweets'

export type MenuItem = {
  id: string
  name: string
  local?: string
  description: string
  category: MenuCategory
  image?: ImageName
  tags?: ('Signature' | 'Google favorite' | 'New' | 'Ask today')[]
  price?: string
}

export const CATEGORIES: {
  id: MenuCategory
  label: string
  kicker: string
  blurb: string
  /** sharpest real photo for the category's editorial image */
  feature: { image: ImageName; name: string; alt: string }
}[] = [
  {
    id: 'grill',
    label: 'From the Grill',
    kicker: 'Inasal & BBQ',
    blurb:
      'Grill sets are served on banana leaf with garlic-topped rice, atchara (pickled papaya), calamansi, dipping sauce and a bowl of soup.',
    feature: { image: 'inasal-plate', name: 'Bacolod Chicken Inasal', alt: 'Charred chicken inasal on banana leaf with garlic rice, atchara and soy-vinegar dip' },
  },
  {
    id: 'visayan',
    label: 'Visayan Classics',
    kicker: 'Ilonggo & Cebuano',
    blurb:
      'Home-style dishes from Iloilo, Bacolod and Cebu. These have been on the lineup since opening day; call or ask your server what is cooking today.',
    feature: { image: 'batchoy-egg', name: 'Original La Paz Batchoy', alt: 'La Paz batchoy noodle soup with pork, liver, chicharon, scallions and an egg yolk' },
  },
  {
    id: 'sweets',
    label: 'Sweets & Sips',
    kicker: 'Something cold',
    blurb: 'Saipan heat calls for shaved ice. Cold drinks are in the cooler.',
    feature: { image: 'halo-halo', name: 'Halo-Halo Overload', alt: 'Halo-halo piled with ube, leche flan, sweet corn, red jelly, jackfruit and cereal crunch' },
  },
]

export const MENU: MenuItem[] = [
  // ── From the grill ─────────────────────────────────────────
  {
    id: 'chicken-inasal',
    name: 'Bacolod Chicken Inasal',
    local: 'Original Bacolod inasal',
    description:
      'The dish on the wall sign. Chicken done the Western Visayas way, marinated and grilled over charcoal until the skin chars and blisters.',
    category: 'grill',
    image: 'set-inasal',
    tags: ['Signature'],
  },
  {
    id: 'pork-belly-inasal',
    name: 'Pork Belly Inasal',
    description: 'Pork belly grilled inasal-style until the edges turn crisp and almost charred.',
    category: 'grill',
    image: 'set-pork-belly',
  },
  {
    id: 'pork-rib-bbq',
    name: 'Pork Rib BBQ',
    local: 'Spareribs barbecue',
    description: 'Pork spareribs grilled over the coals and glazed until they go deep mahogany and sticky at the bone.',
    category: 'grill',
    image: 'set-pork-ribs',
    tags: ['Google favorite'],
  },
  {
    id: 'la-short-ribs',
    name: 'LA Beef Short Ribs',
    description: 'Cross-cut beef short ribs seared hard over charcoal. The most-mentioned dish in Kanto’s Google reviews.',
    category: 'grill',
    image: 'set-short-ribs',
    tags: ['Google favorite'],
  },
  {
    id: 'grilled-prawns',
    name: 'Grilled Prawn Set',
    description: 'Big prawns, butterflied so they peel easily, then grilled in the shell.',
    category: 'grill',
    image: 'prawns',
  },
  {
    id: 'sugba-na-lukos',
    name: 'Sugba na Lukos',
    local: 'Grilled squid',
    description: 'Ilonggo for grilled squid. Whole squid charred over the coals, tentacles and all.',
    category: 'grill',
    image: 'set-squid',
  },
  {
    id: 'skewers',
    name: 'BBQ Skewers',
    description: 'Barbecue sticks straight off the grill. Good for the table, good for takeout.',
    category: 'grill',
  },
  {
    id: 'longganisa-combo',
    name: 'Longganisa & Hotdog Combo',
    local: 'Longganisa chorizo',
    description: 'Filipino longganisa chorizo and hotdog, grilled and served as a combo.',
    category: 'grill',
  },

  // ── Visayan classics ───────────────────────────────────────
  {
    id: 'la-paz-batchoy',
    name: 'Original La Paz Batchoy',
    local: 'Iloilo noodle soup',
    description:
      'Iloilo’s famous noodle bowl: egg noodles in pork broth topped with sliced pork, liver, crushed chicharon, scallions and fried garlic.',
    category: 'visayan',
    image: 'batchoy-egg',
    tags: ['New'],
  },
  {
    id: 'kansi',
    name: 'Kansi',
    local: 'Ilonggo beef-shank soup',
    description: 'The sour beef shank and bone-marrow soup Ilonggos swear by as a hangover cure.',
    category: 'visayan',
    tags: ['Ask today'],
  },
  {
    id: 'kbl',
    name: 'KBL',
    local: 'Kadyos, baboy, langka',
    description: 'Pigeon peas, pork and young jackfruit simmered into a sour, smoky Ilonggo stew.',
    category: 'visayan',
    tags: ['Ask today'],
  },
  {
    id: 'balbacua',
    name: 'Balbacua',
    local: 'Cebuano beef stew',
    description: 'Beef and collagen-rich cuts slow-cooked with spices until the broth turns sticky and rich.',
    category: 'visayan',
    tags: ['Ask today'],
  },
  {
    id: 'paklay',
    name: 'Paklay',
    local: 'Cebuano',
    description: 'Pork or beef innards cooked in pineapple juice with bamboo shoots.',
    category: 'visayan',
    tags: ['Ask today'],
  },
  {
    id: 'puto-sikwate',
    name: 'Puto & Sikwate',
    local: 'Cebuano breakfast',
    description: 'Soft rice cakes with thick, native hot chocolate, the classic Cebuano way to start the day.',
    category: 'visayan',
    tags: ['Ask today'],
  },

  // ── Sweets & sips ─────────────────────────────────────────
  {
    id: 'halo-halo',
    name: 'Halo-Halo Overload',
    description:
      'Shaved ice piled high with ube, leche flan, sweet corn, jellies, jackfruit, a scoop of ice cream, cereal crunch and milk. Mix it all, then dig in.',
    category: 'sweets',
    image: 'halo-halo',
    tags: ['Signature'],
  },
  {
    id: 'iced-tea',
    name: 'Iced Tea',
    description: 'Tall, cold, with a slice of lemon.',
    category: 'sweets',
  },
  {
    id: 'cold-drinks',
    name: 'Cold Drinks',
    description: 'Sodas and bottled drinks from the cooler.',
    category: 'sweets',
  },
]

/** Cinematic signature showcase (subset with strong photography) */
export const SIGNATURES: {
  id: string
  name: string
  local: string
  image: ImageName
  copy: string
  meta: string
}[] = [
  {
    id: 'chicken-inasal',
    name: 'Chicken Inasal',
    local: 'Bacolod-style',
    image: 'inasal-hero',
    copy:
      'The plate painted on the wall sign. Chicken marinated and grilled over charcoal the Bacolod way, edges charred and blistered, served on banana leaf with garlic rice, atchara and a calamansi dip.',
    meta: 'House signature',
  },
  {
    id: 'pork-rib-bbq',
    name: 'Pork Rib BBQ',
    local: 'Spareribs',
    image: 'pork-ribs',
    copy: 'Spareribs grilled low over the coals and glazed until they turn mahogany. Diners name it in their Google reviews again and again.',
    meta: 'Mentioned in 20 Google reviews',
  },
  {
    id: 'la-short-ribs',
    name: 'LA Short Ribs',
    local: 'Beef',
    image: 'set-short-ribs',
    copy: 'Cross-cut beef short ribs seared hard over charcoal. No dish comes up more often in Kanto’s Google reviews.',
    meta: 'Mentioned in 41 Google reviews',
  },
  {
    id: 'grilled-prawns',
    name: 'Grilled Prawns',
    local: 'Prawn set',
    image: 'prawns',
    copy: 'Huge prawns, butterflied for easy peeling and charred in the shell. They joined the grill in 2024.',
    meta: 'On the grill since 2024',
  },
  {
    id: 'sugba-na-lukos',
    name: 'Sugba na Lukos',
    local: 'Grilled squid',
    image: 'set-squid',
    copy: 'Ilonggo for grilled squid. The whole squid goes on the coals, tentacles included.',
    meta: 'Ilonggo classic',
  },
  {
    id: 'la-paz-batchoy',
    name: 'La Paz Batchoy',
    local: 'Iloilo noodle soup',
    image: 'batchoy-egg',
    copy: 'Egg noodles in deep pork broth with sliced pork, liver, crushed chicharon, scallions and, in this bowl, a golden egg yolk. Kanto’s newest dish.',
    meta: 'New in 2026',
  },
  {
    id: 'halo-halo',
    name: 'Halo-Halo Overload',
    local: 'Shaved ice',
    image: 'halo-halo',
    copy: 'Ube, leche flan, sweet corn, jellies, jackfruit, ice cream and cereal crunch piled high on shaved ice.',
    meta: 'Dessert',
  },
]
