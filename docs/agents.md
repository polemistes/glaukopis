# For an agent given a part of the work

You have read `CLAUDE.md`, which holds for you as for everyone: the map, how
the code is written, the checks and their order. This is what holds besides
for an agent working in a worktree or beside the main thread, on either of
the computers Glaukopis is developed on (`docs/two-computers.md`). The task
itself is in the brief you were given.

## So that nothing is lost

The session may end without warning, in the middle of your work. Therefore:

1. **Commit after every step that builds**, on your branch, with a message
   that says what the step was. Do not wait until everything is done. A
   commit of work that is not finished is fine; say so in the message
   ("not finished: …"). Never leave more than about twenty minutes of work
   uncommitted.
2. **Keep a progress note** in your working copy, `PROGRESS-<your name>.md`
   at its root, which git leaves out. Files of your own in the scratchpad,
   which all agents share, begin with your name. Write the note anew after
   every commit: what is done (with the commit), what you are doing now,
   what is next, what you have decided and why, what you found out that the
   next one must know. Write it so that someone who has not seen your work
   can go on from it.
3. **When you start, read the progress note if it is there**, and look at
   `git log` and `git status` of your working copy: you may be going on
   with work that was begun. Do not begin anew what is done.

## Rules

- Commit on your branch. Do not push, do not merge into `main`, do not tag:
  the main thread reviews, merges and pushes.
- Never build under `/tmp`. Your working copy has its own `target`, unless
  your brief gives you one to share.
- Never copy a program, a build or anything large into `/tmp` or the
  scratchpad: on the first computer `/tmp` is held in memory, and what lies
  there is taken from every build. A copy of a program goes into
  `target/copies/` of the folder you build in, and is taken away when you
  are done with it.
- Before every commit of Rust (unless your brief says that GitHub runs the
  whole, and which tests are yours): `cargo test --workspace` and `cargo clippy
  --workspace --all-targets -- -D warnings`. Of the interface: `pnpm check`
  and `pnpm test`.
- A build or a run of many scripts that is heavy on memory goes through
  `./capped.sh`, and never beside another capped unit.
- Write code that reads like the code around it: its names, its comments
  (plain English, full sentences, saying why), its tests (named by what
  they show). Words shown to the user are plain and short, in the voice of
  the rest of the application; `locales/GLOSSARY.md` has the words already
  chosen.
- A large document must stay quick: the application is used with texts of
  more than a hundred thousand words (`e2e/large.mjs` measures it). Nothing
  you add may do work in proportion to the whole text on every keystroke.
- Faults you find outside your own files: say them, do not mend them, unless
  they stop you.

## For the main thread

- Before an agent is stopped it is told to commit what it has, and has said
  that it did. A worktree or a branch with work in it that is not merged is
  never removed.
- Look into an agent's worktree with `git -C <worktree>` and absolute paths,
  never by `cd`: the session stays where a `cd` took it.
- A notice that an agent is done can come while it only waits for its own
  build. Ask whether it still runs before its worktree is taken over.

## Your report

When you are done: what was built and where, what you decided where the
brief left a choice, what was verified and how (with the numbers), and what
was not verified or you are unsure of.
