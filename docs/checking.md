# Checking

How a change is checked, in this order. The short form is in `CLAUDE.md`.

1. **Edit first, format after.** `cargo fmt --all`; `pnpm format` (Prettier
   over `src/` only; never over `e2e/`, which is not Prettier-formatted).
   Exact-string edits break after a reflow.
2. **The interface.** `pnpm check` (svelte-check) and `pnpm test` (vitest);
   about half a minute each. The tests check that every message name used
   is in both languages with the same variables.
3. **The core.** `cargo test --workspace` (a minute or two) and
   `cargo clippy --workspace --all-targets -- -D warnings`. The contract test
   rewrites `contract.generated.ts`: commit it with the change.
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

   **Which checks, when** (the owner's word, 2026-11-05; the long dice of the
   pages, `dice.yml`, are left to GitHub, the owner's word of 2026-12-15):
   - *Every change*: steps 2 and 3 (step 3 where the Rust changed), and the
     scripts whose part the change touches, picked by the files changed: a
     new script for what is new, the script of each part whose look or
     behaviour changed (the path, Document properties …), and
     `languages` where words were added. Not the scripts of parts the change
     does not reach.
   - *Before a release, or a package the owner is to rely on*: every script
     (`pnpm e2e`), as a capped unit (step 5).
   - *Never in the way*: a package the owner asks for to try is built at
     once; it does not wait for scripts. Two capped units at once compete for
     memory and slow both: run one after the other.
5. **Heavy builds** (makepkg, a release build, a full e2e run) run as a capped
   systemd unit of their own: `./capped.sh <name> <command>` (output in
   `run-<name>.log`). An out-of-memory kill inside the editor's scope takes
   the whole editor down, and with it the session. **The cap is what the
   command needs, never less because little is free**: then wait, or run
   fewer at once (the owner, 2026-12-16, after days of builds stopped at
   caps too small for them, each taken for a failure of the code). Building
   the core's tests takes some 6 to 8 GB with one compiler, in its last step,
   whatever the jobs (7.7 GB for the tests of `pages::`, `export::` and
   `document::` together), so a cap of 8 GB leaves it no room:
   `CAPPED_MEMORY=12G` with one or two compilers (`CARGO_BUILD_JOBS`), never
   three (the owner, again the same day: *Make sure the compilers have enough
   memory*, after compilers froze or stopped at caps too tight). On the first
   computer some 15 to 16 GB is free with nothing else running, and a unit
   begins only where its cap and 2 GB more are free: a cap of 16 GB never
   begins there, and one of 12 GB runs alone. The window's program built for
   the scripts takes 7 GB with two compilers. The log says the most a command took and
   whether it was stopped at its cap (`memory at most …`, `stopped at its
   cap …`): a cap is given by that, and a run stopped there is no fault of
   the code. The script waits by itself, saying so, until the memory that is
   free covers its cap and 2 GB more, counting a unit begun in the last five
   minutes at its whole cap; caps are not added up, since a unit rarely takes
   its cap (the owner, 2026-12-16: *Just make sure it stops*, and then, that
   builds were not to wait with memory free). Let it wait; never lower a cap
   to get in sooner (`docs/two-computers.md` has what each computer bears). A unit that waits on memory is stopped by the script
   with the reason in its log: run it again when more is free, or with fewer
   jobs, never leave one to crawl. Nothing large goes
   into `/tmp` or a scratchpad, which are held in memory: a copy of a
   program goes into `target/copies/`.

CI (`tests.yml`) runs `pnpm build`, `cargo fmt --check`, clippy with
`-D warnings`, `cargo test --workspace --locked`, `prettier --check src`,
`pnpm check` and `pnpm test`.

