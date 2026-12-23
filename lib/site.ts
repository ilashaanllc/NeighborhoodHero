export const site = {
  name: 'Neighborhood Hero LLC',
  shortName: 'Neighborhood Hero',
  tagline: 'Your Yard, Rescued',
  description:
    'Neighborhood Hero LLC handles lawn care, tree trimming, leaf cleanup, junk removal and full yard cleanups. Request a free estimate or call 972-603-6284.',
  phoneDisplay: '972-603-6284',
  phoneHref: 'tel:+19726036284',
  phoneE164: '+1-972-603-6284',
  smsHref: `sms:+19726036284?&body=${encodeURIComponent("Hi! I'd like a free estimate. Here's a photo of my yard:")}`,
  owner: {
    name: 'Haseeb Salman',
    /** Path to a real photo of the owner, e.g. '/images/owner.jpg'. The NH logo shows until it is set. */
    photo: undefined as string | undefined,
  },
  /** Cities served, e.g. ['Plano', 'Frisco']. The service area stays hidden while this is empty. */
  serviceArea: [] as string[],
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://neighborhoodherollc.com',
}

export const ogImage = {
  url: '/images/og.jpg',
  width: 1200,
  height: 630,
  alt: 'Neighborhood Hero: Your Yard, Rescued. A brick house on a freshly mowed lawn.',
}

/** Genuine, attributable customer reviews. The reviews section stays hidden while this is empty. */
export const reviews: { quote: string; name: string; city?: string }[] = []

export const services = [
  {
    id: 'lawn-care',
    name: 'Lawn Care',
    description: 'Mowing, edging and trimming that keeps your lawn sharp and healthy-looking.',
  },
  {
    id: 'tree-trimming',
    name: 'Tree Trimming',
    description: 'Overgrown limbs shaped back, cleared from roofs and walkways.',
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
