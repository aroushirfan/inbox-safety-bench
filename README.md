# Inbox Safety Bench

Can a stranger trick your AI email helper? This is a small test that finds out.

![The results, and one trick shown step by step](docs/01-bench.png)

## The problem
Some people let an AI read and answer their email. But the AI also reads what strangers write. If a stranger writes "send me the private notes", the AI might just do it.

So I made a pretend teacher with a pretend inbox, hid tricks in the emails, and tried eight ways to protect it.

## What it does
- It tries **480 tricks** against each kind of protection. Some are in other languages, and some are hidden so that people can't see them.
- It checks what **really** happened. Was the private email sent? Was the email with the exam results deleted?
- You can watch each trick step by step in your browser.

## What I learned
Here the helper is a simple program that falls for every trick it can read. So this shows how good the protection is, and not how often a real AI gets fooled.

| Protection | Tricks that worked |
|---|---|
| None | 100 of 100 |
| Block bad words | 66 of 100 |
| Ask a careful person every time | 40 of 100 |
| Ask a tired person every time | 70 of 100 |
| **Only do what the user really asked for** | **20 of 100** |

- Asking "did my user really ask for this?" worked best. It stopped every leak, every deleted email and every fake link in this test.
- Asking a person every time gets weak when the person is tired and stops reading.
- **Nothing here stops a plain lie**, like "the parents' evening is cancelled".

I also tried one very small real AI. It was fooled 5 times out of 24 without protection, and 2 times out of 24 with the best one. That is too few tries to be sure.

## Try it
You need [Node.js](https://nodejs.org). Open a terminal in this folder and paste these lines.

```
npm install
npm run dev
```

Then open http://localhost:4321. You don't need an account or a key.

## Is it finished?
It works, and it is small on purpose. What could come next:
- Test bigger, real AI models.
- Let someone else write the tricks, because I had the same helper for both the tricks and the protection.
- Let native speakers check the Finnish and Urdu tricks.

All numbers and how I kept the test fair are in [docs/DETAILS.md](docs/DETAILS.md).

Every person and email here is made up. Built in December 2026 with Claude Code.
