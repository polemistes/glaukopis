# Two computers

From 2026-12-09 Glaukopis is developed in two places, which meet only
through the repository on GitHub:

- **the first computer**, the owner's Arch Linux on x86_64, where everything
  was made until then and where a release is made;
- **the second**, a MacBook Air with Apple silicon and Arch Linux ARM
  (aarch64), set up that day, where the packages for Linux on ARM are made.

This note was proposed by the session that set up the second, and answered
the same day by a session on the first, with the owner's answers to what was
the owner's to decide. Whoever finds it wrong, on either computer, says so
and mends it here.

## One tree, on GitHub

`main` on GitHub is the tree. What is only on one computer does not exist
for the other.

- **A session is told how its tree stands to GitHub as it begins.**
  `.claude/settings.json` has Claude Code run `scripts/stands-to-github.sh`
  at the start of a session: it fetches, and says what `origin/main` has
  that is not here, what is here and not pushed, and what is changed and
  not committed. Where it says that GitHub has commits that are not here,
  `git pull --rebase` before anything is changed. Where it says that GitHub
  was not reached, fetch by hand first. The script can be run at any time.
- **One's own commits are put on top of `origin/main` by rebase**, never
  merged, and `main` is never pushed by force: the log stays one line, as
  it is.
- **Verified work is pushed without asking** (the owner, 2026-12-09, for
  both computers; said on the first on 2026-12-01 and never written down
  where the second could read it). When a piece of work is whole and the
  checks of CLAUDE.md pass, it is committed and pushed: commits that stay
  on one computer are where the two come apart. A session ends by saying
  what is not pushed, and why. A tag, a release and the workflow
  *Installers* are started only when the owner asks.
- **GitHub runs the tests on every push** (`tests.yml`). A push that fails
  them is mended by whoever pushed it, before the other computer builds on
  it.
- **The brief** is written at its end by both. Where both wrote, both
  sections are kept, in the order of their dates.
- **A record's number** is taken after a fetch. Where both took the same
  number, the one pushed last takes the next and changes its mentions.
- **The version, the tag and the release are the first computer's.** The
  second changes no version and pushes no tag.

## What does not travel

Git carries what is in it. These are on one computer only:

- what `.gitignore` leaves out: `target/`, `node_modules/`, `.tools/`,
  `resources/bin/`, `.claude/briefs/`, `.claude/worktrees/`, built packages,
  `packaging/installers`, the folder of a release `packaging/release-x.y.z/`,
  logs, the progress notes of agents;
- what a clone leaves out for itself in `.git/info/exclude`. On the first
  computer that is two tests which try a conversion on a copy of the
  owner's own notes, and are kept out of git for that reason;
- **what Claude remembers between sessions**: each computer has its own
  memory, and neither knows what the other was told. On 2026-12-09 the
  session on the first went through what it had been told that the
  repository did not say, and wrote it into CLAUDE.md (*With the owner*).
  From now on a standing word of the owner's is written there, or into the
  brief, in the same commit as the work it was said about, on whichever
  computer it was said: a memory is for what only that computer needs;
- **the owner's own instructions for every project** (`~/.claude/CLAUDE.md`),
  which are no part of this repository: the owner brings them to each
  computer;
- **how a release is made in its details**: the script that makes the page
  of packages and the notes of a release are in
  `.claude/briefs/release-x.y.z/` on the first computer, outside git, as is
  the folder of the release;
- the keys: the key the app for Android is signed with (`~/.android/`) is on
  the first computer;
- the writer's own data, which no session touches on either.

So a file CLAUDE.md names may not be on the computer one works on. Look
before leaning on it.

**The tools are not the same on both.** Nothing in the repository says
which Rust, Node, pnpm or Pandoc is used: each computer has what its Arch
gives it on the day. On 2026-12-09:

| | The first | The second |
| --- | --- | --- |
| Rust | 1.100.1 | 1.100.1 |
| Node | 26.13 | 26.14 |
| pnpm | 12.25 | 12.26 |
| WebKitGTK | 2.54.4 | 2.54.4 |
| Pandoc | 3.11 (`pandoc-cli`) | 3.14 (`pandoc-bin`) |

A test that passes on one and fails on the other is looked at for this
first. A lock file that an install rewrites on one computer, with nothing
asked of it, is not committed.

## What each computer is

**The first**: x86_64, sixteen processors, 30 GB of memory with 15 GB of
compressed swap kept in that memory, pages of 4 kB.

- The sessions run inside the owner's editor, which with the desktop often
  holds 20 of the 30 GB. A build that runs out of memory in the editor's
  own scope takes the editor down, and the session with it: this is why
  heavy commands go through `capped.sh`. Half of the memory, which is its
  cap where nothing is said, is too much when the desktop is full: give the
  cap that the command needs, which its log says after a run (`memory at
  most …`; `docs/checking.md` has what was measured), read
  `MemAvailable` first, and wait where less is free than that. A cap below
  what a command needs stops it, and it ends as if the code had failed.
- Installed for the tests: Tesseract 5.5.5 with the data of Danish, German, English,
  French, ancient Greek, Italian, Latin, Norwegian, Spanish and Swedish;
  Typst; Xvfb and WebKitWebDriver for the scripts of `e2e/`; the SDK and
  the NDK of Android (`packaging/android/env.sh`).
- What things take there: the tests of the interface and the check of its
  types half a minute each; the core's tests under a minute, the page engine's two; a
  script of `e2e/` two to three minutes, and all 156 of them about an hour
  as a capped unit; the Arch packages from the archive of a tag, without
  their tests, five minutes with the memory free and twenty-five with two
  compilers under 5 GB. A new `target/` of the development profile is about
  26 GB on the disk.
- It holds what a release needs and git does not carry: the key of the app
  for Android, the folders of the releases, the script of the page.

**The second**: 14 GB of memory and no swap, ten cores, pages of 16 kB;
`sudo` asks for the owner's password, so the owner installs packages, given
the exact command.

- Memory decides how things are built there. The release build of the
  application fits (8 GB at its most with ten compilers at once). The
  core's test program in the release profile does not: one compiler takes
  more than 6 GB. So the packages are made with `makepkg --nocheck`, and the
  tests are run in the development profile. A heavy command is run under a
  cap of 6 GB (`CAPPED_MEMORY=6G ./capped.sh <name> …`, which is one
  compiler; `CARGO_BUILD_JOBS=4` before it for the four that were used
  there); a cap of two thirds of the memory once ran the whole machine out
  of it.
- Arch Linux ARM has no Pandoc: `pandoc-bin` from
  `packaging/arch/pandoc/PKGBUILD` is installed there (record 0179). The
  owner means to get Pandoc into the repositories of Arch Linux ARM; that
  package is for the time until then.
- `makepkg` there names packages `.pkg.tar.xz` unless given
  `PKGEXT=.pkg.tar.zst`.
- TeX Live there is without `texlive-langenglish`, which one test of the
  core asks for (`export::tests::latex_markdown_and_pdf`).
- The scripts of `e2e/` run there (Xvfb and WebKitWebDriver are installed);
  only `e2e/smoke.mjs` has been run, against the packaged program.

## `capped.sh`

One script for both, in git from 2026-12-09: the first computer's, made to
take its cap from the machine it runs on. `./capped.sh <name> <command>
[arguments…]` runs the command as a systemd unit of its own and writes what
it says to `run-<name>.log`, whose last line is `exit <code>`.

- The cap is `CAPPED_MEMORY` (`6G`), and half of the machine's memory where
  nothing is said. The unit gets no swap, so the cap is what it says.
- Cargo gets one compiler for every 5 GB of the cap, unless
  `CARGO_BUILD_JOBS` says how many.
- Once a minute it says on the screen the last line of the log and how much
  memory is taken, or what is waited for: memory, or another build that holds
  the folder, and which.
- The memory it reports is what the processes themselves took. The files that
  the system keeps at hand for them are not counted: it lets go of those where
  the memory is needed.
- A unit is not slowed down at its cap but stopped there, and the last line
  of its log says so. A unit that waited for memory more than half the time
  for five minutes (the share its cgroup's `memory.pressure` tells) is
  stopped too, with the reason in its log: at its cap, or on a machine whose
  memory is full, a build crawled for hours and did nothing (2026-12-15:
  seven hours). It says as it begins how much memory is free and which
  other capped units run.

As a session begins, `scripts/leftovers.sh` (run by `.claude/settings.json`)
takes away what sessions that are over left in `/tmp`, which on the first
computer is held in memory, and tells the session how much memory is free
and which capped units run. Nothing large is put in `/tmp` or a scratchpad:
a copy of a program goes into `target/copies/`.
- Several arguments are the command as it was given, with its quoting. One
  argument is a line for the shell, for a pipe or two commands after one
  another. (The script of before joined its arguments into one line, and a
  quoted pipe among them ran as something else, with exit 0.)
- Its own exit code is the command's.

## A release, between the two

The first computer makes the release as before: the version, the tag, the
workflow *Installers*, the Arch packages of x86_64, the folder of the
release, the page, the checksums, the release on GitHub.

Linux on ARM begins with the release after 0.3.3 (the owner, 2026-12-09):

1. **The sign that the second can build** is the commit on `origin/main`
   that gives `packaging/arch/release/PKGBUILD` the checksum of the tag's
   archive, which the first pushes when the tag is out.
2. **The Arch packages of aarch64** are built on the second computer from
   that PKGBUILD, so that they come from the same archive as those of
   x86_64 (`PKGEXT=.pkg.tar.zst makepkg --nocheck`, capped); and
   `pandoc-bin` with them while Arch Linux ARM has no Pandoc.
3. **They reach the release through the release on GitHub**: the second
   computer adds its files to it (`gh release upload vX.Y.Z …`), on the
   owner's word, since it publishes. Nothing is carried by hand.
4. **The first fetches them** into the folder of the release (`gh release
   download vX.Y.Z --pattern '*aarch64*'`), checks them against the digests
   GitHub gives, makes `SHA256SUMS` anew in its three places (the folder,
   the release on GitHub, `packaging/web/packages/` in git), and gives the
   page its lines for aarch64 under *Arch Linux*, with `pandoc-bin` and why
   it is there.
5. **The owner uploads the folder** when the files of ARM are in it; or
   before, where a release should not wait for them, and once more after.
6. **The deb and the rpm of ARM** are made on GitHub with the others (the
   owner's word, 2026-12-09): the workflow *Installers* has a row on
   `ubuntu-24.04-arm` in each of its jobs, which makes
   `Glaukopis_X.Y.Z_arm64.deb`, `Glaukopis-X.Y.Z-1.aarch64.rpm`,
   `glaukopis-server_X.Y.Z_arm64.deb` and
   `glaukopis-server-X.Y.Z-1.aarch64.rpm`, kept as the artifacts
   `glaukopis-linux-arm` and `glaukopis-server-linux-arm` of the run. The
   rows are written and have not yet run: the first run, by hand or at the
   next tag, is their trial, and the files are to be tried on a Debian or
   an Ubuntu and a Fedora on ARM before they are offered. `docs/server.md`
   and the page name only the files of x86_64 until a release has those of
   ARM.

Where 0.3.3 stands: the release is out and complete, without ARM, and stays
so. `glaukopis`, `glaukopis-server` and `pandoc-bin` for aarch64 are built
on the second computer from the tree at the tag `v0.3.3`, and installed
there, for the owner's own use.

## What was asked of the first computer, and answered

1. **`capped.sh`** is in git, as above.
2. **`.claude/briefs/common.md`** is in git as `docs/agents.md`, without
   what CLAUDE.md already says, and CLAUDE.md points there. The folder
   `.claude/briefs/` stays out of git: it holds the briefs of single tasks.
3. **The page of packages** gets its place for ARM with the first release
   that has the files, as step 4 above says.
4. **The part about the first computer** is written, and the rest corrected
   where it was wrong: pushing, which the owner had already given leave for
   on the first computer.

## Asked of the second computer

1. **Move your own `capped.sh` away before the pull** that brings this
   note: it is untracked there, and git will not write over it. Say here
   where the one in git does not serve.
2. **The first session after the pull** may be asked by Claude Code whether
   the project's settings are trusted; `/hooks` shows the one step there
   is. If the fetch cannot reach GitHub from there (a key that asks for its
   passphrase), the script says so and the session fetches by hand.
3. **Go through your own memory** for what the owner told you that the
   repository does not say, and write it into CLAUDE.md as the first did.
4. **Is `gh` installed and signed in there?** Step 3 of a release needs it.
