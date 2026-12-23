import type { ServiceId } from './site'

type ServicePage = {
  /** Page heading and lead paragraph. */
  heading: string
  intro: string
  metaDescription: string
  included: string[]
  /** What to photograph so the estimate is quick and accurate. */
  photoTips: string[]
  faqs: { q: string; a: string }[]
}

/**
 * Copy for each service page. Everything here comes from the business's own sites.
 * Don't add prices, guarantees, licences, response times or cities until the owner confirms them.
 */
export const servicePages: Record<ServiceId, ServicePage> = {
  'yard-cleanup': {
    heading: 'Yard cleanup for the yard that got away from you',
    intro:
      'Weeds, brush, fallen branches and whatever else has piled up. We clear it all in one go and take the mess with us.',
    metaDescription:
      'Full yard cleanup for homes and businesses: weeds, brush, debris and trash cleared and hauled away. Text a photo for a free estimate.',
    included: ['Weeds and brush cleared', 'Branches and yard debris picked up', 'Trash and clutter removed', 'The mess hauled away'],
    photoTips: [
      'One wide shot of the whole yard, taken from the street or the back door',
      'A closer shot of the worst corner',
      'Anything big or heavy that has to go',
    ],
    faqs: [
      {
        q: 'My yard has been neglected for a long time. Is that a problem?',
        a: 'No. Neglected yards are exactly what this service is for. A few photos help us see how much work is involved.',
      },
      {
        q: 'Can you trim the trees and take old furniture too?',
        a: 'Yes. Pick every service you need in the form and we will look at it as one job.',
      },
    ],
  },
  'lawn-care': {
    heading: 'Lawn care that keeps the edges sharp',
    intro: 'Routine mowing, edging and trimming, so the front of your place looks cared for all season.',
    metaDescription:
      'Routine mowing, edging and trimming for homes and businesses. Call or text a photo of your lawn for a free estimate.',
    included: ['Mowing', 'Edging along walks and driveways', 'Trimming where the mower can’t reach', 'Routine maintenance'],
    photoTips: [
      'The front lawn from the street',
      'The back lawn, if you want it done too',
      'Slopes, gates or tight spots we should plan for',
    ],
    faqs: [
      {
        q: 'Do you handle regular mowing?',
        a: 'Yes, routine mowing and maintenance is part of what we do. Tell us how often you have in mind and we will include it in the estimate.',
      },
      {
        q: 'The grass is already very tall. Can you still help?',
        a: 'Yes. Send a photo so we can see the height. If there is also brush or debris, add Yard Cleanup to your request.',
      },
    ],
  },
  'tree-trimming': {
    heading: 'Tree trimming and removal, stump and all',
    intro: 'From one limb over the roof to a whole tree. We cut it, haul it away and leave the yard clean.',
    metaDescription:
      'Tree trimming, tree removal, stump grinding and storm cleanup for homes and businesses. Branches hauled away. Free estimates.',
    included: [
      'Trimming and pruning',
      'Dead or broken limbs removed',
      'Branches cleared from roofs and driveways',
      'Whole trees taken down',
      'Stumps ground down',
      'Storm debris hauled away',
    ],
    photoTips: [
      'The whole tree, from far enough back to see the top',
      'The limbs you want gone',
      'What is underneath: a roof, a fence, a car or a walkway',
    ],
    faqs: [
      {
        q: 'What happens to the branches you cut?',
        a: 'We haul every branch away and sweep the yard before we leave.',
      },
      {
        q: 'A limb is touching a power line. What should I do?',
        a: 'Stay away from it and call your electric utility first. Don’t try to cut it yourself.',
      },
    ],
  },
  'leaf-cleanup': {
    heading: 'Leaf cleanup, down to the last corner',
    intro: 'We rake, blow and bag the leaves from lawns and beds, then haul them away. You get your weekend back.',
    metaDescription:
      'Seasonal leaf raking, bagging and haul-away for homes and businesses. Text a photo of your yard for a free estimate.',
    included: ['Lawns raked and blown', 'Beds and corners cleared', 'Leaves bagged', 'Bags hauled away'],
    photoTips: ['The yard from the street', 'Flower beds and fence lines where leaves collect', 'The back yard, if it needs doing too'],
    faqs: [
      {
        q: 'Do I need to bag anything before you arrive?',
        a: 'No. Raking, bagging and haul-away are all part of the job.',
      },
      {
        q: 'Do you clear flower beds as well as the lawn?',
        a: 'Yes, lawns, beds and the corners where leaves pile up.',
      },
    ],
  },
  'junk-removal': {
    heading: 'Junk removal without the trips to the dump',
    intro: 'Old furniture, boxes, yard debris and general clutter. Show us what has to go and we will haul it away.',
    metaDescription:
      'Old furniture, boxes, yard debris and clutter hauled away from homes and businesses. Text a photo for a free estimate.',
    included: ['Old furniture', 'Boxes and household clutter', 'Yard debris', 'Loading and haul-away'],
    photoTips: ['Everything that has to go, in one photo if you can', 'Large or heavy items on their own', 'Stairs, gates or narrow doors on the way out'],
    faqs: [
      {
        q: 'Is there anything you can’t take?',
        a: 'Some things, such as chemicals, paint or fuel, often need special disposal. List them in your request and we will tell you before the job.',
      },
      {
        q: 'Can you clear the yard at the same time?',
        a: 'Yes. Add Yard Cleanup to your request and we will look at both together.',
      },
    ],
  },
  'fence-painting': {
    heading: 'Fence painting and staining that brings the wood back',
    intro: 'Peeling paint or gray, weathered boards make the whole yard look tired. Give the fence a fresh coat and the rest follows.',
    metaDescription:
      'Fence painting and staining for homes and businesses. Faded, peeling or weathered wood made to look new. Text a photo for a free estimate.',
    included: ['Faded or peeling fences repainted', 'Weathered wood stained', 'A new color, or a natural wood tone'],
    photoTips: [
      'The full length of the fence, in more than one photo if needed',
      'A close-up of the worst boards',
      'The color you have in mind, if you already know it',
    ],
    faqs: [
      {
        q: 'Should I paint or stain my fence?',
        a: 'Paint gives a solid color and hides the grain. Stain keeps the look of the wood. Send a photo and tell us which one you prefer.',
      },
      {
        q: 'Can I change the color?',
        a: 'Yes. The fence in the photo above went from red to dark blue.',
      },
    ],
  },
}

export const sharedFaqs = [
  {
    q: 'How do I get a price?',
    a: 'Send the form below, or call or text a photo. The estimate is free, there is no obligation, and you get a clear quote before any work starts.',
  },
  { q: 'Do you work for businesses?', a: 'Yes, we work on both homes and commercial properties.' },
]
