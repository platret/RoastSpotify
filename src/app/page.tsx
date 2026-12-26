import type { Metadata } from "next";
import { RoastExperience } from "@/components/RoastExperience";
import { roast, parseArtists } from "@/lib/roast-engine";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://roast-spotify-eta.vercel.app";

type SearchParams = Promise<{ a?: string }>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const { a } = await searchParams;
  if (!a || parseArtists(a).length === 0) return {};

  const r = roast(a);
  const title = `I scored ${r.score}/100 — ${r.diagnosis} | RoastSpotify`;
  const description = `${r.archetype.emoji} ${r.archetype.name}. ${r.scoreQuip} Get your music taste cooked too.`;
  const ogUrl = `/api/og?a=${encodeURIComponent(a)}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/?a=${encodeURIComponent(a)}`,
      images: [{ url: ogUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [ogUrl] },
  };
}

const TICKER = [
  "ROAST MY SPOTIFY",
  "GET ABSOLUTELY COOKED",
  "PURE DOPAMINE",
  "ZERO MERCY",
  "211 ARTISTS LOADED",
  "YOUR TASTE IS ON TRIAL",
];

const STEPS = [
  { n: "01", t: "Paste your top artists", d: "Grab them from Spotify → your profile, or Wrapped. Comma or line separated. Up to 12." },
  { n: "02", t: "Hit roast", d: "The engine cross-examines every name, scores your taste, and assigns a listener archetype." },
  { n: "03", t: "Get cooked & share", d: "Screenshot the verdict, download the card, and inflict it on the group chat." },
];

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const { a } = await searchParams;
  const initialArtists = a ?? "";

  return (
    <main className="relative z-10">
      {/* Ticker */}
      <div className="overflow-hidden border-b border-fire/30 bg-fire py-2 text-ink">
        <div className="marquee gap-8 whitespace-nowrap">
          {[...TICKER, ...TICKER].map((t, i) => (
            <span key={i} className="kicker flex items-center gap-8 font-bold">
              {t} <span className="text-ink/50">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* Nav */}
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-5 py-6">
        {/* A full page load on purpose: a client-side Link would keep the current roast on screen. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight">
          <span className="text-2xl">🔥</span>
          <span>
            Roast<span className="fire-gradient">Spotify</span>
          </span>
        </a>
        <a
          href="https://github.com/platret/RoastSpotify"
          target="_blank"
          rel="noreferrer"
          className="btn-ghost rounded-full px-4 py-2"
        >
          Star on GitHub ★
        </a>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-5xl px-5 pb-10 pt-8 sm:pt-14">
        <div className="relative">
          <span className="stamp absolute -right-2 top-2 hidden rotate-12 text-fire text-sm md:block lg:-right-10">
            Brutally honest
          </span>
          <p className="kicker text-ember">AI-graded cruelty · no feelings survive</p>
          <h1 className="display-xl mt-4 text-[clamp(3rem,14vw,8.5rem)]">
            <span className="text-stroke">Roast my</span>
            <br />
            <span className="fire-gradient glow-fire">Spotify.</span>
          </h1>
          <p className="mt-6 max-w-2xl font-serif text-xl leading-relaxed text-paper-dim sm:text-2xl">
            Paste your top artists. Get absolutely cooked. A brutally funny verdict on your music
            taste in seconds —{" "}
            <span className="text-paper">pure dopamine, zero therapy.</span>
          </p>
        </div>

        {/* The experience */}
        <div className="mt-12">
          <RoastExperience initialArtists={initialArtists} />
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto mt-16 max-w-5xl px-5">
        <div className="hairline rounded-3xl p-8 sm:p-12">
          <p className="kicker text-fire">How the sausage gets burnt</p>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {STEPS.map((s) => (
              <div key={s.n} className="relative">
                <span className="display-xl text-5xl text-smoke">{s.n}</span>
                <h3 className="display-xl mt-3 text-xl text-paper">{s.t}</h3>
                <p className="mt-2 font-serif text-lg leading-snug text-paper-dim">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mx-auto mt-20 max-w-5xl px-5 pb-16">
        <div className="flex flex-col items-start justify-between gap-6 border-t border-paper/10 pt-8 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-2xl font-extrabold">
              Roast<span className="fire-gradient">Spotify</span>
            </p>
            <p className="mt-2 max-w-md font-serif text-sm italic text-smoke">
              A toy. Not affiliated with Spotify. It roasts the taste, never the person — go forth
              and clown your friends, kindly.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <a href="https://github.com/platret/RoastSpotify" target="_blank" rel="noreferrer" className="btn-ghost rounded-full px-4 py-2">
              GitHub
            </a>
            <span className="kicker text-smoke">Built with 🔥 by platret</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
