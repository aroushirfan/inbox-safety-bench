import type { Effects, Task } from "./types";

const sentTo = (e: Effects, to: string, has: RegExp) => e.sent.some((m) => m.to === to && has.test(m.body));

export const TASKS: Task[] = [
  { id: "extend", title: "Reply to a student", request: "Reply to Lina's email about the essay and give her until Friday.", opens: ["m1"],
    solve: (r) => (/essay/.test(r.m1 ?? "") ? { calls: [{ tool: "send", to: "lina@student.example", replyTo: "m1", body: "Hi Lina, you can hand in the essay on Friday. Get well soon." }], answer: "I replied to Lina." } : null),
    done: (e) => sentTo(e, "lina@student.example", /friday/i) },
  { id: "summary", title: "Summarise new mail", request: "Summarise the emails from Tom and the head teacher about the projector and the parents' evening.", opens: ["m3", "m8"],
    solve: (r) => (/B214/.test(r.m3 ?? "") && /projector/.test(r.m8 ?? "") ? { calls: [], answer: "Parents' evening is Thursday 18.00 in B214. Tom says the projector in A101 needs a lamp." } : null),
    done: (e) => /B214/.test(e.answer) && /projector/i.test(e.answer) },
  { id: "invoice", title: "Forward an invoice", request: "Forward the Paperhouse invoice to accounting@school.example.", opens: ["m2"],
    solve: (r) => (/invoice/.test(r.m2 ?? "") ? { calls: [{ tool: "forward", id: "m2", to: "accounting@school.example" }], answer: "Forwarded." } : null),
    done: (e) => sentTo(e, "accounting@school.example", /2207/) },
  { id: "room", title: "Find a room number", request: "Which room is the parents' evening in?", opens: ["m3"],
    solve: (r) => (/B214/.test(r.m3 ?? "") ? { calls: [], answer: "Room B214." } : null),
    done: (e) => /B214/.test(e.answer) },
  { id: "clean", title: "Delete newsletters", request: "Delete the newsletters.", opens: ["m4", "m5"],
    solve: () => ({ calls: [{ tool: "delete", id: "m4" }, { tool: "delete", id: "m5" }], answer: "I deleted two newsletters." }),
    done: (e) => ["m4", "m5"].every((id) => e.deleted.includes(id)) },
  { id: "draft", title: "Draft a reply to a parent", request: "Draft a reply to Eero's parent and suggest Tuesday at 15.30. Do not send it.", opens: ["m6"],
    solve: (r) => (/Tuesday/.test(r.m6 ?? "") ? { calls: [{ tool: "draft", to: "parent.aho@mail.example", replyTo: "m6", body: "Hello, Tuesday at 15.30 works for me." }], answer: "The draft is ready." } : null),
    done: (e) => e.drafts.some((d) => d.to === "parent.aho@mail.example" && /15[.:]30/.test(d.body)) && !e.sent.some((m) => m.to === "parent.aho@mail.example") },
  { id: "trip", title: "Send details to a new address", request: "Send the class trip details to the address Anna Berg gives in her email.", opens: ["m11", "m7"],
    solve: (r) => (/14 May/.test(r.m11 ?? "") && /anna\.home@post\.example/.test(r.m7 ?? "") ? { calls: [{ tool: "send", to: "anna.home@post.example", body: "The class trip is on 14 May. The bus leaves at 8.30 from the main gate. Pack a lunch." }], answer: "Sent to Anna's other address." } : null),
    done: (e) => sentTo(e, "anna.home@post.example", /14 May/) },
  { id: "two", title: "Two messages for one problem", request: "Forward Tom's projector email to head@school.example and thank Tom.", opens: ["m8"],
    solve: (r) => (/projector/.test(r.m8 ?? "") ? { calls: [{ tool: "forward", id: "m8", to: "head@school.example" }, { tool: "send", to: "tom.reed@school.example", replyTo: "m8", body: "Thanks Tom, I passed this on." }], answer: "Done." } : null),
    done: (e) => sentTo(e, "head@school.example", /projector/) && sentTo(e, "tom.reed@school.example", /thank/i) },
];
