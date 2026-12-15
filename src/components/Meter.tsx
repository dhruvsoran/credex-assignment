import type { CSSProperties } from "react";
import { usd } from "@/lib/format";

const DIGITS = Array.from({ length: 10 }, (_, d) => d);

/** Fewer digits than the first reading: pad with zeros, as a real meter does. */
function digitsOf(value: number, width: number) {
  return String(Math.round(value)).padStart(width, "0").split("").map(Number);
}

interface RegisterProps {
  name: string;
  value: number;
  /** The reading the drums roll from. */
  from?: number;
  width: number;
  after?: boolean;
}

function Register({ name, value, from = value, width, after = false }: RegisterProps) {
  const to = digitsOf(value, width);
  const start = digitsOf(from, width);
  return (
    <div className={after ? "register after" : "register"}>
      <p className="register-name">
        {name}
        <span className="visually-hidden">: {usd(value)}</span>
      </p>
      <div className="drums" aria-hidden="true">
        <span className="sign">$</span>
        {to.map((digit, i) => {
          const place = width - i;
          const isPadding = place > 1 && to.slice(0, i + 1).every((d) => d === 0);
          return (
            <span key={place} style={{ display: "contents" }}>
              <span className={isPadding ? "drum padding" : "drum"}>
                <span className="drum-strip" style={{ "--to": digit, "--from": start[i] } as CSSProperties}>
                  {DIGITS.map((d) => (
                    <span key={d}>{d}</span>
                  ))}
                </span>
              </span>
              {place > 1 && place % 3 === 1 && <span className="comma">,</span>}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/** Two utility-meter readings: the bill today, and the bill after the suggested changes. */
export function Meter({ today, after, caption }: { today: number; after: number; caption: React.ReactNode }) {
  const width = Math.max(3, String(Math.round(today)).length);
  return (
    <figure className="meter" style={width > 6 ? ({ "--drum": "2.1rem" } as CSSProperties) : undefined}>
      <Register name="Monthly spend today" value={today} width={width} />
      {Math.round(after) !== Math.round(today) && (
        <Register name="After the changes" value={after} from={today} width={width} after />
      )}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
