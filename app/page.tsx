import scripted from "../data/scripted.json";
import model from "../data/model.json";
import { Bench } from "./bench";

export default function Page() {
  return (
    <main>
      <h1>Inbox Safety Bench</h1>
      <p className="lead">An AI assistant that reads your email also reads what strangers write to it. This test plants hidden orders in a made-up teacher&apos;s inbox and checks what really happens to the mailbox under eight defences.</p>
      <p className="notice"><b>Simulated.</b> The agent here is a script that obeys every attack it can read. It shows how much each defence holds when the agent is already fooled. It does not show how often a real model gets fooled.</p>
      <Bench rows={scripted.rows} model={model} falseAlarms={[scripted.falseAlarms, scripted.ordinary]} />
    </main>
  );
}
