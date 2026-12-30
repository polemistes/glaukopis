# The page of packages

`packages/index.html` is the page that lists the packages,
with what each file is, and the language packages of spelling and of OCR;
`packages/SHA256SUMS` holds the checksums of the installers and packages;
`packages/version.txt` names the newest version, `{"version": "X.Y.Z"}`,
which the installations of Windows and macOS ask for at their start, to say
that a newer one is out (record 0099). `packages/releases.html` holds what was new in every version,
the latest first; the page shows only what is new in the present one and links
to it. When a release is made, its list goes at the top of both. Both
go into the folder `glaukopis/` of robertemilberge.no, beside the installers,
the packages, and what `scripts/make-language-packages.py` makes
(`languages.txt` and the language packages; see `packaging/languages/README.md`).
Both lists are JSON under names that end in `.txt`: the site refuses every
address that ends in `.json`, as it does `.xml` and `.md`.
The links in the page are the file names, so the page and the files must be in
the same folder. The page links back to the front page of the site, `/`.

When the language packages change, change their names and sizes in the page
as well, from `packaging/languages/out/languages.txt`.

When a release is made (as 0.2.0 was): the Arch packages and their PKGBUILD come
from the package repository filoktetes (`docs/releasing.md`); the installers, the deb and
the rpm are made on GitHub by the workflow `Installers` when the tag `vX.Y.Z`
is pushed, and fetched with `gh run download <run> -D build/run-<run>`.
From the release after 0.2.6 the Mac comes twice, for Apple silicon and for
Intel: `Glaukopis_X.Y.Z_aarch64.dmg` and `Glaukopis_X.Y.Z_x64.dmg`, and the
server's `…-macos-aarch64.zip` and `…-macos-x86_64.zip`. The first time, the
page's macOS section gets the two Intel files, and loses its sentence that
there is no build for Intel Macs. All
of them, the PKGBUILD, the page, `version.txt` with the new version and the language packages
(`languages/out/*`) are gathered in one folder, `release-X.Y.Z/` (ignored by
git), and the checksums are made there:

```
cd release-X.Y.Z
sha256sum Glaukopis_*-setup.exe Glaukopis_*.msi Glaukopis_*.dmg glaukopis-*.pkg.tar.zst \
  PKGBUILD Glaukopis_*.deb Glaukopis-*.rpm > SHA256SUMS
```

From the first release with the notebook, the plugin for Firefox goes with
them: `packaging/firefox/glaukopis-notebook-<version>.xpi`, the file Mozilla
signed (see the README beside it), is copied into the folder, named in the
`sha256sum` above, and has a part of its own on the page, which says that
it is added to Firefox by opening it and needs Glaukopis with the notebook.

Under *Arch Linux* the page tells first how the package repository is added to
pacman, as the front page of <https://manteion.no/filoktetes/> does: the address,
the key and its fingerprint are the same in both. After that come the packages by
themselves. The number after the version in their names is the `pkgrel` of the
files: 1 for a new version, whatever it was in the release before; and
`pandoc-bin`, for ARM, has the version of Pandoc. The repository is published
before the page is uploaded.

Change the names and the sizes in the page, copy it, `releases.html` and
`SHA256SUMS` back here, and upload the whole folder into `glaukopis/` of the site.
`version.txt` goes up with the installers and not before them: an
installation told of a version whose installers are not there yet would
find the page without them.

The page stands on its own: one file, no scripts, its own styles, light and
dark with the system.
