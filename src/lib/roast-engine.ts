// The roast engine — pure, deterministic, runs identically on server and client.
// Same input always yields the same verdict, so shared links and OG images match.
import {
  ARTISTS,
  CLUSTERS,
  OPENERS,
  CLOSERS,
  DIAGNOSES,
  SCORE_QUIPS,
  type Archetype,
} from "./roast-data";

export type RoastedArtist = {
  name: string;
  jab: string;
  known: boolean;
  cluster: string | null;
};

export type RoastResult = {
  input: string[];
  artists: RoastedArtist[];
  opener: string;
  closer: string;
  diagnosis: string;
  score: number;
  scoreQuip: string;
  archetype: Archetype;
  verdict: string;
  clusterLabel: string | null;
};

// --- normalization & hashing -------------------------------------------------

function norm(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // strip accents
    .replace(/&/g, "and")
    .replace(/\$/g, "s")
    .replace(/[^a-z0-9]/g, "");
}

// cyrb53 — fast, well-distributed string hash. Deterministic across engines.
function hash(str: string, seed = 0): number {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

// --- lookup tables -----------------------------------------------------------

const ARTIST_INDEX = new Map(ARTISTS.map((a) => [norm(a.name), a]));
const CLUSTER_BY_ID = new Map(CLUSTERS.map((c) => [c.id, c]));

// How "respectable" each lane reads. Drives the taste score.
const CLUSTER_WEIGHT: Record<string, number> = {
  pop: -2,
  "rap-main": -1,
  country: -1,
  latin: -1,
  kpop: -1,
  emo: 0,
  "classic-rock": 0,
  rnb: 0,
  indie: 1,
  metal: 1,
  edm: 1,
  hyperpop: 1,
  folk: 1,
  "rap-under": 2,
  "jazz-classical": 2,
};

const UNKNOWN_JABS = [
  "{name}? Bold of you to put that in writing.",
  "I couldn't find {name} in the database, which is somehow the most pretentious thing about you.",
  "{name} — either a genius nobody's heard of or someone you invented to seem deep.",
  "Ah, {name}: the 'you wouldn't know them' of your entire personality.",
  "{name} is so underground the algorithm filed a missing persons report.",
  "Listing {name} won't make you mysterious, but points for the effort.",
  "{name}? Sure. I'll nod along like that means something.",
  "Nobody has heard of {name}, including, I suspect, you next week.",
  "{name} — the audio equivalent of a personality you read about once.",
  "You put {name} here to look interesting. It is working on no one.",
];

const FALLBACK_ARCHETYPE: Archetype = {
  name: "The Untraceable",
  emoji: "👻",
  verdict:
    "Your taste is so off-grid the algorithm gave up — and so did we. Either a true original or an elaborate bluff.",
};

const FALLBACK_VERDICT =
  "Not one of these registered on the cultural radar. You're either a genuine original or running a very confident bluff — the jury is split.";

// --- parsing -----------------------------------------------------------------

export function parseArtists(input: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const rawLine of input.split(/[\n,]+/)) {
    const cleaned = rawLine
      .replace(/^\s*(\d+[.)]?|[-*•·])\s+/, "") // strip list markers: "1.", "2)", "-", "•"
      .replace(/\s+/g, " ")
      .trim();
    if (!cleaned) continue;
    const key = norm(cleaned);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
    if (out.length >= 12) break;
  }
  return out;
}

// --- scoring -----------------------------------------------------------------

function computeScore(artists: RoastedArtist[], seed: number): number {
  const known = artists.filter((a) => a.cluster);
  const weights = known.map((a) => CLUSTER_WEIGHT[a.cluster as string] ?? 0);
  const avgWeight = weights.length ? weights.reduce((s, w) => s + w, 0) / weights.length : 0;
  const distinctClusters = new Set(known.map((a) => a.cluster)).size;
  const unknownRatio = artists.length ? (artists.length - known.length) / artists.length : 0;

  let score = 48;
  score += avgWeight * 10;
  score += Math.max(0, distinctClusters - 1) * 4;
  score += unknownRatio * 15;
  score += (hash("score" + seed) % 21) - 10; // ±10 deterministic jitter

  return Math.max(1, Math.min(99, Math.round(score)));
}

function scoreQuipFor(score: number): string {
  const band = SCORE_QUIPS.find((q) => score >= q.min && score <= q.max);
  return band?.quip ?? SCORE_QUIPS[SCORE_QUIPS.length - 1].quip;
}

// --- main --------------------------------------------------------------------

export function roast(input: string): RoastResult {
  const names = parseArtists(input);
  const seed = hash(names.map(norm).join("|"));

  const artists: RoastedArtist[] = names.map((name, i) => {
    const entry = ARTIST_INDEX.get(norm(name));
    if (entry) {
      return {
        name,
        known: true,
        cluster: entry.cluster,
        jab: pick(entry.jabs, hash(name, seed + i)),
      };
    }
    return {
      name,
      known: false,
      cluster: null,
      jab: pick(UNKNOWN_JABS, hash(name, seed + i)).replaceAll("{name}", name),
    };
  });

  // Dominant cluster = most-represented known lane (ties broken by snob-weight).
  const counts = new Map<string, number>();
  for (const a of artists) {
    if (a.cluster) counts.set(a.cluster, (counts.get(a.cluster) ?? 0) + 1);
  }
  let dominant: string | null = null;
  let best = -Infinity;
  for (const [id, count] of counts) {
    const rank = count * 100 + (CLUSTER_WEIGHT[id] ?? 0);
    if (rank > best) {
      best = rank;
      dominant = id;
    }
  }

  const cluster = dominant ? CLUSTER_BY_ID.get(dominant) : undefined;
  const score = computeScore(artists, seed);

  return {
    input: names,
    artists,
    opener: pick(OPENERS, hash("opener", seed)),
    closer: pick(CLOSERS, hash("closer", seed)),
    diagnosis: pick(DIAGNOSES, hash("diagnosis", seed)),
    score,
    scoreQuip: scoreQuipFor(score),
    archetype: cluster?.archetype ?? FALLBACK_ARCHETYPE,
    verdict: cluster?.genreRoast ?? FALLBACK_VERDICT,
    clusterLabel: cluster?.label ?? null,
  };
}

// --- share helpers -----------------------------------------------------------

export function buildShareText(result: RoastResult, url?: string): string {
  const lines = [
    `🔥 My RoastSpotify verdict 🔥`,
    `Taste score: ${result.score}/100 — ${result.diagnosis}`,
    ``,
    ...result.artists.map((a) => `• ${a.name}: ${a.jab}`),
    ``,
    `${result.archetype.emoji} ${result.archetype.name}`,
    result.closer,
  ];
  if (url) lines.push(``, `Get cooked too → ${url}`);
  return lines.join("\n");
}

export function encodeArtists(names: string[]): string {
  return encodeURIComponent(names.join(","));
}

export function decodeArtists(param: string): string {
  try {
    return decodeURIComponent(param).replace(/,/g, "\n");
  } catch {
    return "";
  }
}
