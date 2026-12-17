/**
 * Interactive-card payload engine (design §2.1/§2.3).
 *
 * One engine, multiple "plays": /sorry is the first skin. Later skins
 * (proposal, birthday surprise, Eid gift reveal) reuse the same
 * encode/decode/clamp machinery with a different `k` kind and copy set.
 *
 * Payloads travel inside the share link itself (?d= Base64URL JSON),
 * mirroring encodeVideoSharePayload in video-templates.ts. No backend,
 * no storage. Base64 is NOT encryption — anyone holding the link can
 * read it; the creator UI says so.
 */

export type InteractiveKind = "sorry";

export type SorryThemeId = "classic" | "cute" | "funny" | "romantic" | "midnight" | "bestie";

export const SORRY_THEME_IDS: SorryThemeId[] = [
  "classic",
  "cute",
  "funny",
  "romantic",
  "midnight",
  "bestie",
];

export type SorryPayload = {
  v: 1;
  k: InteractiveKind;
  /** Receiver name, ≤30 chars. */
  to: string;
  /** Sender name, ≤30 chars. */
  from: string;
  /** Apology message, ≤220 chars. */
  m: string;
  /** Accept/thanks message, ≤160 chars. */
  a: string;
  t: SorryThemeId;
};

export const SORRY_LIMITS = { name: 30, message: 220, accept: 160 } as const;

export function createSorryIdentifier(): string {
  const bytes = new Uint8Array(18);
  crypto.getRandomValues(bytes);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/** Hard cap on the encoded string so crafted links can't stuff the URL. */
const MAX_ENCODED_LENGTH = 1200;

function clampText(value: unknown, max: number): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

export function clampSorryPayload(input: Partial<SorryPayload>): SorryPayload {
  return {
    v: 1,
    k: "sorry",
    to: clampText(input.to, SORRY_LIMITS.name),
    from: clampText(input.from, SORRY_LIMITS.name),
    m: clampText(input.m, SORRY_LIMITS.message),
    a: clampText(input.a, SORRY_LIMITS.accept),
    t: SORRY_THEME_IDS.includes(input.t as SorryThemeId)
      ? (input.t as SorryThemeId)
      : "classic",
  };
}

export function encodeSorryPayload(payload: SorryPayload): string {
  const json = JSON.stringify(clampSorryPayload(payload));
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/**
 * Strict decode: returns null for anything malformed so the receiver can
 * show a friendly fallback. Every field is clamped/whitelisted — crafted
 * links cannot inject markup (React text rendering only) or oversized text.
 */
export function decodeSorryPayload(encoded: string): SorryPayload | null {
  try {
    if (!encoded || encoded.length > MAX_ENCODED_LENGTH) return null;
    if (!/^[A-Za-z0-9_-]+$/.test(encoded)) return null;
    const padded = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + "=".repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Partial<SorryPayload>;
    if (!parsed || typeof parsed !== "object") return null;
    if (parsed.v !== 1 || parsed.k !== "sorry") return null;
    const payload = clampSorryPayload(parsed);
    // A sorry card with no message at all is a broken link, not a card.
    if (!payload.m.trim()) return null;
    return payload;
  } catch {
    return null;
  }
}

/** Sample payload for /sorry/view/?demo=1 (marketing recording, design §2.8). */
export const SORRY_DEMO_PAYLOAD: SorryPayload = {
  v: 1,
  k: "sorry",
  to: "Ayesha",
  from: "Ali",
  m: "I know I messed up, and I'm really sorry. You mean more to me than my ego. Please forgive me? 🥺",
  a: "Yay! Thank you for forgiving me. I promise to make it up to you — chai is on me ☕",
  t: "cute",
};
