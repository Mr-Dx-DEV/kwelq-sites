# Kwelq closed bootstrap and recovery

Use the repository root, no framework preset and Node 22.24.0 in a fresh checkout for each Pages project. Skip dependency installation. There are no external packages, site assets, Functions directories or deployment scripts.

| Project | Closed build command | Only output directory |
| --- | --- | --- |
| kwelq-agency | `node pages.mjs kwelq-agency` | `out/kwelq-agency/public` |
| kwelq-store | `node pages.mjs kwelq-store` | `out/kwelq-store/public` |
| kwelq-docs | `node pages.mjs kwelq-docs` | `out/kwelq-docs/public` |
| kwelq-support | `node pages.mjs kwelq-support` | `out/kwelq-support/public` |

Running `node pages.mjs` builds all four closed packages. Every branch and environment produces the same advanced-mode Worker and all-path routing rule. Every request reaching this Worker receives an empty 503 with no-store and noindex. A build error must stop publication. Never serve the checkout, an old output, a parent folder or a static fallback.

Keep previews and automatic releases disabled. Before connecting domains, confirm the project runs the Worker first, fails closed on limits and errors, protects every alias, and returns the expected response even on direct asset requests. Preserve a verified closed deployment per project for rollback. These files configure no access policies or domains.
