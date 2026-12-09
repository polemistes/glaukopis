# 0179 — Linux on ARM, and Pandoc as a package beside the packages

Date: 2026-12-09. Status: the Arch packages for aarch64 built the same day on the owner's Mac with Arch Linux ARM, from the tree at the tag `v0.3.3`; the deb and the rpm for ARM are not yet made. From the owner's words of that day in the brief.

## Context

Glaukopis is to be offered for Linux on ARM: packages for Arch, a deb and an rpm, the Arch package first. Both PKGBUILDs named `aarch64` already, and nothing in the program is written for one processor. What stood in the way was outside it: the package depends on `pandoc-cli` and its tests are run with it, and Arch Linux ARM has no package of Pandoc, nor anything of Haskell, neither the compiler nor one of the libraries the package of x86_64 is linked against.

Pandoc publishes a build of its own for Linux on ARM, one program that needs nothing of the system. It is what the deb, the rpm and the installers for Windows and macOS already carry.

## Decision

1. **The Arch packages for aarch64 are made by the same PKGBUILDs**, unchanged, on Arch Linux ARM: `glaukopis` and `glaukopis-server`, named as on x86_64 (`PKGEXT=.pkg.tar.zst`, where `makepkg` there would say `.pkg.tar.xz`).
2. **Pandoc is a package of its own where the repositories have none**, installed beside the packages of Glaukopis, and not put inside them (the owner's word). `packaging/arch/pandoc/PKGBUILD` makes it for aarch64: the program Pandoc publishes for ARM, as it is, with its manual pages, at a version and a checksum the PKGBUILD names. It says that it provides `pandoc-cli`, so the package of Glaukopis depends on the same on both processors.
3. **It is offered beside the packages of Glaukopis for aarch64**, and installed with them or before them.

## Chosen in building this, not asked about

- **The package is named `pandoc-bin`**, as the one in the AUR, which is the same program from the same place at the same version and says the same of itself (`provides` `pandoc` and `pandoc-cli`, `conflicts` `pandoc-cli`). Whoever has that one needs nothing from here, and a helper for the AUR keeps this one up to date. Ours holds less: the program and its manual pages, without the data files and the completions of shells the AUR's adds, which Glaukopis asks nothing of. Said to the owner, who may want a name of its own for it.
- **Not compiled from its sources**, which the owner asked about: answered in the brief. Without Haskell in the repositories the compiler would itself be fetched as a program built elsewhere, and what came out would be a program of the kind Pandoc publishes.
- **First put inside the package of Glaukopis** for aarch64, as the deb has it, and taken out again on the owner's question: nothing of that is left in the PKGBUILDs.
- `.gitignore` leaves out packages of any compression under `packaging/`.

## What was found in building it

- The machine: Arch Linux ARM on a MacBook Air with Apple silicon, pages of 16 kB, Rust 1.100.1, Node 26.14, pnpm 12.26, WebKitGTK 2.54.4. The application and the server built in under three minutes; nothing in the tree had to be changed for the processor or the size of a page.
- Pandoc's program for ARM runs there (`pandoc 3.14`), as `pandoc-bin` installed.
- The packaged program was started off-screen by the harness (`GLAUKOPIS_E2E_BINARY`, `e2e/smoke.mjs`): the window drawn, no error on the page.
- **`makepkg` in a new clone stops in `check()`** where the tree itself has no `node_modules`: the build copy lies inside the tree (`packaging/arch/src/`), and vitest there does not start (*Tsconfig not found*, from the bundler that prepares the dependencies), though the copy has everything of its own. With `pnpm install` run once in the tree it starts and all tests pass; a copy built outside any tree is not touched by it. The same must hold for `release/PKGBUILD` built inside a clone. `packaging/arch/README.md` says it.
- **The tests of the package were not run to their end as `check()` runs them**, and the packages were made with `--nocheck`. The machine has 14 GB of memory and no swap: one compiler making the core's test program in the release profile takes more than 6 GB by itself, and with the desktop beside it there is not that much to give. The first try, under a cap of two thirds of the memory, ran the whole machine out of it; the kernel ended the compiler in the build's unit.
- What was run instead: the tests of the interface in the build copy (332 files, 3142 tests, all passed), and the tests of the core and the server in the development profile, without the fonts of Typst as the package is built: every test program passed but one test of the core, `export::tests::latex_markdown_and_pdf`, which sets a document in British English by LaTeX and takes it that a machine with LaTeX has the hyphenation of British English. This one has TeX Live without `texlive-langenglish`. It says nothing of the processor.
- The file `capped.sh`, which CLAUDE.md names for heavy builds, is in no clone: it was never in git. One was written on this machine and left out of git, for the owner to say which goes in; its cap is half of the memory.

## Consequences

- The page of packages has no place yet for the packages of ARM; the folder of a release is made on the owner's other computer, where these files have to be brought.
- When Pandoc publishes a new version, `pandoc/PKGBUILD` gets its number and checksum; nothing else follows it.
- The deb and the rpm for ARM bring Pandoc along as those of x86_64 do, from Pandoc's build for ARM; the workflow builds them on GitHub's machines for x86_64 only, and how those of ARM are built is to be decided when they are made.

## Addendum, 2026-12-09: the package of Pandoc is for a time

The owner, having installed the package and tried the program (*it seems to work fine*): Pandoc is to be got into the repositories of Arch Linux ARM itself, so a package of our own is for the time until then, and its name matters little. It stays `pandoc-bin`. When Arch Linux ARM has `pandoc-cli`, `packaging/arch/pandoc/` is taken away and nothing else changes: the package of Glaukopis depends on `pandoc-cli` already.

How the two computers Glaukopis is now developed on work together, and who makes what of a release, is in `docs/two-computers.md`.

## Addendum, 2026-12-09: the deb and the rpm of ARM are made on GitHub

Asked how the deb and the rpm of ARM are to be built, the owner took what was proposed: on GitHub, in the workflow *Installers*, as those of x86_64 are.

1. **Each job of the workflow has a row on `ubuntu-24.04-arm`**, the machine with an ARM processor that GitHub gives a public repository, beside the row on `ubuntu-24.04`. The steps are the same for both and ask the machine which it is: the Pandoc that comes along is the one of its processor (`…-linux-arm64.tar.gz`), and so is nfpm, by a checksum of its own.
2. **The files** are `Glaukopis_X.Y.Z_arm64.deb` and `Glaukopis-X.Y.Z-1.aarch64.rpm`, as Tauri names them, and the server's `glaukopis-server_X.Y.Z_arm64.deb` and `glaukopis-server-X.Y.Z-1.aarch64.rpm`; the artifacts of the run are `glaukopis-linux-arm` and `glaukopis-server-linux-arm`.
3. **`packaging/server/nfpm.yaml` reads the processor from `ARCH`**, as a deb names it (amd64, arm64); nfpm gives an rpm its own name for it.
4. The steps that were for the row named `linux` are for any machine with Linux (`runner.os == 'Linux'`); the server's zip is for those without.

Not built on the Mac itself: a program built on Arch asks for newer libraries of the system than Debian 13 and Ubuntu 24.04 have.

What was checked: both files read as YAML, each job with its five machines and its steps for Linux; that nfpm 2.48.0 takes `arch` from the environment and names an rpm of `arm64` `aarch64`, read in its sources; the checksum of its build for ARM, as GitHub and its own list of checksums say it; and that Pandoc's build for ARM runs, on the Mac. **The rows have not run**: the workflow is started by the owner or by a tag, and its first run is the trial. The files it makes are to be tried on a Debian or an Ubuntu and a Fedora on ARM before they are offered. The guide of the server and the page of packages name the files of x86_64 alone until a release has those of ARM.
