"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { buildShareText, type RoastResult } from "@/lib/roast-engine";
import { ShareCard } from "./ShareCard";

const STAMPS = ["GUILTY", "BASIC", "CRINGE", "COOKED", "YIKES", "NO.", "WEAK", "SUS", "OUCH"];

function stampFor(name: string, i: number) {
  const idx = (name.length + i * 3) % STAMPS.length;
  return STAMPS[idx];
}

function useCountUp(target: number, ms = 1100, enabled = true) {
  const [n, setN] = useState(enabled ? 0 : target);
  useEffect(() => {
    if (!enabled) {
      setN(target);
      return;
    }
    let raf = 0;
    let start = 0;
    const step = (t: number) => {
      if (!start) start = t;
      const p = Math.min(1, (t - start) / ms);
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(eased * target));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms, enabled]);
  return n;
}

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 220, damping: 24 } },
};

export function RoastReveal({
  result,
  onReset,
  shareUrl,
}: {
  result: RoastResult;
  onReset: () => void;
  shareUrl: string;
}) {
  const reduce = useReducedMotion();
  const score = useCountUp(result.score, 1100, !reduce);
  const cardRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked — no-op */
    }
  };

  const handleCopy = () => copy(buildShareText(result, shareUrl));

  const handleShare = async () => {
    const text = buildShareText(result, shareUrl);
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "RoastSpotify", text, url: shareUrl });
        return;
      } catch {
        /* user dismissed */
      }
    }
    handleCopy();
  };

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setBusy(true);
    try {
      const { toPng } = await import("html-to-image");
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 1,
        width: 1080,
        height: 1350,
      });
      const link = document.createElement("a");
      link.download = `roastspotify-${result.score}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      /* capture failed — silent */
    } finally {
      setBusy(false);
    }
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="w-full">
      {/* Verdict header + score */}
      <motion.div variants={item} className="mb-10 grid gap-8 md:grid-cols-[1.1fr_1fr] md:items-end">
        <div>
          <p className="kicker text-fire flicker">● The verdict is in</p>
          <h2 className="display-xl mt-3 text-[clamp(2.6rem,8vw,5rem)] text-paper">
            You got
            <br />
            <span className="fire-gradient">absolutely cooked.</span>
          </h2>
        </div>

        <div className="noise-card rounded-3xl p-6">
          <div className="flex items-end justify-between">
            <div>
              <p className="kicker text-ash">Taste score</p>
              <div className="flex items-end gap-2">
                <span className="display-xl fire-gradient text-[clamp(4rem,14vw,7rem)] glow-fire">
                  {score}
                </span>
                <span className="display-xl mb-3 text-3xl text-smoke">/100</span>
              </div>
            </div>
            <span className="stamp -rotate-6 text-toxic text-sm md:text-base">
              {result.diagnosis}
            </span>
          </div>

          <div className="meter-track mt-4 h-3 w-full overflow-hidden rounded-full bg-ink-3">
            <motion.div
              className="h-full rounded-full"
              style={{ background: "linear-gradient(90deg,#ffb020,#ff4d1c,#e11d2a)" }}
              initial={{ width: 0 }}
              animate={{ width: `${result.score}%` }}
              transition={{ duration: reduce ? 0 : 1.1, ease: [0.2, 0.8, 0.2, 1] }}
            />
          </div>
          <p className="mt-3 font-serif text-lg italic leading-snug text-paper-dim">
            {result.scoreQuip}
          </p>
        </div>
      </motion.div>

      {/* Opener */}
      <motion.p
        variants={item}
        className="mb-8 max-w-3xl font-serif text-2xl italic leading-snug text-paper md:text-3xl"
      >
        “{result.opener}”
      </motion.p>

      {/* Per-artist jabs */}
      <div className="mb-12 grid gap-4">
        {result.artists.map((a, i) => (
          <motion.div
            key={`${a.name}-${i}`}
            variants={item}
            className="noise-card group relative overflow-hidden rounded-2xl p-5 pr-6 sm:p-6"
          >
            <div className="flex items-start gap-4 sm:gap-6">
              <span className="display-xl shrink-0 text-4xl text-smoke sm:text-5xl">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <h3 className="display-xl text-2xl text-paper sm:text-3xl">{a.name}</h3>
                  {!a.known && (
                    <span className="kicker rounded-full bg-toxic/10 px-2 py-0.5 text-toxic-dim">
                      who?
                    </span>
                  )}
                </div>
                <p className="mt-2 font-serif text-lg leading-snug text-paper-dim sm:text-xl">
                  {a.jab}
                </p>
              </div>
              <span
                className={`stamp hidden shrink-0 text-xs sm:block ${
                  i % 2 ? "text-toxic rotate-6" : "text-fire -rotate-6"
                }`}
              >
                {stampFor(a.name, i)}
              </span>
            </div>
            <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-fire/10 blur-2xl transition group-hover:bg-fire/20" />
          </motion.div>
        ))}
      </div>

      {/* Archetype */}
      <motion.div variants={item} className="mb-10 overflow-hidden rounded-3xl paper-card p-8 sm:p-10">
        <p className="kicker text-fire">Your listener archetype</p>
        <div className="mt-4 flex items-center gap-5">
          <span className="text-6xl sm:text-7xl">{result.archetype.emoji}</span>
          <h3 className="display-xl text-[clamp(1.8rem,5vw,3.2rem)] text-ink">
            {result.archetype.name}
          </h3>
        </div>
        <p className="mt-4 max-w-2xl font-serif text-xl italic leading-snug text-ink/80 sm:text-2xl">
          {result.archetype.verdict}
        </p>
        {result.clusterLabel && (
          <p className="kicker mt-5 text-smoke">Dominant lane — {result.clusterLabel}</p>
        )}
      </motion.div>

      {/* Closer */}
      <motion.p
        variants={item}
        className="mb-12 max-w-3xl border-l-2 border-fire pl-5 font-serif text-2xl leading-snug text-paper md:text-3xl"
      >
        {result.closer}
      </motion.p>

      {/* Actions */}
      <motion.div variants={item} className="flex flex-wrap items-center gap-3">
        <button onClick={handleShare} className="btn-fire rounded-full px-7 py-3.5 text-lg">
          Share the damage
          <span className="ml-2">📣</span>
        </button>
        <button onClick={handleDownload} disabled={busy} className="btn-ghost rounded-full px-5 py-3.5">
          {busy ? "Rendering…" : "Download card ↓"}
        </button>
        <button onClick={handleCopy} className="btn-ghost rounded-full px-5 py-3.5">
          {copied ? "Copied! ✓" : "Copy roast"}
        </button>
        <button onClick={onReset} className="btn-ghost rounded-full px-5 py-3.5">
          Roast again ↻
        </button>
      </motion.div>

      {/* offscreen capture target */}
      <div aria-hidden style={{ position: "fixed", left: -99999, top: 0, pointerEvents: "none" }}>
        <ShareCard ref={cardRef} result={result} />
      </div>
    </motion.div>
  );
}
