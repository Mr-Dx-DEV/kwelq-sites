# Game shops (preview)

FiveM and RedM shops, each with its own look. Nothing here is built, deployed or linked by the four public sites. All products are samples and checkout is closed.

| Folder | Holds |
| --- | --- |
| `shared` | The theme, based on the owner's FiveMDepot design, and one script that runs every shop |
| `fivem`, `redm` | Each shop's page, content (`js/data.js`) and pictures. RedM also has its own colours (`css/redm.css`) |

- Preview: run `node shops/build.mjs /tmp/shops`, then serve `/tmp/shops/fivem` or `/tmp/shops/redm` with any static server.
- Real site: run `node shops/build.mjs /tmp/site site`. Every category and product gets its own page and address. Search engines are kept out until sales are open.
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

`type` is `protected`, `open` or `free`. A free product has `url`, its public download address, in place of `tebex`. `pictures` is optional and replaces the Tebex pictures.

3. Put the public token in `tebex.token`. Never the private key.
4. Turn on Test Mode in Tebex (Settings, Checkout), set `sales: true` in a protected test build and complete one order of each type. Remove test payments afterwards.

## Before this can go live

- Do the steps above for each shop. The Tebex part has only run against a stand-in, never a real Tebex store.
- Send the form from the shop. `requests.kwelq.com` only accepts its own page today, and has no bug topic.
- Point `fivem.kwelq.com` and `redm.kwelq.com` here. They redirect to the Store today.
