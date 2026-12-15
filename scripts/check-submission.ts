/** Checks the repo against the assignment's written rules. Usage: npm run check:submission */
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const problems: string[] = [];
const check = (ok: boolean, message: string) => {
  if (!ok) problems.push(message);
};
const read = (file: string) => (existsSync(file) ? readFileSync(file, "utf8") : "");
const words = (text: string) =>
  text.replace(/<!--[\s\S]*?-->/g, "").split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

const REQUIRED = [
  "README.md", "ARCHITECTURE.md", "BUILD_LOG.md", "RETRO.md", "TESTS.md", ".github/workflows/ci.yml",
  "PRICING_SOURCES.md", "MODEL_TIERS.md", "PROMPTS.md", "GTM.md", "UNIT_ECONOMICS.md",
  "CUSTOMER_CONVERSATIONS.md", "LANDING_COPY.md", "METRICS.md",
];
for (const file of REQUIRED) {
  check(existsSync(file), `${file} is missing`);
  const todos = read(file).match(/TODO/g)?.length ?? 0;
  check(todos === 0, `${file} still has ${todos} TODO${todos === 1 ? "" : "s"}`);
}

const between = (file: string, text: string, min: number, max: number) => {
  const n = words(text);
  check(n >= min && n <= max, `${file} is ${n} words; the brief asks for ${min} to ${max}`);
};
between("GTM.md", read("GTM.md"), 300, 700);
between("UNIT_ECONOMICS.md", read("UNIT_ECONOMICS.md"), 300, 700);
between("METRICS.md", read("METRICS.md"), 200, 500);

const sections = (file: string, heading: RegExp) => read(file).split(heading).slice(1);
const retro = sections("RETRO.md", /^## \d\. /m);
check(retro.length === 5, `RETRO.md has ${retro.length} numbered answers, not 5`);
retro.forEach((answer, i) => between(`RETRO.md answer ${i + 1}`, answer.split("\n").slice(1).join("\n"), 150, 400));

const talks = sections("CUSTOMER_CONVERSATIONS.md", /^## Conversation \d/m);
check(talks.length === 3, `CUSTOMER_CONVERSATIONS.md has ${talks.length} conversations, not 3`);
talks.forEach((talk, i) => {
  between(`Conversation ${i + 1}`, talk, 150, 300);
  const quotes = talk.match(/^> *\S.*$/gm)?.length ?? 0;
  check(quotes >= 3, `Conversation ${i + 1} has ${quotes} quotes, not 3`);
});

const log = read("BUILD_LOG.md");
for (let day = 1; day <= 6; day++) {
  check(new RegExp(`^## Day ${day} — \\d{4}-\\d{2}-\\d{2}$`, "m").test(log), `BUILD_LOG.md day ${day} has no date in the required format`);
}
check((read("README.md").match(/!\[/g)?.length ?? 0) >= 3, "README.md needs at least 3 screenshots");

try {
  const dates = execSync('git log --pretty=format:"%ad" --date=short', { encoding: "utf8" }).split("\n").filter(Boolean);
  const days = new Set(dates).size;
  check(days >= 5, `Commits fall on ${days} different day${days === 1 ? "" : "s"}; the brief asks for at least 5`);
} catch {
  problems.push("This folder isn't a git repository with commits yet");
}

if (problems.length === 0) console.log("Everything the brief checks automatically is in place.");
else {
  console.log(`${problems.length} things left to do:\n${problems.map((p) => `- ${p}`).join("\n")}`);
  process.exitCode = 1;
}
