// Builds every game site into a new folder.
//   node shops/build.mjs <folder>            a preview that works from any static host, with # addresses
//   node shops/build.mjs <folder> samples    the same, with sample products in a shop that has no real ones
//   node shops/build.mjs <folder> site       the real site: one page per category and product, for Cloudflare Workers
import {cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import vm from 'node:vm';
import {ids, look, registry, shop as content} from './games.mjs';
import {open as opened, viewPath} from '../apps/store/gamesites.mjs';

const here = import.meta.dirname, [target, mode] = process.argv.slice(2);
if (!target || (mode && !['site', 'samples'].includes(mode))) throw Error('Usage: node shops/build.mjs <folder> [samples|site]');
// Search engines stay out of a shop until its products are on sale. Add its game here for that release.
const searchable = new Set();
const out = resolve(target);
if (existsSync(out)) throw Error('The output folder already exists.');

const esc = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function pages(shop) {
  const {site, categories, listings, services, support} = shop, name = site.name;
  const all = [
    ['home', 'Kwelq ' + name, site.footer],
    ['all', 'All products', 'Every ' + name + ' product in one place.'],
    ['support', 'Support', 'Get help with a ' + name + ' order, install or bug.'],
    ['guidelines', 'Guidelines', 'Read these before you install or change a ' + name + ' resource.'],
    ['custom', 'Custom work', 'Hire a developer for a one-off job on your ' + name + ' server.'],
    ['track', 'Track a request', 'Open your ' + name + ' case with your private access code.'],
    ['tools', 'Free tools', 'Free browser tools to plan a ' + name + ' server change.'],
    ['tool-load-order', 'Load planner', 'List your ' + site.part + 's and what each one needs, and get a safe start order.'],
    ['tool-launch-checklist', 'Server launch checklist', 'Check backups, access, testing and recovery before a ' + name + ' server goes live.'],
    ['faq', 'FAQ', 'Short answers about the ' + name + ' shop, orders and the free tools.'],
    ...(opened.has(site.id) ? [['community', 'Community', 'Free ' + name + ' scripts, maps and servers, shared by the people who made them.']] : []),
    ['payment', 'Payment and tips', 'Support Kwelq ' + name + ' with a tip, or choose a monthly developer for your server.'],
    ['checkout', 'Checkout', '', false],
    ...Object.keys(support).map(k => ['request-support-' + k, 'Support request', '', false]),
    ...Object.entries(services).map(([k, v]) => ['request-service-' + k, v[0], '', false])
  ];
  for (const c of categories) {
    all.push(['c-' + c.slug, name + ' ' + c.name, c.text]);
    for (const s of c.subs) all.push(['c-' + c.slug + '-' + s[0], name + ' ' + c.name + ': ' + s[1], c.text]);
  }
  for (const p of listings) all.push(['p-' + p.slug, p.title, p.text]);
  return all;
}

// The template games have no folder of their own. Their page, colours and content are filled in here.
function fill(id, dir) {
  const {colours, font: [family, weights]} = look(id), media = join(here, '../apps/media/kq-' + id + '-');
  const values = {name: registry[id].name, hex: colours[0].slice(1), edge: '#0c0d10', font: family.replaceAll(' ', '+') + ':wght@' + weights};
  cpSync(join(here, 'template'), dir, {recursive: true});
  const page = join(dir, 'index.html'), css = join(dir, 'css/game.css');
  writeFileSync(page, readFileSync(page, 'utf8').replace(/{{(\w+)}}/g, (_, k) => values[k]));
  writeFileSync(css, `:root { --g1: ${colours[0]}; --g2: ${colours[1]}; --g3: ${colours[2]}; --face: '${family}'; }\n` + readFileSync(css, 'utf8'));
  mkdirSync(join(dir, 'images'), {recursive: true});
  cpSync(media + '1168.webp', join(dir, 'images/scene.webp'));
  cpSync(media + '896.webp', join(dir, 'images/scene-896.webp'));
  writeFileSync(join(dir, 'js/data.js'), 'window.SHOP = ' + JSON.stringify(content(id)) + ';\n');
}

for (const id of ['fivem', 'redm', ...ids]) {
  const dir = join(out, id);
  cpSync(join(here, 'shared'), dir, {recursive: true});
  // The review strip, the owner's changes and the chat work the same on every Kwelq site.
  for (const name of ['reviews', 'live', 'chat', 'dots', 'welcome']) for (const kind of ['css', 'js']) cpSync(join(here, '../apps/' + name + '.' + kind), join(dir, kind, name + '.' + kind));
  if (!ids.includes(id)) cpSync(join(here, '../apps/freelance-reviews.js'), join(dir, 'js/freelance-reviews.js'));
  if (ids.includes(id)) fill(id, dir); else cpSync(join(here, id), dir, {recursive: true});
  if (mode !== 'samples') {
    // Samples never leave this folder unless a preview asks for them.
    const window = {}, data = join(dir, 'js/data.js');
    vm.runInNewContext(readFileSync(data, 'utf8'), {window});
    window.SHOP.products = []; window.SHOP.home.featured = [];
    writeFileSync(data, '/* Built from shops/. Edit the source, not this file. */\nwindow.SHOP = ' + JSON.stringify(window.SHOP) + ';\n');
  }
  if (mode !== 'site') continue;

  const window = {}, context = vm.createContext({window});
  for (const file of ['js/data.js', 'js/routes.js']) vm.runInContext(readFileSync(join(dir, file), 'utf8'), context);
  const shop = window.SHOP, origin = 'https://' + id + '.kwelq.com', open = searchable.has(id);
  const template = readFileSync(join(dir, 'index.html'), 'utf8')
    .replace('<html ', '<html data-routes="path" ').replace('<meta charset="UTF-8">', '<meta charset="UTF-8">\n<base href="/">')
    .replace(/<meta name="claude:search"[^>]*>\n/, '');
  const write = (file, title, text, address, index) => {
    const head = '<title>' + esc(title) + '</title>' + (text ? '\n<meta name="description" content="' + esc(text) + '">' : '') +
      (index ? '\n<link rel="canonical" href="' + origin + address + '">' : '\n<meta name="robots" content="noindex">');
    mkdirSync(dirname(join(dir, file)), {recursive: true});
    writeFileSync(join(dir, file), template.replace(/<title>.*?<\/title>/, () => head));
  };
  const listed = [];
  rmSync(join(dir, 'index.html'));
  for (const [key, title, text, index = true] of pages(shop)) {
    const address = window.ROUTES.path(key);
    if (!address || window.ROUTES.key(address) !== key) throw Error('Bad address for ' + key);
    if (index) listed.push(address);
    write(address === '/' ? 'index.html' : address.slice(1) + '.html', key === 'home' ? title : title + ' · Kwelq ' + shop.site.name, text, address, open && index);
  }
  write('404.html', 'Page not found · Kwelq ' + shop.site.name, '', '', false);
  writeFileSync(join(dir, 'robots.txt'), 'User-agent: *\n' + (open ? 'Allow: /\nSitemap: ' + origin + '/sitemap.xml\n' : 'Disallow: /\n'));
  if (open) writeFileSync(join(dir, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + listed.map(a => '<url><loc>' + origin + a + '</loc></url>').join('\n') + '\n</urlset>\n');
  // Addresses the game links used before the shop had its own site.
  writeFileSync(join(dir, '_redirects'), ['store', 'services', 'servers', 'guides', 'status']
    .flatMap(view => { const from = '/' + view, to = viewPath(id, view); return [from, from + '/'].map(a => a + ' ' + to + ' 302'); }).join('\n') + '\n');
  writeFileSync(join(dir, '_headers'), `/*
  Content-Security-Policy: default-src 'none'; script-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https:; connect-src https://requests.kwelq.com https://chat.kwelq.com https://challenges.cloudflare.com; base-uri 'self'; form-action 'none'; frame-ancestors https://admin.kwelq.com
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
`);
}
