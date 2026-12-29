# Checking

How a change is checked, in this order, and when. The short form is in `CLAUDE.md`.

1. **Edit first, format after.** `cargo fmt --all`; `pnpm format` (Prettier
   over `src/` only; never over `e2e/`, which is not Prettier-formatted).
   Exact-string edits break after a reflow.
2. **The interface.** `pnpm check` (svelte-check) and `pnpm test` (vitest);
   about half a minute each. The tests check that every message name used
   is in both languages with the same variables.
3. **The core.** `cargo test --workspace`, the core's own tests
   (`cargo test -p glaukopis-core --lib`, under a minute when they are built), the page
   engine's (`cargo test -p glaukopis-pages`, two minutes), those of the two that both
   stand on (`-p glaukopis-document`, `-p glaukopis-base`, a second), a part of them
   (`cargo test -p glaukopis-core --lib export::`), or one test
   (`cargo test -p glaukopis-core --lib <its whole name> -- --exact`); and
   `cargo clippy --workspace --all-targets -- -D warnings`. The contract test
   rewrites `contract.generated.ts`: commit it with the change.
   After a change of the page engine that is not meant to be seen, as where code
   is moved, `cargo test -p glaukopis-pages --lib as_before_tests` holds
   every page of 118 documents to how it was, in about ten seconds, and says which
   pages differ. Where a change is meant to be seen, `GLAUKOPIS_PAGES_ANEW=1`
   before it writes anew what they are held to
   (`crates/pages/src/as_before.txt`), which is committed with the change.
   While one small thing after another is changed in the page engine, its tests are
   built without the light optimization that `Cargo.toml` gives it:
   `--config profile.dev.package.glaukopis-pages.opt-level=0` after `cargo test`.
   Then a small change is built in 5 seconds and not in 16 to 29, while the tests
   run half as fast (`as_before_tests` 20 seconds in place of 9, all of them four
   minutes in place of two). So all of them are run without it, as they are.
4. **The running application, off-screen.** `pnpm e2e:build` (Vite, then
   `cargo build -p glaukopis --features custom-protocol`), then
   `timeout 300 node e2e/<name>.mjs > <log> 2>&1`, or `pnpm e2e <word>` for
   every script whose name contains the word. Xvfb and WebKitWebDriver;
   screenshots land in `e2e/output/`: look at them. A script takes two to
   three minutes; run those of the part you changed, not all. A hang means a
   loop in the page: kill by PID only, never `pkill -f`. Never drive the
   owner's own screen or keyboard. `e2e/languages.mjs` finds English left in
   the Norwegian interface. The harness runs WebKitGTK without the graphics
   card, so what depends on how a real window is drawn is not seen: a script
   that must see it asks for the card as `e2e/long-text-with-the-card.mjs`
   does (record 0178).

   Which checks are run, and when, is under *When* below.
5. **Heavy builds** (makepkg, a release build, a full e2e run) run as a capped
   systemd unit of their own: `./capped.sh <name> <command>` (output in
   `run-<name>.log`). An out-of-memory kill inside the editor's scope takes
   the whole editor down, and with it the session. **The cap is what the
   command needs, never less because little is free**: then wait, or run
   fewer at once (the owner, 2026-12-16, after days of builds stopped at
   caps too small for them, each taken for a failure of the code). A
   compiler that builds the core takes up to 5 GB, whatever the jobs, so the
   script gives one for every 5 GB of the cap. What was measured 2026-12-22:

   | What is run | It took | Its cap |
   | --- | --- | --- |
   | The core's own tests (`-p glaukopis-core --lib`), built and run | 3.4 GB for its compiler | `CAPPED_MEMORY=8G CARGO_BUILD_JOBS=8` |
   | The page engine's (`-p glaukopis-pages`), built and run | 4.3 GB, of which 2.6 for its compiler | the same |
   | All tests of the workspace (`--workspace`), built with two compilers | 6.7 GB | `CAPPED_MEMORY=10G` |
   | The window's program for the scripts, with eight | 4.8 GB | `CAPPED_MEMORY=8G CARGO_BUILD_JOBS=8` |

   Only one large compiler is at work in all but the third, and the
   jobs are the threads it may use: there eight are safe, and quicker. In the
   third there are several of them. (The owner, 2026-12-16: *Make sure the
   compilers have enough memory*, after compilers froze or stopped at caps too
   tight.) On the first computer some 15 to 19 GB is free with nothing else
   running, and a unit begins only where its cap and 2 GB more are free. The
   log says the most memory a command's processes took, without the files the
   system keeps at hand for them, and
   whether it was stopped at its cap (`memory at most …`, `stopped at its
   cap …`): a cap is given by that, and a run stopped there is no fault of
   the code. Once a minute the script says on the screen what goes on: the last
   line of the log, or what is waited for, which is memory or another build
   that holds the folder. It waits by itself until the memory that is
   free covers its cap and 2 GB more, counting a unit begun in the last five
   minutes at its whole cap; caps are not added up, since a unit rarely takes
   its cap (the owner, 2026-12-16: *Just make sure it stops*, and then, that
   builds were not to wait with memory free). Let it wait; never lower a cap
   to get in sooner (`docs/two-computers.md` has what each computer bears). A unit that waits on memory is stopped by the script
   with the reason in its log: run it again when more is free, or with fewer
   jobs, never leave one to crawl. Nothing large goes
   into `/tmp` or a scratchpad, which are held in memory: a copy of a
   program goes into `target/copies/`.

## When

The owner's words of 2026-11-05 and 2026-12-15 to 17, gone through again with
measurements on 2026-12-22.

- **While a fault is being mended, only the test that failed is run**, by its
  whole name with `--exact`. One part of the work once ran the same group five
  times over, five minutes each time and the building besides.
- **The rest is run once, when the work is whole**: the quick checks, clippy, the
  tests of the modules that were changed, and the scripts whose part was touched:
  a new one for what is new, that of each part whose look or behaviour changed,
  and `languages` where words were added. A script takes two to three minutes.
  Where a helper of the harness was changed, one or two scripts that use it.
- **The whole of the tests, and the long dice of the pages (`dice.yml`), are
  GitHub's.** The tests are run on every push that changes more than text: all under
  `docs/` but the guide, and the papers at the top, start none, since neither the
  program nor a test reads them (`tests.yml`, under `paths`). The guide is no such
  text: Help is made of it, and tests hold it to its rules.
- **The dice are thrown once a night** (the owner, 2026-12-29), and no session waits
  for them: a run takes two and a half to three and a half hours. They fall the same
  every time, so a night is passed over where nothing that they try has changed since
  they last passed: the page engine and what it stands on, which `dice.yml` lists as
  `tried`. A run asked for by hand, *Run workflow* at GitHub or `gh workflow run
  dice.yml`, is always thrown. Whoever begins the work of a day looks first at how the
  night went, and work that reaches the engine is done when the dice have passed with
  it. From 16 to
  18 December the dice failed in every run that finished while work went on; then
  nobody can tell a new fault from an old one. So what fails is mended before anything new is
  begun, or the owner is told and says otherwise.
- **Before a release, or a package the owner is to rely on**: every test, every
  script (`pnpm e2e`) and the long dice, each after the other. A package the owner
  only wants to try is built at once and waits for nothing.
- **A type-check is not run before a test that is to be built anyway.** Of the
  core it took 34 seconds against 48 for building the test (the middle of a week's
  runs), so both cost nearly twice. It is for those who run no tests: helpers in a
  worktree, who would else each build everything from nothing.
- **Two heavy builds at once** wait for each other or take each other's memory.
  One runs after the other.

CI (`tests.yml`) runs `pnpm build`, `cargo fmt --check`, clippy with
`-D warnings`, `cargo test --workspace --locked`, `prettier --check src`,
`pnpm check` and `pnpm test`.

