"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArtistInput } from "./ArtistInput";
import { RoastReveal } from "./RoastReveal";
import { encodeArtists, parseArtists, roast, type RoastResult } from "@/lib/roast-engine";

type Phase = "idle" | "cooking" | "done";

const COOKING_LINES = [
  "Preheating the oven…",
  "Consulting the algorithm…",
  "Sharpening the knives…",
  "Reviewing the evidence…",
  "Warming up the burns…",
  "This is going to hurt…",
];

export function RoastExperience({ initialArtists = "" }: { initialArtists?: string }) {
  const reduce = useReducedMotion();
  const [value, setValue] = useState(initialArtists);
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<RoastResult | null>(null);
  const [shareUrl, setShareUrl] = useState("");
  const [lineIdx, setLineIdx] = useState(0);
  const resultRef = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const run = useCallback(
    (raw: string) => {
      const names = parseArtists(raw);
      if (names.length === 0) return;

      const url =
        typeof window !== "undefined"
          ? `${window.location.origin}${window.location.pathname}?a=${encodeArtists(names)}`
          : "";
      setShareUrl(url);
      if (typeof window !== "undefined") {
        window.history.replaceState(null, "", `?a=${encodeArtists(names)}`);
      }

      setPhase("cooking");
      setLineIdx(0);

      const reveal = () => {
        setResult(roast(raw));
        setPhase("done");
        timers.current.push(
          setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60),
        );
      };

      if (reduce) {
        reveal();
        return;
      }
      // rotate the cooking lines, then reveal
      [1, 2].forEach((i) => timers.current.push(setTimeout(() => setLineIdx(i), i * 520)));
      timers.current.push(setTimeout(reveal, 1680));
    },
    [reduce],
  );

  // Auto-roast when arriving via a shared ?a= link.
  useEffect(() => {
    if (!initialArtists || parseArtists(initialArtists).length === 0) return;
    const frame = requestAnimationFrame(() => run(initialArtists));
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const reset = () => {
    timers.current.forEach(clearTimeout);
    setPhase("idle");
    setResult(null);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", window.location.pathname);
    }
    timers.current.push(
      setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 40),
    );
  };

  return (
    <div className="relative">
      <AnimatePresence mode="wait">
        {phase === "idle" && (
          <motion.div
            key="input"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <ArtistInput value={value} onChange={setValue} onSubmit={() => run(value)} />
          </motion.div>
        )}

        {phase === "cooking" && (
          <motion.div
            key="cooking"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex min-h-[40vh] flex-col items-center justify-center text-center"
          >
            <motion.div
              className="text-7xl sm:text-8xl"
              animate={{ scale: [1, 1.18, 1], rotate: [-6, 6, -6] }}
              transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
            >
              🔥
            </motion.div>
            <AnimatePresence mode="wait">
              <motion.p
                key={lineIdx}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mt-6 font-serif text-2xl italic text-paper sm:text-3xl"
              >
                {COOKING_LINES[lineIdx % COOKING_LINES.length]}
              </motion.p>
            </AnimatePresence>
            <p className="kicker mt-4 text-smoke">Generating your verdict</p>
          </motion.div>
        )}

        {phase === "done" && result && (
          <motion.div key="done" ref={resultRef} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <RoastReveal result={result} onReset={reset} shareUrl={shareUrl} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
