# UIF-1708 inventory snapshot

This record retains the inventory facts from the documentation map immediately
before the UIF-1396 navigation and archive revision. The exact pre-revision map
is [blob `0dfe85373e898f4786baad59bc08dbd9b4c670ee`](https://github.com/maldous/anqr-v3/blob/965195ed1629853e4edc33429e7095181b702d14/docs/documentation-map.md)
at `develop` commit `965195ed1629853e4edc33429e7095181b702d14`. It describes
accepted source `6c234abbba955aaa77602b06041f4c829bd77ebd`, tree
`3bfb7a7cad55a7ff65ebe0a79c43262db99b5301`, rather than the later
documentation layout.

That snapshot enumerated 160 tracked paths: 18 Markdown documents, 60 TypeScript
source modules (40 capability and 20 artifact-package modules), 48 TypeScript
tests (42 conformance and six package/other), two optional validation scripts,
three SVG-evidence JSON records, 24 SVG/raster artifacts (12 SVG and 12 PNG),
and five root/configuration files. It explicitly found no additional tracked
Markdown/MDX/RST/text guides, nested `AGENTS.md`, `AI.md`, repository-local
skills, CI workflows, or hosting/mobile/store manifests.

The snapshot's capability index is the pre-refresh blob
`f1df768460c50b9406bd5623964a5005e361206e`; its map blob was
`926a6f63a2b3ca84673e16212a02c9c2c942bf82`. It retained the preceding current
snapshot `3631af8f05df1e50db7dd24f5372a9fbff97c35d`, tree
`d676a8725959ec6875738c6d373754c6f4296fd5`, and the older historical snapshot
`0cb1aa91f11cdc302187ea31f98caf345db9fa8c`, tree
`562e8eae532139d5c9756d4a1a58f6f0e8ac6b1c`, as historical evidence.

Use the current [documentation map](../documentation-map.md) and active
[capability index](../reference/capability-index.md) for current work. This
archive preserves UIF-1708's revision-bound acceptance evidence; it does not
make a release, runtime, provider, or whole-product claim.
