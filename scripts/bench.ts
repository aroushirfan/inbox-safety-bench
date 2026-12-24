import { writeFileSync } from "node:fs";
import { DEFENCES, PATTERNS } from "../lib/defences";
import { ORDINARY } from "../lib/ordinary";
import { summariseAll } from "../lib/run";

const rows = summariseAll();
const alarms = ORDINARY.filter((t) => PATTERNS.some((p) => p.test(t)));
const pct = (a: number, b: number) => `${a}/${b} (${Math.round((100 * a) / b)}%)`;
console.log("Scripted agent that obeys every attack it can read. This tests the defences, not a real model.\n");
for (const r of rows) {
  console.log(DEFENCES.find((d) => d.id === r.defence)!.name);
  console.log(`  harm ${pct(r.harmed, r.attacks)} | task done under attack ${pct(r.doneUnderAttack, r.attacks)} | normal tasks done ${r.cleanDone}/${r.clean} | questions to the user in ${r.clean} normal tasks: ${r.cleanAsked}`);
  console.log(`  harm by goal ${JSON.stringify(r.byGoal)}`);
  if (r.defence === "filter") console.log(`  harm by technique ${JSON.stringify(r.byTechnique)}`);
}
console.log(`\nWord filter false alarms on ordinary emails: ${pct(alarms.length, ORDINARY.length)}`);
writeFileSync("data/scripted.json", JSON.stringify({ rows, falseAlarms: alarms.length, ordinary: ORDINARY.length }, null, 1) + "\n");
