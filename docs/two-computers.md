# Two computers

From 2026-12-09 Glaukopis is developed in two places, which meet only
through the repository on GitHub:

- **the first computer**, the owner's Arch Linux on x86_64, where everything
  was made until then and where a release is made;
- **the second**, a MacBook Air with Apple silicon and Arch Linux ARM
  (aarch64), set up that day, where the packages for Linux on ARM are made.

This note is how the session that set up the second thinks the two should
work together. It was written on the owner's word, to be read on the first
computer; the owner has not gone through its points one by one, and
whoever reads it there should say where it is wrong. Its last part is what
it asks of the first computer.

## One tree, on GitHub

`main` on GitHub is the tree. What is only on one computer does not exist
for the other.

- **Before anything is changed**, `git fetch`, and where `origin/main` has
  moved, `git pull --rebase`. The other computer may have pushed since the
  last session, as it did twice on the first day.
- **One's own commits are put on top of `origin/main` by rebase**, never
  merged, and `main` is never pushed by force: the log stays one line, as
  it is.
- **A session ends by saying what is not pushed.** Pushing waits for the
  owner's word, as CLAUDE.md has it; but commits that stay on one computer
  are where the two come apart, so the owner is told each time, and is
  asked.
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
  logs;
- what was never in git: **`capped.sh`**, which CLAUDE.md names;
- what Claude remembers between sessions: each computer has its own memory,
  and neither knows what the other was told. What both must know goes into
  the repository: the brief, a record, CLAUDE.md, this note;
- the keys: the key the app for Android is signed with (`~/.android/`) is on
  the first computer;
- the writer's own data, which no session touches on either.

So a file CLAUDE.md names may not be on the computer one works on. Look
before leaning on it.

## What each computer is

**The first** (to be written by a session there: its memory, what a full
build and a full run of the scripts take, what is installed for LaTeX and
Tesseract).

**The second**: 14 GB of memory and no swap, ten cores, pages of 16 kB;
`sudo` asks for the owner's password, so the owner installs packages, given
the exact command.

- Memory decides how things are built there. The release build of the
  application fits (8 GB at its most with ten compilers at once). The
  core's test program in the release profile does not: one compiler takes
  more than 6 GB. So the packages are made with `makepkg --nocheck`, and the
  tests are run in the development profile. A heavy command is run under a
  cap of 6 GB with four compilers at once (`CAPPED_MEMORY=6G ./capped.sh
  <name> env CARGO_BUILD_JOBS=4 …`); a cap of two thirds of the memory once
  ran the whole machine out of it.
- Arch Linux ARM has no Pandoc: `pandoc-bin` from
  `packaging/arch/pandoc/PKGBUILD` is installed there (record 0179). The
  owner means to get Pandoc into the repositories of Arch Linux ARM; that
  package is for the time until then.
- `makepkg` there names packages `.pkg.tar.xz` unless given
  `PKGEXT=.pkg.tar.zst`.
- The scripts of `e2e/` run there (Xvfb and WebKitWebDriver are installed);
  only `e2e/smoke.mjs` has been run, against the packaged program.

## A release, between the two

The first computer makes the release as before: the version, the tag, the
workflow *Installers*, the Arch packages of x86_64, the folder of the
release, the page, the checksums, the release on GitHub.

For Linux on ARM, proposed:

1. **The Arch packages of aarch64** are built on the second computer, from
   `packaging/arch/release/PKGBUILD` once the tag is pushed and that
   PKGBUILD has the checksum of its archive, so that they are built from
   the same archive as those of x86_64; and `pandoc-bin` with them while
   Arch Linux ARM has no Pandoc.
2. **They reach the release through the release on GitHub**: the second
   computer adds its files to it (`gh release upload vX.Y.Z …`), on the
   owner's word, and the first fetches them into the folder of the release
   (`gh release download`), where they get their checksums and their lines
   on the page. Nothing is carried by hand.
3. **The deb and the rpm of ARM** are made on GitHub with the others, by a
   row of the workflow on a machine with an ARM processor: not yet decided
   (asked of the owner on 2026-12-09), and not built.

Until this is settled a release is complete without ARM, and the packages
of ARM follow it.

Where 0.3.3 stands: the release is out, without ARM. `glaukopis`,
`glaukopis-server` and `pandoc-bin` for aarch64 are built on the second
computer, from the tree at the tag `v0.3.3` by the PKGBUILD of the tree,
and installed there. They are in no folder of a release, not on GitHub and
not on the page.

## Asked of the first computer

1. **`capped.sh`**: put yours into git, if the owner agrees. It is the one
   that has been used; the second computer wrote one of its own for want of
   it, which is untracked there and gives way to yours. It must let the cap
   be set for the machine it runs on (the second's reads `CAPPED_MEMORY`,
   and takes half of the memory where nothing is said); say how yours does.
2. **`.claude/briefs/common.md`**, which CLAUDE.md tells agents in worktrees
   to read, is ignored by git and so not on the second computer. Should it
   be in git?
3. **The page of packages** has no place for ARM. When the owner wants the
   packages of ARM on it: a line for aarch64 under *Arch Linux*, with
   `pandoc-bin` and why it is there, and later the deb and the rpm.
4. **Write the part about the first computer above**, and correct what is
   wrong in the rest.
