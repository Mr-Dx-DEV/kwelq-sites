# Game shops

FiveM and RedM shops, each with its own look. The four public sites do not build or link this folder. FiveM has four listings that are not on sale yet. RedM has only samples, so it stays a preview.

| Folder | Holds |
| --- | --- |
| `shared` | The theme, based on the owner's FiveMDepot design, and one script that runs every shop |
| `fivem`, `redm` | Each shop's page, content (`js/data.js`) and pictures. RedM also has its own colours (`css/redm.css`) |

- Preview: run `node shops/build.mjs /tmp/shops`, then serve `/tmp/shops/fivem` or `/tmp/shops/redm` with any static server.
- Real site: run `node shops/build.mjs /tmp/site site`. Every category and product gets its own page and address. Search engines are kept out until sales are open. Until then listings say "Not on sale yet", show no price and do not contact Tebex.
- Put FiveM live: build with `node shops/build.mjs shops/dist site`, then `wrangler deploy -c shops/wrangler.fivem.jsonc`. It is the Worker `kwelq-fivem-shop` on `fivem.kwelq.com`. Merging does not deploy it.
- Check the content: run `node shops/check.mjs`.
- Change a name: edit the label in `js/data.js`. "Debadged" is one value at the top of the FiveM file.

## Rules

- Products are bought, never requested. Only support and custom work use a request form.
- Tebex takes every payment. Protected products go to the buyer's Cfx.re account. Open source files are emailed by Tebex after payment. Never put a paid download address in this folder: this repository and its pages are public.
- List only products the owner made or has written permission to sell.

## Adding a real product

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

- Do the steps above for each shop. FiveM has its Tebex token. No order has run against the real store yet, the corrected files are not in Tebex and have not run on a FiveM server, and RedM needs its own store and token.
- Release the `requests.kwelq.com` change that accepts the shop forms and adds the bug topic. Until then the form falls back to copying the text.
- In Cloudflare Turnstile, allow `fivem.kwelq.com` and `redm.kwelq.com` for the request form's widget. Without this the check on the form fails.
- `redm.kwelq.com` still redirects to the Store. Give it its own Worker once it has real products.
