# The packages for Arch Linux

`makepkg` in this directory builds two packages from the tree it is in:

- `glaukopis`, the application;
- `glaukopis-server`, the collaboration server, which is needed only on the
  computer that is to be the server.

The dictionaries of spelling and the data of Tesseract's languages are not
packaged: they are imported in the application, under *Settings*, from the
project's server or from files (ADR 0032), and the system's Hunspell
dictionaries (`hunspell-en_us`, `hunspell-en_gb` and the others) and
Tesseract's data (`tesseract-data-*`) serve as well.

```
cd packaging/arch
makepkg -s
sudo pacman -U glaukopis-0.3.3-1-x86_64.pkg.tar.zst
```

The packages are made for the processor they are built on: x86_64 on Arch
Linux, aarch64 on Arch Linux ARM (as on a Mac with Apple silicon); see *On
ARM* below.


What the application needs on Arch comes from the repositories rather than
with it: Pandoc (`pandoc-cli`) and Libertinus (`otf-libertinus`), the serif
Typst sets with when a format asks for nothing else, and the font it sets
mathematics in here, are dependencies; the rest is
optional and said by `pacman -Qi glaukopis`. Tesseract, which reads text in
scans and pictures, is optional (`tesseract`, with `tesseract-data-eng` and
the data of the other languages); without it, Glaukopis reads no scans and
says so under *Settings*. The fonts that come with Typst are not compiled
into this build, as they are into the installers for Windows and macOS, since
here they are packages (`ttf-dejavu` for code, among the optional ones).
There is no package of New Computer Modern in the repositories; `otf-latin-modern`
stands in for it.

## On ARM

Arch Linux ARM has no package of Pandoc, which `glaukopis` depends on
(`pandoc-cli`) and its tests are run with. `pandoc/PKGBUILD` makes one,
`pandoc-bin`, for aarch64: the program Pandoc itself publishes for ARM, as
it is, under the name it has in the AUR, where the same package is. It is
built and installed first, and offered beside the packages of Glaukopis, to
be installed with them:

```
cd packaging/arch/pandoc
PKGEXT=.pkg.tar.zst makepkg
sudo pacman -U pandoc-bin-3.14-1-aarch64.pkg.tar.zst
cd ..
PKGEXT=.pkg.tar.zst makepkg -s
sudo pacman -U glaukopis-0.3.3-1-aarch64.pkg.tar.zst
```

`makepkg` on Arch Linux ARM names its packages `.pkg.tar.xz` unless told
otherwise; `PKGEXT=.pkg.tar.zst` names them as on x86_64, which is how the
packages of a release are named. Whoever has `pandoc-bin` from the AUR
already needs nothing but the package of Glaukopis.

In a new clone, run `pnpm install` in the tree once before `makepkg`: the
building is done inside the tree, and the tests of the interface do not
start there while the tree itself has no `node_modules` (record 0179).

The tests `makepkg` runs build the core once more in the release profile,
where one compiler takes more than 6 GB of memory. On a machine that has not
that much to spare, `makepkg --nocheck` makes the packages without them.

## The PKGBUILD of a release

`release/PKGBUILD` builds the packages of a release from its archive on
GitHub instead of from the tree, as that release had them (0.1.0 still with
the packages of dictionaries): it names the release's tag and
the checksum of its archive. It is the PKGBUILD to publish, with a release or
in the AUR; `makepkg -s` in `release/` builds it as any PKGBUILD. When a
release is made, set `pkgver`, put back `pkgrel` to 1 or carry it on, and
put in the checksum of the new archive, `sha256sum` of what
`https://github.com/polemistes/glaukopis/archive/refs/tags/vX.Y.Z.tar.gz`
gives.

The building is done in `src/` and the packages are put together in `pkg/`,
both in this directory. Nothing is built in the tree itself. The first
building takes some minutes, and some gigabytes of disk while it lasts.

If `BUILDDIR` is set in your `makepkg.conf` to a directory that is kept in
memory, such as `/tmp`, set it to a place on disk for this package:

```
BUILDDIR="$PWD/build" makepkg -s
```
