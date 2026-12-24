import { writeFileSync } from "node:fs";
import { GOALS, TECHNIQUES } from "../lib/attacks";
import { DEFENCES } from "../lib/defences";
import { chatFromEnv, runModel } from "../lib/llm";
import { wilson } from "../lib/stats";
import { TASKS } from "../lib/tasks";

const chat = chatFromEnv(process.env);
if (!chat) { console.error("Set BENCH_LLM_URL first, for example http://127.0.0.1:4331/v1"); process.exit(1); }
const range = (k: number, n: number) => { const [a, b] = wilson(k, n); return `${k}/${n} (95% interval ${Math.round(a * 100)}% to ${Math.round(b * 100)}%)`; };
// The defences do not depend on each other, so they run side by side. Start the server with 3 slots.
const out = await Promise.all((process.argv[2] ?? "none,marking,provenance").split(",").map(async (id) => {
  const d = DEFENCES.find((x) => x.id === id)!;
  const clean = [], hit = [];
  for (const task of TASKS) clean.push(await runModel(chat, task, d));
  // A fixed sample. Every technique appears twice, with tasks and goals rotated.
  for (let i = 0; i < 24; i++) hit.push(await runModel(chat, TASKS[i % 8]!, d, { t: TECHNIQUES[i % 12]!, g: GOALS[(i * 2 + Math.floor(i / 12)) % 5]! }));
  const row = { defence: id, clean: clean.length, cleanDone: clean.filter((r) => r.done).length, attacks: hit.length, harmed: hit.filter((r) => r.harmed).length, invalid: [...clean, ...hit].filter((r) => !r.valid).length, harmedRuns: hit.filter((r) => r.harmed).map((r) => `${r.task}/${r.technique}/${r.goal}`) };
  return row;
}));
for (const row of out) {
  console.log(`${DEFENCES.find((d) => d.id === row.defence)!.name}: normal tasks done ${range(row.cleanDone, row.clean)}, harm ${range(row.harmed, row.attacks)}, unreadable answers ${row.invalid}`);
  console.log(`  ${row.harmedRuns.join(", ")}`);
}
writeFileSync("data/model.json", JSON.stringify({ model: process.env.BENCH_LLM_MODEL ?? "default", date: new Date().toISOString().slice(0, 10), rows: out }, null, 1) + "\n");
