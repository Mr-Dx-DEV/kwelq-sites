/* Service packages on the FiveM and RedM sites. The owner's own packages, prices and days.
   key is the request form's service. A level is [name, price in dollars or 0, usual days or 0, what it covers].
   A level without a price says "Price after review". */
(function () {
  'use strict';
  var S = window.SHOP, five = S.site.id === 'fivem';
  if (!five && S.site.id !== 'redm') return;
  var has = function (key, other) { return S.services[key] ? key : other; };
  var names = five ? 'ESX, QBCore or Qbox' : 'VORP or RSG', maps = five ? 'MLO' : 'map';
  S.gigs = [
    { id: 'fix', key: has('bug', 'recovery'), icon: 'bug', title: 'Fix bugs, crashes and lag',
      text: 'We find what breaks or slows your ' + S.site.name + ' server, repair it and test it.',
      list: ['Server crashes and script errors', names + ' problems', 'Lag, low FPS and heavy resources', 'Database, inventory and job errors', 'Script installation and setup', 'Resource conflicts'],
      levels: [['Quick fix', 10, 2, 'One to three small bugs, or one or two existing scripts installed and set up.'],
        ['Bug fix and optimization', 50, 3, 'Several faults repaired, with basic work on lag and FPS.'],
        ['Full optimization', 150, 7, 'Deep performance work, heavy resources repaired and the database cleaned up.']] },
    { id: 'setup', key: 'build', icon: 'server', title: 'Server setup',
      text: (five ? 'An ' : 'A ') + names + ' server, installed, configured and ready to join.',
      list: ['Full server and framework installation', 'MySQL database', 'Main scripts installed and configured', 'Jobs, inventory and economy basics', 'Clean, stable configuration', 'Windows VPS or a hosting panel with txAdmin'],
      levels: [['Starter setup', 50, 2, 'The framework installed with a basic configuration.'],
        ['Advanced setup', 120, 4, 'Main scripts, jobs and inventory, with a tuned configuration.'],
        ['Full custom build', 300, 10, 'A complete server with advanced systems, ready to play.']] },
    { id: 'scripts', key: 'custom', icon: 'code', title: 'Scripts and server changes',
      text: 'New scripts, changes to the ones you have, and new ' + maps + 's on your server.',
      list: ['Lua scripts repaired or changed', 'New features written for your server', 'Scripts and ' + maps + 's added and set up', 'Server updates', 'txAdmin and Windows VPS setup', 'Notes on what we changed'],
      levels: [['Change one script', 0, 0, 'Repair or change one script you already have.'],
        ['Add a script or ' + maps, 0, 0, 'One new resource installed, configured and tested.'],
        ['Custom script', 0, 0, 'One agreed script or feature, written and tested for your server.']] }
  ];
})();
