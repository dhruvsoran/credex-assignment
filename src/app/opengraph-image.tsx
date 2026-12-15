import { analyseWorkload } from "@/lib/engine/recommend";
import { EXAMPLE_WORKLOAD } from "@/lib/example";
import { OG_SIZE, renderOgImage } from "@/lib/server/og";

export const alt = "Stop paying frontier prices to tag tickets";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  const example = analyseWorkload([EXAMPLE_WORKLOAD]);
  return renderOgImage({ headline: alt, today: example.currentMonthly, after: example.optimisedMonthly });
}
