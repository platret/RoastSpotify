"use client";

import { useMemo } from "react";
import { motion } from "motion/react";
import { parseArtists } from "@/lib/roast-engine";

const PRESETS: { label: string; emoji: string; artists: string }[] = [
  { label: "The Basic", emoji: "🧴", artists: "Taylor Swift, Drake, The Weeknd, Harry Styles" },
  { label: "The Snob", emoji: "🤓", artists: "MF DOOM, Aphex Twin, Bill Evans, Earl Sweatshirt" },
  { label: "The Sad One", emoji: "🖤", artists: "Phoebe Bridgers, Bon Iver, Sufjan Stevens, Frank Ocean" },
  { label: "The Gym Bro", emoji: "💪", artists: "Metallica, Travis Scott, Pantera, Drake" },
  { label: "Chronically Online", emoji: "📱", artists: "100 gecs, Charli XCX, PinkPantheress, Chappell Roan" },
];

type Props = {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
};

export function ArtistInput({ value, onChange, onSubmit, disabled }: Props) {
  const chips = useMemo(() => parseArtists(value), [value]);
  const tooMany = chips.length >= 12;

  const removeChip = (name: string) => {
    const next = chips.filter((c) => c !== name).join("\n");
    onChange(next);
  };

  return (
    <div className="w-full">
      {/* Preset shortcuts */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="kicker text-ash mr-1">No idea? try</span>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => onChange(p.artists)}
            className="btn-ghost rounded-full px-3 py-1.5"
          >
            <span className="mr-1">{p.emoji}</span>
            {p.label}
          </button>
        ))}
      </div>

      <div className="noise-card rounded-2xl p-2 shadow-2xl">
        <label htmlFor="artists" className="sr-only">
          Your top artists
        </label>
        <textarea
          id="artists"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") onSubmit();
          }}
          placeholder={"Paste your top artists…\nDrake, Taylor Swift, Tame Impala\n(one per line or comma-separated)"}
          rows={4}
          spellCheck={false}
          className="w-full resize-none bg-transparent px-4 py-3 font-mono text-base leading-relaxed text-paper outline-none placeholder:text-smoke"
        />

        {chips.length > 0 && (
          <div className="flex flex-wrap gap-2 px-4 pb-3 pt-1">
            {chips.map((c) => (
              <motion.button
                key={c}
                layout
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                type="button"
                onClick={() => removeChip(c)}
                className="hairline-fire group flex items-center gap-1.5 rounded-full bg-fire/10 px-3 py-1 text-sm text-ember transition hover:bg-fire/20"
                title="Remove"
              >
                {c}
                <span className="text-fire/60 transition group-hover:text-fire">✕</span>
              </motion.button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
        <p className="kicker text-smoke">
          {chips.length === 0
            ? "Add at least one artist"
            : `${chips.length} artist${chips.length > 1 ? "s" : ""} on the chopping block${tooMany ? " (max 12)" : ""}`}
        </p>
        <button
          type="button"
          onClick={onSubmit}
          disabled={disabled || chips.length === 0}
          className="btn-fire group w-full rounded-full px-9 py-4 text-xl tracking-wide sm:w-auto"
        >
          Roast me
          <span className="ml-2 inline-block transition-transform group-hover:translate-x-1 group-hover:rotate-12">
            🔥
          </span>
        </button>
      </div>
    </div>
  );
}
