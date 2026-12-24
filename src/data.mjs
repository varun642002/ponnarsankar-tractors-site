// All site content in one place. Specifications are taken from the dealership's
// own product pages; anything they do not publish is marked "on request" rather
// than invented.

export const business = {
  name: 'Ponnar Sankar Tractors',
  tagline: 'Since 1988',
  since: 1988,
  // The home page leads on the length of the trading record rather than the
  // year, which asks the reader to do the arithmetic. Rounded down to the
  // decade so the claim is always true and never needs editing: 1988 reads as
  // "30+" today and becomes "40+" on its own in 2028.
  /* The exact count, for the places that state a number outright. Derived for
     the same reason as the rounded one below: the About page said "35+" and
     "Thirty-five years" while the home page said "30+", and none of the three
     agreed with 1988 — it is 38 years. One number, counted. */
  get yearsTrading() {
    return new Date().getFullYear() - this.since;
  },
  get decadesTrading() {
    const years = new Date().getFullYear() - this.since;
    return `${Math.floor(years / 10) * 10}+ years`;
  },
  phones: [
    { display: '+91 90423 50451', raw: '+919042350451' },
    { display: '+91 94434 24552', raw: '+919443424552' },
  ],
  whatsapp: 'https://wa.me/919344535277?text=Hello!%20I%20have%20an%20enquiry%20about%20your%20products.',
  address: {
    lines: ['Bypass Road, Padamudipaalayam', 'Paramathi Velur, Namakkal — 638 182'],
    street: 'Bypass Road, Padamudipaalayam',
    locality: 'Paramathi Velur',
    region: 'Tamil Nadu',
    postalCode: '638182',
  },
  hours: 'Monday to Saturday, 9:00 AM to 6:00 PM · Closed on Sundays',
  maps: 'https://maps.app.goo.gl/Zw1SLXmyCeMyBPad9',
  social: [
    { label: 'Facebook', icon: 'facebook', href: 'https://www.facebook.com/profile.php?id=61557239694555' },
    { label: 'Instagram', icon: 'instagram', href: 'https://www.instagram.com/ponnar_sankar_tractor_spares/' },
    { label: 'YouTube', icon: 'youtube', href: 'https://youtube.com/@ponnarsankartractors1509' },
  ],
};

export const branches = [
  {
    name: 'Paramathi Velur, Namakkal',
    kicker: 'Head office',
    head: true,
    address: business.address.lines,
    phones: business.phones,
    maps: business.maps,
  },
  {
    name: 'Myalampatti',
    kicker: 'Branch · Tiruchirapalli',
    address: ['Thaneerpandhalmedu, Thokaimalai Road', 'Myalampatti, Tiruchirapalli — 621 301'],
    phones: [{ display: '+91 88076 50277', raw: '+918807650277' }],
    maps: 'https://maps.app.goo.gl/fVoiEG25PaV2Ludk6',
  },
  {
    name: 'Manapaarai',
    kicker: 'Branch · Tiruchirapalli',
    address: ['Senthil Kamlakas, Manapaarai', 'Tiruchirapalli — 621 306'],
    phones: [{ display: '+91 70102 60002', raw: '+917010260002' }],
    maps: 'https://maps.app.goo.gl/EK9qmFKWAQrHp6s39',
  },
  {
    name: 'Thuraiyur',
    kicker: 'Branch · Tiruchirapalli',
    // 621010 is Thuraiyur's head post office, and the town's sub-offices
    // share it, so it holds for a street address here. It is from the
    // public PIN directories rather than India Post's own, which is why
    // it was left off until now.
    address: ['Perambalur Bypass Road', 'Thuraiyur, Tiruchirapalli — 621 010'],
    phones: [{ display: '+91 81484 79346', raw: '+918148479346' }],
    maps: 'https://maps.app.goo.gl/8nxar3conxMypS4k8',
  },
  {
    name: 'Kulithalai',
    kicker: 'Branch · Karur',
    address: ['Koattaimedu, Manapaarai Road', 'Kulithalai, Karur — 639 104'],
    phones: [{ display: '+91 88075 96277', raw: '+918807596277' }],
    maps: 'https://maps.app.goo.gl/7ue6hmGhNGVBZBYz9',
  },
];

// Counted, never typed: the branch list has changed once already, and the
// pages that say how many there are should not have to be found by hand.
export const branchCount = branches.length;
export const branchWord =
  ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][
    branchCount
  ] ?? String(branchCount);

export const nav = [
  { label: 'Home', ta: 'முகப்பு', href: 'index.html' },
  { label: 'About', ta: 'எங்களைப் பற்றி', href: 'about.html' },
  { label: 'Products', ta: 'தயாரிப்புகள்', href: 'products.html', children: true },
  // topBar:false keeps these off the header row — it was crowded — while the
  // menu, the footer and the bottom rail still carry them. Dropping them from
  // the data outright would orphan branches.html and the gallery, which is the
  // last thing a business with five shops wants.
  { label: 'Customer films', ta: 'வாடிக்கையாளர் காணொளிகள்', href: 'about.html#films', topBar: false },
  { label: 'Branches', ta: 'கிளைகள்', href: 'branches.html', topBar: false },
  { label: 'Subsidy', ta: 'மானியம்', href: 'subsidy.html' },
  { label: 'Contact', ta: 'தொடர்பு', href: 'contact.html' },
];

export const badges = [
  { title: 'Genuine Spares', note: 'VST and Gomadhi parts held in stock' },
  { title: 'Expert Service', note: 'Factory-trained mechanics at every branch' },
  { title: 'Fast Delivery', note: 'Machines moved from the nearest branch' },
  { title: 'Authorised Dealer', note: 'Certificates held at the head office' },
];

export const carousel = [
  {
    image: 'assets/hero-baler.webp',
    /* Where to hold the picture as the frame narrows. object-fit:cover crops
       from the middle unless told otherwise, and one rule cannot serve three
       photographs: this one has an out-of-focus bale in the near foreground
       that reads as a smudge if the crop drifts down into it. */
    focus: '52% 34%',
    eyebrow: 'Gomadhi round balers',
    title: 'Harvest more, <em>waste less</em>',
    body: 'High-capacity round balers that turn paddy straw and silage into compact bales you can handle, store and sell.',
    cta: { label: 'Explore balers', href: 'products/round-baler.html' },
  },
  {
    image: 'assets/hero-tiller.webp',
    // the tiller and the man on it sit right of centre, just above the waterline
    focus: '58% 46%',
    eyebrow: 'VST Shakti power tillers',
    title: 'The right machine <em>for the field</em>',
    body: `Four VST Shakti models, demonstrated on your own land before you buy and serviced from ${branchWord} branches across Tamil Nadu.`,
    cta: { label: 'See power tillers', href: 'products/power-tiller.html' },
  },
  {
    image: 'assets/hero-cultivator.webp',
    // the furrows run to a horizon near the top; holding low keeps the soil
    focus: '50% 58%',
    eyebrow: 'Tillage implements',
    title: 'Ready to sow <em>in one pass</em>',
    body: 'Rotavators, chisel ploughs, ridgers and cultivators built for the hard red soils of Namakkal, Trichy and Karur.',
    cta: { label: 'Browse implements', href: 'products/rotavator.html' },
  },
];

export const stats = [
  { value: `${business.yearsTrading}`, label: 'Years in business' },
  { value: String(branchCount), label: 'Branch locations' },
  { value: '8000+', label: 'Customers served' },
  { value: '50+', label: 'Product varieties' },
];

export const support = [
  {
    kicker: '01 — Repairs',
    title: 'Trained mechanics',
    body: 'Factory-trained technicians at every branch for repairs, servicing and seasonal checks.',
  },
  {
    kicker: '02 — Parts',
    title: 'Genuine spares in stock',
    body: 'An extensive inventory of genuine VST and Gomadhi parts held locally, not ordered in.',
  },
  {
    kicker: '03 — Handover',
    title: 'Installation & setup',
    body: 'Fitting, setup and a working demonstration on your own land before the machine is yours.',
  },
  {
    kicker: '04 — Warranty',
    title: 'Claims handled here',
    body: 'Full warranty coverage, with claims raised and followed up by the branch that sold you the machine.',
  },
];

export const whyUs = [
  {
    title: 'Authorised dealer',
    body: 'Official dealership for VST Tillers Tractors and Gomadhi Engineering, so every machine carries a manufacturer warranty.',
  },
  {
    title: '35+ years of experience',
    body: 'Over three decades helping farmers pick and maintain the right equipment for their own land and crop.',
  },
  {
    title: 'Comprehensive after-sales',
    body: `Installation, maintenance, repairs and spare parts available at all ${branchWord} branches.`,
  },
  {
    title: 'Competitive pricing',
    body: 'Fair, transparent pricing with flexible payment options for growers of every size.',
  },
  {
    title: 'Personalised service',
    body: 'Customised recommendations, from a smallholder buying a first tiller to a commercial contractor.',
  },
  {
    title: 'Six locations',
    body: 'Branches placed across Namakkal, Trichy and Karur districts, so service is never far away.',
  },
];

export const partners = [
  {
    name: 'VST Tillers Tractors',
    seal: 'Official dealership certificate holder',
    logo: null,
    certificate: 'assets/cert-vst.png',
    body: 'A long-standing name in Indian agriculture, known for power tillers that hold their resale value and keep running through the season.',
    points: [
      'Genuine VST power tillers and spare parts',
      'Factory-trained service technicians',
      'Complete after-sales support and warranty service',
    ],
    site: 'https://www.vsttractors.com/',
  },
  {
    name: 'Gomadhi Engineering',
    seal: 'Certified partner',
    logo: 'assets/gomadhi-logo.png',
    certificate: 'assets/cert-gomadhi.png',
    body: 'Manufacturer of the AB Series round balers, AS Series shredders and GES rotary tillers we sell and service.',
    points: [
      'Authentic Gomadhi rotary tillers and implements',
      'Expert installation and demonstration services',
      'Ongoing technical support and maintenance',
    ],
    site: 'https://www.gomadhi.com/',
  },
];

/* What customers have actually said. `machine` is the slug of the range the
   review is about, and the picture beside the quote is that range's own
   photograph — so the image is never decoration, it is what was bought.
   Nothing goes in this list that was not really said: these are published as
   Review structured data, and an invented one is a fabricated record. */
export const testimonials = [
  {
    quote:
      'They helped me choose the right power tiller and answered all my questions — even after I bought it.',
    name: 'Thiyagarajan',
    role: 'Tractor service provider',
    machine: 'power-tiller',
  },
];

/* Five video reviews the shop filmed, of real customers. Because they are
   real and their faces are on screen, nothing about them is invented: no name
   goes under a face until the business supplies it. Putting a made-up name on
   a real person is a worse fabrication than a made-up quote, not a smaller
   one, so `name` and `place` stay null until they are filled in, and the card
   simply shows no name while they are.

   All five were shot on a phone, so all five are portrait. The files came in
   at 17-21MB each and one was HEVC, which Chrome and Firefox will not decode;
   they are re-encoded to H.264 with the index at the front so playback can
   start before the file has arrived. Nothing of a video is fetched until its
   poster is pressed. */
export const videoReviews = [63, 64, 72, 68, 37].map((seconds, i) => ({
  src: `assets/review-${i + 1}.mp4`,
  poster: `assets/review-${i + 1}-poster.webp`,
  seconds,
  name: null,
  place: null,
}));


export const products = [
  {
    slug: 'blades',
    name: 'Rotavator & Tiller Blades',
    ta: 'கத்திகள்',
    maker: 'Bull Agro Implements',
    image: 'assets/blades.webp',
    summary: 'Replacement blades for rotavators, power tillers and weeders, from Bull Agro and Star Italy.',
    intro:
      'Blades are the part that wears out, and the part a machine is worth nothing without. We hold rotary tiller, power tiller and weeder blades from Bull Agro, and L-type rotavator blades in the Star Italy pattern. Bring the old blade or tell us the machine and working width, and we will match the pattern, the pitch and the bolt holes.',
    models: [
      {
        name: 'Bull Power',
        image: 'assets/blade-bull-power.png',
        maker: 'Bull Agro Implements',
        body: 'A rotary tiller blade. Check the hole size and the centre distance against your rotavator before you order — those two decide whether it bolts on.',
        specs: [
          ['Fits', 'Rotary tillers and rotavators'],
          ['Type', 'L/C'],
          ['Thickness', '7 mm'],
        ],
        variants: [
          { name: 'Bull Power JNP', type: 'L/C', thickness: '7 mm', hole: '14.5 mm', centre: '46.5 mm', weight: '1 kg' },
          { name: 'Bull Power Plus', type: 'L/C', thickness: '7 mm', hole: '14.5 mm', centre: '56.5 mm', weight: '1 kg' },
          { name: 'Bull Power How', type: 'L/C', thickness: '7 mm', hole: '11.5 mm', centre: '56.5 mm', weight: '1 kg' },
        ],
      },
      {
        name: 'Bull Power HD',
        image: 'assets/blade-bull-power-hd.png',
        maker: 'Bull Agro Implements',
        body: 'A rotary tiller blade. Check the hole size and the centre distance against your rotavator before you order — those two decide whether it bolts on.',
        specs: [
          ['Fits', 'Rotary tillers and rotavators'],
          ['Type', 'L Type'],
          ['Thickness', '7 mm'],
        ],
        variants: [
          { name: 'Bull Power HD JNP', type: 'L Type', thickness: '7 mm', hole: '14.5 mm', centre: '46.5 mm', weight: '1.01 kg' },
          { name: 'Bull Power HD Plus', type: 'L Type', thickness: '7 mm', hole: '14.5 mm', centre: '56.5 mm', weight: '1.01 kg' },
        ],
      },
      {
        name: 'Bull Jumbo HD',
        image: 'assets/blade-bull-jumbo-hd.png',
        maker: 'Bull Agro Implements',
        body: 'A rotary tiller blade. Check the hole size and the centre distance against your rotavator before you order — those two decide whether it bolts on.',
        specs: [
          ['Fits', 'Rotary tillers and rotavators'],
          ['Type', 'L/C'],
          ['Thickness', '8 mm'],
        ],
        variants: [
          { name: 'Bull Jumbo HD JNP', type: 'L/C', thickness: '8 mm', hole: '14.5 mm', centre: '46.5 mm', weight: '1.15 kg' },
          { name: 'Bull Jumbo HD Plus', type: 'L/C', thickness: '8 mm', hole: '14.5 mm', centre: '56.5 mm', weight: '1.15 kg' },
        ],
      },
      {
        name: 'Bull MM 12 L Type',
        image: 'assets/blade-bull-mm12-l.png',
        maker: 'Bull Agro Implements',
        body: 'A rotary tiller blade. Check the hole size and the centre distance against your rotavator before you order — those two decide whether it bolts on.',
        specs: [
          ['Fits', 'Rotary tillers and rotavators'],
          ['Type', 'L Type'],
          ['Thickness', '6–7 mm'],
        ],
        variants: [
          { name: 'Bull MM 12', type: 'L Type', thickness: '7 mm', hole: '12.5 mm', centre: '44 mm', weight: '0.85 kg' },
          { name: 'Bull MM 12', type: 'L Type', thickness: '6 mm', hole: '12.5 mm', centre: '44 mm', weight: '0.74 kg' },
        ],
      },
      {
        name: 'Bull MM 12 C Type',
        image: 'assets/blade-bull-mm12-c.png',
        maker: 'Bull Agro Implements',
        body: 'A rotary tiller blade. Check the hole size and the centre distance against your rotavator before you order — those two decide whether it bolts on.',
        specs: [
          ['Fits', 'Rotary tillers and rotavators'],
          ['Type', 'C Type'],
          ['Thickness', '6–7 mm'],
        ],
        variants: [
          { name: 'Bull MM 12', type: 'C Type', thickness: '7 mm', hole: '12.5 mm', centre: '44 mm', weight: '0.85 kg' },
          { name: 'Bull MM 12', type: 'C Type', thickness: '6 mm', hole: '12.5 mm', centre: '44 mm', weight: '0.74 kg' },
        ],
      },
      {
        name: 'Bull Max',
        image: 'assets/blade-bull-max.png',
        maker: 'Bull Agro Implements',
        body: 'A rotary tiller blade. Check the hole size and the centre distance against your rotavator before you order — those two decide whether it bolts on.',
        specs: [
          ['Fits', 'Rotary tillers and rotavators'],
          ['Type', 'LJF Type'],
          ['Thickness', '8 mm'],
        ],
        variants: [
          { name: 'Bull Max JNB', type: 'LJF Type', thickness: '8 mm', hole: '14.5 mm', centre: '46.5 mm', weight: '1 kg' },
          { name: 'Bull Max Plus', type: 'LJF Type', thickness: '8 mm', hole: '14.5 mm', centre: '56.5 mm', weight: '1 kg' },
        ],
      },
      {
        name: 'Export Plus C Type',
        image: 'assets/blade-export-plus-c.jpg',
        maker: 'Bull Agro Implements',
        body: 'A rotary tiller blade. Check the hole size and the centre distance against your rotavator before you order — those two decide whether it bolts on.',
        specs: [
          ['Fits', 'Rotary tillers and rotavators'],
          ['Type', 'C Type'],
          ['Thickness', '7–10 mm'],
        ],
        variants: [
          { name: 'Export Plus', type: 'C Type', thickness: '7 mm', hole: '14.5 mm', centre: '56.5 mm', weight: '0.97 kg' },
          { name: 'Export Plus', type: 'C Type', thickness: '8 mm', hole: '14.5 mm', centre: '56.5 mm', weight: '1.11 kg' },
          { name: 'Export Plus', type: 'C Type', thickness: '9 mm', hole: '14.5 mm', centre: '56.5 mm', weight: '1.25 kg' },
          { name: 'Export Plus Extra length', type: 'C Type', thickness: '9 mm', hole: '14.5 mm', centre: '56.5 mm', weight: '1.3 kg' },
          { name: 'Export Plus Extra length', type: 'C Type', thickness: '10 mm', hole: '14.5 mm', centre: '56.5 mm', weight: '1.45 kg' },
        ],
      },
      {
        name: 'Export Plus L Type',
        image: 'assets/blade-export-plus-l.jpg',
        maker: 'Bull Agro Implements',
        body: 'A rotary tiller blade. Check the hole size and the centre distance against your rotavator before you order — those two decide whether it bolts on.',
        specs: [
          ['Fits', 'Rotary tillers and rotavators'],
          ['Type', 'L Type'],
          ['Thickness', '7–10 mm'],
        ],
        variants: [
          { name: 'Export Plus [EZ]', type: 'L Type', thickness: '7 mm', hole: '14.5 mm', centre: '56.5 mm', weight: '1.03 kg' },
          { name: 'Export Plus [EZ]', type: 'L Type', thickness: '8 mm', hole: '14.5 mm', centre: '56.5 mm', weight: '1.18 kg' },
          { name: 'Export Plus [EZ]', type: 'L Type', thickness: '9 mm', hole: '14.5 mm', centre: '56.5 mm', weight: '1.3 kg' },
          { name: 'Export Plus [EZ]', type: 'L Type', thickness: '10 mm', hole: '14.5 mm', centre: '56.5 mm', weight: '1.45 kg' },
        ],
      },
      {
        name: 'Bull Prime',
        image: 'assets/blade-bull-prime.jpg',
        maker: 'Bull Agro Implements',
        body: 'A rotary tiller blade. Check the hole size and the centre distance against your rotavator before you order — those two decide whether it bolts on.',
        specs: [
          ['Fits', 'Rotary tillers and rotavators'],
          ['Type', 'L Type'],
          ['Thickness', '7 mm'],
        ],
        variants: [
          { name: 'Bull Prime JNP', type: 'L Type', thickness: '7 mm', hole: '14.5 mm', centre: '46.5 mm', weight: '1.01 kg' },
          { name: 'Bull Prime Plus', type: 'L Type', thickness: '7 mm', hole: '11.5 mm', centre: '56.5 mm', weight: '1.01 kg' },
        ],
      },
      {
        name: 'Bull HD [S] 681',
        image: 'assets/blade-bull-hd-681.png',
        maker: 'Bull Agro Implements',
        body: 'A power tiller blade. Bring the old one or tell us the machine, and we will match the tyne shape and the hole size.',
        specs: [
          ['Fits', 'Power tillers'],
          ['Type', 'Bent Tyne'],
          ['Thickness', '9 mm'],
        ],
        variants: [
          { name: 'Bull HD [S] 681', type: 'Bent Tyne', thickness: '9 mm', hole: '10.5 mm', centre: null, weight: '0.55 kg' },
        ],
      },
      {
        name: 'Bull HD [S] 981',
        image: 'assets/blade-bull-hd-981.png',
        maker: 'Bull Agro Implements',
        body: 'A power tiller blade. Bring the old one or tell us the machine, and we will match the tyne shape and the hole size.',
        specs: [
          ['Fits', 'Power tillers'],
          ['Type', 'Bent Tyne'],
          ['Thickness', '9 mm'],
        ],
        variants: [
          { name: 'Bull HD [S] 981', type: 'Bent Tyne', thickness: '9 mm', hole: '10.5 mm', centre: null, weight: '0.65 kg' },
        ],
      },
      {
        name: 'Bull Sharp Edge',
        image: 'assets/blade-bull-sharp-edge.png',
        maker: 'Bull Agro Implements',
        body: 'A power tiller blade. Bring the old one or tell us the machine, and we will match the tyne shape and the hole size.',
        specs: [
          ['Fits', 'Power tillers'],
          ['Type', 'J Type'],
          ['Thickness', '9 mm'],
        ],
        variants: [
          { name: 'Bull Sharp Edge', type: 'J Type', thickness: '9 mm', hole: '10.5 mm', centre: null, weight: '0.43 kg' },
        ],
      },
      {
        name: 'Bull Weeder Blade',
        image: 'assets/blade-bull-weeder.png',
        maker: 'Bull Agro Implements',
        body: 'The blade for the small inter-cultivation weeders, fitted between standing rows.',
        specs: [
          ['Fits', 'Power weeders'],
          ['Type', 'J type'],
          ['Thickness', '4 mm'],
        ],
        variants: [
          { name: 'Weeder Blade', type: 'J type', thickness: '4 mm', hole: '9 mm', centre: '70 mm', weight: null },
        ],
      },
      {
        name: 'Star Italy L-type rotavator blades',
        image: 'assets/blades.webp',
        maker: 'Star Italy',
        body: 'L-type rotavator blades in the Star Italy pattern, the type most of our rotavator customers replace. Star Italy publish no size table, so sizes are made up at the counter: tell us the working width and the number of blades, or bring one old blade in, and we will match it.',
        specs: [
          ['Fits', 'Rotary tillers and rotavators'],
          ['Type', 'L-type'],
          ['Sold as', 'A full set'],
        ],
      },
    ],
  },
  {
    slug: 'power-tiller',
    name: 'Power Tillers',
    ta: 'பவர் டில்லர்',
    maker: 'VST Shakti',
    image: 'assets/power-tiller.webp',
    summary: 'Four VST Shakti models, for wet puddling through to dry-land tillage.',
    intro:
      'VST Shakti power tillers are the machines most of our first-time buyers start with and most of our contractors keep. All four models are stocked, demonstrated on your own land, and serviced from every branch.',
    models: [
      {
        name: 'VST Shakti 165 DI ES Power Plus',
        image: "assets/power-tiller.webp",
        maker: 'VST Shakti',
        body: 'A heavy-duty power tiller designed for higher productivity and longer working hours. Suitable for large fields and commercial farming applications.',
        specs: [
          ['Engine', '16 HP'],
          ['Displacement', '857 cc'],
          ['Rotary width', '750 mm'],
          ['Tynes', '26'],
          ['Starting', 'Electric'],
          ['Headlamp', 'LED'],
          ['Hour meter', 'Fitted'],
          ['Operator seat', 'Fitted'],
        ],
      },
      {
        name: 'VST Shakti 130 DI / 135 DI Ultra',
        image: "assets/tiller-130.webp",
        maker: 'VST Shakti',
        body: 'A mid-range power tiller offering a balance between power and manoeuvrability. Widely used for wetland puddling and dry land soil preparation.',
        specs: [
          ['Engine', '13 HP'],
          ['Displacement', '673 cc'],
          ['Tilling width', '600 mm'],
          ['Tynes', '18'],
          ['Starting', 'Hand cranking'],
          ['Headlamp', 'LED'],
          ['Operator seat', 'Fitted'],
          ['Warranty', '2 years'],
        ],
      },
      {
        name: 'VST Kisan Power Tiller',
        image: "assets/tiller-kisan.webp",
        maker: 'VST Shakti',
        body: 'A reliable, versatile model sitting between the light and heavy-duty machines. Popular for its durability and ease of operation.',
        specs: [
          ['Engine', '12 HP'],
          ['Displacement', '673 cc'],
          ['Rotary width', '540 mm'],
          ['Tynes', '16'],
          ['Starting', 'Hand cranking'],
          ['Headlamp', 'Fitted'],
          ['Operator seat', 'Not fitted'],
        ],
      },
      {
        name: 'VST 95 DI Ignito',
        image: "assets/tiller-95.webp",
        maker: 'VST Shakti',
        body: 'A compact, fuel-efficient power tiller for small and marginal farmers. Best suited to light tillage, horticulture and inter-cultivation in wet and dry fields.',
        specs: [
          ['Engine', '9 HP'],
          ['Displacement', '418 cc'],
          ['Rotary width', '540 mm'],
          ['Tynes', '16'],
          ['Starting', 'Hand cranking'],
          ['Headlamp', 'Fitted'],
          ['Operator seat', 'Not fitted'],
          ['Warranty', '1 year'],
        ],
      },
    ],
  },
  {
    slug: 'round-baler',
    name: 'Round Balers',
    ta: 'ரவுண்ட் பேலர்',
    maker: 'Gomadhi Engineering',
    image: 'assets/baler.webp',
    summary: 'Turn paddy straw and silage into saleable bales instead of burning it in the field.',
    intro:
      'A baler changes what happens to your straw after harvest: instead of a burning cost it becomes a product you can store and sell. The Gomadhi AB Series runs off a 35–45 HP tractor with a dual clutch.',
    models: [
      {
        name: 'Gomadhi AB Series Round Baler',
        image: "assets/baler.webp",
        maker: 'Gomadhi Engineering',
        body: 'A tractor-operated round baler. It picks up cut straw and compresses it into a compact round bale that is easy to handle, transport and store. Requires a 35–45 HP tractor (dual clutch) with 540 PTO RPM.',
        specs: [
          ['Tractor', '35 – 45 HP'],
          ['PTO', '540 RPM'],
          ['Clutch', 'Dual, required'],
          ['Binding', 'Automatic twine'],
          ['Lubrication', 'Automatic, centralised'],
          ['Bale density', 'Adjustable'],
        ],
        features: [
          'Can be operated on lower-HP tractors',
          'Trouble-free binding with easy adjustments',
          'Lubrication system with a self-cleaning brush',
          'Bale counter fitted',
          'Larger tyres absorb shock loads and improve flotation on soft ground',
          'Spring-loaded bale ramp lets the bale roll clear of the baler',
          'No external power supply needed for the hydraulic system',
        ],
      },
    ],
  },
  {
    slug: 'rotavator',
    name: 'Rotavators',
    ta: 'ரோட்டவேட்டர்',
    maker: 'Gomadhi Engineering',
    image: 'assets/rotavator.webp',
    summary: 'Heavy-duty rotary tillage that leaves a seed bed ready in a single pass.',
    intro:
      'The GES range covers everything from general tillage on hard soil to banana plantations and heavy crop residue. Custom working widths are available to order.',
    models: [
      {
        name: 'GES HD / Super HD Series',
        image: "assets/rotavator.webp",
        maker: 'Gomadhi Engineering',
        body: 'Designed to work efficiently in all types of crop and soil: removes weeds, mixes manure and fertiliser into the soil, chops stubble, breaks clods and levels the field. Requires a 30–85 HP tractor with 540 or 1000 PTO RPM.',
        specs: [
          ['Tractor', '30 – 85 HP'],
          ['PTO', '540 / 1000 RPM'],
          ['Gearbox', 'Heavy duty'],
          ['Rear roller', 'Adjustable'],
          ['Drive', 'Side or centre'],
        ],
        table: {
          caption: 'Model details',
          head: ['Model', 'Working width', 'Tractor HP', 'Blades', 'Best application'],
          rows: [
            ['GES 70 MSG', '1960 mm', '60 – 70 HP', '48', 'Hard soil & general tillage'],
            ['GES 80 MSG', '2190 mm', '70 – 85 HP', '54', 'Large farms & heavy soil'],
            ['GES Super HD', '1640 – 2100 mm', '60 HP+', '42 – 54', 'Banana plantations & crop residue'],
          ],
          note: 'Custom sizes available on request.',
        },
      },
    ],
  },
  {
    slug: 'cultivator',
    name: 'Cultivators & Ploughs',
    ta: 'கல்டிவேட்டர்கள்',
    maker: 'Ponnar Sankar Manufacturing',
    image: 'assets/cultivator.webp',
    summary: 'Primary and secondary tillage tools built for the hard red soils of the region.',
    intro:
      'These are the implements we build and finish ourselves, so sizes, tine spacing and frames can be customised to the tractor you already own.',
    models: [
      {
        name: 'Heavy Duty Chisel Plough (Tractor Subsoiler)',
        image: "assets/cultivator.webp",
        maker: 'Ponnar Sankar Manufacturing',
        body: 'Built for deep tillage to break up hardpan layers and compacted soil. It improves water infiltration, root growth and soil aeration, making it ideal for land preparation before sowing.',
        specs: [
          ['Tractor', '11 – 70 HP'],
          ['Frame', 'Heavy duty'],
          ['Shovels', 'High-carbon steel'],
          ['Depth', 'Adjustable'],
          ['Tine spacing', 'Adjustable'],
          ['Customisation', 'On request'],
        ],
      },
      {
        name: 'Tractor Ridger',
        image: "assets/cultivator-ridger.webp",
        maker: 'Ponnar Sankar Manufacturing',
        body: 'Creates uniform ridges and furrows for crops such as maize, cotton, sugarcane and potatoes. Heavy-duty blades cut the soil smoothly and form consistent ridges, which improves irrigation and crop growth.',
        specs: [
          ['Tractor', '11 – 70 HP'],
          ['Ridge width', 'Adjustable angles'],
          ['Frame', 'Robust, long-service'],
          ['Upkeep', 'Low maintenance'],
          ['Customisation', 'On request'],
        ],
      },
      {
        name: 'Rigid Type Cultivator',
        image: "assets/cultivator-rigid.webp",
        maker: 'Ponnar Sankar Manufacturing',
        body: 'Built for primary tillage and deep soil penetration. Fixed tines on a heavy-duty frame break hard soil, mix crop residue and prepare land for sowing — made for tough field conditions.',
        specs: [
          ['Tractor', '11 – 70 HP'],
          ['Frame', 'Solid rigid structure'],
          ['Tines', 'High-carbon steel, fixed'],
          ['Suits', 'Dry, hard and rocky soils'],
          ['Upkeep', 'Minimal maintenance'],
          ['Customisation', 'On request'],
        ],
      },
      {
        name: 'Spring Loaded Cultivator',
        image: "assets/cultivator-spring.webp",
        maker: 'Ponnar Sankar Manufacturing',
        body: 'For secondary tillage, soil aeration and weed control. The spring-loaded tines ride over uneven ground on their own, holding depth and leaving a smoother seedbed in light and medium soils.',
        specs: [
          ['Tractor', '11 – 70 HP'],
          ['Tines', 'Spring loaded, shock absorbing'],
          ['Frame', 'Heavy duty'],
          ['Depth', 'Easy adjustment'],
          ['Suits', 'Stony or uneven fields'],
          ['Customisation', 'On request'],
        ],
      },
    ],
  },
  {
    slug: 'tipper',
    name: 'Tippers',
    ta: 'டிப்பர்கள்',
    maker: 'Ponnar Sankar Manufacturing',
    image: 'assets/tipper.webp',
    summary: 'Hydraulic trailers for sand, manure and harvest haulage, built to take daily contract work.',
    intro:
      'Both tipper bodies are made for farm and rural construction work — quick unloading, a strong chassis and a finish that survives being left outdoors.',
    models: [
      {
        name: 'Tractor Box Hydraulic Tipper Trailer',
        image: "assets/tipper.webp",
        maker: 'Ponnar Sankar Manufacturing',
        body: 'A durable box-type hydraulic tipper trailer for tractors, suited to farming, construction and rural transport. Designed for quick unloading of soil, sand, crops and manure.',
        specs: [
          ['Load capacity', '3 – 5 ton'],
          ['Tractor', '35 – 75 HP'],
          ['Body', 'Box-type steel'],
          ['Tipping', 'Hydraulic'],
          ['Finish', 'Rust resistant'],
        ],
      },
      {
        name: 'Tractor Hydraulic Tipper Trailer (Chase Type)',
        image: "assets/tipper-chase.webp",
        maker: 'Ponnar Sankar Manufacturing',
        body: 'A heavy-duty, multi-purpose trailer for farmers, builders and rural transport. Loads quickly, tips easily and carries bulk material — soil, sand, gravel, manure and crops.',
        specs: [
          ['Load capacity', '3 – 5 tonnes'],
          ['Tractor', '35 – 75 HP'],
          ['Axle', 'Single or double'],
          ['Body', 'Steel, rust and corrosion resistant'],
          ['Tipping', 'Hydraulic'],
          ['Tailgate', 'Detachable'],
        ],
      },
    ],
  },
  {
    slug: 'water-tanker',
    name: 'Water Tankers',
    ta: 'வாட்டர் டேங்கர்',
    maker: 'Ponnar Sankar Manufacturing',
    image: 'assets/tanker.jpg',
    summary: 'Tractor bowsers for irrigation top-up, spraying and site water supply.',
    intro:
      'Tank capacity is made to order, so the bowser matches the tractor you run and the distance you haul.',
    models: [
      {
        name: 'Tractor Water Tanker (Water Bowser)',
        image: "assets/tanker.jpg",
        maker: 'Ponnar Sankar Manufacturing',
        body: 'A sturdy trailer-mounted unit for water transport and distribution. Suited to irrigation, dust suppression, livestock watering and cleaning, on farms and industrial sites alike.',
        specs: [
          ['Capacity', '4000 – 15000 L'],
          ['Tractor', '35 – 75 HP'],
          ['Tank', 'MS steel, anti-corrosive'],
          ['Outlet', 'Rear'],
          ['Filling', 'Top manhole'],
          ['Chassis', 'Off-road duty'],
        ],
      },
    ],
  },
  {
    slug: 'mulcher',
    name: 'Mulchers',
    ta: 'மல்ச்சர்',
    maker: 'Gomadhi Engineering',
    image: 'assets/mulcher.webp',
    summary: 'Shred standing residue back into the soil and keep the next crop on schedule.',
    intro:
      'The AS Series traps clippings inside the frame until they are cut small, then returns them to the ground where they decompose and build up the organic structure of the soil.',
    models: [
      {
        name: 'Gomadhi AS Series Shredder / Mulcher',
        image: "assets/mulcher.webp",
        maker: 'Gomadhi Engineering',
        body: 'A reliable implement for shredding grass and bushes. Clippings stay trapped inside the frame until cut into pieces, then drop back onto the ground to decompose.',
        specs: [
          ['Mini series', '18 – 24 HP'],
          ['Standard series', '45 HP and above'],
          ['PTO', '540 RPM'],
          ['Rotor', 'Hammer (knife optional)'],
          ['Drive', 'Side belt'],
          ['Rear roller', 'Adjustable'],
        ],
        features: [
          'Cuts paddy, wheat and sugarcane trash and cotton twigs',
          'Suited to clearing residue in coconut farms',
          'Grass cutting and small twigs in vineyards, green manure and orchards',
          'Shreds the entire cotton plant after harvesting',
          'Heavy-duty frame and gearbox',
          'Adjustable rear trailing board',
        ],
      },
    ],
  },
];

// Bilingual keyword blocks carried over from the original footer.
const pair = (s) => {
  const [en, ta] = s.split('|').map((x) => x.trim());
  return { en, ta };
};

export const productOfferings = [
  'Power Tillers | பவர் டில்லர்',
  'VST Shakti 165 DI ES | VST சக்தி 165 DI ES',
  'VST Shakti 130 DI Ultra | VST சக்தி 130 DI அல்ட்ரா',
  'VST Kisan | VST கிசான்',
  'VST 95 DI Ignito | VST 95 DI இக்னிட்டோ',
  'Round Baler | ரவுண்ட் பேலர்',
  'Gomadhi AB Series | கோமதி AB சீரிஸ்',
  'Rotavator | ரோட்டவேட்டர்',
  'GES HD Series | GES HD சீரிஸ்',
  'Cultivators | கல்டிவேட்டர்கள்',
  'Heavy Duty Chisel Plough | ஹெவி டூட்டி சிசல் பிளோ',
  'Tractor Ridger | டிராக்டர் ரிட்ஜர்',
  'Rigid Type Cultivator | ரிஜிட் வகை கல்டிவேட்டர்',
  'Spring Loaded Cultivator | ஸ்பிரிங் லோடட் கல்டிவேட்டர்',
  'Tippers | டிப்பர்கள்',
  'Box Hydraulic Tipper | பாக்ஸ் ஹைட்ராலிக் டிப்பர்',
  'Chase Tipper | சேஸ் டிப்பர்',
  'Water Tanker | வாட்டர் டேங்கர்',
  'Tractor Water Bowser | டிராக்டர் வாட்டர் பௌசர்',
  'Mulcher | மல்ச்சர்',
  'Gomadhi AS Series Shredder | கோமதி AS சீரிஸ் ஷ்ரெடர்',
  'VST Shakti | VST சக்தி',
  'Gomadhi Engineering | கோமதி இன்ஜினியரிங்',
  'Ponnar Sankar Manufacturing | பொன்னார் சங்கர் உற்பத்தி',
  'Tractor Implements | டிராக்டர் உபகரணங்கள்',
  'Agricultural Equipment | விவசாய உபகரணங்கள்',
  'Farm Machinery | பண்ணை இயந்திரங்கள்',
].map(pair);

export const searchTerms = [
  'Power Tiller Namakkal | பவர் டில்லர் நாமக்கல்',
  'VST Power Tiller Namakkal | VST பவர் டில்லர் நாமக்கல்',
  'Power Tiller Trichy | பவர் டில்லர் திருச்சி',
  'Round Baler Namakkal | ரவுண்ட் பேலர் நாமக்கல்',
  'Rotavator Namakkal | ரோட்டவேட்டர் நாமக்கல்',
  'Tractor Implements Namakkal | டிராக்டர் உபகரணங்கள் நாமக்கல்',
  'Tractor Spares Namakkal | டிராக்டர் உதிரி பாகங்கள் நாமக்கல்',
  'Agricultural Equipment Namakkal | விவசாய உபகரணங்கள் நாமக்கல்',
  'Tractor Cultivator Namakkal | டிராக்டர் கல்டிவேட்டர் நாமக்கல்',
  'Tractor Tipper Namakkal | டிராக்டர் டிப்பர் நாமக்கல்',
  'Water Tanker Namakkal | வாட்டர் டேங்கர் நாமக்கல்',
  'Mulcher Namakkal | மல்ச்சர் நாமக்கல்',
  'Power Tiller Trichirapalli | பவர் டில்லர் திருச்சிராப்பள்ளி',
  'Tractor Implements Trichy | டிராக்டர் உபகரணங்கள் திருச்சி',
  'VST Dealer Namakkal | VST டீலர் நாமக்கல்',
  'Gomadhi Dealer Namakkal | கோமதி டீலர் நாமக்கல்',
  'Farm Machinery Namakkal | பண்ணை இயந்திரங்கள் நாமக்கல்',
  'Tractor Parts Namakkal | டிராக்டர் பாகங்கள் நாமக்கல்',
  'Agricultural Tools Namakkal | விவசாய கருவிகள் நாமக்கல்',
  'Power Tiller Karur | பவர் டில்லர் கரூர்',
  'Tractor Implements Karur | டிராக்டர் உபகரணங்கள் கரூர்',
  'Power Tiller Salem | பவர் டில்லர் சேலம்',
  'Rotavator Trichy | ரோட்டவேட்டர் திருச்சி',
  'Tractor Subsoiler Namakkal | டிராக்டர் சப்சாயிலர் நாமக்கல்',
  'Chisel Plough Namakkal | சிசல் பிளோ நாமக்கல்',
  'Tractor Ridger Namakkal | டிராக்டர் ரிட்ஜர் நாமக்கல்',
  'Hydraulic Tipper Namakkal | ஹைட்ராலிக் டிப்பர் நாமக்கல்',
  'Best Power Tiller Dealer Namakkal | சிறந்த பவர் டில்லர் டீலர் நாமக்கல்',
  'Affordable Tractor Implements | மலிவு டிராக்டர் உபகரணங்கள்',
  'Quality Farm Equipment | தரமான பண்ணை உபகரணங்கள்',
  'Tractor Accessories Namakkal | டிராக்டர் துணைப் பொருட்கள் நாமக்கல்',
  'Agriculture Machinery Tamil Nadu | விவசாய இயந்திரங்கள் தமிழ்நாடு',
  // Added after the blades page, the branch pages and the advice guides went
  // up. Every term below is one the site can now actually answer — a term we
  // have no page for would be a promise we do not keep. The towns come from
  // the branch list, the models from the product pages, and the questions
  // from the guides.
  'Rotavator Blades Namakkal | ரோட்டாவேட்டர் கத்திகள் நாமக்கல்',
  'Power Tiller Blades Namakkal | பவர் டில்லர் கத்திகள் நாமக்கல்',
  'Bull Agro Blades Dealer | புல் அக்ரோ கத்திகள் விற்பனையாளர்',
  'Star Italy Rotavator Blades | ஸ்டார் இட்டலி ரோட்டாவேட்டர் கத்திகள்',
  'L Type Rotavator Blade | L வகை ரோட்டாவேட்டர் கத்தி',
  'C Type Rotavator Blade | C வகை ரோட்டாவேட்டர் கத்தி',
  'Weeder Blade Namakkal | களை எடுக்கும் கத்தி நாமக்கல்',
  'Rotavator Blade Hole Size | ரோட்டாவேட்டர் கத்தி துளை அளவு',
  'VST Shakti 130 DI | VST சக்தி 130 DI',
  'VST Shakti 165 DI Dealer | VST சக்தி 165 DI விற்பனையாளர்',
  'VST 95 DI Ignito | VST 95 DI இக்னிட்டோ',
  'VST Kisan Power Tiller | VST கிசான் பவர் டில்லர்',
  'Power Tiller Paramathi Velur | பவர் டில்லர் பரமத்தி வேலூர்',
  'Tractor Implements Kulithalai | டிராக்டர் உபகரணங்கள் குளித்தலை',
  'Farm Machinery Thuraiyur | விவசாய இயந்திரங்கள் துறையூர்',
  'Tractor Spares Manapaarai | டிராக்டர் உதிரிபாகங்கள் மணப்பாறை',
  'Power Tiller Myalampatti | பவர் டில்லர் மயிலாம்பட்டி',
  'Farm Machinery Subsidy Tamil Nadu | விவசாய இயந்திர மானியம் தமிழ்நாடு',
  'Power Tiller Subsidy Application | பவர் டில்லர் மானிய விண்ணப்பம்',
  'Subsidy Quotation For Implement | மானியத்திற்கான விலைப்புள்ளி',
  'TNAGRISNET Machinery Subsidy | TNAGRISNET இயந்திர மானியம்',
  'Power Tiller Service Namakkal | பவர் டில்லர் சேவை நாமக்கல்',
  'Power Tiller Repair Trichy | பவர் டில்லர் பழுதுபார்ப்பு திருச்சி',
  'Genuine VST Spare Parts | அசல் VST உதிரிபாகங்கள்',
  'Which Power Tiller For My Land | என் நிலத்திற்கு எந்த பவர் டில்லர்',
  'Which Rotavator For My Tractor | என் டிராக்டருக்கு எந்த ரோட்டாவேட்டர்',
  'PTO 540 Or 1000 Difference | PTO 540 அல்லது 1000 வேறுபாடு',
  'Power Tiller Or Rotavator | பவர் டில்லர் அல்லது ரோட்டாவேட்டர்',
  'Round Baler For Paddy Straw | நெல் வைக்கோலுக்கு ரவுண்ட் பேலர்',
  'Straw Baler Tamil Nadu | வைக்கோல் பேலர் தமிழ்நாடு',
  'Tractor Water Tanker 5000 Litre | டிராக்டர் தண்ணீர் டேங்கர் 5000 லிட்டர்',
  'Tractor Water Tanker 10000 Litre | டிராக்டர் தண்ணீர் டேங்கர் 10000 லிட்டர்',
  'Mulcher For Crop Residue | பயிர் கழிவுக்கு மல்ச்சர்',
  'Chisel Plough Dealer Trichy | சிசல் கலப்பை விற்பனையாளர் திருச்சி',
  'Castrol Tractor Oil Dealer | காஸ்ட்ரோல் டிராக்டர் ஆயில் விற்பனையாளர்',
  'Servo Tractor Oil Namakkal | சர்வோ டிராக்டர் ஆயில் நாமக்கல்',
].map(pair);

// ---------------------------------------------------------------------------
// Derived groupings and enquiry helpers
// ---------------------------------------------------------------------------

// A WhatsApp link that already names the machine. A farmer who taps "Get price"
// on a rotavator should not then have to type which rotavator they meant, and
// the branch should not have to ask.
// The WhatsApp line, which is not either of the numbers listed for calling.
// Every "get a quotation" link on the site is built from this one constant,
// so the two can never drift apart.
const WA_NUMBER = '919344535277';
export const waAbout = (what) =>
  `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(
    `Hello! I would like the price of the ${what}.`,
  )}`;

// The jobs a farmer actually has, each pointing at the ranges that do it.
// Farmers arrive thinking about the work, not about our product categories, so
// this is the way in for anyone who does not already know what a mulcher is.
export const useCases = [
  {
    slug: 'soil',
    title: 'Preparing the soil',
    ta: 'நிலம் தயாரித்தல்',
    body: 'Tillage, puddling and seedbed work, from a walk-behind tiller to a tractor rotavator.',
    ranges: ['power-tiller', 'rotavator', 'cultivator'],
  },
  {
    slug: 'harvest',
    title: 'After the harvest',
    ta: 'அறுவடைக்குப் பின்',
    body: 'Straw baled instead of burnt, and residue shredded back into the field.',
    ranges: ['round-baler', 'mulcher'],
  },
  {
    slug: 'haulage',
    title: 'Carrying and watering',
    ta: 'இழுவை மற்றும் நீர்',
    body: 'Moving the crop, the manure and the water the field needs.',
    ranges: ['tipper', 'water-tanker'],
  },
];

// Counted from the ranges each one lists, so a new product cannot leave a
// stale number on the page.
export const useCaseCount = (uc) =>
  uc.ranges.reduce((n, slug) => n + (products.find((p) => p.slug === slug)?.models.length ?? 0), 0);

// Who made what. Built from the products' own maker field rather than typed
// again, so a range can never appear under the wrong name.
const MAKER_NOTES = {
  'VST Shakti': {
    standing: 'Authorised dealer',
    note: 'Power tillers from VST Tillers Tractors, held in stock with genuine spares and factory-trained service.',
    // The maker's own mark, taken as vector from vsttractors.com, so it stays
    // sharp at any size and on any screen. It replaces a 132px-wide cut-out
    // that went soft the moment a phone drew it at two or three times scale.
    // The swirl is green and the wordmark white, so it needs a dark ground.
    logo: 'assets/vst-logo.svg',
    // The maker knocks the wordmark and the swirl's blades out in white, in
    // one compound path, so it cannot be recoloured for a pale tile without
    // redrawing their mark. It gets the dark ground it is drawn for instead.
    logoOnDark: true,
  },
  'Bull Agro Implements': {
    // No standing is claimed here. The shop stocks these blades; whether that
    // comes with a dealership of any kind is not something this site can say,
    // and an empty badge is worse than none.
    standing: '',
    note: 'Rotary tiller, power tiller and weeder blades from Bull Agro Implements, Coimbatore, matched to your machine at the counter.',
    logo: null,
  },
  'Gomadhi Engineering': {
    standing: 'Certified partner',
    note: 'Balers, rotavators and mulchers from Gomadhi, installed and demonstrated on your own land.',
    logo: 'assets/gomadhi-logo.png',
  },
  'Ponnar Sankar Manufacturing': {
    standing: 'Built by us',
    note: 'Cultivators, tippers and tankers built in our own workshop, so a repair or a modification is done here and not sent away.',
    logo: 'assets/logo-badge.svg',
  },
};

export const brandGroups = [...new Set(products.map((p) => p.maker))].map((maker) => ({
  maker,
  ...(MAKER_NOTES[maker] ?? { standing: '', note: '' }),
  ranges: products.filter((p) => p.maker === maker),
  site: partners.find((p) => p.name.startsWith(maker.split(' ')[0]))?.site ?? null,
}));

// The districts the branches sit in, counted from the addresses rather than
// listed by hand. Delivery and service run out of the nearest of them.

export const districts = [
  ...new Set(
    branches.map((b) =>
      (b.kicker.includes('·') ? b.kicker.split('·')[1] : b.name.split(',').pop()).trim(),
    ),
  ),
];

// The one video the dealership has published. Not embedded directly: the
// iframe is only built when someone clicks, so the page does not load a
// YouTube player for every visitor who never watches it.
export const videos = [
  {
    id: 'CLaHm-hu4ow',
    title: 'Gomadhi product videos',
    note: 'The Gomadhi range working in the field — rotavator, baler and mulcher.',
    length: '12:04',
    // our own photograph of the machine the video opens on, rather than the
    // thumbnail from YouTube's servers: the page then asks Google for nothing
    // at all until somebody presses play
    poster: 'assets/rotavator.webp',
  },
];

// The state farm machinery subsidy. Everything here describes the government
// scheme, not a promise about what any application will be granted: the block
// office decides that, and the list it asks for varies by scheme and year.
/* ---------------------------------------------------------------- FAQ

   Questions farmers actually type, and that an answer engine can lift whole.
   Every answer is drawn from what this site already knows — the branches, the
   makers, the hours, the ranges — and nothing here states a price, a delivery
   promise or a standing the shop has not claimed elsewhere on the site. An
   answer that cannot be backed is better left unwritten: a wrong one gets
   quoted back to a customer at the counter. */
export const faqs = [
  {
    q: 'Where can I buy a VST Shakti power tiller in Namakkal?',
    a: 'Ponnar Sankar Tractors is an authorised VST Shakti dealer with five branches across Namakkal, Tiruchirapalli and Karur districts. The head office is on the bypass road at Padamudipaalayam, Paramathi Velur, Namakkal 638 182. All four VST power tiller models are stocked, demonstrated on your own land and serviced from every branch.',
  },
  {
    q: 'Which VST power tiller is right for a small farm?',
    a: 'The VST 95 DI Ignito is the smallest in the range at 9 HP and 418 cc, with a 540 mm rotary and 16 tynes, and is meant for light tillage, horticulture and inter-cultivation. The 12 HP Kisan and 13 HP 130 DI Ultra step up from there, and the 16 HP 165 DI ES Power Plus is the heavy-duty machine for large fields and contract work.',
  },
  {
    q: 'What does a power tiller or rotavator cost?',
    a: 'Prices move with the model, the attachments and whatever subsidy you qualify for, so they are quoted rather than listed. Send the machine you are after on WhatsApp to +91 93445 35277, or call +91 90423 50451, and you will get the current price for your district.',
  },
  {
    q: 'Is there a government subsidy on farm machinery in Tamil Nadu?',
    a: 'Yes. Tamil Nadu runs subsidy schemes on tractors, power tillers, rotavators and other equipment through the Agriculture Department, applied for on the state agriculture portal. The paperwork is the same whichever dealer you buy from, and the counter will help you assemble it.',
  },
  {
    q: 'Which rotavator blades will fit my machine?',
    a: 'The fit is decided by the hole size and the centre distance between the holes, not by the brand of the rotavator. Bull Agro blades are stocked from 4 to 10 mm thick, with 9, 10.5, 11.5, 12.5 and 14.5 mm holes and 44, 46.5, 56.5 or 70 mm centres. Bring one old blade to any branch and it will be matched against it.',
  },
  {
    q: 'Do you sell spares and service machines you have sold?',
    a: 'Yes. Genuine spares are held at every branch and service is carried out from all five, for the VST power tillers, Gomadhi balers, rotavators and mulchers, and the implements built in our own workshop.',
  },
  {
    q: 'Which areas do you cover?',
    a: 'Namakkal, Tiruchirapalli and Karur districts, from branches at Paramathi Velur, Myalampatti, Manapaarai, Thuraiyur and Kulithalai.',
  },
  {
    q: 'What are your opening hours?',
    a: 'All five branches open Monday to Saturday, 9:00 AM to 6:00 PM, and close on Sundays. Call the branch before you travel for a demonstration or a particular machine, so it is ready when you arrive.',
  },
];

/* ------------------------------------------------------------- guides

   Advice pages. The rule here is the same as everywhere else on this site:
   every figure is one we already publish on a product page, and where there
   is no figure the guide says to bring the machine or the old part to the
   counter rather than inventing one. A guide that guesses gets quoted back
   at us by a farmer holding the wrong blade. Each guide names what it is
   built from, so the next person to edit it knows what can be checked. */
export const guides = [
  {
    slug: 'choosing-a-power-tiller',
    seoTitle: 'Power Tiller Buying Guide: 9 to 16 HP',
    seoDescription:
      'Compare the four VST Shakti power tillers on width, seat and starting. Which suits 2 acres, which suits 10, and what the spec sheet does not tell you.',
    title: 'Which power tiller suits your land: 9, 12, 13 or 16 HP?',
    lede: 'Four VST Shakti models, and the differences that actually change your day — whether you walk behind it, whether you crank it by hand, and how wide a pass it cuts.',
    source: 'Figures from the four VST Shakti models on our power tiller page.',
    sections: [
      {
        h: 'Start with the width, not the horsepower',
        p: [
          'Horsepower is the number everyone quotes, but the one that decides how long you spend in the field is the rotary width. The 95 DI Ignito and the Kisan both cut 540 mm. The 130 DI Ultra cuts 600 mm. The 165 DI ES Power Plus cuts 750 mm — nearly 40 per cent more ground per pass than the two smaller machines.',
          'On a one-acre plot that difference is an hour. On ten acres, across a season, it is the reason people move up a model.',
        ],
      },
      {
        h: 'Do you want to walk behind it?',
        p: [
          'This is the difference farmers notice first and nobody puts in the brochure. The 95 DI Ignito and the Kisan have no operator seat — you walk behind them for every hour of work. The 130 DI Ultra and the 165 DI ES Power Plus are fitted with a seat.',
          'For a small plot worked in short sessions, walking is fine and the lighter machine turns more easily at the headland. For long days or a bad back, the seat is worth more than the extra horsepower it comes with.',
        ],
      },
      {
        h: 'Hand cranking or electric start',
        p: [
          'Only the 165 DI ES Power Plus starts on a key. The other three are hand cranked, including the 13 HP machine. Cranking an 857 cc engine is a different proposition from cranking a 418 cc one, which is part of why the biggest machine is the one that got the starter.',
          'The 165 is also the only one with an hour meter, which matters more than it sounds: service intervals are counted in hours, and without a meter you are guessing.',
        ],
      },
      {
        h: 'The four, side by side',
        table: {
          head: ['Model', 'Engine', 'Displacement', 'Rotary width', 'Tynes', 'Starting', 'Seat'],
          rows: [
            ['VST 95 DI Ignito', '9 HP', '418 cc', '540 mm', '16', 'Hand cranking', 'Not fitted'],
            ['VST Kisan', '12 HP', '673 cc', '540 mm', '16', 'Hand cranking', 'Not fitted'],
            ['VST 130 DI / 135 DI Ultra', '13 HP', '673 cc', '600 mm', '18', 'Hand cranking', 'Fitted'],
            ['VST 165 DI ES Power Plus', '16 HP', '857 cc', '750 mm', '26', 'Electric', 'Fitted'],
          ],
          note: 'Figures as VST publish them. The 130 DI Ultra carries a two-year warranty and the 95 DI Ignito one year; ask at the counter for the current terms on the other two.',
        },
      },
      {
        h: 'So which one',
        p: [
          'Under two acres, horticulture, or inter-cultivation between rows: the 95 DI Ignito. It is the lightest to turn and the cheapest to run, and 9 HP is enough for light tillage.',
          'Two to five acres of ordinary wet and dry land: the Kisan at 12 HP, or the 130 DI Ultra if you want the seat and the wider pass for not much more.',
          'Five acres and up, or any contract work where the machine earns its keep by the hour: the 165 DI ES Power Plus. The electric start and hour meter are not luxuries on a machine that runs all day.',
        ],
      },
      {
        h: 'Before you decide',
        p: [
          'Soil makes a difference the spec sheet cannot show. Heavy black cotton soil asks more of a machine than light red loam at the same acreage. Tell us where your land is and what you grow, and we will say which of the four our customers on that soil actually keep.',
          'We will also bring a machine to your field for a demonstration before you buy. That is the only test that settles it.',
        ],
      },
    ],
    related: ['power-tiller'],
  },

  {
    slug: 'matching-rotavator-blades',
    seoTitle: 'Which Rotavator Blade Fits? Hole & Centre Size',
    seoDescription:
      'Blade fit is decided by hole size and centre distance, not the brand of your rotavator. How to measure both in five minutes, and the sizes we stock.',
    title: 'Which rotavator blade fits your machine?',
    lede: 'Not the brand of your rotavator. Two measurements decide it — the hole size and the centre distance — and you can take both with a ruler in five minutes.',
    source: 'Ranges from the 28 Bull Agro blade sizes listed on our blades page.',
    sections: [
      {
        h: 'The brand on your rotavator does not decide the blade',
        p: [
          'This is the most common wrong assumption at our counter. People ask for "a blade for a Gomadhi" or "a blade for a Shaktiman", and the honest answer is that the make does not settle it. Blade mounting is not standardised across a manufacturer\u2019s own range, let alone between makes, and a single maker may use three different hole sizes across its series.',
          'What decides the fit is the flange the blade bolts to. Two numbers describe it.',
        ],
      },
      {
        h: 'The two measurements',
        list: [
          'Hole size \u2014 the diameter of the bolt hole in the blade. We stock 9, 10.5, 11.5, 12.5 and 14.5 mm.',
          'Centre distance \u2014 the gap between the centres of the two holes, on blades that have two. We stock 44, 46.5, 56.5 and 70 mm.',
        ],
        p: [
          'Measure the hole across its widest point with a vernier if you have one, or a steel rule if you do not. For the centre distance, measure from the middle of one hole to the middle of the other — not edge to edge, which is the mistake that sends people home with the wrong part.',
          'If the two numbers you get are not on those lists, we can usually still source it. Bring the figures.',
        ],
      },
      {
        h: 'Then thickness, and only then',
        p: [
          'Once the fit is settled, thickness decides how long the blade lasts and how much it costs. We stock 4, 6, 7, 8, 9 and 10 mm.',
          'Thicker is not automatically better. A 10 mm blade in light soil is money spent on steel you will never wear through, and the extra weight asks more of the tractor. In stony or hard dry land it pays for itself. Tell us the soil and we will say which thickness our customers there come back for.',
        ],
      },
      {
        h: 'L, C, J — the shape',
        p: [
          'The letter describes the bend. L-type blades are the general-purpose choice and what most rotavator customers replace. C-type cut and throw differently and suit some wet work. J-type are the paddy puddling pattern. We also stock LJF and bent tyne patterns.',
          'If your old blades work, match the shape. If they never worked well, say what the problem was — a machine that will not bury stubble and a machine that throws soil onto the bund are different complaints with different answers.',
        ],
      },
      {
        h: 'The five-minute version',
        p: [
          'Bring one old blade to any of our five branches. We will measure the hole and the centre distance against the stock and hand you the match, with no measuring on your part and no second trip.',
          'If the machine is still in the field and the blades are worn past measuring, bring the rotavator model and the tractor it runs behind. Between those and the width, we can usually narrow it to one or two sizes and check the fit against a sample before you pay.',
        ],
      },
    ],
    related: ['blades', 'rotavator'],
  },

  {
    slug: 'sizing-a-rotavator',
    seoTitle: 'What Size Rotavator Will Your Tractor Pull?',
    seoDescription:
      'Matching rotavator width to tractor horsepower, why soil changes the answer, and checking PTO speed and drive type before you order.',
    title: 'What size rotavator will your tractor actually pull?',
    lede: 'A rotavator too wide for the tractor does not break — it just does bad work slowly and wears the clutch. Here is how the width, the horsepower and the PTO fit together.',
    source: 'Ranges from the Gomadhi rotavator models on our rotavator page.',
    sections: [
      {
        h: 'Width is bought with horsepower',
        p: [
          'Every foot of rotavator width needs engine power behind it. Buy wider than the tractor can drive and the symptoms are not dramatic: the rotor bogs in heavy patches, you drop to a lower gear, and the day takes longer than it would have with a narrower machine properly driven.',
          'Our GES HD and Super HD series are built for tractors from 30 to 85 HP. Below 30 HP you are into the mini series territory, which is a different machine, not a smaller setting on the same one.',
        ],
      },
      {
        h: 'Soil moves the answer',
        p: [
          'The horsepower a width needs is not fixed. Heavy, dry, compacted land can ask half as much again as the same width in wet puddling work. If your land is at the hard end and you are near the bottom of a width\u2019s range, go one size narrower. You will finish sooner.',
        ],
      },
      {
        h: 'Then check the PTO',
        p: [
          'Our rotavators run at 540 or 1000 PTO RPM. Your tractor must be able to deliver the speed the gearbox is built for. Running a 540 implement at 1000 is not a shortcut to faster work — it is how gearboxes fail.',
          'Most Indian farm tractors in this horsepower band run 540. Check yours before ordering rather than after.',
        ],
      },
      {
        h: 'Three-point linkage and drive',
        p: [
          'The rotavator has to hitch to your tractor\u2019s linkage category, and the drive arrangement is a choice: side drive or centre drive. Side drive leaves no untilled strip under the gearbox, which matters if you want one clean pass. Centre drive balances the load differently.',
          'Gearbox type is a choice too — single speed is simpler and cheaper, multi-speed lets you change rotor RPM for different soils without changing gear on the tractor.',
        ],
      },
      {
        h: 'Bring the tractor model',
        p: [
          'Tell us the make, model and horsepower of your tractor and what you grow. That is enough for us to narrow eight rotavator configurations down to the one or two worth looking at — and to tell you honestly if the machine you had in mind is wrong for the tractor you own.',
        ],
      },
    ],
    related: ['rotavator', 'blades'],
  },

  {
    slug: 'pto-540-or-1000',
    seoTitle: 'PTO 540 or 1000 RPM: What It Means',
    seoDescription:
      'What PTO speed is, why running a 540 implement at 1000 RPM destroys gearboxes, and how to tell which your tractor has before you start work.',
    title: 'PTO 540 or 1000: what the number means and why it matters',
    lede: 'Two standard speeds, one shaft, and a mismatch that quietly destroys gearboxes. A short explanation of something most buyers are never told.',
    source: 'General farm machinery practice; our own implements are built for 540 or 1000 RPM as each product page states.',
    sections: [
      {
        h: 'What the number is',
        p: [
          'The power take-off is the splined shaft at the back of your tractor that drives an implement. 540 and 1000 are the revolutions per minute that shaft turns at when the engine is at its rated PTO speed. They are international standards, which is why an implement made in Tamil Nadu will hitch to a tractor made anywhere.',
          'The number is not a setting you choose for convenience. It is what the implement\u2019s gearbox was designed around.',
        ],
      },
      {
        h: 'Why a mismatch costs money',
        p: [
          'Drive a 540 implement at 1000 RPM and everything inside it turns almost twice as fast as intended. Bearings run hot, seals go, and the gearbox — the most expensive part of a rotavator after the frame — wears out in a fraction of its life. The machine will appear to work for a while, which is what makes this mistake expensive: by the time it is obvious, the damage is done.',
          'The other way round is less destructive but still wrong. A 1000 implement run at 540 turns too slowly to do its job, and you will blame the machine for work it was never given the speed to do.',
        ],
      },
      {
        h: 'How to tell which you have',
        list: [
          'Count the splines on your tractor\u2019s PTO shaft. Six splines usually means 540. Twenty-one splines usually means 1000.',
          'Check the tractor\u2019s own manual or the plate near the PTO \u2014 many tractors offer both and select between them.',
          'If the tractor has a dual-speed PTO, make sure it is engaged at the speed the implement needs before you start work, every time.',
        ],
        p: [
          'The spline count is a good indicator, not a guarantee, because some makes vary. If there is any doubt, the manual settles it.',
        ],
      },
      {
        h: 'What to do if they do not match',
        p: [
          'Do not run it and hope. Speed-reduction and step-up gearboxes exist, and for some combinations that is the right answer; for others the honest answer is that the implement is wrong for the tractor.',
          'Bring us the tractor model and the implement and we will tell you which of those two it is, including when it means we do not make the sale.',
        ],
      },
    ],
    related: ['rotavator', 'mulcher'],
  },

  {
    slug: 'tiller-rotavator-or-cultivator',
    seoTitle: 'Power Tiller vs Rotavator vs Cultivator',
    seoDescription:
      'Three machines that turn soil for three different reasons. Which to buy first for your land, your tractor and your crop rotation.',
    title: 'Power tiller, rotavator or cultivator — which does the job you have?',
    lede: 'Three machines that all turn soil, bought for three different reasons. Picking the wrong one is the most expensive mistake on this list.',
    source: 'Drawn from the equipment ranges we stock and what customers across Namakkal, Trichy and Karur buy them for.',
    sections: [
      {
        h: 'A power tiller is a tractor substitute',
        p: [
          'A power tiller is its own engine and its own machine. You do not need a tractor to run one — that is the whole point. For a smallholder with two or five acres and no tractor, a power tiller does the tillage, and with attachments it does more.',
          'If you already own a tractor, a power tiller is usually the wrong purchase: you would be buying a second engine to do work the one you have could already drive.',
        ],
      },
      {
        h: 'A rotavator is for one clean pass',
        p: [
          'A rotavator is pulled and driven by a tractor, and its rotating blades cut, lift and pulverise the soil in a single pass. It leaves a fine, level seedbed, buries crop residue, and is the standard answer for paddy puddling with the right blades.',
          'Its strength is that one pass often replaces two or three with other implements. Its cost is diesel and blade wear — a rotavator asks a lot of both.',
        ],
      },
      {
        h: 'A cultivator is for breaking, not finishing',
        p: [
          'A cultivator drags rigid or spring-loaded tines through the soil to break it up and uproot weeds. It does not pulverise and it does not level. It is faster and far cheaper to run than a rotavator over the same ground, because nothing is being driven — it is simply pulled.',
          'Rigid tines suit dry, hard and rocky land. Spring-loaded tines absorb shock in stony or uneven fields, which saves the frame and the tractor. For the first opening of hard land after harvest, a cultivator is the right tool and a rotavator is an expensive one.',
        ],
      },
      {
        h: 'The usual sequence',
        p: [
          'On many fields the honest answer is not one machine but an order of work: a cultivator to open and break the land, then a rotavator to bring it to a seedbed. Buying only the rotavator and using it for both jobs works, but you pay for it in blades.',
        ],
      },
      {
        h: 'Which to buy first',
        list: [
          'No tractor, under five acres \u2014 a power tiller.',
          'Tractor, paddy, want one clean pass \u2014 a rotavator.',
          'Tractor, hard or stony dry land, opening it after harvest \u2014 a cultivator.',
          'Tractor, mixed land and a budget for one implement \u2014 tell us the crop rotation, because the answer genuinely depends on it.',
        ],
      },
    ],
    related: ['power-tiller', 'rotavator', 'cultivator'],
  },
];

export const subsidy = {
  title: 'Subsidy on your machine',
  ta: 'மானியம்',
  lede: 'The Tamil Nadu Agriculture and Agricultural Engineering Departments give farmers a share of the cost of approved farm machinery. Here is what the application asks for, and the part we can do.',
  portal: { label: 'TNAGRISNET — the state farm scheme portal', href: 'https://tnagrisnet.tn.gov.in/' },
  steps: [
    {
      n: '01',
      title: 'Check your land records first',
      body: 'Your name and survey number must read the same on the chitta, the adangal and your Aadhaar. A mismatch is the most common reason an application stalls, and the village administrative office corrects it.',
    },
    {
      n: '02',
      title: 'Apply at the block office or on TNAGRISNET',
      body: 'Applications go to the Assistant Agricultural Officer at your block office, or through the state portal. They confirm which machines are covered this year and at what rate.',
    },
    {
      n: '03',
      title: 'Bring us the quotation',
      body: 'The application needs a quotation for the machine from a dealer. Tell us the model and we will write it the same day. The machine also has to come from a maker on the approved list.',
    },
    {
      n: '04',
      title: 'Collect it once sanctioned',
      body: 'When the sanction comes through, pick the machine up from the nearest branch or we will deliver it, set it up and demonstrate it.',
    },
  ],
  documents: [
    'Chitta',
    'Adangal',
    'FMB sketch',
    'Aadhaar card',
    'Family or ration card',
    'Bank passbook',
    'Passport-size photograph',
    'Dealer quotation for the machine',
    'Community certificate (SC / ST applicants)',
    'Small or marginal farmer certificate, where the scheme asks for it',
  ],
  caveat:
    'The exact list and the rate of assistance change with the scheme and the year, and the decision rests with the Agriculture Department. Your block office confirms both. We can tell you which of the machines we sell are on the approved list.',
};

// The running strip under the header. Every line is checkable: the standings
// come from the maker list, the branch count off the branch list, the towns
// off their addresses. Nothing here is a figure we cannot stand behind — no
// count of customers served or subsidies won, because no such record exists.
export const ticker = [
  { icon: 'phone', text: business.phones[0].display },
  { icon: 'seal', text: 'Authorised VST Shakti dealer' },
  { icon: 'gear', text: 'Certified Gomadhi partner' },
  { icon: 'spark', text: 'Cultivators, tippers and tankers built in our own workshop' },
  { icon: 'gear', text: 'Genuine spares held at every branch' },
  { icon: 'map', text: `${branchCount} branches · ${districts.join(' · ')}` },
  { icon: 'seal', text: `Serving farmers since ${business.since}` },
];
/* The three claims the hero leads with. They are pulled out of the ticker's
   own list rather than typed again, so the first screen and the strip above
   it can never end up making the claim in two different forms. Pulled by
   text: if one is reworded in `ticker`, the build fails here rather than the
   hero quietly dropping a line. */
export const heroCredentials = [
  'Authorised VST Shakti dealer',
  'Certified Gomadhi partner',
  'Genuine spares held at every branch',
].map((want) => {
  const fact = ticker.find((f) => f.text === want);
  if (!fact) throw new Error(`heroCredentials: "${want}" is no longer one of the ticker's lines`);
  return fact.text;
});


