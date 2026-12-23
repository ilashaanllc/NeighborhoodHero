export const site = {
  name: 'Neighborhood Hero LLC',
  shortName: 'Neighborhood Hero',
  tagline: 'Your Yard, Rescued',
  description:
    'Neighborhood Hero LLC handles lawn care, tree trimming, leaf cleanup, junk removal, fence painting and full yard cleanups. Request a free estimate or call 972-603-6284.',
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

/**
 * Copied word for word from the business's previous website, which gives no customer names.
 * TODO before launch: the owner must confirm these are from real customers, or empty this list.
 * The reviews section stays hidden while the list is empty.
 */
export const reviews: { quote: string; name: string; city?: string }[] = [
  { quote: 'Haseeb was responsive, fair, and made our front yard look new again.', name: 'Local homeowner' },
  { quote: 'The edging and cleanup were excellent. Very professional and easy to schedule.', name: 'Residential customer' },
  { quote: 'Great communication and clean work for our small commercial property.', name: 'Small business client' },
]

/** Finished jobs. The photos already carry their own Before and After labels. */
export const work = [
  {
    src: '/images/work/fence-painted.webp',
    caption: 'Fence painting',
    alt: 'Wood fence half repainted: faded, peeling red on the left, fresh dark blue on the right',
  },
  {
    src: '/images/work/fence-stained.webp',
    caption: 'Fence staining',
    alt: 'Wood fence before and after staining: gray, weathered boards, then an even warm brown',
  },
]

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
  {
    id: 'fence-painting',
    name: 'Fence Painting',
    description: 'Faded, peeling or weathered fences painted or stained to look new again.',
  },
] as const

/** Choices in the estimate form: every service, plus a catch-all for jobs without their own page. */
export const estimateOptions = [...services.map(({ id, name }) => ({ id: id as string, name: name as string })), { id: 'other', name: 'Something else' }]

export type ServiceId = (typeof services)[number]['id']
