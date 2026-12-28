# Documentation map

This map is the current navigation surface for the selected ANQR source. It
describes the repository's present interfaces and limits. Read the linked
document itself for its full contract.

## Start here

| Need | Current source |
| --- | --- |
| Repository scope and supported checks | [README](../README.md), [toolchain](toolchain.md) |
| Agent instructions and execution boundaries | [AGENTS.md](../AGENTS.md), [agent capability routing](agent-capabilities.md), [agents/index.md](agents/index.md) |
| Selected source and rights boundary | [source selection](source-selection.md) |
| Artifact producer interface | [artifact package guide](../packages/artefact/README.md) |
| Capability modules and tests | [capability index](reference/capability-index.md) |
| Consumer interface models | [reference directory](reference/) |
| Offline reputation assessment | [assessment contract](contracts/reputation-assessment.md) |
| HTTP and MCP capability model | [delivery models](reference/delivery-models.md) |

## Current boundaries

ANQR supplies TypeScript capability modules, an in-process artifact package and
conformance tests. It does not provide a deployed application, a listener, a
product CLI, browser or camera journeys, or a publication workflow. Source checks
establish only their recorded source scope. Provider access, product acceptance,
rights and publication remain separate decisions with their existing owners.

Documentation changes must retain these boundaries, link to the source contract
rather than reproduce it, and update this map when a current entry point changes.
Revision-bound historical evidence is retained once in the
[archive](archive/README.md).

## UIF-1708 inventory snapshot

The immediately preceding documentation inventory for accepted source
`6c234abbba955aaa77602b06041f4c829bd77ebd`, tree
`3bfb7a7cad55a7ff65ebe0a79c43262db99b5301`, remains available in the
[UIF-1708 inventory archive](archive/uif-1708-inventory-2026-12.md). It retains
the 160-path enumeration, inspected document blobs, and prior-snapshot boundary
from the map that was current before this navigation/archiving revision. The
[capability index](reference/capability-index.md) remains the active source entry
point, including its offline URL-inspection row. This archival link does not
assert that the later documentation layout has the earlier snapshot's totals.

## Active obligations

The following existing issue-bound constraints remain applicable until their
responsible owner replaces or closes them through native Linear. They are kept
here as current operating constraints, not as retrospective evidence.

| Scope | Existing record | Current constraint |
| --- | --- | --- |
| Source selection and broader product acceptance | [UIF-215](https://linear.app/maldous/issue/UIF-215), [UIF-205](https://linear.app/maldous/issue/UIF-205) | Do not extend this repository's selected source into a whole-product selection or acceptance claim. |
| Reputation assessment | [UIF-209](https://linear.app/maldous/issue/UIF-209), [UIF-210](https://linear.app/maldous/issue/UIF-210) | Keep the offline contract separate from any provider, network or safety assertion. |
| Presentation and publication | [UIF-262](https://linear.app/maldous/issue/UIF-262), [UIF-270](https://linear.app/maldous/issue/UIF-270) | Do not infer a browser journey, release readiness, provider binding or publisher authority from repository source. |
| Retained source custody | [UIF-250](https://linear.app/maldous/issue/UIF-250) | Do not reconstruct, substitute or retransmit withheld material. |

Reconcile the current issue state, owner and acceptance before dependent work.
