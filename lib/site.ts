export const site = {
  name: 'Neighborhood Hero LLC',
  shortName: 'Neighborhood Hero',
  tagline: 'Your Yard, Rescued',
  description:
    'Neighborhood Hero LLC handles lawn care, tree trimming, leaf cleanup, junk removal and full yard cleanups. Request a free estimate or call 972-432-6885.',
  phoneDisplay: '972-432-6885',
  phoneHref: 'tel:+19724326885',
  phoneE164: '+1-972-432-6885',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://neighborhoodhero.example',
} as const

export const services = [
  {
    id: 'lawn-care',
    name: 'Lawn Care',
    description: 'Mowing, edging and trimming that keeps your lawn sharp and healthy-looking.',
  },
  {
    id: 'tree-trimming',
    name: 'Tree Trimming',
    description: 'Overgrown limbs shaped back, cleared from roofs, walkways and power lines.',
  },
  {
    id: 'leaf-cleanup',
    name: 'Leaf Cleanup',
    description: 'Raked, blown and bagged from lawns, beds and every forgotten corner.',
  },
  {
    id: 'junk-removal',
    name: 'Junk Removal',
    description: 'Old furniture, debris and yard clutter hauled away so you get your space back.',
  },
  {
    id: 'yard-cleanup',
    name: 'Yard Cleanup',
    description: 'A full reset for neglected yards: weeds, brush, debris and everything between.',
  },
] as const

export type ServiceId = (typeof services)[number]['id']
