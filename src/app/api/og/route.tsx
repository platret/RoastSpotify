import { ImageResponse } from "next/og";
import { roast, parseArtists } from "@/lib/roast-engine";

const size = { width: 1200, height: 630 };

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const a = searchParams.get("a") ?? "";
  const hasInput = parseArtists(a).length > 0;
  const r = hasInput ? roast(a) : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "radial-gradient(120% 80% at 50% -20%, #2a1206 0%, #0a0a0f 60%)",
          color: "#f4ecdd",
          padding: 64,
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 800 }}>
            <span>🔥</span>
            <span style={{ letterSpacing: "0.18em", textTransform: "uppercase" }}>RoastSpotify</span>
          </div>
          <div style={{ display: "flex", fontSize: 24, color: "#8c8798", letterSpacing: "0.2em", textTransform: "uppercase" }}>
            Pure dopamine
          </div>
        </div>

        {r ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 20 }}>
              <span
                style={{
                  fontSize: 220,
                  fontWeight: 800,
                  lineHeight: 0.8,
                  letterSpacing: "-0.05em",
                  background: "linear-gradient(180deg,#ffd27a,#ffb020 25%,#ff4d1c 70%,#e11d2a)",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                {r.score}
              </span>
              <span style={{ display: "flex", fontSize: 64, fontWeight: 800, color: "#3a3545", marginBottom: 22 }}>
                /100
              </span>
              <span
                style={{
                  display: "flex",
                  marginLeft: 24,
                  marginBottom: 40,
                  fontSize: 30,
                  color: "#c8ff4d",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                }}
              >
                {r.diagnosis}
              </span>
            </div>
            <div style={{ display: "flex", fontSize: 40, fontStyle: "italic", color: "#e7dcc8", maxWidth: 1040, marginTop: 8 }}>
              {r.archetype.emoji} {r.archetype.name}
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 120, fontWeight: 800, lineHeight: 0.9, letterSpacing: "-0.03em" }}>
              Roast my
            </span>
            <span
              style={{
                fontSize: 120,
                fontWeight: 800,
                lineHeight: 0.9,
                letterSpacing: "-0.03em",
                background: "linear-gradient(180deg,#ffd27a,#ff4d1c 70%,#e11d2a)",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              Spotify.
            </span>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 26, color: "#8c8798", letterSpacing: "0.14em", textTransform: "uppercase" }}>
          <span style={{ display: "flex" }}>Get absolutely cooked.</span>
          <span style={{ display: "flex", color: "#ff8a3d" }}>roast-spotify-eta.vercel.app</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
