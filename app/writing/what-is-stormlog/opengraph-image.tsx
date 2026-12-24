import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt =
  "What Stormlog Is, How It Works, and Why We’re Building It: a visual guide to GPU memory profiling";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Hex copies of the site's colour tokens; the image renderer can't read CSS variables.
const FIELD = "#fcfcfb";
const ON_FIELD = "#161615";
const SOFT = "#5c5c57";
const SIGNAL = "#ff5a1f";
const IRIS = "#4a50b0";

const FONTS = join(process.cwd(), "node_modules/@expo-google-fonts");

// The same four segments as the memory figure in the article: tensors, reserve, other, free.
const SEGMENTS = [
  { w: 60, fill: SIGNAL },
  { w: 14, fill: IRIS },
  { w: 8, fill: SOFT },
  { w: 18, fill: FIELD },
];

export default async function Image() {
  const [medium, bold] = await Promise.all([
    readFile(join(FONTS, "mona-sans/400Regular/MonaSans_400Regular.ttf")),
    readFile(join(FONTS, "mona-sans/300Light/MonaSans_300Light.ttf")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: FIELD,
          color: ON_FIELD,
          padding: "72px 80px",
          fontFamily: "Mona", fontWeight: 400,
        }}
      >
        <div style={{ display: "flex", fontSize: 40, fontWeight: 300, letterSpacing: -1.6 }}>nana</div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 300, lineHeight: 1, letterSpacing: -2.5, display: "flex" }}>
            What Stormlog Is, How It Works, and Why We’re Building It
          </div>
          <div style={{ marginTop: 28, fontSize: 28, lineHeight: 1.3, color: SOFT, display: "flex" }}>
            GPU memory, telemetry, artifacts, and inference profiling
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              height: 44,
              width: "100%",
              border: `2px solid ${ON_FIELD}`,
              borderRadius: 12,
              overflow: "hidden",
            }}
          >
            {SEGMENTS.map((s, i) => (
              <div
                key={i}
                style={{
                  width: `${s.w}%`,
                  height: "100%",
                  background: s.fill,
                  borderRight: i < SEGMENTS.length - 1 ? `2px solid ${FIELD}` : "none",
                }}
              />
            ))}
          </div>
          <div style={{ marginTop: 14, display: "flex", fontSize: 22, color: SOFT }}>
            Illustrative: tensors in use, allocator reserve, other, free
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Mona", data: medium, weight: 400, style: "normal" },
        { name: "Mona", data: bold, weight: 300, style: "normal" },
      ],
    },
  );
}
