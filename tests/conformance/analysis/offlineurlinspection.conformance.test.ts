import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_SUBJECT_CODE_UNITS,
  OFFLINE_URL_INSPECTION_PROFILE,
  inspectOfflineUrl,
} from "../../../src/capabilities/analysis/offlineurlinspection.ts";

const at = { evaluatedAt: 1000 } as const;
const fixture = {
  kind: "synthetic-reputation-v1" as const,
  id: "synthetic-reputation-v1", revision: "fixture-r1", digest: "fixture-digest",
  validFrom: 0, expiresAt: 2000, maxAgeMs: 2000,
  indicators: [
    { keyType: "exact_url" as const, value: "https://malicious.anqr-vector.test/a", reputation: "malicious" as const, evidenceId: "fixture-malicious", observedAt: 0, expiresAt: 2000 },
    { keyType: "exact_host" as const, value: "suspicious.anqr-vector.test", reputation: "suspicious" as const, evidenceId: "fixture-suspicious-host", observedAt: 0, expiresAt: 2000 },
  ],
};

type FixtureVerdict = "malicious" | "suspicious" | "scoped_assessed" | "unknown" | "unavailable";

// Test-only fixture adapter. Production inspection has no corpus input surface.
function fixtureVerdict(subject: string, evaluatedAt: number, snapshot = fixture): { verdict: FixtureVerdict; scope: "exact_url" | "exact_host" } {
  const baseline = inspectOfflineUrl(subject, { evaluatedAt });
  assert.equal(baseline.reason, "no_reputation_source_selected");
  const url = new URL(subject); url.hash = "";
  if (evaluatedAt < snapshot.validFrom || evaluatedAt >= snapshot.expiresAt || snapshot.maxAgeMs <= 0) {
    return { verdict: "unavailable", scope: "exact_url" };
  }
  const matches = snapshot.indicators.filter((indicator) =>
    indicator.keyType === "exact_url" ? indicator.value === url.href : indicator.value === url.hostname);
  if (matches.some((indicator) => indicator.observedAt > evaluatedAt || evaluatedAt >= Math.min(indicator.expiresAt, indicator.observedAt + snapshot.maxAgeMs))) {
    return { verdict: "unknown", scope: "exact_url" };
  }
  const kinds = new Set(matches.map((indicator) => indicator.reputation));
  const scope = matches.some((indicator) => indicator.keyType === "exact_url") ? "exact_url" : "exact_host";
  if (kinds.size > 1) return { verdict: "unknown", scope };
  return { verdict: kinds.size === 0 ? "scoped_assessed" : [...kinds][0]!, scope };
}

test("offline URL inspection remains local, unknown, and non-echoing", () => {
  const payload = "https://example.test/a?secret=not-for-evidence#ignored";
  const result = inspectOfflineUrl(payload, at);
  assert.deepEqual(result, {
    applicability: "applicable",
    reputation: "unknown",
    reason: "no_reputation_source_selected",
    profile: OFFLINE_URL_INSPECTION_PROFILE,
    evaluatedAt: 1000,
    scope: "exact_url",
    coverage: "none",
    source: null,
    evidenceIds: [],
    synthetic: false,
    observations: ["destination_not_observed"],
    limitations: ["destination_not_observed", "no_reputation_source_selected"],
  });
  assert.equal(JSON.stringify(result).includes("secret"), false);
});

test("offline URL inspection refuses bounded malformed and credential-bearing input", () => {
  for (const subject of [undefined, "", " https://example.test", "https://exa mple.test", "https://x\u0000.test", "https://\ud800.test"]) {
    assert.equal(inspectOfflineUrl(subject, at).applicability, "refused");
  }
  assert.equal(inspectOfflineUrl(`${"x".repeat(MAX_SUBJECT_CODE_UNITS + 1)}\ud800`, at).reason, "input_too_large");
  assert.equal(
    inspectOfflineUrl(`https://example.test/${"a".repeat(MAX_SUBJECT_CODE_UNITS - "https://example.test/".length)}`, at).reason,
    "no_reputation_source_selected",
  );
  assert.equal(inspectOfflineUrl("https://user:password@example.test/a", at).reason, "credentials_in_url");
  assert.equal(inspectOfflineUrl("https://[bad", at).reason, "invalid_url");
  assert.equal(inspectOfflineUrl("https://example.test", { evaluatedAt: Number.NaN }).reason, "invalid_evaluation_time");
});

test("offline URL inspection does not guess schemes or mine non-URL payloads", () => {
  for (const subject of ["example.test", "/a", "javascript:alert(1)", "file:///tmp/a", "WIFI:T:WPA;S:network;P:secret;;"]) {
    const result = inspectOfflineUrl(subject, at);
    assert.equal(result.applicability, "not_applicable");
    assert.equal(result.reputation, "unknown");
    assert.equal(result.reason, "not_applicable_to_profile");
  }
});

test("offline URL inspection recognizes local scope without DNS", () => {
  for (const [subject, observations] of [
    ["http://127.0.0.1/a", ["http_transport", "ip_literal_host", "destination_not_observed"]],
    ["https://192.168.1.1/a", ["ip_literal_host", "destination_not_observed"]],
    ["https://[::1]/a", ["ip_literal_host", "destination_not_observed"]],
    ["https://[fe90::1]/a", ["ip_literal_host", "destination_not_observed"]],
    ["https://[::ffff:127.0.0.1]/a", ["ip_literal_host", "destination_not_observed"]],
    ["https://metadata.google.internal/a", ["destination_not_observed"]],
    ["https://service.localhost/a", ["destination_not_observed"]],
  ] as const) {
    const result = inspectOfflineUrl(subject, at);
    assert.equal(result.applicability, "applicable");
    assert.equal(result.reputation, "unknown");
    assert.equal(result.reason, "outside_public_reputation_scope");
    assert.deepEqual(result.observations, observations);
  }
});

test("offline URL inspection exposes only descriptive local observations", () => {
  const http = inspectOfflineUrl("http://127.0.0.2/a", at);
  assert.equal(http.reason, "outside_public_reputation_scope");
  const idn = inspectOfflineUrl("https://bücher.example/a", at);
  assert.equal(idn.reason, "no_reputation_source_selected");
  if (idn.applicability === "applicable") assert.ok(idn.observations.includes("internationalized_host"));
  const publicIp = inspectOfflineUrl("https://8.8.8.8/a", at);
  if (publicIp.applicability === "applicable") assert.ok(publicIp.observations.includes("ip_literal_host"));
});

test("test-only synthetic fixtures enforce exact URL and host keys with freshness", () => {
  const malicious = fixtureVerdict("https://malicious.anqr-vector.test/a#fragment", 1000);
  assert.equal(malicious.verdict, "malicious");
  assert.equal(malicious.scope, "exact_url");
  const distinctQuery = fixtureVerdict("https://malicious.anqr-vector.test/a?different=1", 1000);
  assert.equal(distinctQuery.verdict, "scoped_assessed");
  const explicitNoMatch = fixtureVerdict("https://no-match.anqr-vector.test/a", 1000);
  assert.equal(explicitNoMatch.verdict, "scoped_assessed");
  const host = fixtureVerdict("https://suspicious.anqr-vector.test/other", 1000);
  assert.equal(host.verdict, "suspicious");
  assert.equal(host.scope, "exact_host");
  const stale = fixtureVerdict("https://malicious.anqr-vector.test/a", 2000);
  assert.equal(stale.verdict, "unavailable");
  const staleRecord = { ...fixture, indicators: [{ ...fixture.indicators[0], expiresAt: 1000 }] };
  const old = fixtureVerdict("https://malicious.anqr-vector.test/a", 1000, staleRecord);
  assert.equal(old.verdict, "unknown");
});
