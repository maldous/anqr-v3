# State-machine coverage ledger

This is a source-navigation and coverage-planning ledger for
[`UIF-1719`](https://linear.app/maldous/issue/UIF-1719). It records only what
is visible in the selected repository revision; it is not a behavioural model,
an exhaustive semantic review, or evidence of a deployed journey.

## Bound source and reproducible inventory

The bound baseline is `970ac2f01954b9cc6053c7d0601a298cc48ab7bb`, tree
`90c1567a322d7e42c4c6803f338c6124a6408981`, on `develop`. Enumerate it with:

```sh
git ls-tree -r --name-only 970ac2f01954b9cc6053c7d0601a298cc48ab7bb
```

That command returns **166 tracked files**: 60 TypeScript source files (40
capability modules and 20 artifact-package modules), 48 TypeScript tests (43
under `tests/` and five under `packages/artefact/tests/`), 48 `docs/` files,
two validation scripts, and eight root/package-control files. The documentation
directory comprises 20 Markdown files, four JSON records, and 24 SVG/PNG
evidence artifacts.

The immediately preceding checked baseline
`dfc70d56116e0d8af434f1cdedbc14344580e964`, tree
`85b1c02d1ae0824c6890b9be7491035989813c93`, also contains 166 paths. Its
only path changes through this revision are modifications to
`docs/agents/catalog.json` and `docs/agents/index.md`; neither changes the
source or test universe counted here. The earlier 160-path snapshot remains
historical evidence rather than a substitute for this enumeration.

## Candidate locations for later semantic tracing

The following 27 source files are candidates, not proven state machines. They
were selected by the reproducible keyword scan below over the 60 source files;
the terms identify places that warrant semantic tracing, not verified states,
transitions, guards, persistence, retries, or runtime effects.

```sh
rg -l -i '\\b(state|states|transition|transitions|phase|status|lifecycle|retry|retries|timeout|cancel|recover|compensat|idempoten|concurren)\\b' \
  src packages/artefact/src | sort
```

| Area | Candidate source paths | Later tracing focus |
| --- | --- | --- |
| Artifact package | `packages/artefact/src/adapters/png-image-source.ts`; `packages/artefact/src/adapters/system-clock.ts`; `packages/artefact/src/qr/spec.ts` | Input/result/refusal and QR-spec boundary transitions. |
| Analysis | `src/capabilities/analysis/scansafetyvalidation.ts` | Assessment outcomes and refused/accepted cases. |
| Creation | `src/capabilities/creation/qrartefactcreation.ts`; `src/capabilities/creation/scansafeoutput.ts` | Construction, validation and output-result boundaries. |
| Distribution | `src/capabilities/distribution/httpapidelivery.ts`; `src/capabilities/distribution/shareablerepresentation.ts` | In-process request/result/audit models only; no transport is inferred. |
| Enterprise | `src/capabilities/enterprise/programmaticgeneration.ts` | Invocation, audit and readiness-model outcomes. |
| Experience | `src/capabilities/experience/accessibleinteraction.ts`; `src/capabilities/experience/guidedonboarding.ts`; `src/capabilities/experience/responsivewebdelivery.ts` | Capability-model flow descriptions, not rendered journeys. |
| Localisation | `src/capabilities/localisation/bidirectionaltextsupport.ts`; `src/capabilities/localisation/communitytranslationcontribution.ts`; `src/capabilities/localisation/interfacelocalisation.ts`; `src/capabilities/localisation/localenegotiation.ts`; `src/capabilities/localisation/localetypography.ts`; `src/capabilities/localisation/localisedstaticcontent.ts`; `src/capabilities/localisation/multilingualdiscoverability.ts` | Locale selection, contribution and representation-model outcomes. |
| Payload | `src/capabilities/payload/productidentitypayload.ts`; `src/capabilities/payload/structuredpayloadrepresentation.ts` | Input classification/representation boundaries. |
| Presentation | `src/capabilities/presentation/brandoverlay.ts`; `src/capabilities/presentation/visualcustomisation.ts` | Composition and validation/refusal boundaries. |
| Quality | `src/capabilities/quality/deterministicoutput.ts`; `src/capabilities/quality/performancebudget.ts`; `src/capabilities/quality/roundtripcorrectness.ts` | Modelled admission/result transitions, distinct from production qualification. |
| Trust | `src/capabilities/trust/remoteassetsafety.ts` | Offline safety assessment outcomes only. |

The same scan selects 22 test paths as tracing references: two package tests,
19 conformance tests, and `tests/contracts/remote-asset-measurements.test.ts`.
They are evidence pointers for the candidate locations, not proof that every
state or transition is tested. The remaining 33 source files and 26 tests are
currently **non-candidates under this keyword method**, not evidence that they
have no implicit state.

## Non-state inventory and boundaries

The remaining tracked paths are presently classified by repository role rather
than semantic outcome: 33 source modules not selected by the scan; 26 tests
not selected by it; 48 documentation/evidence files; two validation scripts;
the artifact package README; and seven root control files. This is a
classification for coverage planning only. It does not make an absence claim
about any module, test, generated artifact, historical source, consumer, or
runtime.

In particular, the documentation and test names for HTTP, MCP, enterprise,
experience, localisation and trust describe in-process contracts or conformance
models. They do not establish a listener, browser/camera journey, provider,
deployment, retry service, or observed production transition.

## UIF-1721 — Guided onboarding dismissal and audit outcomes

**Trace ID:** `anqr-guidedonboarding-dismissal-audit-v1`. This is a
documentation-defined stable identifier for this trace at pinned revision
`1952cac46e56ed0f5aca2d42b66b92f0dd484008`; it is not a runtime identifier
or a claim about stability in other revisions.

### Exact source and test references

- `AuditFunction` — `src/capabilities/experience/guidedonboarding.ts:43`.
- `createInitialOnboardingState` — `src/capabilities/experience/guidedonboarding.ts:83-100`.
- `validateOnboardingState` — `src/capabilities/experience/guidedonboarding.ts:110-152`.
- `dismissOnboarding` — `src/capabilities/experience/guidedonboarding.ts:161-200`.
- `isOnboardingDismissed` — `src/capabilities/experience/guidedonboarding.ts:299-301`.
- `guidedonboardingstatemodel` conformance assertion —
  `tests/conformance/experience/guidedonboarding.conformance.test.ts:22-36`.
- `guidedonboardingvalidation` conformance assertion —
  `tests/conformance/experience/guidedonboarding.conformance.test.ts:55-75`.

### Observed trace

`createInitialOnboardingState` returns a state with `dismissed: false` and a
default artefact. `dismissOnboarding` first validates that state. A validation
failure returns `DISMISSAL_FAILED` with the validation message. It then invokes
the supplied audit function; an audit exception or `{ ok: false }` returns
`DISMISSAL_FAILED` with `Audit check failed; dismissal was not applied.`. A
passing audit returns a new state with `dismissed: true`; it does not mutate the
input object.

Calling `dismissOnboarding` for an already-dismissed state still follows the
same validation and audit path and returns `dismissed: true` on success. The
two named conformance tests assert successful initial-state dismissal and a
successful validated dismissal. They do not exercise audit failure or repeated
dismissal.

### Unsupported claims

Persistence, concurrency, deployment, and UI behaviour are **unknown** for
this trace. The source and the cited conformance assertions do not establish
any of those behaviours.

## Unresolved inputs and next tracing steps

The historical review covered **582 sites across 15 consumers**. Only **505
available sites across 14 consumers** are present in retained material; the
other **77 assertion bodies** remain withheld. They are not reconstructed,
substituted, retransmitted, or counted as observed source here.

The next documentation work, if separately authorized, is to trace each listed
candidate against its source symbols and relevant test references, recording
represented/inferred states, events, guards, effects, errors, retry/cancellation
behaviour and unresolved evidence separately. Any resulting claim must retain
the exact revision and distinguish code-observed, test-observed, inferred and
specified behaviour. This ledger does not settle the broader implicit-state
inventory, source custody, product acceptance, live execution, release or
deployment.
