# Releases, only when the owner asks

The version in `Cargo.toml`, `Cargo.lock`, `package.json`,
`src-tauri/tauri.conf.json`, `src-phone/tauri.conf.json` (the app for Android, whose file `glaukopis-snippets-x.y.z.apk`, by the owner's word of 2026-12-03, is signed with the release key in `~/.android/`), `packaging/arch/PKGBUILD`
and `packaging/web/packages/version.txt`
(which tells the installations of Windows and macOS that it is out); a `v*` tag starts the Installers workflow;
the Arch packages are built in the package repository filoktetes, as said below; the website
folder `packaging/release-x.y.z/` gets the files, checksums and notes, and the
owner uploads it. Language packages come from
`scripts/make-language-packages.py` into `packaging/languages/out`, uploaded
by the owner too.

A release on GitHub is a release, not a pre-release, named *Glaukopis
x.y.z* and nothing more: never "a version to test", and no paragraph about
testing in its notes. That much
may not work as expected, and may break things, is said until 1.0.0 in the
description of the program, on GitHub and at the top of the page of packages
(the owner, 2026-12-30). The top of that page and the text of the release also
say which packages have been tried, and that the others are not tested: only
those for Arch Linux have been (the owner, 2026-12-30). A system is taken out of
that sentence when somebody has tried its package.

## The Arch packages

They are in the owner's package repository for Arch Linux,
<https://manteion.no/filoktetes/>, for x86_64 and for aarch64, and the same
files are offered on the page of packages and with the release on GitHub (the
owner, 2026-12-30). They are built there and nowhere else: a package made with
`makepkg` alone holds the name of the user, the path it was built in and the
list of all that is installed on the computer. The PKGBUILD only builds: the
tests are run before the tag, and at GitHub, and not once more here (the owner,
2026-12-30).

The repository is the folder `filoktetes` beside this one, on GitHub the
private `polemistes/filoktetes`. A session of this project works in it for a
release: in `packages/glaukopis`, `packages/pandoc-bin` and the lines about them
on its front page, and nowhere else. Its `README.md` says how its scripts are
used, and holds where this says otherwise.

1. **The PKGBUILD**, when the tag is out: in `packages/glaukopis/PKGBUILD`,
   `pkgver` to the new version, `pkgrel` to 1, and `updpkgsums` in that folder
   for the checksum of the tag's archive. What was changed in
   `packaging/arch/PKGBUILD` here since the last release (what it depends on,
   which files it installs) is changed there too. Commit and push it, so that
   the second computer can build.
2. **x86_64**, on the first computer, from this folder:
   `CAPPED_MEMORY=8G ./capped.sh filoktetes-x.y.z env JOBS=4 "$(realpath ../filoktetes)/build.sh" glaukopis`
   (6.3 GB at the most; `JOBS` is what tells the build there how many compilers
   it has). The packages are signed and lie in `repo/x86_64/` there. Nothing is
   uploaded.
3. **aarch64**, on the second computer (`docs/two-computers.md`). The first
   fetches the packages and adds them with `./add.sh`, which puts them in
   `repo/aarch64/`.
4. **The folder of the release** gets the packages of `repo/x86_64/` and
   `repo/aarch64/`, without their `.sig`, and `packages/glaukopis/PKGBUILD`.
   They are the same files, so nobody meets two packages of one version that
   differ, which pacman refuses.
5. **`./publish.sh --dry-run`, and `./publish.sh`** when the owner has said
   yes, with the packages of both architectures in place. This comes before
   the page of packages is uploaded, since the page says that the version is
   there. It uploads all that is in `repo/`, also what another project has
   added: say what that is when asking.

Where only the packaging is changed after a release, `pkgrel` is raised by
one, and the files, their names and the checksums are changed on the page and
on GitHub too.
