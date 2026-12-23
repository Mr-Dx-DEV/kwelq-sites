/* FiveM shop content. Categories, services and guides follow the live request pages.
   The products list is SAMPLES, shown only while listings is empty. */
(function () {
  'use strict';
  // To rename a section, change its label here. The first value is part of the address.
  var DEBADGED = 'Debadged';
  window.SHOP = {
    site: {
      id: 'fivem', name: 'FiveM', theme: '#0a0a0d',
      frameworks: ['QBCore', 'QBox', 'ESX', 'Standalone'],
      // Colours of the drawn artwork: centre, middle, edge, line.
      ink: ['#5c1229', '#25101a', '#100d12', '#f4a9ba'],
      footer: 'FiveM weapons, vehicles, scripts, clothing, maps and server packs.',
      nav: [['server-packs', 'Complete Server Pack'], ['scripts', 'Scripts'], ['clothing', 'Clothes'], ['vehicles', 'Vehicles'], ['maps', 'Maps & MLOs']],
      open: ['weapons', 'vehicles'],
      search: 'Search weapons, vehicles, scripts…',
      // Shown once the shop has real listings.
      promo: 'Scripts, MLOs, vehicles and complete servers', live: 'Ready-made FiveM resources'
    },
    home: {
      title: [['FiveM', ' Premium'], ['Scripts', ', MLOs &'], ['', 'Server Packs']],
      sub: 'Pick a script, MLO, vehicle or a complete server. Pay through Tebex, then download and install.',
      checks: ['Scripts', 'Vehicles', 'Interiors'],
      trust: [['t-red', 'box', 'Browse', 'FiveM resources'], ['t-blue', 'grid', 'Explore', 'Resource categories'], ['t-green', 'users', 'QB · ESX', 'Framework compatibility'], ['t-amber', 'star', 'Discover', 'Scripts, maps and more']],
      works: ['QBCore', 'ESX', 'QBox', 'Standalone', 'ox_lib', 'oxmysql'],
      build: ['Everything You Need to Build ', 'Epic', ' FiveM Servers'],
      feats: [['code', 'Scripts & Systems', 'Browse jobs, economy systems and other server resources.'], ['building', 'Maps & MLOs', 'Explore interiors and locations for your server world.'], ['car', 'Vehicles', DEBADGED + ', police, EMS and lore-friendly vehicles.'], ['weapon', 'Weapons', 'Single weapons and complete packs.'],
        ['shirt', 'Clothing & Chains', 'Find clothing resources for your community.'], ['server', 'Server Packs', 'Review complete packs and the systems they include.'], ['sliders', 'Framework Filters', 'Narrow the catalogue by listed compatibility.'], ['gift', 'Free Resources', 'Browse the free section of the catalogue.']],
      featured: ['debadged-coupe', 'garage-system', 'street-weapon-pack', 'streetwear-pack', 'police-cruiser', 'downtown-apartment', 'player-hud', 'starter-roleplay-server'],
      tabs: ['vehicles', 'weapons', 'free'],
      terminal: {
        lua: ['-- Kwelq Garage · QBCore example', "local QBCore = exports['qb-core']:GetCoreObject()", "RegisterNetEvent('kwelq-garage:server:store', function(plate)", '    local src = source', '    local Player = QBCore.Functions.GetPlayer(src)', '    if not Player then return end', "    MySQL.update('UPDATE player_vehicles SET state = 1 WHERE plate = ? AND citizenid = ?', { plate, Player.PlayerData.citizenid })", "    TriggerClientEvent('QBCore:Notify', src, 'Vehicle stored', 'success')", 'end)', "print('^2[kwelq-garage] ^7Loaded successfully!')"],
        steps: [['cmd', 'mkdir kwelq-garage && cd kwelq-garage'], ['out', 'Creating QBCore resource structure...'], ['cmd', 'touch fxmanifest.lua server/main.lua config.lua'], ['cmd', 'nano server/main.lua'], ['code'], ['ok', '✓ Script saved successfully'], ['cmd', 'ensure kwelq-garage'], ['info', '[kwelq-garage] Resource started']]
      }
    },
    categories: [
      { slug: 'weapons', name: 'Weapons', icon: 'weapon', text: 'Single weapons and complete weapon packs.', subs: [
        ['singles', 'Single weapons'], ['packs', 'Weapon packs']] },
      { slug: 'vehicles', name: 'Vehicles', icon: 'car', photo: 'images/photos/vehicles-640.jpg', text: 'Street, emergency and lore-friendly vehicles.', subs: [
        ['debadged', DEBADGED], ['standard', 'Standard'], ['police', 'Police', 'car', 'images/photos/police-640.jpg'], ['ems', 'EMS', 'ems'], ['lore', 'Lore-friendly']] },
      { slug: 'scripts', name: 'Scripts', icon: 'code', photo: 'images/photos/scripts-640.jpg', text: 'Jobs, economy, HUD and server systems.', subs: [] },
      { slug: 'clothing', name: 'Clothing', icon: 'shirt', photo: 'images/photos/clothing-640.jpg', text: 'Single items, packs and chains.', subs: [
        ['singles', 'Single items'], ['packs', 'Clothing packs'], ['lore', 'Lore-friendly'], ['chains', 'Chains', 'chain']] },
      { slug: 'maps', name: 'Maps & MLOs', icon: 'building', photo: 'images/photos/mlos-maps-640.jpg', text: 'Interiors and locations for your city.', subs: [] },
      { slug: 'server-packs', name: 'Server Packs', icon: 'server', photo: 'images/photos/server-packs-640.jpg', text: 'Complete server builds, ready to configure.', subs: [] },
      { slug: 'free', name: 'Free Resources', icon: 'gift', photo: 'images/photos/free-assets-640.jpg', text: 'Resources that cost nothing.', subs: [] }
    ],
    // Public token from https://creator.tebex.io/developers/api-keys. Never the private key.
    // Set sales to true only after a test payment has worked.
    tebex: { token: 'qe0e-9d28d248ef3f603f969454976ec486a998339ab4', sales: false },
    // Real products. The first one removes every sample. The README shows how to write one.
    // All four are The Raider's scripts under the MIT Licence, which needs the credit to stay.
    listings: [
      { slug: 'shieldx', title: 'ShieldX', category: 'scripts', section: '', frameworks: ['Standalone'], type: 'open', tebex: 7147700, own: true,
        text: 'Checks your server scripts for text used by known FiveM backdoors, each time it starts. Original script by The Raider, MIT Licence.',
        details: ['Prints the resource, file and matching text in the server console', 'Optional Discord webhook alert', 'Stops the server on a match, unless you turn that off', 'Searches a fixed word list, so it cannot find every backdoor', 'Skips files that a resource lists with a wildcard'] },
      { slug: 'blips-creator', title: 'Blips Creator', category: 'scripts', section: '', frameworks: ['QBCore'], type: 'open', tebex: 7147944, own: true,
        text: 'Create, edit and delete map blips from an in-game menu. Original script by The Raider, MIT Licence.',
        details: ['Opens with /createblip or F7', 'Icon and colour lists, or your own numbers', 'Saves blips in a JSON file', 'Needs qb-core, qb-menu and qb-input', 'Only admins and groups you allow can change blips'] },
      { slug: 'loot-system', title: 'Loot System', category: 'scripts', section: '', frameworks: ['QBCore', 'ESX'], type: 'open', tebex: 7229484, own: true,
        text: 'Players search bins and other props for items or cash. Original script by The Raider, MIT Licence.',
        details: ['Set items, amounts and chances in one config file', 'A searched prop stays empty until the resource restarts', 'Item names must exist on your server', 'The server picks and gives every reward', 'Needs OneSync'] },
      { slug: 'roulette', title: 'Roulette', category: 'scripts', section: '', frameworks: ['QBCore', 'ESX'], type: 'open', tebex: 7229546, own: true,
        pictures: ['images/products/roulette.jpg'],
        text: 'A colour roulette that players open at a dealer, with bets in in-game cash. Original script by The Raider, MIT Licence.',
        details: ['Red and black pay 2x, green pays 14x', 'Set the place and the dealer in one config file', 'The server draws the colour and pays. You set the bet limits and chances', 'No number bets, map blip or sound', 'Needs OneSync'] }
    ],
    // [title, category, section, frameworks, sample price, 'open' when sold as open source]
    products: [
      ['Compact SMG', 'weapons', 'singles', 'Standalone', 8],
      ['Marksman Rifle', 'weapons', 'singles', 'Standalone', 10],
      ['Street Weapon Pack', 'weapons', 'packs', 'Standalone', 25, 'open'],
      ['Patrol Weapon Pack', 'weapons', 'packs', 'Standalone', 30],
      ['Debadged Coupe', 'vehicles', 'debadged', 'Standalone', 12],
      ['Debadged Sedan Pack', 'vehicles', 'debadged', 'Standalone', 35],
      ['Weekend Roadster', 'vehicles', 'standard', 'Standalone', 10],
      ['Offroad Pickup', 'vehicles', 'standard', 'Standalone', 10, 'open'],
      ['Police Cruiser', 'vehicles', 'police', 'Standalone', 15],
      ['Police Fleet Pack', 'vehicles', 'police', 'Standalone', 40],
      ['Rescue Ambulance', 'vehicles', 'ems', 'Standalone', 15],
      ['Lore-friendly Muscle Car', 'vehicles', 'lore', 'Standalone', 12],
      ['Garage System', 'scripts', '', 'QBCore,QBox,ESX', 20, 'open'],
      ['Player HUD', 'scripts', '', 'QBCore,QBox', 15],
      ['Delivery Job', 'scripts', '', 'QBCore,ESX', 18, 'open'],
      ['Shop Management', 'scripts', '', 'QBCore,QBox,ESX', 25],
      ['Oversized Hoodie', 'clothing', 'singles', 'Standalone', 5],
      ['Streetwear Pack', 'clothing', 'packs', 'Standalone', 20, 'open'],
      ['Lore-friendly Work Uniforms', 'clothing', 'lore', 'Standalone', 15],
      ['Link Chain', 'clothing', 'chains', 'Standalone', 6],
      ['Pendant Chain Set', 'clothing', 'chains', 'Standalone', 14],
      ['Downtown Apartment', 'maps', '', 'Standalone', 25, 'open'],
      ['Corner Garage Interior', 'maps', '', 'Standalone', 20],
      ['Starter Roleplay Server', 'server-packs', '', 'QBCore', 80, 'open'],
      ['Advanced Roleplay Server', 'server-packs', '', 'QBox', 150],
      ['Simple Speedometer', 'free', '', 'Standalone', 0],
      ['Parking Props', 'free', '', 'Standalone', 0],
      ['Loading Screen', 'free', '', 'Standalone', 0]
    ],
    // What a real listing should tell the buyer, by category.
    details: {
      weapons: ['Weapon name and spawn code', 'Damage, recoil and ammo settings', 'Attachments and tints', 'Inventory item and icon'],
      vehicles: ['Spawn code and handling file', 'Texture sizes and detail levels', 'Extras, liveries and tuning parts', 'Rights for the model and its badges'],
      scripts: ['Dependencies and load order', 'Config options', 'Database tables it adds', 'Which files you can edit'],
      clothing: ['Component and drawable numbers', 'Male and female versions', 'Texture count and sizes', 'How to stream it with other packs'],
      maps: ['Map coordinates', 'Interior rooms and entity sets', 'Known conflicts with other maps', 'Streamed file size'],
      'server-packs': ['Every included resource and its source', 'Database file and setup steps', 'Host requirements', 'Licences the buyer still needs'],
      free: ['Licence and credits', 'Dependencies', 'Install steps', 'Where to report a problem']
    },
    // The same service keys as the live request pages: name, problem, outcome.
    services: {
      build: ['Server build', 'Starting from an empty server?', 'Map dependencies, configuration steps and a launch checklist.'],
      recovery: ['Server recovery', 'Server down after an update?', 'Isolate the change and agree on a recovery test before restoring a backup.'],
      custom: ['Custom script', 'Missing a feature?', 'Define one player action, its expected result and an acceptance test.'],
      install: ['Resource installation', 'A resource will not start?', 'Check required versions and load order, then document installation and rollback.'],
      maintenance: ['Server maintenance', 'Planning a server update?', 'Set a maintenance window, backup checks and a restart test.'],
      crash: ['Crash diagnosis', 'Server closing unexpectedly?', 'Trace the last reproducible action and prepare a retest.'],
      bug: ['Bug fixing', 'A feature stopped working?', 'Reproduce the bug and define a focused repair.'],
      conflict: ['Resource conflicts', 'Two resources interfere?', 'Map the dependencies and test them separately.'],
      database: ['Database repair', 'Missing saved progress?', 'Check the data flow and plan a safe recovery rehearsal.'],
      ui: ['UI and HUD', 'The HUD breaks at a new resolution?', 'Trace the affected screen and define a layout test.'],
      performance: ['Optimization', 'Players reporting slowdowns?', 'Compare reproducible scenes and identify costly resources.'],
      migration: ['Framework migration', 'Moving between frameworks?', 'Map events and stored data before a staged migration.'],
      deployment: ['Deployment', 'Moving to a new host?', 'Plan the transfer and verify startup and rollback.']
    },
    // The same topic keys as the request pages.
    support: { bug: 'Report a bug', order: 'Existing order', technical: 'Technical support', project: 'Existing project' },
    // Wording and options of the live request form. Keep them the same as the form.
    form: {
      intro: 'Tell us what happens from joining the server to the first failed action. Include the affected Lua resource and game build if known.',
      question: 'Server build or resource version',
      frameworks: ['QBCore', 'Qbox', 'ESX', 'Standalone', 'Other', 'Not sure']
    },
    guides: [['compatibility', 'Check compatibility'], ['installation', 'Install a resource'], ['configuration', 'Configure a server'], ['versions', 'Versions and changes'], ['troubleshooting', 'Troubleshoot a failure'], ['deployment', 'Deploy and roll back']]
  };
})();
