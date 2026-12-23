# Game shops (preview)

FiveM and RedM shops, each with its own look. Nothing here is built, deployed or linked by the four public sites. All products are samples and checkout is closed.

| Folder | Holds |
| --- | --- |
| `shared` | The theme, based on the owner's FiveMDepot design, and one script that runs every shop |
| `fivem`, `redm` | Each shop's page, content (`js/data.js`) and pictures. RedM also has its own colours (`css/redm.css`) |

- Look at a shop: run `node shops/build.mjs /tmp/shops`, then serve `/tmp/shops/fivem` or `/tmp/shops/redm` with any static server.
- Check the content: run `node shops/check.mjs`.
- Change a name: edit the label in `js/data.js`. "Debadged" is one value at the top of the FiveM file.

## Rules

- Products are bought, never requested. Only support and custom work use a request form.
- Tebex takes every payment. Protected products go to the buyer's Cfx.re account. Open source files are emailed by Tebex after payment. Never put a paid download address in this folder: this repository and its pages are public.
- List only products the owner made or has written permission to sell.

## Before this can go live

- Connect the Tebex store and add real products, pictures and prices.
- Send the form from the shop. `requests.kwelq.com` only accepts its own page today, and has no bug topic.
- Give products and categories real page addresses, so search engines can list them. The preview uses `#` addresses.
- Point `fivem.kwelq.com` and `redm.kwelq.com` here. They redirect to the Store today.
