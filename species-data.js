// Shared species data for the Wild Cat Runway and the standalone species pages.
// Edit facts or media paths here once and both versions update.
// `frame` = which horizontal band of the clip to show (trims empty studio above/below the cat).
// `size` = how big the cat appears on the runway relative to the tiger (1). The AI clips are all
// framed the same, so this restores true relative size (roughly the cube root of the weight ratio).
// Stylized SVG generator so the demo works immediately offline.
// Replace `imageUrl` with transparent PNG cutouts of each real cat for a photorealistic runway.
function makeCatSVG({ baseColor, patternType, patternColor, hasMane = false, tailStyle = 'long', earTint = '#222' }) {
  const patternId = 'pat_' + Math.random().toString(36).slice(2, 8);
  let patternMarkup = '';

  if (patternType === 'stripes') {
    patternMarkup = `
      <pattern id="${patternId}" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(8)">
        <path d="M4,0 Q8,12 3,24 M14,0 Q18,12 13,24" stroke="${patternColor}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      </pattern>`;
  } else if (patternType === 'rosettes') {
    patternMarkup = `
      <pattern id="${patternId}" width="26" height="26" patternUnits="userSpaceOnUse">
        <circle cx="8" cy="8" r="5" fill="none" stroke="${patternColor}" stroke-width="2.3" stroke-dasharray="6 2"/>
        <circle cx="20" cy="19" r="4.5" fill="none" stroke="${patternColor}" stroke-width="2.2" stroke-dasharray="5 2"/>
      </pattern>`;
  } else if (patternType === 'jaguar-rosettes') {
    patternMarkup = `
      <pattern id="${patternId}" width="28" height="28" patternUnits="userSpaceOnUse">
        <circle cx="10" cy="10" r="6" fill="none" stroke="${patternColor}" stroke-width="2.5" stroke-dasharray="8 2"/>
        <circle cx="10" cy="10" r="1.6" fill="${patternColor}"/>
        <circle cx="22" cy="22" r="5" fill="none" stroke="${patternColor}" stroke-width="2.2" stroke-dasharray="6 2"/>
        <circle cx="22" cy="22" r="1.4" fill="${patternColor}"/>
      </pattern>`;
  } else if (patternType === 'clouds') {
    patternMarkup = `
      <pattern id="${patternId}" width="38" height="32" patternUnits="userSpaceOnUse">
        <path d="M5,14 C5,6 22,5 24,14 C25,21 10,23 5,14 Z" fill="${patternColor}" fill-opacity="0.48" stroke="#2d261e" stroke-width="2"/>
      </pattern>`;
  } else {
    patternMarkup = `<pattern id="${patternId}" width="10" height="10" patternUnits="userSpaceOnUse"></pattern>`;
  }

  const tailPath = tailStyle === 'fluffy'
    ? `M190,155 C235,155 268,185 288,162 C298,150 282,135 270,148`
    : `M190,152 C230,155 258,182 282,170 C292,164 288,150 278,152`;

  const tailWidth = tailStyle === 'fluffy' ? 18 : 11;

  const maneMarkup = hasMane
    ? `<path d="M62,72 C36,80 34,132 58,152 C74,165 102,162 114,140 C122,115 110,75 84,68 Z" fill="#4a2e16"/>`
    : '';

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
      <defs>${patternMarkup}</defs>
      <!-- Tail -->
      <path d="${tailPath}" fill="none" stroke="${baseColor}" stroke-width="${tailWidth}" stroke-linecap="round"/>
      <path d="${tailPath}" fill="none" stroke="url(#${patternId})" stroke-width="${tailWidth}" stroke-linecap="round" opacity="0.85"/>
      ${hasMane ? `<circle cx="282" cy="154" r="7" fill="#2b1b0e"/>` : ''}

      <!-- Back Legs -->
      <path d="M168,170 L182,240 L198,240 L188,168 Z" fill="${baseColor}" filter="brightness(0.88)"/>
      <path d="M98,170 L108,240 L124,240 L116,170 Z" fill="${baseColor}" filter="brightness(0.88)"/>

      <!-- Torso & Front Legs -->
      <path d="M74,118 C92,108 168,112 194,132 C208,144 205,175 192,195 L206,242 L187,242 L166,184 C144,186 116,186 98,182 L88,242 L68,242 L74,170 C62,155 62,130 74,118 Z" fill="${baseColor}"/>
      <path d="M74,118 C92,108 168,112 194,132 C208,144 205,175 192,195 L206,242 L187,242 L166,184 C144,186 116,186 98,182 L88,242 L68,242 L74,170 C62,155 62,130 74,118 Z" fill="url(#${patternId})"/>

      ${maneMarkup}

      <!-- Head & Ears -->
      <path d="M58,76 L52,58 L69,68 Z" fill="${earTint}"/>
      <path d="M84,72 L92,55 L96,74 Z" fill="${earTint}"/>
      <ellipse cx="70" cy="94" rx="28" ry="23" fill="${baseColor}"/>
      <ellipse cx="70" cy="94" rx="28" ry="23" fill="url(#${patternId})" opacity="0.65"/>
      <!-- Muzzle & Eye -->
      <ellipse cx="47" cy="100" rx="11" ry="8" fill="#f5ede2"/>
      <polygon points="37,96 44,96 40,101" fill="#2b1e1a"/>
      <circle cx="61" cy="88" r="2.7" fill="#141414"/>
      <circle cx="62" cy="87" r="0.9" fill="#ffffff"/>
    </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

// Photoreal cats: each species with a `media` entry uses
//   still   = side-profile photo shown while waiting in line
//   walkIn  = clip played when the cat takes the spotlight (walks, then turns to face you)
//   walkOut = clip played when Next is pressed (turns and walks off to the left)
// Species without `media` fall back to the cartoon placeholder until their videos are made.
window.SPECIES = [
  {
    id: 'tiger',
    frame: { top: 0.05, bottom: 1.0 },   // part of the clip the cat actually uses; the empty band is trimmed
    size: 1,
    name: 'Tiger',
    scientific: 'Panthera tigris',
    region: 'Asia',
    status: 'Endangered',
    statusClass: 'status-endangered',
    lifespan: '~15 yrs wild (26 captive)',
    weight: '220 – 660 lbs',
    voice: 'Roars & Chuffs',
    tags: ['panthera', 'threatened', 'asia'],
    description: 'The largest of all wild cats, tigers are solitary ambush predators known for immense strength and symmetrical facial markings.',
    bullets: [
      'Wild population estimated between 3,726 and 5,578 individuals (best estimate ~3,140 mature).',
      'Exceptional swimmers capable of crossing rivers nearly 20 miles wide.',
      'Requires 50 to 60 large prey animals per year and can eat up to 90 lbs in one sitting.'
    ],
    url: 'https://bigcatrescue.org/conservation-news/tiger-facts',
    imageUrl: makeCatSVG({ baseColor: '#e57c23', patternType: 'stripes', patternColor: '#1a1512' }),
    media: {
      still:   'media/tiger-still.webp',
      walkIn:  'media/tiger-walk-in.mp4',
      walkOut: 'media/tiger-walk-out.mp4'
    },
    pageMedia: { walkIn: 'media/tiger-page-walk-in.mp4', walkOut: 'media/tiger-page-walk-out.mp4' }
  },
  {
    id: 'lion',
    frame: { top: 0.0, bottom: 1.0 },   // part of the clip the cat actually uses; the empty band is trimmed
    size: 1.02,
    name: 'Lion',
    scientific: 'Panthera leo',
    region: 'Africa & India',
    status: 'Vulnerable',
    statusClass: 'status-vulnerable',
    lifespan: '12–16 yrs wild (20 captive)',
    weight: '250 – 550 lbs',
    voice: 'Social Roar',
    tags: ['panthera', 'threatened', 'africa', 'asia'],
    description: 'The only truly social member of the cat family, living in prides across open woodlands, scrub, grasslands, and arid deserts.',
    bullets: [
      'Roughly 22,000–25,000 remain in Africa, plus ~670 Asiatic lions in Gujarat, India.',
      'Today they occupy only about 6% of their historic geographic range.',
      'Adult males weigh 385–550 lbs and grow protective manes; females weigh 250–450 lbs.'
    ],
    url: 'https://bigcatrescue.org/conservation-news/lion-facts',
    imageUrl: makeCatSVG({ baseColor: '#d8a657', patternType: 'solid', hasMane: true, earTint: '#a67b38' }),
    media: {
      still:   'media/lion-still.webp',
      walkIn:  'media/lion-walk-in.mp4',
      walkOut: 'media/lion-walk-out.mp4'
    },
    pageMedia: { walkIn: 'media/lion-page-walk-in.mp4', walkOut: 'media/lion-page-walk-out.mp4' }
  },
  {
    id: 'leopard',
    frame: { top: 0.13, bottom: 1.0 },   // part of the clip the cat actually uses; the empty band is trimmed
    size: 0.62,
    name: 'Leopard',
    scientific: 'Panthera pardus',
    region: 'Africa & Asia',
    status: 'Vulnerable',
    statusClass: 'status-vulnerable',
    lifespan: '12–17 yrs wild',
    weight: '60 – 150 lbs',
    voice: 'Rasping Saw Cough',
    tags: ['panthera', 'threatened', 'africa', 'asia'],
    description: 'The smallest of the "great cats," characterized by a powerful torso, long balancing tail, and rosette-patterned coat.',
    bullets: [
      '8 recognized subspecies thriving from deserts to rainforests.',
      'Built for agility: leaps 20 ft horizontally, 10 ft vertically, and runs nearly 40 mph.',
      'Melanistic leopards ("black panthers") still have rosettes visible in certain light.'
    ],
    url: 'https://bigcatrescue.org/conservation-news/leopard-facts',
    imageUrl: makeCatSVG({ baseColor: '#d9a44e', patternType: 'rosettes', patternColor: '#231b12' }),
    media: {
      still:   'media/leopard-still.webp',
      walkIn:  'media/leopard-walk-in.mp4',
      walkOut: 'media/leopard-walk-out.mp4'
    },
    pageMedia: { walkIn: 'media/leopard-page-walk-in.mp4', walkOut: 'media/leopard-page-walk-out.mp4' }
  },
  {
    id: 'snow-leopard',
    frame: { top: 0.15, bottom: 0.94 },   // part of the clip the cat actually uses; the empty band is trimmed
    size: 0.6,
    name: 'Snow Leopard',
    scientific: 'Panthera uncia',
    region: 'Central Asia Mountains',
    status: 'Vulnerable',
    statusClass: 'status-vulnerable',
    lifespan: 'Up to 15 yrs wild',
    weight: '60 – 120 lbs',
    voice: 'Cannot Roar (Chuffs)',
    tags: ['panthera', 'threatened', 'asia'],
    description: 'Known as the "Ghost of the Mountains," this alpine predator patrols cliffs and ridges across 12 countries in Central Asia.',
    bullets: [
      'Estimated 2,710 to 3,386 mature individuals remain in the wild.',
      'Massive fur-covered paws act as natural snowshoes, and a 3+ ft tail acts as a warm muffler.',
      'Capable of bringing down mountain sheep and ibex three times its own body weight.'
    ],
    url: 'https://bigcatrescue.org/conservation-news/snow-leopard-facts',
    imageUrl: makeCatSVG({ baseColor: '#cfd5da', patternType: 'rosettes', patternColor: '#4e555c', tailStyle: 'fluffy', earTint: '#7e868d' }),
    media: {
      still:   'media/snow-leopard-still.webp',
      walkIn:  'media/snow-leopard-walk-in.mp4',
      walkOut: 'media/snow-leopard-walk-out.mp4'
    },
    pageMedia: { loop: 'media/snow-leopard-page-loop.mp4', still: null }
  },
  {
    id: 'clouded-leopard',
    frame: { top: 0.13, bottom: 0.96 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'Clouded Leopard',
    scientific: 'Neofelis nebulosa',
    region: 'South & SE Asia',
    status: 'Vulnerable',
    statusClass: 'status-vulnerable',
    lifespan: '~11 yrs wild (17 captive)',
    weight: '25 – 50 lbs',
    voice: 'Cannot Roar or Purr',
    tags: ['threatened', 'asia'],
    description: 'Elusive canopy dwellers patterned with cloud-shaped blotches, gliding quietly through dense Asian forests.',
    bullets: [
      'Possesses the longest canine teeth relative to body size of any living cat.',
      'Rotating rear ankles and a long tail allow it to climb down trees headfirst.',
      'Rarely observed in the wild; threatened by rapid habitat loss and poaching.'
    ],
    url: 'https://bigcatrescue.org/conservation-news/clouded-leopard-facts',
    imageUrl: makeCatSVG({ baseColor: '#b99f76', patternType: 'clouds', patternColor: '#6f5a3e', tailStyle: 'fluffy', earTint: '#594832' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/clouded-leopard-loop.mp4' },
    pageMedia: { loop: 'media/clouded-leopard-page-loop.mp4' }
  },
  {
    id: 'cougar',
    frame: { top: 0.09, bottom: 0.99 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'Mountain Lion',
    scientific: 'Puma concolor',
    region: 'North & South America',
    status: 'Least Concern',
    statusClass: 'status-least-concern',
    lifespan: '8–10 yrs wild (20+ captive)',
    weight: '75 – 250 lbs',
    voice: 'Whistles & Screams',
    tags: ['americas'],
    description: 'Also called mountain lion or puma, its coat is a uniform tawny shade ("concolor") with powerful hind legs for explosive ambushes.',
    bullets: [
      'Ranges from the Canadian Yukon down to southern Chile (Florida panther subpopulation is Endangered).',
      'Long hind limbs allow vertical leaps of up to 18 feet.',
      'Kittens are born with camouflage spots that fade by six months of age.'
    ],
    url: 'https://bigcatrescue.org/conservation-news/cougar-facts',
    imageUrl: makeCatSVG({ baseColor: '#b6895b', patternType: 'solid', earTint: '#5e4328' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/cougar-loop.mp4' },
    pageMedia: { loop: 'media/cougar-page-loop.mp4' }
  },
  {
    id: 'jaguar',
    frame: { top: 0.05, bottom: 1.0 },   // part of the clip the cat actually uses; the empty band is trimmed
    size: 0.74,
    name: 'Jaguar',
    scientific: 'Panthera onca',
    region: 'Americas',
    status: 'Near Threatened',
    statusClass: 'status-near-threatened',
    lifespan: '11–12 yrs wild (20+ captive)',
    weight: '150 – 200 lbs',
    voice: 'Deep Sawing Roar',
    tags: ['panthera', 'americas'],
    description: 'The largest feline in the Americas and the only Panthera species native to the New World, built stocky and muscular.',
    bullets: [
      'Rosettes contain distinctive small central spots—unlike a leopard’s open rosettes.',
      'Diet spans 85+ species including capybaras, peccaries, fish, and caiman.',
      'Famous for delivering a fatal skull-piercing bite rather than a neck bite.'
    ],
    url: 'https://bigcatrescue.org/conservation-news/jaguar-facts',
    imageUrl: makeCatSVG({ baseColor: '#d99838', patternType: 'jaguar-rosettes', patternColor: '#1c150e' }),
    media: {
      still:   'media/jaguar-still.webp',
      walkIn:  'media/jaguar-walk-in.mp4',
      walkOut: 'media/jaguar-walk-out.mp4'
    },
    pageMedia: { walkIn: 'media/jaguar-page-walk-in.mp4', walkOut: 'media/jaguar-page-walk-out.mp4' }
  },
  {
    id: 'cheetah',
    frame: { top: 0.09, bottom: 0.98 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'Cheetah',
    scientific: 'Acinonyx jubatus',
    region: 'Africa & Iran',
    status: 'Vulnerable',
    statusClass: 'status-vulnerable',
    lifespan: 'Up to 14 yrs wild (longer captive)',
    weight: '46 – 159 lbs',
    voice: 'Chirps, Purrs & Barks',
    tags: ['threatened', 'africa'],
    description: 'The fastest land mammal, built like a greyhound, with solid black spots and black tear marks that cut the glare of the midday sun.',
    bullets: [
      'Sprints up to 64 mph to catch prey, hunting by day to avoid lions and hyenas.',
      'Now found in only about 9% of its historic range; the Asiatic cheetah survives only in Iran.',
      'Males often live in coalitions of brothers, while females raise their cubs alone.'
    ],
    url: 'https://bigcatrescue.org/conservation-news/cheetah-facts',
    imageUrl: makeCatSVG({ baseColor: '#d1a45c', patternType: 'spots', patternColor: '#1c1712', earTint: '#5e4328' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/cheetah-loop.mp4' },
    pageMedia: { loop: 'media/cheetah-page-loop.mp4' }
  },
  {
    id: 'andean-cat',
    frame: { top: 0.11, bottom: 0.98 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'Andean Cat',
    scientific: 'Leopardus jacobita',
    region: 'High Andes of Argentina, Bolivia, Chile & Peru',
    status: 'Endangered',
    statusClass: 'status-endangered',
    lifespan: 'Unknown',
    weight: '7 – 15 lbs',
    voice: 'Little recorded',
    tags: ['threatened', 'americas'],
    description: 'A ghostly grey cat of the high Andes, with rusty blotches and a very thick, ringed tail that helps it balance on steep rock.',
    bullets: [],
    url: 'https://bigcatrescue.org/andean-mountain-cat-facts/',
    imageUrl: makeCatSVG({ baseColor: '#9a9a96', patternType: 'spots', patternColor: '#7a4a2a', tailStyle: 'fluffy', earTint: '#555' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/andean-cat-loop.mp4' },
    pageMedia: { loop: 'media/andean-cat-page-loop.mp4' }
  },
  {
    id: 'bay-cat',
    frame: { top: 0.08, bottom: 0.98 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'Bay Cat',
    scientific: 'Catopuma badia',
    region: 'Borneo',
    status: 'Endangered',
    statusClass: 'status-endangered',
    lifespan: 'Unknown',
    weight: '5 – 10 lbs',
    voice: 'Little recorded',
    tags: ['threatened', 'asia'],
    description: 'A rarely seen, long-tailed chestnut-red cat found only on the island of Borneo.',
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/bay-cat-facts',
    imageUrl: makeCatSVG({ baseColor: '#a5532a', patternType: 'solid', earTint: '#4a2a18' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/bay-cat-loop.mp4' },
    pageMedia: { loop: 'media/bay-cat-page-loop.mp4' }
  },
  {
    id: 'black-footed-cat',
    frame: { top: 0.1, bottom: 0.98 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'Black-footed Cat',
    scientific: 'Felis nigripes',
    region: 'Southern Africa',
    status: 'Vulnerable',
    statusClass: 'status-vulnerable',
    lifespan: 'Unknown',
    weight: '2.8 – 4.25 lbs',
    voice: 'Loud calls for its size',
    tags: ['threatened', 'africa'],
    description: 'The smallest wild cat in Africa, with heavy black spots, ringed legs and black soles on its feet.',
    bullets: [],
    url: 'https://bigcatrescue.org/black-footed-cat-facts/',
    imageUrl: makeCatSVG({ baseColor: '#c8ad84', patternType: 'spots', patternColor: '#151210', earTint: '#7a6248' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/black-footed-cat-loop.mp4' },
    pageMedia: { loop: 'media/black-footed-cat-page-loop.mp4' }
  },
  {
    id: 'bobcat',
    frame: { top: 0.04, bottom: 0.98 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'Bobcat',
    scientific: 'Lynx rufus',
    region: 'United States & Southern Canada',
    status: 'Least Concern',
    statusClass: 'status-least-concern',
    lifespan: 'Unknown',
    weight: '13 – 30 lbs',
    voice: 'Yowls, hisses & purrs',
    tags: ['americas'],
    description: 'A spotted, short-tailed wild cat of North America, with a facial ruff and a tail tip that is black on top and white underneath.',
    bullets: [],
    url: 'https://bigcatrescue.org/bobcat-facts/',
    imageUrl: makeCatSVG({ baseColor: '#a88a62', patternType: 'spots', patternColor: '#2a2018', earTint: '#3a2a1a' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/bobcat-loop.mp4' },
    pageMedia: { loop: 'media/bobcat-page-loop.mp4' }
  },
  {
    id: 'caracal',
    frame: { top: 0.0, bottom: 0.98 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'Caracal',
    scientific: 'Caracal caracal',
    region: 'Africa, Arabia, Central Asia & India',
    status: 'Least Concern',
    statusClass: 'status-least-concern',
    lifespan: 'Unknown',
    weight: 'Up to 40 lbs',
    voice: 'Growls, hisses & purrs',
    tags: ['africa', 'asia'],
    description: 'The largest of Africa\'s small cats, with long black ear tufts and black-backed ears that give it its name.',
    bullets: [],
    url: 'https://bigcatrescue.org/caracal-facts/',
    imageUrl: makeCatSVG({ baseColor: '#b07a4a', patternType: 'solid', earTint: '#1a1410' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/caracal-loop.mp4' },
    pageMedia: { loop: 'media/caracal-page-loop.mp4' }
  },
  {
    id: 'chinese-mountain-cat',
    frame: { top: 0.05, bottom: 0.98 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'Chinese Mountain Cat',
    scientific: 'Felis bieti',
    region: 'Eastern Tibetan Plateau, China',
    status: 'Vulnerable',
    statusClass: 'status-vulnerable',
    lifespan: 'Unknown',
    weight: '10 – 20 lbs',
    voice: 'Little recorded',
    tags: ['threatened', 'asia'],
    description: 'The "grass cat" of the Tibetan Plateau, with long, dense, nearly plain fur and a thick, ringed, black-tipped tail.',
    bullets: [],
    url: 'https://bigcatrescue.org/chinese-mountain-cat-facts/',
    imageUrl: makeCatSVG({ baseColor: '#a8957a', patternType: 'solid', earTint: '#8a6a4a' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/chinese-mountain-cat-loop.mp4' },
    pageMedia: { loop: 'media/chinese-mountain-cat-page-loop.mp4' }
  },
  {
    id: 'fishing-cat',
    frame: { top: 0.06, bottom: 0.98 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'Fishing Cat',
    scientific: 'Prionailurus viverrinus',
    region: 'South & Southeast Asia',
    status: 'Vulnerable',
    statusClass: 'status-vulnerable',
    lifespan: 'Unknown',
    weight: '11 – 35 lbs',
    voice: 'Chuckles, growls & hisses',
    tags: ['threatened', 'asia'],
    description: 'A stocky, wetland-loving cat with slightly webbed paws, striped head and rows of solid black spots.',
    bullets: [],
    url: 'https://bigcatrescue.org/fishing-cat-facts/',
    imageUrl: makeCatSVG({ baseColor: '#8a8170', patternType: 'spots', patternColor: '#1c1a16', earTint: '#2a2620' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/fishing-cat-loop.mp4' },
    pageMedia: { loop: 'media/fishing-cat-page-loop.mp4' }
  },
  {
    id: 'flat-headed-cat',
    frame: { top: 0.1, bottom: 0.98 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'Flat-headed Cat',
    scientific: 'Prionailurus planiceps',
    region: 'Southeast Asia',
    status: 'Endangered',
    statusClass: 'status-endangered',
    lifespan: 'Unknown',
    weight: '4 – 6 lbs',
    voice: 'Little recorded',
    tags: ['threatened', 'asia'],
    description: 'A small, otter-like wetland cat with a flattened skull, tiny ears, huge close-set eyes and webbed feet.',
    bullets: [],
    url: 'https://bigcatrescue.org/flat-headed-cat-facts/',
    imageUrl: makeCatSVG({ baseColor: '#6e5f52', patternType: 'solid', earTint: '#b8643a' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/flat-headed-cat-loop.mp4' },
    pageMedia: { loop: 'media/flat-headed-cat-page-loop.mp4' }
  },
  {
    id: 'geoffroys-cat',
    frame: { top: 0.08, bottom: 0.98 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: "Geoffroy's Cat",
    scientific: 'Leopardus geoffroyi',
    region: 'South-central South America',
    status: 'Least Concern',
    statusClass: 'status-least-concern',
    lifespan: 'Up to 14 – 15 yrs wild',
    weight: '4.4 – 13.2 lbs',
    voice: 'Little recorded',
    tags: ['americas'],
    description: 'A small, compact cat of South American grasslands, evenly covered in small solid black spots.',
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/geoffroy-cat-facts',
    imageUrl: makeCatSVG({ baseColor: '#b8ab92', patternType: 'spots', patternColor: '#1a1714', earTint: '#1a1714' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/geoffroys-cat-loop.mp4' },
    pageMedia: { loop: 'media/geoffroys-cat-page-loop.mp4' }
  },
  {
    id: 'african-golden-cat',
    frame: { top: 0.08, bottom: 0.98 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'African Golden Cat',
    scientific: 'Caracal aurata',
    region: 'Equatorial Africa',
    status: 'Vulnerable',
    statusClass: 'status-vulnerable',
    lifespan: 'Unknown',
    weight: '24 – 30 lbs',
    voice: 'Little recorded',
    tags: ['threatened', 'africa'],
    description: 'A robust, secretive forest cat of equatorial Africa, found in red-golden and silver-grey phases.',
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/golden-cat-facts',
    imageUrl: makeCatSVG({ baseColor: '#a85a2a', patternType: 'solid', earTint: '#3a2a1e' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/african-golden-cat-loop.mp4' },
    pageMedia: { loop: 'media/african-golden-cat-page-loop.mp4' }
  },
  {
    id: 'guigna',
    frame: { top: 0.08, bottom: 0.98 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'Guigna (Kodkod)',
    scientific: 'Leopardus guigna',
    region: 'Chile & Argentina',
    status: 'Least Concern',
    statusClass: 'status-least-concern',
    lifespan: 'Unknown',
    weight: '4 – 5.5 lbs',
    voice: 'Little recorded',
    tags: ['americas'],
    description: 'The smallest cat of the Americas, a fluffy, heavily spotted forest cat of Chile and Argentina.',
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/kodkod-guigna-facts',
    imageUrl: makeCatSVG({ baseColor: '#8a7356', patternType: 'spots', patternColor: '#15120f', earTint: '#15120f' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/guigna-loop.mp4' },
    pageMedia: { loop: 'media/guigna-page-loop.mp4' }
  },
  {
    id: 'jaguarundi',
    frame: { top: 0.09, bottom: 0.98 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'Jaguarundi',
    scientific: 'Herpailurus yagouaroundi',
    region: 'Mexico to Argentina',
    status: 'Near Threatened',
    statusClass: 'status-near-threatened',
    lifespan: 'Up to 15 years in captivity',
    weight: '6 – 20 lbs',
    voice: 'Chirps, whistles, purrs and yaps',
    tags: ['americas'],
    description: 'A long, low, otter-like cat with a small flattened head and an unmarked coat in brown, gray or red.',
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/jaguarundi-facts',
    imageUrl: makeCatSVG({ baseColor: '#3e3128', patternType: 'solid', patternColor: '#3e3128', earTint: '#3e3128' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/jaguarundi-loop.mp4' },
    pageMedia: { loop: 'media/jaguarundi-page-loop.mp4' }
  },
  {
    id: 'canada-lynx',
    frame: { top: 0.04, bottom: 0.98 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'Canada Lynx',
    scientific: 'Lynx canadensis',
    region: 'Alaska, Canada & the northern U.S.',
    status: 'Least Concern',
    statusClass: 'status-least-concern',
    lifespan: 'Up to 15 years in the wild',
    weight: '18 – 24 lbs',
    voice: 'Growls, hisses, yowls and meows',
    tags: ['americas'],
    description: 'A long-legged, frosted grey cat of the northern forests, with black ear tufts and huge furry snowshoe paws.',
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/canada-lynx-facts',
    imageUrl: makeCatSVG({ baseColor: '#9a9690', patternType: 'spots', patternColor: '#4a4540', earTint: '#15120f' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/canada-lynx-loop.mp4' },
    pageMedia: { loop: 'media/canada-lynx-page-loop.mp4' }
  },
  {
    id: 'iberian-lynx',
    frame: { top: 0.04, bottom: 0.99 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'Iberian Lynx',
    scientific: 'Lynx pardinus',
    region: 'Spain & Portugal',
    status: 'Vulnerable',
    statusClass: 'status-vulnerable',
    lifespan: 'Up to 13 years in the wild',
    weight: '20 – 28 lbs',
    voice: 'Meows, growls and hisses',
    tags: ['europe'],
    description: 'A heavily spotted lynx of Mediterranean scrub, brought back from the brink by reintroduction.',
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/iberian-lynx-facts',
    imageUrl: makeCatSVG({ baseColor: '#b08a55', patternType: 'spots', patternColor: '#15120f', earTint: '#15120f' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/iberian-lynx-loop.mp4' },
    pageMedia: { loop: 'media/iberian-lynx-page-loop.mp4' }
  },
  {
    id: 'siberian-lynx',
    frame: { top: 0.04, bottom: 0.99 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'Siberian Lynx',
    scientific: 'Lynx lynx',
    region: 'Europe & northern Asia',
    status: 'Least Concern',
    statusClass: 'status-least-concern',
    lifespan: '17 – 24 years',
    weight: '37 – 55 lbs',
    voice: 'Growls, hisses, meows and mating calls',
    tags: ['europe','asia'],
    description: 'The largest lynx, with a thick silver-grey coat, a full facial ruff and big snowshoe paws.',
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/siberian-lynx-facts',
    imageUrl: makeCatSVG({ baseColor: '#b0a798', patternType: 'spots', patternColor: '#4a4540', earTint: '#15120f' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/siberian-lynx-v2-loop.mp4' },
    pageMedia: { loop: 'media/siberian-lynx-v2-page-loop.mp4' }
  },
  {
    id: 'margay',
    frame: { top: 0.11, bottom: 0.95 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'Margay',
    scientific: 'Leopardus wiedii',
    region: 'Mexico to northern Argentina',
    status: 'Near Threatened',
    statusClass: 'status-near-threatened',
    tags: ['americas'],
    description: "A small, big-eyed tree cat with a very long tail and ankles that let it climb down trunks head-first.",
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/margay-facts',
    imageUrl: makeCatSVG({ baseColor: '#b08850', patternType: 'spots', patternColor: '#2a1d12', earTint: '#15120f' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/margay-loop.mp4' },
    pageMedia: { loop: 'media/margay-page-loop.mp4' }
  },
  {
    id: 'ocelot',
    frame: { top: 0.08, bottom: 0.97 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'Ocelot',
    scientific: 'Leopardus pardalis',
    region: 'Texas to northern Argentina',
    status: 'Least Concern',
    statusClass: 'status-least-concern',
    tags: ['americas'],
    description: "A medium-sized spotted cat with chain-like, black-edged blotches and white spots on the backs of its ears.",
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/ocelot-facts',
    imageUrl: makeCatSVG({ baseColor: '#c09a5c', patternType: 'spots', patternColor: '#1a120c', earTint: '#15120f' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/ocelot-loop.mp4' },
    pageMedia: { loop: 'media/ocelot-page-loop.mp4' }
  },
  {
    id: 'serval',
    frame: { top: 0.05, bottom: 0.98 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'Serval',
    scientific: 'Leptailurus serval',
    region: 'Sub-Saharan Africa',
    status: 'Least Concern',
    statusClass: 'status-least-concern',
    tags: ['africa'],
    description: "A long-legged African cat with huge radar-dish ears, built to hunt by sound in tall grass.",
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/serval-facts',
    imageUrl: makeCatSVG({ baseColor: '#d1a35a', patternType: 'spots', patternColor: '#15120f', earTint: '#15120f' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/serval-loop.mp4' },
    pageMedia: { loop: 'media/serval-page-loop.mp4' }
  },
  {
    id: 'pallas-cat',
    frame: { top: 0.08, bottom: 0.96 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: "Pallas's Cat",
    scientific: 'Otocolobus manul',
    region: 'Central Asian steppes',
    status: 'Least Concern',
    statusClass: 'status-least-concern',
    tags: ['asia'],
    description: "A stocky, flat-faced mountain cat with the densest fur of any cat and tiny, low-set ears.",
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/pallas-cat-facts',
    imageUrl: makeCatSVG({ baseColor: '#9f9a90', patternType: 'solid', patternColor: '#5a554e', earTint: '#15120f' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/pallas-cat-v3-loop.mp4' },
    pageMedia: { loop: 'media/pallas-cat-v3-page-loop.mp4' }
  },
  {
    id: 'wildcat',
    frame: { top: 0.06, bottom: 0.97 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: 'Wildcat',
    scientific: 'Felis silvestris',
    region: 'Europe',
    status: 'Least Concern',
    statusClass: 'status-least-concern',
    tags: ['europe'],
    description: "A stocky, thick-furred cousin of the house cat with a bushy, blunt, black-ringed tail.",
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/wildcat-facts',
    imageUrl: makeCatSVG({ baseColor: '#8a7e6c', patternType: 'stripes', patternColor: '#2b2520', earTint: '#15120f' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/wildcat-loop.mp4' },
    pageMedia: { loop: 'media/wildcat-page-loop.mp4' }
  },
  {
    id: 'rusty-spotted-cat',
    frame: { top: 0.12, bottom: 0.94 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: "Rusty-Spotted Cat",
    scientific: 'Prionailurus rubiginosus',
    region: 'India, Sri Lanka & Nepal',
    status: 'Near Threatened',
    statusClass: 'status-near-threatened',
    tags: ['asia'],
    description: "The smallest wild cat in the world, grey-brown with soft rusty spots and big green eyes.",
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/rusty-spotted-cat-facts',
    imageUrl: makeCatSVG({ baseColor: '#8f7a66', patternType: 'spots', patternColor: '#8a4a2a', earTint: '#15120f' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/rusty-spotted-cat-loop.mp4' },
    pageMedia: { loop: 'media/rusty-spotted-cat-page-loop.mp4' }
  },
  {
    id: 'sand-cat',
    frame: { top: 0.08, bottom: 0.96 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: "Sand Cat",
    scientific: 'Felis margarita',
    region: 'Deserts of North Africa, Arabia & Central Asia',
    status: 'Least Concern',
    statusClass: 'status-least-concern',
    tags: ['africa','asia'],
    description: "A small, broad-headed desert cat with big low-set ears and fur-covered paws for walking on hot sand.",
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/sand-cat-facts',
    imageUrl: makeCatSVG({ baseColor: '#d8c09a', patternType: 'stripes', patternColor: '#8a6a40', earTint: '#15120f' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/sand-cat-loop.mp4' },
    pageMedia: { loop: 'media/sand-cat-page-loop.mp4' }
  },
  {
    id: 'marbled-cat',
    frame: { top: 0.18, bottom: 0.86 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: "Marbled Cat",
    scientific: 'Pardofelis marmorata',
    region: 'Himalayan foothills to Borneo & Sumatra',
    status: 'Near Threatened',
    statusClass: 'status-near-threatened',
    tags: ['asia'],
    description: "A canopy cat patterned like a miniature clouded leopard, with an extraordinarily long, thick, fluffy tail.",
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/marbled-cat-facts',
    imageUrl: makeCatSVG({ baseColor: '#9c7a4c', patternType: 'clouds', patternColor: '#1a120c', earTint: '#15120f' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/marbled-cat-loop.mp4' },
    pageMedia: { loop: 'media/marbled-cat-page-loop.mp4' }
  },
  {
    id: 'pampas-cat',
    frame: { top: 0.06, bottom: 0.98 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: "Pampas Cat",
    scientific: 'Leopardus colocola',
    region: 'Andes and grasslands of South America',
    status: 'Near Threatened',
    statusClass: 'status-near-threatened',
    tags: ['americas'],
    description: "A sturdy, long-furred South American cat whose looks vary so much across its range that it may be several species.",
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/pampas-cat-facts',
    imageUrl: makeCatSVG({ baseColor: '#a59a8e', patternType: 'stripes', patternColor: '#a0522d', earTint: '#15120f' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/pampas-cat-loop.mp4' },
    pageMedia: { loop: 'media/pampas-cat-page-loop.mp4' }
  },
  {
    id: 'jungle-cat',
    frame: { top: 0.04, bottom: 0.98 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: "Jungle Cat",
    scientific: 'Felis chaus',
    region: 'Wetlands and grasslands from Egypt across the Middle East to South and Southeast Asia',
    status: 'Least Concern',
    statusClass: 'status-least-concern',
    tags: ['asia', 'africa'],
    description: "A tall, long-legged, plain sandy cat of reed beds and riverbanks, with a short ringed tail and black-tipped ears.",
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/jungle-cat-facts',
    imageUrl: makeCatSVG({ baseColor: '#a8987c', patternType: 'none', patternColor: '#6b5b45', earTint: '#15120f' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/jungle-cat-loop.mp4' },
    pageMedia: { loop: 'media/jungle-cat-page-loop.mp4' }
  },
  {
    id: 'leopard-cat',
    frame: { top: 0.05, bottom: 0.99 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: "Leopard Cat",
    scientific: 'Prionailurus bengalensis',
    region: 'South, East and Southeast Asia',
    status: 'Least Concern',
    statusClass: 'status-least-concern',
    tags: ['asia'],
    description: "Asia's most widespread small wild cat: house-cat sized, golden and boldly black-spotted, with white stripes up the forehead.",
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/leopard-cat-facts',
    imageUrl: makeCatSVG({ baseColor: '#c79a52', patternType: 'spots', patternColor: '#1a1410', earTint: '#15120f' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/leopard-cat-loop.mp4' },
    pageMedia: { loop: 'media/leopard-cat-page-loop.mp4' }
  },
  {
    id: 'iriomote-cat',
    frame: { top: 0.13, bottom: 0.96 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: "Iriomote Cat",
    scientific: 'Prionailurus bengalensis iriomotensis',
    region: 'Iriomote Island, Okinawa, Japan',
    status: 'Critically Endangered',
    statusClass: 'status-endangered',
    tags: ['asia'],
    description: "A dark, stocky island form of the leopard cat found only on Iriomote, a single small island in southern Japan.",
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/iriomote-cat-facts',
    imageUrl: makeCatSVG({ baseColor: '#5e574c', patternType: 'spots', patternColor: '#1a1410', earTint: '#15120f' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/iriomote-cat-loop.mp4' },
    pageMedia: { loop: 'media/iriomote-cat-page-loop.mp4' }
  },
  {
    id: 'tilcayo-tiger-cat',
    frame: { top: 0.10, bottom: 0.97 },   // part of the clip the cat actually uses; the empty band is trimmed
    name: "Tilcayo Tiger Cat",
    scientific: 'Leopardus tilcayo',
    region: 'Yungas cloud forests of Bolivia',
    status: '',          // not yet assessed; badge hidden on the page
    statusClass: '',
    tags: ['americas'],
    description: "A tiny tiger cat from Bolivia's Yungas cloud forests, described in 2026 as the first new living cat species in more than a century.",
    bullets: [],
    url: 'https://bigcatrescue.org/conservation-news/tilcayo-tiger-cat-facts',
    imageUrl: makeCatSVG({ baseColor: '#c9a46e', patternType: 'rosettes', patternColor: '#1a1410', earTint: '#15120f' }),
    // single continuous clip: walks in from the left, faces the visitor, walks off to the right
    media: { loop: 'media/tilcayo-tiger-cat-loop.mp4' },
    pageMedia: { loop: 'media/tilcayo-tiger-cat-page-loop.mp4' }
  }
];
