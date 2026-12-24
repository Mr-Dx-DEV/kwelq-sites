# Kwelq informational sites

This is a later review snapshot. Keep the default closed through integration and protection checks. Use Node 22.24.0 from a fresh checkout at the repository root, with no framework preset. No dependencies are needed for the default build. Running `node pages.mjs` builds all four closed packages.

| Project | Closed build command | Only output directory |
| --- | --- | --- |
| kwelq-agency | `node pages.mjs kwelq-agency` | `out/kwelq-agency/public` |
| kwelq-store | `node pages.mjs kwelq-store` | `out/kwelq-store/public` |
| kwelq-docs | `node pages.mjs kwelq-docs` | `out/kwelq-docs/public` |
| kwelq-support | `node pages.mjs kwelq-support` | `out/kwelq-support/public` |

## Separate release control

The sole owner may authorize release after the required checks pass. Independent review is recommended. Record actual findings separately from owner authorization. An unresolved substantive security finding, critical or high-risk issue, failed check or missing mandatory evidence blocks the affected component and its dependants. A merge alone does not authorize publication.

Complete protected browser testing with owner MFA, automated security, integration and regression checks, and a tested rollback. Verify the customer and guest journeys, email delivery, challenge configuration, migration and backup recovery for each dependency before enabling its features. Document limitations and keep incomplete paths disabled. Protect the working Store throughout. Verify every affected production domain, API and database after release. Roll back critical failures immediately and verify the restored service.

After a successful protected rehearsal and owner authorization, a release operator may select `node scripts/release.mjs PROJECT` with the exact project name above and its unchanged output directory. Supply the locked dependencies including the native optional compiler, using npm 11.20.0 with scripts disabled. The build itself runs no package manager.

The explicit release requires CF_PAGES equal to 1, CF_PAGES_BRANCH equal to main, and a full lowercase 40-character CF_PAGES_COMMIT_SHA matching KWELQ_APPROVED_COMMIT. Scope KWELQ_APPROVED_PROJECT to one project and KWELQ_APPROVED_WORKER to the exact Worker SHA-256 recorded before the release build. Never derive approval from the running build. These values are checks against accidents. Restrict project settings and repository writes, review the complete change, disable preview builds and prevent untrusted builds. Remove approval values after use. A failed build leaves the prior deployment in place until separately replaced.

Only the four HTTPS origins kwelq.com, store.kwelq.com, docs.kwelq.com and support.kwelq.com map to their respective applications. Only Agency redirects www.kwelq.com. Every path must reach the Worker before assets. Require verified platform fail-closed behavior, Access with MFA for testing across all aliases, and a tested closed rollback. Never use a static fallback, serve a parent directory, add bindings beyond ASSETS or expose administrative and preview hosts.

The public contact is support@kwelq.com. Preserve notices, media licenses and the informational scope. Closed packages and private environments must stay out of search results. The public release uses the allowlist in apps/ui.ts. Only approved canonical pages, may be indexed. Each game has its own site, built from `shops`. Filtered views, request forms and previews stay out of the sitemap. Confirm the indexable page list before approval.

The public applications handle read-only requests. Game-specific intake links become active only when the current Store feed confirms availability. General request links and case tracking remain available separately. No purchase, identity, delivery or database service is enabled by this source.

## Customer reviews

Every home page ends with the review strip in `apps/reviews.js` and `apps/reviews.css`. The game sites in `shops` use the same two files. It reads `https://requests.kwelq.com/public/reviews` and shows only reviews the owner approved in the console. The server counts the rating and total from those reviews. Never write reviews, names, ratings or totals into this source. Without a review the strip invites the first one, and it stays hidden while the form is paused or unreachable. Release the console with the review form before the sites. The shops also show a small form under the strip (`shops/shared/js/review-box.js`). It appears only when the console accepts reviews from that shop.

## Chat helper

Every site shows the chat in `apps/chat.js` and `apps/chat.css`. It asks the Worker in `chat` at `https://chat.kwelq.com/ask`. Messages are not stored there, and a visitor's talk stays in the browser tab.

- Answers come from facts that `chat/facts.mjs` collects from the sites' own pages, listings and prices. After a site changes, run `node chat/build.mjs` and release the Worker again. Put new questions and their Bangla words in the same file.
- Products and prices are read live from `requests.kwelq.com/products/<game>`, and discount codes from `requests.kwelq.com/coupons/<site>`. The chat shows only codes the owner marked as public. Codes never go to the AI.
- The AI is Cloudflare Workers AI. `ASSISTANT` in `chat/wrangler.jsonc` switches it on or off. It answers only what the facts cannot, and a reply with an amount that is not in the facts is dropped. `DAILY_NEURONS` stays below Cloudflare's free daily allowance, so it costs nothing.
- It may also give general advice, such as how to start a server. Anything about Kwelq must still come from the facts.
- Packs and hidden categories follow the website editor within a minute or two. If a price on an Agency page is changed there, the chat links to the page instead of naming prices.
- Check it with `node chat/build.mjs && node chat/check.mjs`. Release: `wrangler deploy -c chat/wrangler.jsonc`, before the sites. Until the Worker is live the chat sends visitors to support.

## Caching and links

Pages are never stored. Styles, scripts and link previews carry a content version in their address and may be stored for a year. Fonts and artwork keep plain addresses and may be stored for 30 days, so give replaced artwork a new file name. Unknown query parameters and trailing slashes redirect to the canonical page.

## Verification

Run the site checks in a clean checkout with the locked dependencies. They exercise closed builds, the in-memory Worker packages, static asset digests and routing, without publishing files from a release build. The browser job uses an isolated test dependency lock and a local Chrome executable. Browser requests are intercepted offline. Successful checks do not grant production approval.

## Website editor

Texts, pictures and one notice on the four sites can be changed in the admin. `apps/live.ts` asks `requests.kwelq.com/content/<site>` at most once a minute and puts the published changes in the page on the server. If there is no answer within 0.9 seconds, the page is served as built and the browser asks once itself. Whole sections cannot be moved from the admin. Release Control first; without its `/content` address these sites look exactly as built.
