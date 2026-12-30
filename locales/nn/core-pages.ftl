## What the core says of the pages of a document, shown in the view Pages.

# What could not be found, in error-not-found: "not found: the pages of the document".
core-pages-the-pages = sidene til dokumentet
core-pages-stopped = Sidene blir ikkje laga lenger.
core-pages-time = Det tok for lang tid å lage sidene, og arbeidet vart stoppa.
core-pages-memory = Det kravde for mykje minne å lage sidene, og arbeidet vart stoppa.
# $message: why, as the system or the program said it, in English.
core-pages-ended = Sidene kunne ikkje lagast: { $message }
# The pages are made by a process of their own, and the system would not start it.
core-pages-not-started = Sidene kunne ikkje lagast: prosessen som lagar dei, kunne ikkje startast.
# The design is how the document looks: its letters, its pages. $message: what is wrong in it, in English.
core-pages-design-unread = Utforminga kunne ikkje lesast, og standarden blir brukt: { $message }
# $path: the name of the setting, as it is kept: styles/text/size.
core-pages-change-unread = Ei endring i utsjånaden til dokumentet kunne ikkje lesast, og er utelaten: { $path }
# Words of the text that point to the page something stands on: “see page 47”.
core-pages-nowhere = { $count ->
    [one] Ei sidetilvising i teksten viser til noko som ikkje står på noka side. Den er sett som ?.
   *[other] Sidetilvisingar i teksten viser, på { $count } stader, til noko som ikkje står på noka side. Dei er sette som ?.
}
# Where a PDF was asked for.
core-pages-none = Dokumentet har ingen sider.
# A profile says how a printing press prints, so that the colours of a document can be made its inks. $name: the name of the profile; $message: why, as the program said it, in English.
core-pages-press-unread = Utdataprofilen «{ $name }» kunne ikkje lesast: { $message }
# The profile is of a screen or a scanner, not of a press that prints in inks.
core-pages-press-not-inks = «{ $name }» er ingen utdataprofil.
# A file for a printing press names the profile of the press in it, which must be of a version that its standard (PDF/X-4) knows. $version: as 4.3.
core-pages-press-too-new = Utdataprofilen «{ $name }» er av versjon { $version }, som er nyare enn ein PDF for trykk kan ha: høgst 4.2.
# The title of a PDF for print, where the document has none.
core-pages-untitled = Utan tittel
# A PDF for an archive (PDF/A) has every letter drawn in a font that is in it. $letters: the letters; $page: the number of the page, or 0 where it is not known.
core-pages-archive-letters = { $page ->
    [0] Ein PDF/A kan ikkje lagast: bokstavane «{ $letters }» finst ikkje i noka skrift som er der.
   *[other] Ein PDF/A kan ikkje lagast: bokstavane «{ $letters }» på side { $page } finst ikkje i noka skrift som er der.
}
# $font: the name of the font, as it names itself.
core-pages-archive-licence = Ein PDF/A kan ikkje lagast: lisensen til skrifta «{ $font }» tillèt ikkje at den blir lagd inn i ei fil.
# A shading that repeats or goes round, as a drawing may have, is not allowed in a PDF for an archive. $page as above.
core-pages-archive-shading = { $page ->
    [0] Ein PDF/A kan ikkje lagast: eit bilete har ein fargeovergang som gjentek seg eller går rundt, og det kan ikkje ei slik fil ha.
   *[other] Ein PDF/A kan ikkje lagast: eit bilete på side { $page } har ein fargeovergang som gjentek seg eller går rundt, og det kan ikkje ei slik fil ha.
}
# A special ink is an ink of its own, printed by its name. $name: its name.
core-pages-archive-ink = Ein PDF/A kan ikkje lagast: spesialfargen «{ $name }» er definert på to måtar.
core-pages-archive-too-large = Ein PDF/A kan ikkje lagast: dokumentet er større enn ei slik fil kan vere.
core-pages-archive-not-made = Ein PDF/A kunne ikkje lagast av dette dokumentet.
# A file that was to be the profile of a press is far larger than any such is.
core-pages-press-too-large = «{ $name }» er for stor til å vere ein utdataprofil.
