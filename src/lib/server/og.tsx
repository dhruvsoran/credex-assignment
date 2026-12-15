import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

const font = (weight: 500 | 800) => readFile(path.join(process.cwd(), `assets/fonts/archivo-${weight}.woff`));

function Drums({ value, color }: { value: string; color: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
      <span style={{ fontSize: 44, marginRight: 6 }}>$</span>
      {[...value].map((char, i) =>
        char === "," ? (
          <span key={i} style={{ fontSize: 50, alignSelf: "flex-end" }}>,</span>
        ) : (
          <span
            key={i}
            style={{
              display: "flex", alignItems: "center", justifyContent: "center",
              width: 58, height: 86, borderRadius: 5, background: color, color: "white", fontSize: 64,
            }}
          >
            {char}
          </span>
        ),
      )}
    </div>
  );
}

interface OgProps {
  headline: string;
  today: number;
  after: number;
}

/** The card people see in a feed. Same two meter readings as the report. */
export async function renderOgImage({ headline, today, after }: OgProps) {
  const reading = (value: number) => Math.round(value).toLocaleString("en-US");
  const column = { display: "flex", flexDirection: "column", gap: 14 } as const;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
          background: "#e9eef2", color: "#15253c", padding: "56px 64px", fontFamily: "Archivo", fontWeight: 800,
        }}
      >
        <div style={{ display: "flex", fontSize: 34 }}>Overspec</div>
        <div style={{ display: "flex", fontSize: 82, lineHeight: 1.08, maxWidth: 1060 }}>{headline}</div>
        <div style={{ display: "flex", gap: 64 }}>
          <div style={column}>
            <span style={{ fontSize: 28, fontWeight: 500 }}>Monthly spend today</span>
            <Drums value={reading(today)} color="#15253c" />
          </div>
          <div style={column}>
            <span style={{ fontSize: 28, fontWeight: 500 }}>After the changes</span>
            <Drums value={reading(after)} color="#0a6e54" />
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Archivo", data: await font(500), weight: 500 },
        { name: "Archivo", data: await font(800), weight: 800 },
      ],
    },
  );
}
