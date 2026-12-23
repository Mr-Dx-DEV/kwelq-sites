// Content for the game sites that share one template: every game except FiveM and RedM.
// Names, categories, services and support topics come from the Store's game list, so they stay the same as the request form.
// A site opens with an honest empty shop. Add real products to `listings` here, in the form the README shows.
import {readFileSync} from 'node:fs';

export const registry = JSON.parse(readFileSync(new URL('../apps/store/games.json', import.meta.url), 'utf8'));

const guides = {compatibility: 'Check compatibility', installation: 'Install a resource', configuration: 'Configure a server', versions: 'Versions and changes', troubleshooting: 'Troubleshoot a failure', deployment: 'Deploy and roll back'};
const shared = {
  'server-tools': ['server', 'Tools that help you run and look after a server.', ['Server version it needs', 'Install steps', 'Config options', 'What it changes on the server']],
  'free-assets': ['gift', 'Items that cost nothing.', ['Licence and credits', 'Dependencies', 'Install steps', 'Where to report a problem']]
};
// colours: button, light accent, pale accent. font: heading face on Google Fonts.
const games = {
  minecraft: {
    colours: ['#3c7a2e', '#8ed46f', '#cdf0b4'], font: ['Rubik', '700;800'], part: 'plugin', setup: 'edition', example: ['shops: economy, permissions', 'economy: permissions', 'permissions'],
    title: [['Minecraft', ' Worlds,'], ['Resource Packs', ''], ['', '& Server Tools']], scene: 'A stone and timber house beside a waterfall in a block-built forest',
    legal: 'Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.',
    categories: {worlds: ['cube', 'Worlds and maps for a server or a private game.', ['Game version and edition', 'World size and spawn point', 'Plugins or data packs it needs', 'Credits and licence']], 'resource-packs': ['image', 'Texture, sound and model packs.', ['Game version and edition', 'Texture resolution', 'What it replaces', 'Credits and licence']]}
  },
  terraria: {
    colours: ['#7747cf', '#c3a4ff', '#e6d9ff'], font: ['Fredoka', '600;700'], part: 'mod', setup: 'edition', example: ['boss-pack: core-library, music', 'music: core-library', 'core-library'],
    title: [['Terraria', ' Worlds,'], ['Texture Packs', ''], ['', '& Server Tools']], scene: 'A glowing crystal cave with waterfalls and giant mushrooms',
    legal: 'Not affiliated with or endorsed by Re-Logic.',
    categories: {worlds: ['cube', 'Worlds for a server or a private game.', ['Game version', 'World size and difficulty', 'Mods it needs', 'Credits and licence']], 'texture-packs': ['image', 'Packs that change how the game looks.', ['Game version', 'What it replaces', 'Mods it needs', 'Credits and licence']]}
  },
  valheim: {
    colours: ['#1b7680', '#7edbd6', '#c9f4ee'], font: ['Cinzel', '600;700'], part: 'mod', setup: 'mod loader', example: ['harbour: build-pieces, core', 'build-pieces: core', 'core'],
    title: [['Valheim', ' Worlds,'], ['Builds', ''], ['', '& Server Tools']], scene: 'A longship with a red sail in a snowy fjord under northern lights',
    legal: 'Not affiliated with or endorsed by Iron Gate or Coffee Stain.',
    categories: {worlds: ['cube', 'Worlds for a group or a dedicated server.', ['Game version', 'World seed and progress', 'Mods it needs', 'Credits and licence']], builds: ['building', 'Halls, harbours and bases to place in a world.', ['Game version', 'Size and materials', 'How to place it', 'Credits and licence']]}
  },
  luanti: {
    colours: ['#20749a', '#86d3f2', '#cdeefc'], font: ['Nunito', '700;800'], part: 'mod', setup: 'game', example: ['castle: walls, core', 'walls: core', 'core'],
    title: [['Luanti', ' Maps,'], ['Textures', ''], ['', '& Server Tools']], scene: 'A castle with windmills on a floating island above the clouds',
    legal: 'Not affiliated with or endorsed by the Luanti project.',
    categories: {'mlos-maps': ['map', 'Maps to explore or build on.', ['Engine version and game', 'Map size and spawn point', 'Mods it needs', 'Credits and licence']], textures: ['image', 'Texture packs for blocks and items.', ['Engine version and game', 'Texture resolution', 'What it replaces', 'Credits and licence']]}
  },
  rust: {
    colours: ['#b0442a', '#f49b7a', '#fbd2c0'], font: ['Oswald', '600;700'], part: 'plugin', setup: 'plugin framework', example: ['events: economy, zones', 'economy: data', 'zones: data', 'data'],
    title: [['Rust', ' Maps,'], ['Prefabs', ''], ['', '& Server Tools']], scene: 'A survivor in an orange suit facing a rusted radar dish at sunset',
    legal: 'Not affiliated with or endorsed by Facepunch Studios.',
    categories: {'mlos-maps': ['map', 'Custom maps for your next wipe.', ['Server version', 'Map size', 'Monuments and custom prefabs', 'Credits and licence']], prefabs: ['cube', 'Monuments, bases and pieces for a custom map.', ['Server version', 'Size and entity count', 'How to place it', 'Credits and licence']]}
  },
  ark: {
    colours: ['#7c6a14', '#e6cf62', '#f6ebb5'], font: ['Exo 2', '700;800'], part: 'mod', setup: 'edition', example: ['outpost: structures, core', 'structures: core', 'core'],
    title: [['ARK', ' Maps,'], ['Structures', ''], ['', '& Server Tools']], scene: 'A large dinosaur roaring above a tropical bay at sunrise',
    legal: 'Not affiliated with or endorsed by Studio Wildcard or Snail Games.',
    categories: {'mlos-maps': ['map', 'Maps for a new settlement.', ['Game edition and version', 'Map size and biomes', 'Mods it needs', 'Credits and licence']], structures: ['building', 'Bases and building sets.', ['Game edition and version', 'Pieces it includes', 'Mods it needs', 'Credits and licence']]}
  },
  factorio: {
    colours: ['#a35412', '#ffb35c', '#ffe0b5'], font: ['Saira', '700;800'], part: 'mod', setup: 'game version', example: ['rail-network: signals, base-library', 'signals: base-library', 'base-library'],
    title: [['Factorio', ' Blueprints,'], ['Scenarios', ''], ['', '& Server Tools']], scene: 'A foundry pouring molten metal beside a steam train',
    legal: 'Not affiliated with or endorsed by Wube Software.',
    categories: {blueprints: ['plan', 'Factory layouts to import and build.', ['Game version', 'Items made and rate', 'Space and power it needs', 'Credits and licence']], scenarios: ['map', 'Ready-made challenges and server scenarios.', ['Game version', 'Player count', 'Mods it needs', 'Credits and licence']]}
  }
};
export const ids = Object.keys(games);

// The colour over near black, at the given strength.
const shade = (hex, part) => '#' + [1, 3, 5].map((at, i) => Math.round(parseInt(hex.slice(at, at + 2), 16) * part + [12, 13, 16][i] * (1 - part)).toString(16).padStart(2, '0')).join('');

export function shop(id) {
  const own = games[id], game = registry[id], name = game.name;
  const kinds = {...own.categories, ...shared};
  const rename = {'mlos-maps': 'maps', 'free-assets': 'free'};
  const categories = Object.entries(game.categories).map(([key, label]) => ({slug: rename[key] ?? key, name: label, icon: kinds[key][0], text: kinds[key][1], subs: []}));
  const list = categories.map(c => c.name.toLowerCase());
  return {
    site: {
      id, name, part: own.part, setup: own.setup, example: own.example, legal: own.legal,
      frameworks: game.frameworks.filter(f => f !== 'Not sure'),
      ink: [shade(own.colours[0], .55), shade(own.colours[0], .22), '#0c0d10', own.colours[1]],
      footer: name + ' ' + list.slice(0, -1).join(', ') + ' and ' + list.at(-1) + '.',
      nav: categories.map(c => [c.slug, c.name]), open: [], search: 'Search ' + list[0] + ', ' + list[1] + '…',
      promo: categories.slice(0, 3).map(c => c.name).join(', ') + ' for ' + name, live: 'Ready-made for ' + name
    },
    home: {
      title: own.title, sub: game.hero + ' Pick a product, pay through Tebex, then download and install.', checks: categories.slice(0, 3).map(c => c.name),
      trust: [], works: [], build: ['Made for ', name, ' servers'], feats: categories.map((c, i) => [c.icon, c.name, c.text]), featured: [], tabs: [],
      scene: {image: 'images/scene.webp', small: 'images/scene-896.webp', alt: own.scene}
    },
    categories, tebex: {token: '', sales: false}, listings: [], products: [],
    details: Object.fromEntries(Object.keys(game.categories).map((key, i) => [categories[i].slug, kinds[key][2]])),
    services: {assessment: [game.services.assessment, 'Need a change to your setup?', 'Describe the version and goal so we can check feasibility and scope.']},
    support: {bug: 'Report a bug', ...game.support},
    form: {intro: game.intro, question: game.question, frameworks: game.frameworks},
    guides: game.guides.map(k => [k, guides[k]])
  };
}
export const look = id => ({colours: games[id].colours, font: games[id].font});
