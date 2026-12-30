## What the core says of the pages of a document, shown in the view Pages.

# What could not be found, in error-not-found: "not found: the pages of the document".
core-pages-the-pages = sidene til dokumentet
core-pages-stopped = Sidene lages ikke lenger.
core-pages-time = Det tok for lang tid å lage sidene, og arbeidet ble stoppet.
core-pages-memory = Det krevde for mye minne å lage sidene, og arbeidet ble stoppet.
# $message: why, as the system or the program said it, in English.
core-pages-ended = Sidene kunne ikke lages: { $message }
# The pages are made by a process of their own, and the system would not start it.
core-pages-not-started = Sidene kunne ikke lages: prosessen som lager dem, kunne ikke startes.
# The design is how the document looks: its letters, its pages. $message: what is wrong in it, in English.
core-pages-design-unread = Utformingen kunne ikke leses, og standarden brukes: { $message }
# $path: the name of the setting, as it is kept: styles/text/size.
core-pages-change-unread = En endring i utseendet til dokumentet kunne ikke leses, og er utelatt: { $path }
# Words of the text that point to the page something stands on: “see page 47”.
core-pages-nowhere = { $count ->
    [one] En sidehenvisning i teksten viser til noe som ikke står på noen side. Den er satt som ?.
   *[other] Sidehenvisninger i teksten viser, på { $count } steder, til noe som ikke står på noen side. De er satt som ?.
}
# Where a PDF was asked for.
core-pages-none = Dokumentet har ingen sider.
# A profile says how a printing press prints, so that the colours of a document can be made its inks. $name: the name of the profile; $message: why, as the program said it, in English.
core-pages-press-unread = Utdataprofilen «{ $name }» kunne ikke leses: { $message }
# The profile is of a screen or a scanner, not of a press that prints in inks.
core-pages-press-not-inks = «{ $name }» er ingen utdataprofil.
# A file for a printing press names the profile of the press in it, which must be of a version that its standard (PDF/X-4) knows. $version: as 4.3.
core-pages-press-too-new = Utdataprofilen «{ $name }» er av versjon { $version }, som er nyere enn en PDF for trykk kan ha: høyst 4.2.
# The title of a PDF for print, where the document has none.
core-pages-untitled = Uten tittel
# A PDF for an archive (PDF/A) has every letter drawn in a font that is in it. $letters: the letters; $page: the number of the page, or 0 where it is not known.
core-pages-archive-letters = { $page ->
    [0] En PDF/A kan ikke lages: bokstavene «{ $letters }» finnes ikke i noen skrift som er der.
   *[other] En PDF/A kan ikke lages: bokstavene «{ $letters }» på side { $page } finnes ikke i noen skrift som er der.
}
# $font: the name of the font, as it names itself.
core-pages-archive-licence = En PDF/A kan ikke lages: lisensen til skriften «{ $font }» tillater ikke at den legges inn i en fil.
# A shading that repeats or goes round, as a drawing may have, is not allowed in a PDF for an archive. $page as above.
core-pages-archive-shading = { $page ->
    [0] En PDF/A kan ikke lages: et bilde har en fargeovergang som gjentar seg eller går rundt, og det kan ikke en slik fil ha.
   *[other] En PDF/A kan ikke lages: et bilde på side { $page } har en fargeovergang som gjentar seg eller går rundt, og det kan ikke en slik fil ha.
}
# A special ink is an ink of its own, printed by its name. $name: its name.
core-pages-archive-ink = En PDF/A kan ikke lages: spesialfargen «{ $name }» er definert på to måter.
core-pages-archive-too-large = En PDF/A kan ikke lages: dokumentet er større enn en slik fil kan være.
core-pages-archive-not-made = En PDF/A kunne ikke lages av dette dokumentet.
# A file that was to be the profile of a press is far larger than any such is.
core-pages-press-too-large = «{ $name }» er for stor til å være en utdataprofil.
