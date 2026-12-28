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

## UIF-1727 — Trace the in-memory community translation lifecycle in the state-machine ledger

**Trace ID:** `anqr-communitytranslationcontribution-lifecycle-v1`. This is a
documentation-defined stable identifier for this trace at pinned revision
`09e517513297a5641bf6312c3038862e08cf7bcd`; it is not a runtime identifier
or a claim about stability in other revisions.

### Exact source and test references

- `TranslationState` — `src/capabilities/localisation/communitytranslationcontribution.ts:6`.
- `Translation` — `src/capabilities/localisation/communitytranslationcontribution.ts:8-17`.
- `proposeTranslation` — `src/capabilities/localisation/communitytranslationcontribution.ts:68-89`.
- `submitForReview` — `src/capabilities/localisation/communitytranslationcontribution.ts:97-113`.
- `approveForMerge` — `src/capabilities/localisation/communitytranslationcontribution.ts:120-143`.
- `rejectTranslation` — `src/capabilities/localisation/communitytranslationcontribution.ts:148-163`.
- `publishTranslation` — `src/capabilities/localisation/communitytranslationcontribution.ts:170-204`.
- `getLifecycleStep` — `src/capabilities/localisation/communitytranslationcontribution.ts:209-217`.
- `validatePreservation` — `src/capabilities/localisation/communitytranslationcontribution.ts:261-294`.
- `validateProposal` — `src/capabilities/localisation/communitytranslationcontribution.ts:299-301`.
- `validatePublication` — `src/capabilities/localisation/communitytranslationcontribution.ts:306-307`.
- `communitytranslationcontributionlifecycle` conformance assertion —
  `tests/conformance/localisation/communitytranslationcontribution.conformance.test.ts:64-129`.
- `communitytranslationcontributionpermissions` conformance assertion —
  `tests/conformance/localisation/communitytranslationcontribution.conformance.test.ts:131-201`.
- `publication refuses merged translations without approved review` conformance assertion —
  `tests/conformance/localisation/communitytranslationcontribution.conformance.test.ts:5-20`.
- `publication retains the approved review status it checked` conformance assertion —
  `tests/conformance/localisation/communitytranslationcontribution.conformance.test.ts:22-36`.
- `communitytranslationcontributionvalidation` conformance assertion —
  `tests/conformance/localisation/communitytranslationcontribution.conformance.test.ts:239-289`.

### Observed trace

The module models an in-memory translation lifecycle. The union type `TranslationState`
(`proposal | review | merge | publication`) records the lifecycle phase; the optional
field `reviewStatus` (`pending | approved | rejected`) records the review outcome
independently of that phase. A translation begins via `proposeTranslation`, which
returns a record in the `proposal` state. `submitForReview` requires the `proposal`
state and returns a new record in `review` state with `reviewStatus: 'pending'`.
`approveForMerge` requires the `review` state and an `approved` `reviewStatus`, then
returns a new record in `merge` state and sets `mergedAt`. `rejectTranslation` requires
the `review` state and changes only `reviewStatus` to `'rejected'` while keeping the
state in `review`. `publishTranslation` requires the `merge` state and an `approved`
`reviewStatus`, validates placeholder and link preservation through `validatePreservation`,
and returns a new record in `publication` state with `publishedAt`.

### Guards and observable results

Each failed transition returns `success: false` and an error. Submission requires
a proposal. Rejection requires review and leaves the translation in review with
`reviewStatus` set to `rejected`. Merge requires review and approved status.
Publication requires merge, approved status and valid tokens. The model does
not supply a transition that grants approval.

In the publication test at lines 22–36, the getter returns `approved` on the
first read and `rejected` thereafter. The test checks that publication succeeds
and retains `approved`. It does not assert a getter call count. The source saves
the checked value and writes it after spreading the input record, so copying
the record cannot replace the decision with a later value.

`validatePreservation` checks the first occurrence of each placeholder and
link token. Each side must be a string boundary or a character outside the
ASCII letters and digits. A missing token or an invalid boundary prevents
publication. The conformance tests exercise the lifecycle, refusal of
unapproved publication, preservation and retention of the checked status.
The precise first-occurrence rule follows from the implementation. Neither
the model nor these tests establish retries, cancellation or compensation.

### Unsupported claims

Persistence, concurrency, deployment, UI behaviour, and any listener/browser/journey
interactions are unknown for this trace. The source and cited conformance assertions do
not establish those behaviours.

## UIF-1729 — Trace localised static content fallback and audit outcomes

Trace `anqr-localisedstaticcontent-locale-page-fallback-v1` describes
[the in-memory model](../../src/capabilities/localisation/localisedstaticcontent.ts)
and its [conformance tests](../../tests/conformance/localisation/localisedstaticcontent.conformance.test.ts)
at `cb76a5b8f21f57699885e403a85d3ae5e05f3fd6`.

### Source observations

- `createStaticContentState` trims the source locale, rejects blank input and
  ensures the source entry exists (175–189). If a supplied state lacks that
  entry, `getPage` returns `ERR_SOURCE_LOCALE_MISSING` for valid inputs (334–349).
- `addLocale` returns the original state for the source locale or another
  existing locale before calling the audit function (261–274).
- When `addLocale`, `addPageToLocale` or `removeLocale` calls an audit function,
  only an exact `true` permits the change. Other returns preserve the input
  record. An exception becomes `Error(ERR_INVALID_AUDIT)` (261–332, 585–613).
- For a known locale, `getPage` and `reportMissingPage` return a local page
  without a gap when present. A missing local page falls back to the source
  page with a gap. If both lack the page, the result is `ERR_PAGE_NOT_FOUND`.
  An unknown locale produces `ERR_LOCALE_NOT_FOUND`. `renderPage` reports
  the locale actually served (334–410, 461–489).
- `resolveInternalLinks` refuses unresolved primary or related internal
  links with `ERR_INTERNAL_LINK_UNRESOLVED` (413–459). `removeLocale` throws
  before audit on an attempt to remove the source locale (585–613).

### Conformance evidence

- `localisedstaticcontenterrormodel` (77–141) checks the fallback page, gap
  fields, served locale, missing page, unknown locale and nonempty fields.
- `localisedstaticcontentstatemodel` (143–196) checks new records and preserved
  inputs when adding content. It expects source locale removal to throw.
- `localisedstaticcontentvalidation` (278–322) finds zero missing pages in a
  constructed complete state and verifies refusal of a broken internal link.

The audit outcomes above come from source inspection. These observations
do not establish persistence, real content, translation submission, browser
behavior, retries, cancellation, concurrency or deployment.

## UIF-1766 — Document HTTP delivery accounting in the state-machine ledger

**Trace ID:** `anqr-httpdeliveryaccounting-v1`. This is a
documentation-defined stable identifier for this trace at pinned revision
`b49aac313aefe4de7708e268d25298bc3406e4f5`; it is not a runtime identifier
or a claim about stability in other revisions.

### Exact source and test references

- `processDeliveryRequest` — `src/capabilities/distribution/httpapidelivery.ts:250-264`.
- `auditRequest` — `src/capabilities/distribution/httpapidelivery.ts:153-159`.
- `deliverPayload` — `src/capabilities/distribution/httpapidelivery.ts:173-211`.
- `checkContractAlignment` — `src/capabilities/distribution/httpapidelivery.ts:163-169`.
- `validatePayload` — `src/capabilities/distribution/httpapidelivery.ts:90-149`.
- `httpapideliveryauditmodel`, `httpapideliverycontracts`,
  `httpapideliveryreadinessmodel` and
  `HTTP finite measurement guard keeps rejected request audit semantics` —
  `tests/conformance/distribution/httpapidelivery.conformance.test.ts:5-28`,
  `tests/conformance/distribution/httpapidelivery.conformance.test.ts:46-63`,
  `tests/conformance/distribution/httpapidelivery.conformance.test.ts:121-135`.

### Observed trace

`processDeliveryRequest` calls `auditRequest` first (source order), which
returns a new state with `requestCount` incremented by one and no payload
retained; the counter increment therefore precedes the contract check and
payload validation in `deliverPayload`. A refusal — contract misalignment
(`CONTRACT_DRIFT`) or a payload validation error (`CLIENT_ERROR`) — returns
a failed response while `newState` still records the audited request count.
The path to successful delivery requires aligned contract and a valid payload,
then returns a success response with an artefact. `auditRequest` returns
updated in-memory state and does not emit a separate audit record. The
rejection case `HTTP finite measurement guard keeps rejected request audit
semantics` cites the observed refusal count (`newState.requestCount` is `1`
for a refused response). The finite-measurement validation cases call
`validatePayload` directly and supply no evidence about counter timing.

## UIF-1769 — Scan-safety validation and audit decisions

**Trace ID:** `anqr-scansafetyvalidation-audit-v1`. Pinned revision `483498a89743ce0636cd4c13f27fb0e3058c7471` (develop); not a runtime identifier.

### Source and test references

- In-memory validation: `validateScannedArtifact` in `src/capabilities/analysis/scansafetyvalidation.ts` (lines 231–299).
- Audit injection: `validateWithAudit(artifact, audit)` in `src/capabilities/analysis/scansafetyvalidation.ts` (lines 305–350); the injected `audit` callback is invoked after base validation succeeds.
- Checked-in tests exercising core behavior: `tests/conformance/analysis/scansafetyvalidation.conformance.test.ts` (contracts lines 5–39, errormodel 41–81, proof 83–111, UI semantics 113–169, surface validation 171–237).

### Observed trace

`validateScannedArtifact` runs first: it decodes via `_executeDecode`, then evaluates `quiet_zone`/`contrast` with `_evaluateMeasurement`. On success it returns `{success:true, validity:'valid', recoveredData:decoded, confidence:_deriveConfidence}`. On first failing measurement it returns `{success:false, validity:'invalid', error:ValidationError, diagnostics}` with `passed:false`.

`validateWithAudit` wraps this: it takes the base result from `validateScannedArtifact` and calls the injected `audit(artifact) => AuditOutcome`. The audit **runs after** base validation passes. Outcomes:
- `audit` returns `{ allow: true }` → audit allows; result = base result unchanged (**allowed**).
- `audit` returns `{ allow: false, reason: string }` → audit denies; result = invalid with the denial reason (**denied**).
- `audit` throws → caught as exception; result = invalid with observed `audit raised an exception` (**exception**).

Tests cover the allowed path (good data → audit passes) and denied path (bad data + audit rejects). Behavior inferred from source but not yet tested: retry/cancel/persistence/UI effects, and whether the audit mutates the input record.

### Unsupported claims

Persistence, concurrency, deployment, browser/journey interaction, and the audit function's side effects are unknown. The audit contract is defined in `validateWithAudit` (lines 305–350) and is asserted only via conformance tests.

## UIF-1773 — Trace ANQR shareable representation serialization and parsing

**Trace ID:** `anqr-shareablerepresentation-serialization-v1`. This is a
documentation-defined stable identifier for this trace at current develop;
it is not a runtime identifier.

### Exact source and test references

- `toShareableArtefact` — `src/capabilities/distribution/shareablerepresentation.ts:141-147`.
- `serializeShareRepresentation` — `src/capabilities/distribution/shareablerepresentation.ts:155-157`.
- `isShareableArtefact`, `isOptionGroup` and `isRecord` — `src/capabilities/distribution/shareablerepresentation.ts:162-188`.
- `parseShareRepresentation` — `src/capabilities/distribution/shareablerepresentation.ts:194-218`.
- `roundTripShareRepresentation` — `src/capabilities/distribution/shareablerepresentation.ts:226-233`.
- Default artefact constants — `src/capabilities/distribution/shareablerepresentation.ts:55-62`.
- Conformance tests: `shareablerepresentationerrormodel`,
  `shareablerepresentationstatemodel`, `shareablerepresentationvalidation`,
  `share boundaries discard top-level producer metadata`,
  `artefact creation retains all producer references until sharing`,
  `share parser rejects malformed option groups and object fields`,
  `share parser does not expose malformed input in errors` —
  `tests/conformance/distribution/shareablerepresentation.conformance.test.ts:46-278`.

### Observed trace

`toShareableArtefact` projects an `Artefact` down to a
`ShareableArtefact` with only `payload`, `options` and `embedOptions`;
identity, session and account are discarded. `serializeShareRepresentation`
serializes that projection with `JSON.stringify`. Successful
`parseShareRepresentation` accepts valid JSON conforming to the
`ShareableArtefact` schema and returns the parsed artefact with the same
three fields; malformed input yields `PARSE_FAILED`, a valid JSON with an
invalid structure yields `INVALID_STRUCTURE`, and both failures return
`defaultArtefact: DEFAULT_SHAREABLE_ARTEFACT` (payload
`default-share-payload`, no option groups, empty embed options). The
convenience wrapper `roundTripShareRepresentation` throws when parsing
fails.

Conformance assertions (tests) pin the error codes, default artefact
equality and non-echoing of malformed input; the source defines the exact
messages, the default artefact constant and the projection/parse rules.

### Unsupported claims

Persistence, concurrency, deployment, transport, retries, cancellation,
compensation and UI behaviour are unknown for this trace; the source and the
cited conformance assertions do not establish those behaviours.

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
