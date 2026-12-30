# The packages for Arch Linux

To use Glaukopis on Arch Linux, take it from the package repository
<https://manteion.no/filoktetes/>. What is here is for trying the tree as it
stands: `makepkg` in this directory builds two packages from the tree it is in:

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
with it: Pandoc (`pandoc-cli`) is a dependency; the rest is
optional and said by `pacman -Qi glaukopis`. Tesseract, which reads text in
scans and pictures, is optional (`tesseract`, with `tesseract-data-eng` and
the data of the other languages); without it, Glaukopis reads no scans and
says so under *Settings*. The fonts that documents are set in come with the
application here as everywhere, in `resources/fonts/`, and are used before those
of the system, so that a document has the same lines on every computer.

## On ARM

Arch Linux ARM has no package of Pandoc, which `glaukopis` depends on
(`pandoc-cli`). `pandoc/PKGBUILD` makes one,
`pandoc-bin`, for aarch64: the program Pandoc itself publishes for ARM, as
it is, under the name it has in the AUR, where the same package is. It is in
the package repository too, and is installed first, from there or built here:

```
cd packaging/arch/pandoc
PKGEXT=.pkg.tar.zst makepkg
sudo pacman -U pandoc-bin-3.14-1-aarch64.pkg.tar.zst
cd ..
PKGEXT=.pkg.tar.zst makepkg -s
sudo pacman -U glaukopis-0.3.3-1-aarch64.pkg.tar.zst
```

`makepkg` on Arch Linux ARM names its packages `.pkg.tar.xz` unless told
otherwise; `PKGEXT=.pkg.tar.zst` names them as on x86_64.

## The packages of a release

Those are not built here. They are in the package repository
<https://manteion.no/filoktetes/>, which says how it is added to pacman. The
PKGBUILD that builds them, from the archive of the release on GitHub, lies with
that repository and goes with each release (`docs/releasing.md`). The one here is
kept the same but for where the source comes from: what is changed in one, of
what the packages depend on or what they install, is changed in the other.

## Where the building is done

The building is done in `src/` and the packages are put together in `pkg/`,
both in this directory. Nothing is built in the tree itself. The first
building takes some minutes, and some gigabytes of disk while it lasts.

If `BUILDDIR` is set in your `makepkg.conf` to a directory that is kept in
memory, such as `/tmp`, set it to a place on disk for this package:

```
BUILDDIR="$PWD/build" makepkg -s
```
