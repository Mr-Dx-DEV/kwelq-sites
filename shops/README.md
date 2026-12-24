# Game sites

Every game in the Store has its own site: FiveM, RedM, Minecraft, Terraria, Valheim, Luanti, Rust, ARK and Factorio. The Store only links to them. Each site holds its shop, support, guidelines, request tracking, free tools and FAQ. FiveM has four listings that are not on sale yet. The others open as an honest empty shop.

| Folder | Holds |
| --- | --- |
| `shared` | The theme, based on the owner's FiveMDepot design, and one script that runs every site |
| `fivem`, `redm` | Each site's page, content (`js/data.js`) and pictures. RedM also has its own colours (`css/redm.css`) |
| `template`, `games.mjs` | The other seven. One page and style, and each game's words, colours and heading face |

- Preview: run `node shops/build.mjs /tmp/shops`, then serve one folder in it with any static server. It shows what the real site shows. Add `samples` at the end to fill RedM with sample products.
- Real site: run `node shops/build.mjs /tmp/site site`. Every category and product gets its own page and address. Samples are left out. Search engines are kept out until sales are open. Until then listings say "Not on sale yet" and show no price.
- Put a site live: build with `node shops/build.mjs shops/dist site`, then `wrangler deploy -c shops/wrangler.<game>.jsonc`. Each game is its own Worker, `kwelq-<game>-shop` on `<game>.kwelq.com`. Only FiveM, RedM and Minecraft are open. The other six are built here for later: the Store shows them as Upcoming, and their addresses lead to that list. To open one, put its site live, allow it in the request form and in Turnstile, then add it to `open` in `apps/store/gamesites.mjs` and to the Docs link in `apps/updates.js` and release the Store and Docs. `5m.kwelq.com` leads to FiveM through the Store. Merging does not deploy anything.
- Check the content: run `node shops/check.mjs`. Check the cart, Buy now and Claim in a browser: `PLAYWRIGHT_CORE=<path> CHROME=<path> node shops/buy-check.mjs`.
- Change a name: edit the label in `js/data.js`. "Debadged" is one value at the top of the FiveM file.

## Rules

- Products are bought, never requested. Only support and custom work use a request form.
- Never put a paid download address in this folder: this repository and its pages are public.
- List only products the owner made or has written permission to sell.

## Cart and orders

FiveM, RedM and Minecraft read their products from `requests.kwelq.com/products/<game>`. The owner adds each one in the admin, under Kwelq shop, and opens free claims and paid sales there with two switches. Nothing needs a new release of the shop.

- While a switch is off, its products say "Not on sale yet" and have no buttons. If the list cannot be read, the shop shows only its own listings, closed.
- Once the list has loaded it replaces the listings in `js/data.js`: names, texts, pictures, categories, order and prices all come from the admin, and a product that is hidden or removed there leaves the shop. The admin starts with the four FiveM listings. The ones in `js/data.js` stay for search engines and for when the list cannot be read, so keep the two alike.
- A product without a file in the admin says "Not on sale yet" and has no buttons.
- Add to cart keeps the product in the visitor's browser. Checkout, Buy now and Claim open `client.kwelq.com/#checkout=<game>:<address names>`. The client site signs the visitor in, checks every price again, takes the coupon and finishes the order. It returns with `#bought=<address names>`, and those leave the cart.
- A product that is only in the admin has no page of its own in the build, so its first load answers 404 while showing the product. Add it to `listings` when search engines should find it.
- Sellers' items (75% share) still need Tebex and are not part of this cart yet.

The older way through Tebex still works for a shop with `tebex.sales: true`. It takes over the whole cart. All shops have it off.

## Community files and sellers

FiveM, RedM and Minecraft have a Community page. It lists free work from visitors, read from `requests.kwelq.com/community/<game>`. Nothing is stored in this repository. The owner accepts, removes and checks each entry in the admin, under Community work. A file whose link stops working leaves the page by itself.

An item from a seller works the same way: once it is on sale in the admin, under Sellers, it joins the shop as a normal product. Its Tebex package must be in the store whose token the shop uses. This happens only when the shop's own sales are open. Its private link is never sent to the site.

Release the `requests.kwelq.com` change before these pages. Until then the page says that the files could not be loaded.

## Payment and tips

Every shop has a "Payment / Tips" page (`/payment`) with a tip form and three monthly developer packs. The built-in values are in `shared/js/offers.js`. Published values from the admin replace them.

- Tips are closed while `TIP` is `null`. To open them, set the name and address of the payment page. Do not use Tebex for tips: its Acceptable Use Policy (1.8) bans payments that buy nothing.
- Visitors enter the amount again on the payment page. Nothing they type in the tip form is sent or stored.
- `PACKS` holds the owner's own packs and prices. They are separate from the monthly care plans in `apps/agency/offers.ts`. A pack opens the server maintenance request (or the game's own first service) with its name filled in.

## Adding a product through Tebex

Only for a shop that sells through Tebex. For Kwelq's own checkout, add the product in the admin instead.

1. Create the package in Tebex. Attach the Cfx.re asset for a protected product, or upload the file for an open source one.
2. Add it to `listings` in the shop's `js/data.js`. Tebex supplies the price, description and pictures.

```js
{ slug: 'my-script', title: 'My Script', category: 'scripts', section: '', frameworks: ['QBCore'], type: 'protected',
  tebex: 1234567, text: 'One line about it.', details: ['Needs ox_lib'] }
```

`type` is `protected`, `open` or `free`. A free product has `url`, its public download address, in place of `tebex`. `pictures` is optional and replaces the Tebex pictures. `own: true` keeps the Tebex description and pictures out, for a listing whose Tebex page is wrong or not cleared.

The four listings from the N3X store are The Raider's work under the MIT Licence. Keep the credit in their text and the copyright line in their files. Their files are drafts and are not in Tebex yet.

3. Put the public token in `tebex.token`. Never the private key.
4. Turn on Test Mode in Tebex (Settings, Checkout), set `sales: true` in a protected test build and complete one order of each type. Remove test payments afterwards.

## Before sales can open

- For Kwelq's own checkout, follow "Shop and client dashboard" in the README of the admin code. For Tebex, do the steps above for each shop. FiveM has its Tebex token. No order has run against the real store yet, the corrected files are not in Tebex and have not run on a FiveM server, and RedM needs its own store and token.
- Release the `requests.kwelq.com` change that accepts the shop forms and adds the bug topic. Until then the form falls back to copying the text.
- In Cloudflare Turnstile, allow every open game's host for the request form's widget. Without this the check on the form fails.

## Order for a release that opens a game

The game hosts redirect to the Store until their own site is live (Worker `kwelq-game-landings`), and the Store redirects to the hosts of open games. Released in the wrong order, they send visitors in a circle.

1. Accept the game's origin in `requests.kwelq.com`, and allow its host in Turnstile.
2. Deploy the game's Worker. Check that its host no longer redirects to the Store.
3. Release the Store, then Docs, Agency and Support if they changed.

To undo it, go the other way: restore the old Store first, then the game host. Deploying `kwelq-game-landings` again takes back the hosts of open games, so remove them from its routes first.

## Website editor

The owner changes texts, pictures, categories, the menu, the home page, the packs, the tip link and one notice in the admin, under Website, Edit website. The files here stay the built-in version.

- `shared/js/content.js` reads the published changes from `requests.kwelq.com/content/<shop>` and puts them in `window.SHOP` before `app.js` starts. It waits at most 0.9 seconds, then uses the last answer kept in the browser, then the built-in version.
- `apps/live.js` swaps texts and pictures in the page, and lets the owner click them in the editor. The main sites use the same file.
- Only `https://admin.kwelq.com` may frame a shop, and `live.js` listens to that address only.
- Hiding a category takes it out of the menu and the home page. Its products stay under All products. A new category has no page of its own until the next build, so its address opens through `404.html` and is not indexed.
