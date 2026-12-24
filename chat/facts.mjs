// Everything the chat may say. Built from the sites' own content, so a changed price or page changes here too.
// Run through chat/build.mjs. Nothing here is written by the AI.
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import vm from 'node:vm';
import {shop as template} from '../shops/games.mjs';
import {open} from '../apps/store/gamesites.mjs';
import {candidate} from '../apps/build.mjs';
import {assemble} from '../scripts/assemble.mjs';

const root = join(import.meta.dirname, '..'), read = file => readFileSync(join(root, file), 'utf8');
export const mains = {agency: 'https://kwelq.com', store: 'https://store.kwelq.com', docs: 'https://docs.kwelq.com', support: 'https://support.kwelq.com'};
export const games = [...open];
const FORMS = 'https://requests.kwelq.com', CLIENT = 'https://client.kwelq.com';
const plain = html => html.replace(/<[^>]+>/g, ' ').replaceAll('&amp;', '&').replaceAll('&#39;', "'").replaceAll('&quot;', '"').replace(/\s+/g, ' ').trim();
const usd = n => '$' + n;

function shop(id) {
  const window = {}, context = vm.createContext({window});
  if (['fivem', 'redm'].includes(id)) vm.runInContext(read('shops/' + id + '/js/data.js'), context);
  else window.SHOP = template(id);
  vm.runInContext(read('shops/shared/js/routes.js'), context);
  return {data: window.SHOP, at: key => 'https://' + id + '.kwelq.com' + window.ROUTES.path(key)};
}
// The monthly packs live in the shop script. Read them from there instead of typing the prices again.
function packs(site) {
  const list = /var PACKS = (\[[\s\S]*?\n  \]);/.exec(read('shops/shared/js/app.js'));
  if (!list) throw Error('The monthly packs moved. Update chat/facts.mjs.');
  return vm.runInNewContext(list[1], {G: site}).map(([name, price, has, , , hours]) => ({name, price, has: [...has], hours}));
}
async function pages(id) {
  const files = assemble(await candidate(id), mains[id], read('scripts/adapter.template'));
  const {default: app} = await import('data:text/javascript;base64,' + Buffer.from(files['_worker.js']).toString('base64'));
  const get = async address => (await app.fetch(new Request(address), {}, {})).text();
  const list = [...(await get(mains[id] + '/sitemap.xml')).matchAll(/<loc>([^<]+)/g)].map(m => m[1]);
  return Promise.all(list.map(async address => {
    const html = await get(address), offer = /<section[^>]*class="offer-block">[\s\S]*?<\/section>/.exec(html);
    return {address, title: plain(/<title>([^<]*)/.exec(html)[1]).split(' · ')[0], text: plain(/name="description" content="([^"]*)/.exec(html)[1]), offer: offer && plain(offer[0].replace(/<details>[\s\S]*?<\/details>/g, ''))};
  }));
}

// id, words that ask for it, English, Bangla, link label, address. Words in Latin letters also cover Bangla typed in English.
function common(game) {
  return [
    ['ticket', 'open ticket, support ticket, contact support, get help, need help, talk to human, talk to a person, talk person, real person, human support, talk to someone, contact, email, phone, whatsapp, discord, support lagbe, help lagbe, jogajog, sahajjo, সাপোর্ট, সাহায্য, যোগাযোগ, টিকেট, হেল্প',
      'A person at Kwelq answers support requests. Send one with the form, or write to support@kwelq.com. Leave out passwords and card details.',
      'Kwelq-এর একজন মানুষ সাপোর্টের উত্তর দেন। ফর্মে লিখুন, অথবা support@kwelq.com-এ মেইল করুন। পাসওয়ার্ড বা কার্ডের তথ্য দেবেন না।',
      'Get support', game ? game.at('support') : mains.support + '/contact'],
    ['order', 'my order, existing order, order problem, not received, did not arrive, missing download, receipt, order pai nai, order korechi, অর্ডার, পাইনি, রিসিট',
      'For an order you already made, read the order guide or send an order support request with your reference. I cannot see orders or payments in this chat.',
      'আগের অর্ডারের জন্য অর্ডার গাইড দেখুন, অথবা রেফারেন্স দিয়ে সাপোর্টে লিখুন। এই চ্যাট থেকে আমি অর্ডার বা পেমেন্ট দেখতে পারি না।',
      'Order help', mains.support + '/orders'],
    ['delivery', 'delivery, how do i download, download my purchase, download link, receive product, how long, kokhon pabo, kivabe download, ডেলিভারি, ডাউনলোড, কখন পাবো',
      'The delivery guide explains how a product reaches you and what to do if it has not arrived.',
      'প্রোডাক্ট কীভাবে পাবেন আর না পেলে কী করবেন তা ডেলিভারি গাইডে আছে।',
      'Delivery guide', mains.support + '/delivery'],
    ['refund', 'refund, money back, return, chargeback, cancel order, taka ferot, refund chai, রিফান্ড, টাকা ফেরত',
      'I cannot decide refunds here. The refund guide shows where to ask. Keep your receipt ready.',
      'রিফান্ডের সিদ্ধান্ত আমি দিতে পারি না। কোথায় জানাবেন তা রিফান্ড গাইডে আছে। রিসিট সাথে রাখুন।',
      'Refund guide', mains.support + '/refunds'],
    ['track', 'track request, follow request, my request, case status, access code, reference, request status, request track, ট্র্যাক, রিকোয়েস্ট কোথায়',
      'Open your case with the private access code you were given. A reference that starts with EN, OR or TK is not the access code.',
      'আপনার প্রাইভেট অ্যাক্সেস কোড দিয়ে কেস খুলুন। EN, OR বা TK দিয়ে শুরু হওয়া রেফারেন্সটি অ্যাক্সেস কোড নয়।',
      'Open my case', FORMS + '/case'],
    ['account', 'log in, login, sign in, sign up, register, account, dashboard, client area, download again, account khulbo, লগইন, অ্যাকাউন্ট, সাইন আপ, ড্যাশবোর্ড',
      'Sign in to the client area with your email address. We send you a code, so there is no password to remember.',
      'ইমেইল দিয়ে ক্লায়েন্ট এরিয়াতে লগইন করুন। আমরা একটি কোড পাঠাই, তাই পাসওয়ার্ড মনে রাখতে হয় না।',
      'Client area', CLIENT + '/'],
    ['developer', 'job, work with you, developer job, apply developer, hiring, career, freelance, cv, kaj chai, chakri, চাকরি, কাজ চাই, ডেভেলপার হতে',
      'Developers can apply with their skills, CV and contact details. We email you when a job fits.',
      'ডেভেলপাররা স্কিল, CV আর যোগাযোগের তথ্য দিয়ে আবেদন করতে পারেন। মানানসই কাজ পেলে আমরা ইমেইল করি।',
      'Apply as a developer', FORMS + '/developers' + (game ? '#' + game.data.site.id : '')],
    ['seller', 'sell script, sell my, become seller, seller, sell on kwelq, script sell korbo, bikri korte chai, বিক্রি করতে, সেলার',
      'You can apply to sell your own work on Kwelq. We check the seller and every item before anything goes on sale.',
      'নিজের কাজ Kwelq-এ বিক্রির জন্য আবেদন করতে পারেন। বিক্রির আগে আমরা সেলার ও প্রতিটি আইটেম যাচাই করি।',
      'Become a seller', CLIENT + '/#sell'],
    ['games', 'which games, games list, minecraft shop, fivem shop, redm shop, rust, ark, terraria, valheim, other games, kon game, কোন গেম, গেম',
      'FiveM, RedM and Minecraft have their own Kwelq shops. The other games are listed as upcoming.',
      'FiveM, RedM ও Minecraft-এর আলাদা Kwelq শপ আছে। বাকি গেমগুলো আসছে।',
      'See all games', mains.store + '/#games'],
    ['install', 'install, how to install, installation, setup script, install script, kivabe install, install korbo, ইনস্টল, সেটআপ',
      'Make a backup, check the requirements and try it on a test server first. The guide goes through each step.',
      'আগে ব্যাকআপ নিন, রিকোয়ারমেন্ট মিলিয়ে দেখুন আর টেস্ট সার্ভারে চালান। গাইডে প্রতিটি ধাপ আছে।',
      'Installation guide', mains.docs + '/installation'],
    ['trouble', 'error, crash, not working, bug, broken, script problem, server down, kaj kore na, kaj korche na, somossa, সমস্যা, কাজ করে না, এরর, ক্র্যাশ',
      'Write down what you did, what you expected and the first error. The troubleshooting guide helps you narrow it down, and support can take it from there.',
      'কী করেছিলেন, কী হওয়ার কথা ছিল আর প্রথম এররটি লিখে রাখুন। ট্রাবলশুটিং গাইড দেখুন, না হলে সাপোর্টে জানান।',
      'Troubleshooting guide', mains.docs + '/troubleshooting'],
    ['privacy', 'privacy, my data, delete my data, personal information, প্রাইভেসি, আমার তথ্য',
      'The privacy page explains what Kwelq keeps and how to ask us to erase it. We do not store this chat. If I have no clear answer, an AI model at Cloudflare may answer.',
      'Kwelq কোন তথ্য রাখে আর কীভাবে মুছতে বলবেন তা প্রাইভেসি পেজে আছে। আমরা এই চ্যাট জমা রাখি না। স্পষ্ট উত্তর না পেলে Cloudflare-এর একটি AI মডেল উত্তর দিতে পারে।',
      'Privacy', mains.agency + '/privacy']
  ];
}

function forShop(id) {
  const s = shop(id), {site, listings, categories, services, tebex} = s.data, name = site.name, empty = !listings.length, sales = !empty && tebex.sales === true;
  const monthly = packs(site), price = monthly.map(p => p.name + ' ' + usd(p.price)).join(', ');
  const rows = [
    ['buy', 'buy, purchase, order now, how to buy, payment, pay, checkout, add to cart, kinbo, kivabe kinbo, kinte chai, কিনবো, কিনতে, পেমেন্ট, কেনা',
      sales ? 'Yes, the shop is open. Open a product to see its price and buy it.' : empty ? 'Not yet. No ' + name + ' products are listed. The free tools and guides are open.' : 'Not yet. You can read about each product, but sales are not open.',
      sales ? 'হ্যাঁ, শপ খোলা। প্রোডাক্ট খুলে দাম দেখুন আর কিনুন।' : empty ? 'এখনো না। ' + name + '-এর কোনো প্রোডাক্ট এখনো যোগ হয়নি। ফ্রি টুল ও গাইড খোলা আছে।' : 'এখনো না। প্রোডাক্টের বিবরণ পড়তে পারেন, কিন্তু বিক্রি এখনো শুরু হয়নি।',
      'All products', s.at('all')],
    ['list', 'which scripts, what scripts, what products, which products, what do you sell, products list, script list, show products, new scripts, ki ki script, ki ki ache, কি কি স্ক্রিপ্ট, কী কী আছে',
      empty ? 'No ' + name + ' products are listed yet.' : 'Listed now: ' + listings.map(p => p.title).join(', ') + '.' + (sales ? '' : ' They are not on sale yet.'),
      empty ? name + '-এর কোনো প্রোডাক্ট এখনো যোগ হয়নি।' : 'এখন তালিকায় আছে: ' + listings.map(p => p.title).join(', ') + '।' + (sales ? '' : ' বিক্রি এখনো শুরু হয়নি।'),
      'All products', s.at('all')],
    ['price', 'price, prices, how much, cost, dam koto, koto taka, dam, দাম, কত টাকা',
      sales ? 'Each product page shows its current price.' : 'No product prices are published yet, because sales are not open. Monthly developer packs have prices: ' + price + ' a month.',
      sales ? 'প্রতিটি প্রোডাক্ট পেজে বর্তমান দাম দেওয়া আছে।' : 'বিক্রি শুরু না হওয়ায় প্রোডাক্টের দাম এখনো প্রকাশ করা হয়নি। মাসিক ডেভেলপার প্যাকের দাম: ' + price + '।',
      sales ? 'All products' : 'Monthly packs', s.at(sales ? 'all' : 'payment')],
    ['packs', 'monthly, monthly pack, monthly developer, server management, manage my server, hire developer monthly, dev support, premium partner, mashik, মাসিক, সার্ভার ম্যানেজমেন্ট',
      'There are three monthly developer packs: ' + monthly.map(p => p.name + ' ' + usd(p.price) + ' (' + p.hours + ' hours)').join(', ') + '. Each covers one server.',
      'তিনটি মাসিক ডেভেলপার প্যাক আছে: ' + monthly.map(p => p.name + ' ' + usd(p.price) + ' (' + p.hours + ' ঘণ্টা)').join(', ') + '। প্রতিটি একটি সার্ভারের জন্য।',
      'Compare the packs', s.at('payment')],
    ['free', 'free, free script, free resources, open source, free download, free script ache, ফ্রি',
      'Look at Free Resources in the shop, and at the Community page for free files shared by other makers. Scan and test a file before you use it.',
      'শপের Free Resources আর Community পেজ দেখুন। ব্যবহারের আগে ফাইল স্ক্যান ও টেস্ট করুন।',
      'Community files', s.at('community')],
    ['share', 'share my script, post my script, upload script, share free, publish my work, script share korbo, শেয়ার',
      'You can share a free ' + name + ' script or map with a permanent storage link. It is listed after we check it.',
      'স্থায়ী স্টোরেজ লিংক দিয়ে ফ্রি ' + name + ' স্ক্রিপ্ট বা ম্যাপ শেয়ার করতে পারেন। যাচাইয়ের পর তা দেখানো হয়।',
      'Share your work', FORMS + '/share#' + id],
    ['custom', 'custom script, custom work, build for me, make a script, hire, need developer, server build, script banate chai, baniye den, কাস্টম, বানাতে, বানিয়ে',
      'Yes, you can hire a developer for one job. Choose the kind of work and describe what you need. We quote after reading it.',
      'হ্যাঁ, একটি কাজের জন্য ডেভেলপার নিতে পারেন। কাজের ধরন বেছে কী দরকার লিখুন। পড়ে আমরা দাম জানাই।',
      'Custom work', s.at('custom')],
    ['tools', 'tools, free tools, load order, launch checklist, planner, টুল',
      'The load planner puts your ' + site.part + 's in a safe start order, and the launch checklist covers backups, access and testing. Both are free.',
      'লোড প্ল্যানার আপনার রিসোর্সগুলো নিরাপদ ক্রমে সাজায়, আর লঞ্চ চেকলিস্ট ব্যাকআপ ও টেস্টিং দেখে। দুটোই ফ্রি।',
      'Free tools', s.at('tools')],
    ['tips', 'tip, donate, support you, buy me a coffee, donation, টিপ, ডোনেট',
      'The Payment / Tips page shows whether tips are open right now.', 'টিপ দেওয়া এখন খোলা কি না তা Payment / Tips পেজে দেখুন।', 'Payment / Tips', s.at('payment')],
    ...(site.frameworks.length > 1 ? [['framework', 'framework, compatible, esx, qbcore, qbox, vorp, rsg, standalone, ফ্রেমওয়ার্ক',
      'The shop lists work for ' + site.frameworks.join(', ') + '. Each product page names the ones it supports.',
      'শপে ' + site.frameworks.join(', ') + '-এর কাজ আছে। কোনটি চলবে তা প্রতিটি প্রোডাক্ট পেজে লেখা থাকে।', 'All products', s.at('all')]] : []),
    ['official', 'official, rockstar, cfx, mojang, affiliated', 'No. ' + site.legal, 'না। ' + site.legal, 'FAQ', s.at('faq')],
    ...common(s)
  ];
  const extra = [
    ...listings.map(p => ({id: 'p-' + p.slug, title: p.title, exact: true, text: p.text + ' For ' + p.frameworks.join(', ') + '. ' + (p.details ?? []).join('. ') + '. ' + (p.type === 'free' ? 'Free.' : sales ? 'The product page shows the price.' : 'Not on sale yet.'), link: [p.title, s.at('p-' + p.slug)]})),
    ...categories.map(c => ({id: 'c-' + c.slug, title: c.name, text: c.text + (c.subs.length ? ' Sections: ' + c.subs.map(x => x[1]).join(', ') + '.' : ''), link: [c.name, s.at('c-' + c.slug)]})),
    ...categories.flatMap(c => c.subs.map(x => ({id: 'c-' + c.slug + '-' + x[0], title: c.name + ': ' + x[1], text: x[1] + ' in the ' + name + ' shop.', link: [x[1], s.at('c-' + c.slug + '-' + x[0])]}))),
    ...Object.entries(services).map(([key, [title, , does]]) => ({id: 's-' + key, title, text: does, link: [title, s.at('request-service-' + key)]})),
    ...monthly.map(p => ({id: 'm-' + p.name, title: p.name, exact: true, text: usd(p.price) + ' a month, ' + p.hours + ' hours. ' + p.has.join('. ') + '.', link: ['Compare the packs', s.at('payment')]}))
  ];
  return {name: 'Kwelq ' + name, shop: true, all: ['All products', s.at('all')], asks: empty ? ['What can I do here?', 'Custom script', 'Discount code'] : ['Can I buy now?', 'Which scripts are there?', 'Discount code'], rows, extra};
}

async function forMain(id) {
  const all = Object.fromEntries(await Promise.all(Object.keys(mains).map(async key => [key, await pages(key)])));
  const offers = all.agency.filter(p => p.offer), at = path => mains.agency + path;
  const budget = path => { const p = offers.find(x => x.address === at(path)); if (!p) throw Error('No offer on ' + path); return [...new Set(p.offer.match(/\$\d+/g))]; };
  const [recovery] = budget('/services/finish-ai-project'), [diagnose, repair] = budget('/services/bug-fixing'), [deploy] = budget('/services/cloud'), [auto] = budget('/services/automation'), care = budget('/services/maintenance');
  if (care.length !== 3) throw Error('The monthly care plans changed. Update chat/facts.mjs.');
  const rows = [
    ['price', 'price, prices, how much, cost, budget, quote, rate, dam koto, koto taka, khoroch, দাম, কত টাকা, খরচ',
      'Example budgets: finishing an unfinished app from ' + recovery + ', finding a bug ' + diagnose + ', a confirmed bug repair ' + repair + ', deploying one app ' + deploy + ', an automation from ' + auto + '. We confirm the final price after reading your brief.',
      'আনুমানিক বাজেট: অসমাপ্ত অ্যাপ শেষ করা ' + recovery + ' থেকে, বাগ খোঁজা ' + diagnose + ', নিশ্চিত বাগ ঠিক করা ' + repair + ', একটি অ্যাপ ডিপ্লয় ' + deploy + ', অটোমেশন ' + auto + ' থেকে। ব্রিফ পড়ার পর চূড়ান্ত দাম জানাই।',
      'Services', at('/services')],
    ['care', 'monthly, maintenance, care plan, monthly support, mashik, মাসিক, মেইনটেন্যান্স',
      'Monthly care for one app: Care ' + care[0] + ', Care Plus ' + care[1] + ' and Managed ' + care[2] + '. We confirm the fee and start date in writing.',
      'একটি অ্যাপের মাসিক কেয়ার: Care ' + care[0] + ', Care Plus ' + care[1] + ', Managed ' + care[2] + '। ফি ও শুরুর তারিখ লিখিতভাবে জানাই।',
      'Compare the plans', at('/services/maintenance#monthly-care')],
    ['start', 'start project, new project, hire you, hire, need website, build website, build app, make website, website banate chai, kaj koran, ওয়েবসাইট, প্রজেক্ট, অ্যাপ বানাতে',
      'Tell us what you want to build or repair with the project form. A person reads it and answers with questions or a quote.',
      'কী বানাতে বা ঠিক করতে চান তা প্রজেক্ট ফর্মে লিখুন। একজন মানুষ পড়ে প্রশ্ন বা দাম জানান।',
      'Start a project', FORMS + '/enquiry'],
    ['unfinished', 'unfinished, finish my app, ai built, vibe code, lovable, cursor, prototype, half done, অসমাপ্ত',
      'Yes, we take over partly built apps, also ones made with AI tools. We review the code, then finish an agreed group of features from ' + recovery + '.',
      'হ্যাঁ, আধা তৈরি অ্যাপ আমরা শেষ করি, AI দিয়ে বানানো হলেও। কোড দেখে ঠিক করা ফিচারগুলো ' + recovery + ' থেকে শেষ করি।',
      'Finish a project', at('/services/finish-ai-project')],
    ['buy', 'buy, purchase, buy script, game script, game scripts, products, kinbo, kinte chai, কিনবো, কিনতে',
      'Game products are in the shop of each game. Open FiveM, RedM or Minecraft to see what is listed and whether sales are open.',
      'গেমের প্রোডাক্ট প্রতিটি গেমের নিজের শপে আছে। FiveM, RedM বা Minecraft খুলে দেখুন কী আছে আর বিক্রি শুরু হয়েছে কি না।',
      'Choose a game', mains.store + '/#games'],
    ['portfolio', 'portfolio, examples, past work, proof, demo, আগের কাজ, পোর্টফোলিও',
      'The portfolio shows three sample repairs with the tests before and after. They are Kwelq demonstrations, not client work.',
      'পোর্টফোলিওতে তিনটি নমুনা মেরামত ও আগে-পরের টেস্ট আছে। এগুলো Kwelq-এর ডেমো, ক্লায়েন্টের কাজ নয়।',
      'Portfolio', at('/portfolio')],
    ...common()
  ];
  const label = {agency: 'Kwelq', store: 'Kwelq Store', docs: 'Kwelq Docs', support: 'Kwelq Support'}[id];
  // Each site knows its own pages, and the services, guides and help pages of the others.
  const extra = Object.entries(all).flatMap(([key, list]) => list.filter(p => p.address !== mains[key] + '/' && (key === id || !p.address.includes('/blog'))).map(p => ({id: key + new URL(p.address).pathname, own: key === id, title: p.title, text: p.text + (p.offer ? ' ' + p.offer.slice(0, 420) : ''), link: [p.title, p.address]})));
  const asks = {agency: ['How much does it cost?', 'Finish my app', 'Discount code'], store: ['Which games?', 'Can I buy now?', 'Discount code'], docs: ['How do I install?', 'My script has an error', 'Talk to a person'], support: ['Where is my order?', 'Track my request', 'Talk to a person']}[id];
  return {name: label, asks, rows, extra};
}

export async function facts() {
  const out = {};
  for (const id of Object.keys(mains)) out[id] = await forMain(id);
  for (const id of games) out[id] = forShop(id);
  for (const s of Object.values(out)) {
    s.rows = s.rows.map(([id, words, en, bn, label, address]) => ({id, words: words.split(', '), en, bn, link: [label, address]}));
    for (const x of [...s.rows, ...s.extra]) if (!/^https:\/\/([a-z]+\.)?kwelq\.com\//.test(x.link[1])) throw Error('Not a Kwelq address: ' + x.link[1]);
  }
  return out;
}
