// All site content in one place. Specifications are taken from the dealership's
// own product pages; anything they do not publish is marked "on request" rather
// than invented.

export const business = {
  name: 'Ponnar Sankar Tractors',
  tagline: 'Since 1988',
  since: 1988,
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
  { label: 'Gallery', ta: 'படத்தொகுப்பு', href: 'about.html#gallery', topBar: false },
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
    eyebrow: 'Gomadhi round balers',
    title: 'Harvest more, <em>waste less</em>',
    body: 'High-capacity round balers that turn paddy straw and silage into compact bales you can handle, store and sell.',
    cta: { label: 'Explore balers', href: 'products/round-baler.html' },
  },
  {
    image: 'assets/hero-tiller.webp',
    eyebrow: 'VST Shakti power tillers',
    title: 'The right machine <em>for the field</em>',
    body: `Four VST Shakti models, demonstrated on your own land before you buy and serviced from ${branchWord} branches across Tamil Nadu.`,
    cta: { label: 'See power tillers', href: 'products/power-tiller.html' },
  },
  {
    image: 'assets/hero-cultivator.webp',
    eyebrow: 'Tillage implements',
    title: 'Ready to sow <em>in one pass</em>',
    body: 'Rotavators, chisel ploughs, ridgers and cultivators built for the hard red soils of Namakkal, Trichy and Karur.',
    cta: { label: 'Browse implements', href: 'products/rotavator.html' },
  },
];

export const stats = [
  { value: '35+', label: 'Years in business' },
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

export const testimonials = [
  {
    quote:
      'They helped me choose the right power tiller and answered all my questions — even after I bought it.',
    name: 'Thiyagarajan',
    role: 'Tractor service provider',
  },
];

// Written from the photographs themselves: every one is a handover, a customer
// with the brochure beside the implement they have just taken delivery of.
export const gallery = [
  'A customer with the Gomadhi mulcher he has just bought, the tractor it mounts to behind him',
  'A customer beside a new Gomadhi rotavator in the yard at the branch',
  'A customer taking delivery of a Gomadhi rotavator under the workshop roof',
  'A new Gomadhi rotavator hitched to the customer’s tractor outside the branch',
  'A customer with a Gomadhi rotavator before it leaves the yard',
  'A customer taking delivery of a Gomadhi mulcher at her farm, the tractor alongside',
  'A customer with a new Gomadhi rotavator on the paved yard at the branch',
  'A customer beside the Gomadhi rotavator he has just collected',
  'A customer with a Gomadhi mulcher on the forecourt at the branch',
  'Two customers with a Gomadhi mulcher mounted on their tractor',
  'A customer with a Gomadhi mulcher fitted to a compact tractor',
  'A customer and a member of the branch team with a new Gomadhi mulcher',
].map((alt, i) => ({ src: `assets/gallery-${i + 1}.jpg`, alt }));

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
          ['Capacity', '1000 – 5000 L'],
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
    // the shop supplied this mark itself; it arrived on a black card, so the
    // black is lifted out and the white of the wordmark set in our deep green
    logo: 'assets/vst-logo.png',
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

/* Brands held on the shelf rather than ranges we sell machines from, so they
   belong on the strip but not in the distributor list. The two oil marks are
   Castrol's own logo file (public domain on Wikimedia, a trademark of its
   owner). Servo has no logo file of its own, and the IndianOil mark is not
   the Servo mark, so Servo is set in our own face like every other name we
   hold no artwork for. */
export const tradeBrands = [
  { name: 'Castrol', note: 'Engine and transmission oils', logo: 'assets/castrol-logo.svg' },
  { name: 'Servo', note: "IndianOil's lubricant range", logo: null },
  { name: 'Star Italy', note: 'L-type rotavator blades', logo: null },
];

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
    a: 'The fit is decided by the hole size and the centre distance between the holes, not by the brand of the rotavator. Bull Agro blades are stocked in 6 to 10 mm thicknesses with 11.5, 12.5 and 14.5 mm holes and 44, 46.5 or 56.5 mm centres. Bring one old blade to any branch and it will be matched against it.',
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
