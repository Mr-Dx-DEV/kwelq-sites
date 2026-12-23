// Builds both shops into a new folder.
//   node shops/build.mjs <folder>         a preview that works from any static host, with # addresses
//   node shops/build.mjs <folder> site    the real site: one page per category and product, for Cloudflare Pages
import {cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import vm from 'node:vm';

const here = import.meta.dirname, [target, mode] = process.argv.slice(2);
if (!target || (mode && mode !== 'site')) throw Error('Usage: node shops/build.mjs <folder> [site]');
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
    ['checkout', 'Checkout', '', false], ['done', 'Order complete', '', false],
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

for (const id of ['fivem', 'redm']) {
  const dir = join(out, id);
  cpSync(join(here, 'shared'), dir, {recursive: true});
  cpSync(join(here, id), dir, {recursive: true});
  if (mode !== 'site') continue;

  const window = {}, context = vm.createContext({window});
  for (const file of ['js/data.js', 'js/routes.js']) vm.runInContext(readFileSync(join(dir, file), 'utf8'), context);
  const shop = window.SHOP, origin = 'https://' + id + '.kwelq.com', open = shop.listings.length > 0 && shop.tebex.sales;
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
  // Search engines stay out until real products are on sale.
  writeFileSync(join(dir, 'robots.txt'), 'User-agent: *\n' + (open ? 'Allow: /\nSitemap: ' + origin + '/sitemap.xml\n' : 'Disallow: /\n'));
  if (open) writeFileSync(join(dir, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + listed.map(a => '<url><loc>' + origin + a + '</loc></url>').join('\n') + '\n</urlset>\n');
  // Addresses the game links used before the shop had its own site.
  writeFileSync(join(dir, '_redirects'), ['/store /products', '/services /custom-work', '/servers /server-packs', '/guides /guidelines', '/status https://store.kwelq.com/games/' + id + '/status']
    .flatMap(line => { const [from, to] = line.split(' '); return [from, from + '/'].map(a => a + ' ' + to + ' 302'); }).join('\n') + '\n');
  writeFileSync(join(dir, '_headers'), `/*
  Content-Security-Policy: default-src 'none'; script-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https:; connect-src https://headless.tebex.io https://requests.kwelq.com https://challenges.cloudflare.com; base-uri 'self'; form-action 'none'; frame-ancestors 'none'
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
`);
}
