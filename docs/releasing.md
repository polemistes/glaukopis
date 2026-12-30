# Releases, only when the owner asks

The version in `Cargo.toml`, `Cargo.lock`, `package.json`,
`src-tauri/tauri.conf.json`, `src-phone/tauri.conf.json` (the app for Android, whose file `glaukopis-snippets-x.y.z.apk`, by the owner's word of 2026-12-03, is signed with the release key in `~/.android/`), `packaging/arch/PKGBUILD`,
`packaging/arch/release/PKGBUILD` and `packaging/web/packages/version.txt`
(which tells the installations of Windows and macOS that it is out); a `v*` tag starts the Installers workflow;
the Arch package is built from `packaging/arch` in a capped unit; the website
folder `packaging/release-x.y.z/` gets the files, checksums and notes, and the
owner uploads it. Language packages come from
`scripts/make-language-packages.py` into `packaging/languages/out`, uploaded
by the owner too.

A release on GitHub is a release, not a pre-release, named *Glaukopis
x.y.z* and nothing more: never "a version to test", and no paragraph about
testing in its notes. That much
may not work as expected, and may break things, is said until 1.0.0 in the
description of the program, on GitHub and at the top of the page of packages
(the owner, 2026-12-30).
