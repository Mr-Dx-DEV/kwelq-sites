/* RedM shop content. Services, support and form options follow the live request pages.
   Products are SAMPLES. Nothing here is a real listing. */
window.SHOP = {
  site: {
    id: 'redm', name: 'RedM', theme: '#120c08', cfx: true,
    // Words for the free tools, and the line at the foot of every page.
    part: 'resource', setup: 'framework', example: ['stables: core, maps', 'maps: core', 'core'],
    legal: 'Not affiliated with Rockstar Games or Cfx.re.',
    frameworks: ['VORP', 'RSG', 'Standalone'],
    // Colours of the drawn artwork: centre, middle, edge, line.
    ink: ['#6a3416', '#2f190d', '#150e09', '#f3c58d'],
    footer: 'RedM horses, wagons, weapons, outfits, scripts, maps and server packs.',
    nav: [['server-packs', 'Complete Server Pack'], ['horses', 'Horses'], ['wagons', 'Wagons'], ['outfits', 'Outfits'], ['scripts', 'Scripts'], ['maps', 'Maps']],
    open: ['horses', 'wagons'],
    search: 'Search horses, wagons, scripts…',
    // Shown once the shop has real listings.
    promo: 'Horses, wagons, scripts and complete servers', live: 'Ready-made RedM resources'
  },
  home: {
    title: [['RedM', ' Horses,'], ['Wagons', ', Outfits'], ['', '& Town Scripts']],
    sub: 'Pick a horse, wagon, script or a complete server. Pay through Tebex, then download and install.',
    checks: ['Horses', 'Wagons', 'Towns'],
    trust: [['t-red', 'horse', 'Browse', 'RedM resources'], ['t-blue', 'grid', 'Explore', 'Resource categories'], ['t-green', 'users', 'VORP · RSG', 'Framework compatibility'], ['t-amber', 'star', 'Discover', 'Stables, towns and more']],
    works: ['VORP', 'RSG', 'Standalone', 'ox_lib', 'oxmysql'],
    build: ['Everything You Need to Build Your ', 'Frontier', ''],
    feats: [['horse', 'Horses & Tack', 'Breeds, coats, saddles and stable gear.'], ['wheel', 'Wagons', 'Work wagons and passenger coaches.'], ['hat', 'Outfits', 'Period clothing, hats and complete packs.'], ['weapon', 'Weapons', 'Single weapons and complete packs.'],
      ['code', 'Scripts & Systems', 'Browse jobs, stables and economy systems.'], ['building', 'Towns & Interiors', 'Explore saloons, ranches and camps.'], ['server', 'Server Packs', 'Review complete packs and the systems they include.'], ['gift', 'Free Resources', 'Browse the free section of the catalogue.']],
    featured: ['bay-riding-horse', 'supply-wagon', 'stable-system', 'ranch-hand-outfit', 'lever-action-rifle', 'river-town-saloon', 'trail-saddle', 'starter-frontier-server'],
    tabs: ['horses', 'outfits', 'free'],
    scene: { image: 'images/frontier.webp', small: 'images/frontier-896.webp', alt: 'A rider on horseback above a river town at sunset' }
  },
  categories: [
    { slug: 'horses', name: 'Horses', icon: 'horse', photo: 'images/horses.jpg', text: 'Riding horses, coats, saddles and tack.', subs: [
      ['breeds', 'Breeds & coats'], ['tack', 'Saddles & tack', 'horse']] },
    { slug: 'wagons', name: 'Wagons', icon: 'wheel', text: 'Work wagons and passenger coaches.', subs: [
      ['work', 'Work wagons'], ['coaches', 'Coaches']] },
    { slug: 'weapons', name: 'Weapons', icon: 'weapon', text: 'Single weapons and complete weapon packs.', subs: [
      ['singles', 'Single weapons'], ['packs', 'Weapon packs']] },
    { slug: 'outfits', name: 'Outfits', icon: 'hat', photo: 'images/outfits.jpg', text: 'Period clothing for every role in town.', subs: [
      ['singles', 'Single outfits'], ['packs', 'Outfit packs'], ['hats', 'Hats & accessories', 'hat']] },
    { slug: 'scripts', name: 'Scripts', icon: 'code', text: 'Jobs, stables, economy and server systems.', subs: [] },
    { slug: 'maps', name: 'Maps & Interiors', icon: 'building', photo: 'images/maps.jpg', text: 'Towns, ranches, camps and interiors.', subs: [] },
    { slug: 'server-packs', name: 'Server Packs', icon: 'server', photo: 'images/server-packs.jpg', text: 'Complete server builds, ready to configure.', subs: [] },
    { slug: 'free', name: 'Free Resources', icon: 'gift', text: 'Resources that cost nothing.', subs: [] }
  ],
  // Public token from https://creator.tebex.io/developers/api-keys. Never the private key.
  // Set sales to true only after a test payment has worked.
  tebex: { token: '', sales: false },
  // Real products. The first one removes every sample. The README shows how to write one.
  listings: [],
  // [title, category, section, frameworks, sample price, 'open' when sold as open source]
  products: [
    ['Bay Riding Horse', 'horses', 'breeds', 'Standalone', 8],
    ['Dapple Grey Draft Horse', 'horses', 'breeds', 'Standalone', 10],
    ['Horse Coat Pack', 'horses', 'breeds', 'Standalone', 22],
    ['Trail Saddle', 'horses', 'tack', 'Standalone', 6],
    ['Saddle and Blanket Set', 'horses', 'tack', 'Standalone', 14],
    ['Supply Wagon', 'wagons', 'work', 'Standalone', 12],
    ['Farm Cart', 'wagons', 'work', 'Standalone', 9, 'open'],
    ['Passenger Coach', 'wagons', 'coaches', 'Standalone', 16],
    ['Lever Action Rifle', 'weapons', 'singles', 'Standalone', 10],
    ['Sidearm Pack', 'weapons', 'packs', 'Standalone', 24],
    ['Ranch Hand Outfit', 'outfits', 'singles', 'Standalone', 6],
    ['Town Sheriff Outfit', 'outfits', 'singles', 'Standalone', 8],
    ['Frontier Outfit Pack', 'outfits', 'packs', 'Standalone', 24, 'open'],
    ['Wide Brim Hat Set', 'outfits', 'hats', 'Standalone', 7],
    ['Stable System', 'scripts', '', 'VORP,RSG', 22, 'open'],
    ['Ranch Job', 'scripts', '', 'VORP,RSG', 20, 'open'],
    ['Town Store', 'scripts', '', 'VORP', 18],
    ['Player HUD', 'scripts', '', 'RSG', 14],
    ['River Town Saloon', 'maps', '', 'Standalone', 22],
    ['Canyon Camp', 'maps', '', 'Standalone', 16, 'open'],
    ['Starter Frontier Server', 'server-packs', '', 'VORP', 80, 'open'],
    ['Advanced Frontier Server', 'server-packs', '', 'RSG', 150],
    ['Campfire Props', 'free', '', 'Standalone', 0],
    ['Frontier Loading Screen', 'free', '', 'Standalone', 0]
  ],
  // What a real listing should tell the buyer, by category.
  details: {
    horses: ['Model name and spawn code', 'Coats, manes and tails', 'Tack that fits it', 'Texture sizes and detail levels'],
    wagons: ['Spawn code and handling settings', 'Horse team size', 'Cargo and seat positions', 'Liveries and extras'],
    weapons: ['Weapon name and spawn code', 'Damage and ammo settings', 'Finishes and engravings', 'Inventory item and icon'],
    outfits: ['Component numbers', 'Male and female versions', 'Texture count and sizes', 'How to stream it with other packs'],
    scripts: ['Dependencies and load order', 'Config options', 'Database tables it adds', 'Which files you can edit'],
    maps: ['Map coordinates', 'Interior rooms and doors', 'Known conflicts with other maps', 'Streamed file size'],
    'server-packs': ['Every included resource and its source', 'Database file and setup steps', 'Host requirements', 'Licences the buyer still needs'],
    free: ['Licence and credits', 'Dependencies', 'Install steps', 'Where to report a problem']
  },
  // The same service keys as the live request pages: name, problem, outcome.
  services: {
    build: ['Server build', 'Starting from an empty server?', 'Map dependencies, configuration steps and a launch checklist.'],
    recovery: ['Server recovery', 'Server down after an update?', 'Isolate the change and agree on a recovery test before restoring a backup.'],
    custom: ['Custom work', 'Missing a feature?', 'Define one player action, its expected result and an acceptance test.'],
    install: ['Resource installation', 'A resource will not start?', 'Check required versions and load order, then document installation and rollback.'],
    maintenance: ['Server maintenance', 'Planning a server update?', 'Set a maintenance window, backup checks and a restart test.']
  },
  // The same topic keys as the request pages.
  support: { bug: 'Report a bug', order: 'Existing order', technical: 'Technical support', project: 'Existing project' },
  // Wording and options of the live request form. Keep them the same as the form.
  form: {
    intro: 'Describe the town, economy or stable system involved. Mention the resource order and the point where a player gets stuck.',
    question: 'RedM build or resource version',
    frameworks: ['VORP', 'RSG', 'Standalone', 'Other', 'Not sure']
  },
  guides: [['compatibility', 'Check compatibility'], ['installation', 'Install a resource'], ['configuration', 'Configure a server'], ['versions', 'Versions and changes'], ['troubleshooting', 'Troubleshoot a failure'], ['deployment', 'Deploy and roll back']]
};
