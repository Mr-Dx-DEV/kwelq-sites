/* The owner's monthly developer packs, and the page that takes tips. The admin can change both.
   price is dollars a month, days is the notice to cancel, and hours is the support in a month. */
(function () {
  'use strict';
  var voice = 'Joins you on Discord voice when needed';
  window.SHOP.packs = [
    { name: 'Dev Support Pack', price: 280, hours: 15, days: 2, popular: false,
      yes: [voice, 'Script setup, configuration and fixing', 'Small vibe code fixes', 'Light optimization', 'Database fixes', '24/7 Discord DM support'],
      no: ['No custom scripts', 'No player ticket support'] },
    { name: 'Full Server Management', price: 450, hours: 60, days: 10, popular: true,
      yes: [voice, 'Custom script writing and building', 'Vibe code fixes', 'Repair of projects you built with AI', 'Full developer ticket support', 'Direct player communication', 'Deep optimization', 'Anti-duplication and exploit protection', '24/7 Discord and ticket support'],
      no: [] },
    { name: 'Premium Partner Pack', price: 650, hours: 90, days: 10, popular: false,
      yes: [voice, '2–4 custom scripts monthly', 'Your own ideas, planned and built', 'Vibe code and AI project repair', 'Full player ticket handling', 'Weekly updates', 'Advanced optimization', window.SHOP.site.cfx ? 'Custom UI / NUI' : 'Custom UI', 'Event-day support', 'Emergency priority fixes', 'Monthly performance report'],
      no: [] }
  ];
  // { name: 'Service name', url: 'https://…' } opens tips.
  window.SHOP.tip = null;
})();
