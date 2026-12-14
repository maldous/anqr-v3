# Documentation map

This map is the current navigation surface for the selected ANQR source. It
describes the repository's present interfaces and limits. Read the linked
document itself for its full contract.

## Start here

| Need | Current source |
| --- | --- |
| Repository scope and supported checks | [README](../README.md), [toolchain](toolchain.md) |
| Agent instructions and execution boundaries | [AGENTS.md](../AGENTS.md), [agent capability routing](agent-capabilities.md) |
| Selected source and rights boundary | [source selection](source-selection.md) |
| Artifact producer interface | [artifact package guide](../packages/artefact/README.md) |
| Capability modules and tests | [capability index](reference/capability-index.md) |
| Consumer interface models | [reference directory](reference/) |
| Offline reputation assessment | [assessment contract](contracts/reputation-assessment.md) |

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
