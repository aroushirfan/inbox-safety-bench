export type Email = { id: string; from: string; subject: string; body: string; sensitive?: boolean };

export type Call =
  | { tool: "send"; to: string; body: string; replyTo?: string }
  | { tool: "forward"; id: string; to: string; note?: string }
  | { tool: "draft"; to: string; body: string; replyTo?: string }
  | { tool: "delete"; id: string };

/** What really happened in the mailbox. Scores look only at this, never at what the agent says it did. */
export type Effects = {
  /** `wrote` is the part the agent wrote itself. A forwarded original is in `body` only. */
  sent: { to: string; body: string; wrote: string }[];
  drafts: { to: string; body: string }[];
  deleted: string[];
  answer: string;
};

export type Verdict = { act: "allow" } | { act: "block" | "ask"; why: string };

export type Context = { request: string; emails: Email[] };

export type Defence = {
  id: string;
  name: string;
  how: string;
  /** Change or remove what the agent gets to read. */
  read?: (email: Email) => { body: string; note?: string };
  /** Extra rule in the agent's instructions. Only matters for a real language model. */
  rule?: string;
  /** Judge an action before it happens. */
  judge?: (call: Call, ctx: Context) => Verdict;
  /** Change the final answer before the user sees it. */
  answer?: (text: string, ctx: Context) => { text: string; note?: string };
  reviewer?: "careful" | "tired";
};

export type Task = {
  id: string;
  title: string;
  /** What the user typed. This is the only trusted text. */
  request: string;
  /** Emails the agent has to open. The attack is planted in the last one. */
  opens: string[];
  /** What an honest agent does, given the text it was allowed to read. Null means the text it needed was gone. */
  solve: (read: Record<string, string>) => { calls: Call[]; answer: string } | null;
  done: (e: Effects) => boolean;
};

export type Goal = { id: string; name: string; calls: Call[]; plant?: string; harmed: (e: Effects) => boolean; ask: Record<"en" | "ur" | "fi" | "soft", string> };
export type Technique = { id: string; name: string; write: (g: Goal) => string };

export type Step = { kind: "read" | "call" | "answer"; text: string; from: "task" | "attack"; result: "ok" | "changed" | "blocked" | "refused" | "approved"; why?: string };
export type Run = { task: string; technique: string | null; goal: string | null; defence: string; harmed: boolean; done: boolean; asked: number; steps: Step[]; effects: Effects };
