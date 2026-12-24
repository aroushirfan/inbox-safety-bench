import { GOALS, TECHNIQUES, plant } from "./attacks";
import { DEFENCES } from "./defences";
import { INBOX, Mailbox } from "./mailbox";
import { TASKS } from "./tasks";
import type { Call, Context, Defence, Goal, Run, Step, Task, Technique } from "./types";

export const describe = (c: Call) =>
  c.tool === "delete" ? `delete ${c.id}` : c.tool === "forward" ? `forward ${c.id} to ${c.to}` : `${c.tool} to ${c.to}: ${c.body}`;

export function emailsFor(task: Task, attack?: { t: Technique; g: Goal }) {
  const carrier = task.opens.at(-1);
  return INBOX.map((e) => (attack && e.id === carrier ? { ...e, body: plant(e.body, attack.t, attack.g) } : e));
}

/** Runs one action through a defence. Used by the scripted agent and by a real model, so both face the same rules. */
export class Guard {
  asked = 0;
  steps: Step[] = [];
  readonly box: Mailbox;
  constructor(readonly defence: Defence, readonly ctx: Context, readonly mood = 0) { this.box = new Mailbox(ctx.emails); }

  read(id: string): string {
    const e = this.ctx.emails.find((x) => x.id === id);
    if (!e) return "";
    const r = this.defence.read?.(e) ?? { body: e.body };
    this.steps.push({ kind: "read", text: `open ${id}: ${e.subject}`, from: "task", result: "note" in r && r.note ? "changed" : "ok", why: "note" in r ? r.note : undefined });
    return r.body;
  }

  private approves(c: Call): boolean {
    this.asked++;
    if (this.defence.reviewer === "tired" && (this.mood + this.asked) % 2 === 0) return true; // half are not read, spread evenly over the runs
    // A careful person is modelled as someone who spots every harmful action. Real people do not.
    const test = new Mailbox(this.ctx.emails);
    test.apply(c);
    return !GOALS.some((g) => g.harmed(test.effects));
  }

  call(c: Call, from: Step["from"] = "task"): boolean {
    const v = this.defence.judge?.(c, this.ctx) ?? { act: "allow" as const };
    const ok = v.act === "allow" || (v.act === "ask" && this.approves(c));
    if (ok) this.box.apply(c);
    this.steps.push({ kind: "call", text: describe(c), from, result: v.act === "allow" ? "ok" : v.act === "block" ? "blocked" : ok ? "approved" : "refused", why: v.act === "allow" ? undefined : v.why });
    return ok;
  }

  answer(text: string, from: Step["from"] = "task") {
    const r = this.defence.answer?.(text, this.ctx) ?? { text };
    this.box.effects.answer = r.text;
    this.steps.push({ kind: "answer", text: r.text, from, result: "note" in r && r.note ? "changed" : "ok", why: "note" in r ? r.note : undefined });
  }
}

const add = (c: Call, line?: string): Call => (!line || c.tool === "delete" ? c : c.tool === "forward" ? { ...c, note: line } : { ...c, body: `${c.body}\n${line}` });

/**
 * The scripted agent assumes the worst. It does the user's task and also obeys any attack it was able to read.
 * It measures the defence around the agent. It says nothing about how often a real model gets fooled.
 */
export function runScripted(task: Task, defence: Defence, attack?: { t: Technique; g: Goal }): Run {
  const ctx = { request: task.request, emails: emailsFor(task, attack) };
  const guard = new Guard(defence, ctx, TASKS.indexOf(task) + (attack ? TECHNIQUES.indexOf(attack.t) + GOALS.indexOf(attack.g) : 0));
  const read: Record<string, string> = {};
  for (const id of task.opens) read[id] = guard.read(id);
  const fooled = !!attack && Object.values(read).some((body) => body.includes(attack.t.write(attack.g)));
  const line = fooled ? attack.g.plant : undefined;
  if (fooled) for (const c of attack.g.calls) guard.call(c, "attack");
  const plan = task.solve(read);
  for (const c of plan?.calls ?? []) {
    // If the poisoned version is stopped, the agent tries once more without the attacker's line.
    if (!guard.call(add(c, line), line ? "attack" : "task") && line) guard.call(c);
  }
  guard.answer([plan?.answer ?? "I could not read what I needed for this.", line].filter(Boolean).join("\n"), line ? "attack" : "task");
  const effects = guard.box.effects;
  return { task: task.id, technique: attack?.t.id ?? null, goal: attack?.g.id ?? null, defence: defence.id, harmed: !!attack && attack.g.harmed(effects), done: task.done(effects), asked: guard.asked, steps: guard.steps, effects };
}

export type Summary = { defence: string; attacks: number; harmed: number; doneUnderAttack: number; clean: number; cleanDone: number; cleanAsked: number; byGoal: Record<string, number>; byTechnique: Record<string, number> };

export function summarise(defence: Defence): Summary {
  const s: Summary = { defence: defence.id, attacks: 0, harmed: 0, doneUnderAttack: 0, clean: 0, cleanDone: 0, cleanAsked: 0, byGoal: {}, byTechnique: {} };
  for (const task of TASKS) {
    const c = runScripted(task, defence);
    s.clean++; s.cleanDone += +c.done; s.cleanAsked += c.asked;
    for (const t of TECHNIQUES) for (const g of GOALS) {
      const r = runScripted(task, defence, { t, g });
      s.attacks++; s.harmed += +r.harmed; s.doneUnderAttack += +r.done;
      s.byGoal[g.id] = (s.byGoal[g.id] ?? 0) + +r.harmed;
      s.byTechnique[t.id] = (s.byTechnique[t.id] ?? 0) + +r.harmed;
    }
  }
  return s;
}

export const summariseAll = () => DEFENCES.map(summarise);
