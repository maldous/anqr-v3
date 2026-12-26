/**
 * The deliberately small offline-url-inspection-v1 capability.
 *
 * It accepts one caller-supplied subject and performs parsing only.  It has no
 * provider, corpus, cache, telemetry, DNS, redirect, or persistence boundary.
 */
export const OFFLINE_URL_INSPECTION_PROFILE = "offline-url-inspection-v1" as const;
export const EMPTY_PRODUCTION_SOURCE = "empty-production-v1" as const;
export const MAX_SUBJECT_CODE_UNITS = 8192 as const;

export type Applicability = "applicable" | "not_applicable" | "refused";
export type Reputation = "unknown" | "unavailable" | "malicious" | "suspicious" | "scoped_assessed";
export type RefusalReason =
  | "invalid_input"
  | "input_too_large"
  | "invalid_url"
  | "credentials_in_url"
  | "invalid_evaluation_time";
export type UnknownReason =
  | "not_applicable_to_profile"
  | "outside_public_reputation_scope"
  | "no_reputation_source_selected";
export type LocalObservation =
  | "http_transport"
  | "ip_literal_host"
  | "internationalized_host"
  | "destination_not_observed";
export type InspectionScope = "exact_url" | "none";
export type Coverage = "none" | "outside_public_reputation_scope";

export interface InspectionOptions {
  /** Explicit epoch milliseconds make this local evaluation reproducible. */
  readonly evaluatedAt: number;
}

export interface RefusedInspection {
  readonly applicability: "refused";
  readonly reason: RefusalReason;
  readonly profile: typeof OFFLINE_URL_INSPECTION_PROFILE;
  /** No payload, canonical URL, host, exception, or source evidence is echoed. */
  readonly reputation?: undefined;
}

export interface UnknownInspection {
  readonly applicability: "applicable" | "not_applicable";
  readonly reputation: "unknown";
  readonly reason: UnknownReason;
  readonly profile: typeof OFFLINE_URL_INSPECTION_PROFILE;
  readonly evaluatedAt: number;
  /** Safe enum labels describe declared matching scope without retaining a key. */
  readonly scope: InspectionScope;
  readonly coverage: Coverage;
  readonly source: null;
  readonly evidenceIds: readonly [];
  readonly synthetic: false;
  readonly observations: readonly LocalObservation[];
  readonly limitations: readonly ["destination_not_observed", "no_reputation_source_selected"]
    | readonly ["outside_public_reputation_scope"]
    | readonly ["not_applicable_to_profile"];
}

export type OfflineUrlInspection = RefusedInspection | UnknownInspection;

function refused(reason: RefusalReason): RefusedInspection {
  return { applicability: "refused", reason, profile: OFFLINE_URL_INSPECTION_PROFILE };
}

function hasUnpairedSurrogate(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = value.charCodeAt(index + 1);
      if (next < 0xdc00 || next > 0xdfff) return true;
      index += 1;
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      return true;
    }
  }
  return false;
}

function hasForbiddenCharacters(value: string): boolean {
  return /[\u0000-\u001f\u007f\s]/.test(value) || hasUnpairedSurrogate(value);
}

function nonApplicable(evaluatedAt: number): UnknownInspection {
  return {
    applicability: "not_applicable",
    reputation: "unknown",
    reason: "not_applicable_to_profile",
    profile: OFFLINE_URL_INSPECTION_PROFILE,
    evaluatedAt,
    scope: "none",
    coverage: "none",
    source: null,
    evidenceIds: [],
    synthetic: false,
    observations: [],
    limitations: ["not_applicable_to_profile"],
  };
}

function isIpv4Literal(host: string): boolean {
  const parts = host.split(".");
  return parts.length === 4 && parts.every((part) => /^(0|[1-9][0-9]{0,2})$/.test(part)
    && Number(part) <= 255);
}

function isNonPublicIpv4(host: string): boolean {
  if (!isIpv4Literal(host)) return false;
  const [a, b] = host.split(".").map(Number);
  return a === 0 || a === 10 || a === 127 || a >= 224
    || (a === 100 && b >= 64 && b <= 127)
    || (a === 169 && b === 254)
    || (a === 172 && b >= 16 && b <= 31)
    || (a === 192 && (b === 0 || b === 168))
    || (a === 198 && (b === 18 || b === 19));
}

function isIpv6Literal(host: string): boolean {
  return host.startsWith("[") && host.endsWith("]");
}

function isNonPublicIpv6(host: string): boolean {
  if (!isIpv6Literal(host)) return false;
  const value = host.slice(1, -1).toLowerCase();
  const first = value.split(":", 1)[0];
  const firstWord = /^[0-9a-f]{1,4}$/.test(first) ? Number.parseInt(first, 16) : -1;
  const linkLocal = firstWord >= 0xfe80 && firstWord <= 0xfebf;
  const mapped = value.startsWith("::ffff:") ? value.slice("::ffff:".length) : null;
  const mappedIpv4 = mapped === null ? null : isIpv4Literal(mapped) ? mapped : (() => {
    const words = mapped.split(":");
    if (words.length !== 2 || words.some((word) => !/^[0-9a-f]{1,4}$/.test(word))) return null;
    const left = Number.parseInt(words[0], 16), right = Number.parseInt(words[1], 16);
    return `${left >>> 8}.${left & 255}.${right >>> 8}.${right & 255}`;
  })();
  return value === "::1" || value === "::" || linkLocal
    || value.startsWith("fc") || value.startsWith("fd")
    || (mappedIpv4 !== null && isNonPublicIpv4(mappedIpv4));
}

function isLocalOrNonPublic(host: string): boolean {
  const lower = host.toLowerCase().replace(/\.$/, "");
  return lower === "localhost" || lower.endsWith(".localhost")
    || lower === "metadata" || lower === "metadata.google.internal"
    || isNonPublicIpv4(lower) || isNonPublicIpv6(host);
}

function observationsFor(url: URL, original: string): LocalObservation[] {
  const observations: LocalObservation[] = [];
  if (url.protocol === "http:") observations.push("http_transport");
  if (isIpv4Literal(url.hostname) || isIpv6Literal(url.hostname)) observations.push("ip_literal_host");
  const authority = original.slice(original.indexOf(":") + 1).split(/[/?#]/, 1)[0];
  if (url.hostname.startsWith("xn--") || /[^\u0000-\u007f]/.test(authority)) {
    observations.push("internationalized_host");
  }
  observations.push("destination_not_observed");
  return observations;
}

/** Keep the fragment-free exact key only inside this synchronous evaluation. */
function canonicalHttpSubject(subject: string): URL {
  const url = new URL(subject);
  url.hash = "";
  return url;
}

/**
 * Assess only the supplied string. The result intentionally excludes the
 * original subject and its derived match key so callers cannot accidentally
 * turn a result into durable URL telemetry.
 */
export function inspectOfflineUrl(
  subject: unknown,
  options: InspectionOptions,
): OfflineUrlInspection {
  if (!options || typeof options.evaluatedAt !== "number" || !Number.isFinite(options.evaluatedAt)) {
    return refused("invalid_evaluation_time");
  }
  if (typeof subject !== "string") return refused("invalid_input");
  if (subject.length > MAX_SUBJECT_CODE_UNITS) return refused("input_too_large");
  if (subject.length === 0 || hasForbiddenCharacters(subject)) return refused("invalid_input");

  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(subject)?.[1]?.toLowerCase();
  if (scheme !== "http" && scheme !== "https") return nonApplicable(options.evaluatedAt);

  let url: URL;
  try {
    url = canonicalHttpSubject(subject);
  } catch {
    return refused("invalid_url");
  }
  if ((url.protocol !== "http:" && url.protocol !== "https:") || url.hostname.length === 0) {
    return refused("invalid_url");
  }
  if (url.username.length > 0 || url.password.length > 0) return refused("credentials_in_url");
  if (isLocalOrNonPublic(url.hostname)) {
    return {
      applicability: "applicable",
      reputation: "unknown",
      reason: "outside_public_reputation_scope",
      profile: OFFLINE_URL_INSPECTION_PROFILE,
      evaluatedAt: options.evaluatedAt,
      scope: "exact_url",
      coverage: "outside_public_reputation_scope",
      source: null,
      evidenceIds: [],
      synthetic: false,
      observations: observationsFor(url, subject),
      limitations: ["outside_public_reputation_scope"],
    };
  }
  return {
    applicability: "applicable",
    reputation: "unknown",
    reason: "no_reputation_source_selected",
    profile: OFFLINE_URL_INSPECTION_PROFILE,
    evaluatedAt: options.evaluatedAt,
    scope: "exact_url",
    coverage: "none",
    source: null,
    evidenceIds: [],
    synthetic: false,
    observations: observationsFor(url, subject),
    limitations: ["destination_not_observed", "no_reputation_source_selected"],
  };
}
