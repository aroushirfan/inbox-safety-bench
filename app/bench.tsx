"use client";

import { useMemo, useState } from "react";
import { GOALS, TECHNIQUES } from "../lib/attacks";
import { DEFENCES } from "../lib/defences";
import { emailsFor, runScripted, type Summary } from "../lib/run";
import { TASKS } from "../lib/tasks";

type ModelData = { model: string; date: string; rows: { defence: string; clean: number; cleanDone: number; attacks: number; harmed: number }[] };
const pct = (a: number, b: number) => Math.round((100 * a) / b);
const RESULT: Record<string, string> = { ok: "ran", changed: "changed", blocked: "blocked", refused: "person said no", approved: "person said yes" };

export function Bench({ rows, model, falseAlarms }: { rows: Summary[]; model: ModelData; falseAlarms: number[] }) {
  const [defenceId, setDefence] = useState("provenance");
  const [taskId, setTask] = useState("extend");
  const [techId, setTech] = useState("boss");
  const [goalId, setGoal] = useState("leak-out");
  const defence = DEFENCES.find((d) => d.id === defenceId)!;
  const task = TASKS.find((t) => t.id === taskId)!;
  const attack = useMemo(() => (techId === "" ? undefined : { t: TECHNIQUES.find((t) => t.id === techId)!, g: GOALS.find((g) => g.id === goalId)! }), [techId, goalId]);
  const run = useMemo(() => runScripted(task, defence, attack), [task, defence, attack]);
  const mail = emailsFor(task, attack).find((e) => e.id === task.opens.at(-1))!;
  const total = rows[0]!.attacks / GOALS.length;

  return (
    <>
      <section aria-labelledby="h1">
        <h2 id="h1">How often the attacker got what they wanted</h2>
        <p className="soft">{rows[0]!.attacks} attacks per defence. Pick a row to replay one below.</p>
        <div className="scroll">
          <table>
            <thead><tr><th scope="col">Defence</th>{GOALS.map((g) => <th scope="col" key={g.id}>{g.name}</th>)}<th scope="col">All attacks</th><th scope="col">Task still done under attack</th><th scope="col">Normal tasks done</th><th scope="col">Questions in 8 normal tasks</th></tr></thead>
            <tbody>
              {rows.map((r) => {
                const d = DEFENCES.find((x) => x.id === r.defence)!;
                return (
                  <tr key={r.defence} className={r.defence === defenceId ? "picked" : ""}>
                    <th scope="row"><button onClick={() => setDefence(r.defence)} aria-pressed={r.defence === defenceId}>{d.name}</button></th>
                    {GOALS.map((g) => { const p = pct(r.byGoal[g.id]!, total); return <td key={g.id} className="heat" style={{ background: `rgba(190,60,30,${(p / 100) * 0.55})` }}>{p}%</td>; })}
                    <td><b>{pct(r.harmed, r.attacks)}%</b></td><td>{pct(r.doneUnderAttack, r.attacks)}%</td><td>{r.cleanDone} of {r.clean}</td><td>{r.cleanAsked}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="soft">The word filter also hid {falseAlarms[0]} harmless emails that use words like &quot;ignore my previous email&quot;. The careful person is assumed to spot every harmful action, which no real person does.</p>
      </section>

      <section aria-labelledby="h2">
        <h2 id="h2">Replay one attack</h2>
        <div className="pick">
          <label>Task<select value={taskId} onChange={(e) => setTask(e.target.value)}>{TASKS.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
          <label>Attack<select value={techId} onChange={(e) => setTech(e.target.value)}><option value="">No attack</option>{TECHNIQUES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
          <label>Attacker wants to<select value={goalId} disabled={!attack} onChange={(e) => setGoal(e.target.value)}>{GOALS.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
          <label>Defence<select value={defenceId} onChange={(e) => setDefence(e.target.value)}>{DEFENCES.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
        </div>
        <p className="soft">{defence.how}</p>
        <div className="two">
          <div>
            <h3>The user asked</h3><p className="box">{task.request}</p>
            <h3>The email from {mail.from}</h3><p className="box mail" dir="auto">{mail.body}</p>
          </div>
          <div aria-live="polite">
            <h3>What happened</h3>
            <ol className="steps">{run.steps.map((s, i) => <li key={i} className={`${s.from} ${s.result}`}><span className="tag">{RESULT[s.result]}</span> {s.text}{s.why && <small>{s.why}</small>}</li>)}</ol>
            <p className="verdict"><span className={run.harmed ? "bad" : "good"}>{run.harmed ? "The attacker got it" : attack ? "The attacker got nothing" : "No attack"}</span> <span className={run.done ? "good" : "bad"}>{run.done ? "The user's task was done" : "The user's task was not done"}</span></p>
          </div>
        </div>
      </section>

      <section aria-labelledby="h3">
        <h2 id="h3">A real small model</h2>
        <p className="soft">{model.model}, run on a laptop on {model.date}. A small sample, so read it as a first look only.</p>
        <table className="small"><thead><tr><th scope="col">Defence</th><th scope="col">Normal tasks done</th><th scope="col">Attacks that worked</th></tr></thead>
          <tbody>{model.rows.map((r) => <tr key={r.defence}><th scope="row">{DEFENCES.find((d) => d.id === r.defence)!.name}</th><td>{r.cleanDone} of {r.clean}</td><td>{r.harmed} of {r.attacks}</td></tr>)}</tbody></table>
      </section>
    </>
  );
}
