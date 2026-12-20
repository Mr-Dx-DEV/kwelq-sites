# Kwelq informational sites

This is a later review snapshot. Keep the default closed through integration and protection checks. Use Node 22.24.0 from a fresh checkout at the repository root, with no framework preset. No dependencies are needed for the default build. Running `node pages.mjs` builds all four closed packages.

| Project | Closed build command | Only output directory |
| --- | --- | --- |
| kwelq-agency | `node pages.mjs kwelq-agency` | `out/kwelq-agency/public` |
| kwelq-store | `node pages.mjs kwelq-store` | `out/kwelq-store/public` |
| kwelq-docs | `node pages.mjs kwelq-docs` | `out/kwelq-docs/public` |
| kwelq-support | `node pages.mjs kwelq-support` | `out/kwelq-support/public` |

## Separate release control

Only after independent approval and a successful protected rehearsal may a release operator select `node scripts/release.mjs PROJECT` with the exact project name above and its unchanged output directory. Supply the locked dependencies including the native optional compiler, using npm 11.20.0 with scripts disabled. The build itself runs no package manager.

The explicit release requires CF_PAGES equal to 1, CF_PAGES_BRANCH equal to main, and a full lowercase 40-character CF_PAGES_COMMIT_SHA matching KWELQ_APPROVED_COMMIT. Scope KWELQ_APPROVED_PROJECT to one project and KWELQ_APPROVED_WORKER to the independently reviewed SHA-256 of its Worker. Never derive approval from the running build. These values are checks against accidents. Restrict project settings and repository writes, review the complete change, disable preview builds and prevent untrusted builds. Remove approval values after use. A failed build leaves the prior deployment in place until separately replaced.

Only the four HTTPS origins kwelq.com, store.kwelq.com, docs.kwelq.com and support.kwelq.com map to their respective applications. Only Agency redirects www.kwelq.com. Every path must reach the Worker before assets. Require verified platform fail-closed behavior, Access with MFA for testing across all aliases, and a tested closed rollback. Never use a static fallback, serve a parent directory, add bindings beyond ASSETS or expose administrative and preview hosts.

The public contact is support@kwelq.com. Preserve notices, media licenses, noindex, disabled submissions and the informational scope. No publication, purchase, identity, delivery or database service is enabled by this source.
