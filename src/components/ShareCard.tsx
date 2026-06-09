import { forwardRef } from "react";
import type { RoastResult } from "@/lib/roast-engine";

/**
 * Fixed 1080×1350 poster captured to PNG for sharing.
 * Rendered offscreen; styles are deliberately explicit so html-to-image
 * snapshots it faithfully regardless of the surrounding layout.
 */
export const ShareCard = forwardRef<HTMLDivElement, { result: RoastResult }>(
  function ShareCard({ result }, ref) {
    const topJab = result.artists[0];
    return (
      <div
        ref={ref}
        style={{
          width: 1080,
          height: 1350,
          background:
            "radial-gradient(120% 70% at 50% -10%, #2a1206 0%, #0a0a0f 55%), #0a0a0f",
          color: "#f4ecdd",
          padding: 80,
          display: "flex",
          flexDirection: "column",
          fontFamily: "var(--font-instrument), Georgia, serif",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span
            style={{
              fontFamily: "var(--font-mono-space), monospace",
              letterSpacing: "0.3em",
              textTransform: "uppercase",
              fontSize: 26,
              color: "#ff8a3d",
            }}
          >
            RoastSpotify
          </span>
          <span
            style={{
              fontFamily: "var(--font-mono-space), monospace",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              fontSize: 22,
              color: "#8c8798",
            }}
          >
            Case File №{String((result.score * 7) % 999).padStart(3, "0")}
          </span>
        </div>

        {/* score */}
        <div style={{ marginTop: 70, display: "flex", alignItems: "flex-end", gap: 24 }}>
          <span
            style={{
              fontFamily: "var(--font-bricolage), sans-serif",
              fontWeight: 800,
              fontSize: 280,
              lineHeight: 0.8,
              letterSpacing: "-0.05em",
              background: "linear-gradient(180deg,#ffd27a 0%,#ffb020 20%,#ff4d1c 60%,#e11d2a 100%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
            }}
          >
            {result.score}
          </span>
          <span
            style={{
              fontFamily: "var(--font-bricolage), sans-serif",
              fontWeight: 800,
              fontSize: 90,
              color: "#3a3545",
              marginBottom: 30,
            }}
          >
            /100
          </span>
        </div>

        <div
          style={{
            marginTop: 8,
            fontFamily: "var(--font-mono-space), monospace",
            textTransform: "uppercase",
            letterSpacing: "0.15em",
            fontSize: 30,
            color: "#c8ff4d",
          }}
        >
          ◆ {result.diagnosis}
        </div>

        {/* the spiciest jab */}
        <div
          style={{
            marginTop: 56,
            fontStyle: "italic",
            fontSize: 52,
            lineHeight: 1.18,
            color: "#f4ecdd",
            flex: 1,
          }}
        >
          <span style={{ color: "#ff4d1c", fontSize: 64 }}>“</span>
          {topJab?.jab}
        </div>

        {/* archetype */}
        <div
          style={{
            borderTop: "2px solid rgba(244,236,221,0.16)",
            paddingTop: 40,
            display: "flex",
            alignItems: "center",
            gap: 28,
          }}
        >
          <span style={{ fontSize: 86 }}>{result.archetype.emoji}</span>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{
                fontFamily: "var(--font-bricolage), sans-serif",
                fontWeight: 800,
                textTransform: "uppercase",
                fontSize: 44,
                lineHeight: 1.02,
                letterSpacing: "-0.02em",
              }}
            >
              {result.archetype.name}
            </span>
          </div>
        </div>

        {/* footer */}
        <div
          style={{
            marginTop: 46,
            display: "flex",
            justifyContent: "space-between",
            fontFamily: "var(--font-mono-space), monospace",
            fontSize: 24,
            color: "#8c8798",
            textTransform: "uppercase",
            letterSpacing: "0.18em",
          }}
        >
          <span>roast-spotify-eta.vercel.app</span>
          <span style={{ color: "#ff8a3d" }}>get cooked →</span>
        </div>
      </div>
    );
  },
);
