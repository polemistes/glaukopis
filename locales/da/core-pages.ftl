## What the core says of the pages of a document, shown in the view Pages.

# What could not be found, in error-not-found: "not found: the pages of the document".
core-pages-the-pages = dokumentets sider
core-pages-stopped = Siderne laves ikke længere.
core-pages-time = Det tog længere tid at lave siderne, end det må, og det blev standset.
core-pages-memory = Siderne brugte mere hukommelse, end de må, og blev standset.
# $message: why, as the system or the program said it, in English.
core-pages-ended = Siderne kunne ikke laves: { $message }
# The pages are made by a process of their own, and the system would not start it.
core-pages-not-started = Siderne kunne ikke laves: den proces, der laver dem, kunne ikke startes.
# The design is how the document looks: its letters, its pages. $message: what is wrong in it, in English.
core-pages-design-unread = Designet kunne ikke læses, og standarden bruges: { $message }
# $path: the name of the setting, as it is kept: styles/text/size.
core-pages-change-unread = En ændring af dokumentets udseende kunne ikke læses og er udeladt: { $path }
# Words of the text that point to the page something stands on: “see page 47”.
core-pages-nowhere = { $count ->
    [one] En sidehenvisning i teksten gælder noget, der ikke står på nogen side. Den er sat som ?.
   *[other] { $count } sidehenvisninger i teksten gælder noget, der ikke står på nogen side. De er sat som ?.
}
# Where a PDF was asked for.
core-pages-none = Dokumentet har ingen sider.
# A profile says how a printing press prints, so that the colours of a document can be made its inks. $name: the name of the profile; $message: why, as the program said it, in English.
core-pages-press-unread = Outputprofilen »{ $name }« kunne ikke læses: { $message }
# The profile is of a screen or a scanner, not of a press that prints in inks.
core-pages-press-not-inks = »{ $name }« er ikke en outputprofil.
# A file for a printing press names the profile of the press in it, which must be of a version that its standard (PDF/X-4) knows. $version: as 4.3.
core-pages-press-too-new = Outputprofilen »{ $name }« er af version { $version }, som er nyere, end en PDF til tryk må have: højst 4.2.
# The title of a PDF for print, where the document has none.
core-pages-untitled = Uden titel
# A PDF for an archive (PDF/A) has every letter drawn in a font that is in it. $letters: the letters; $page: the number of the page, or 0 where it is not known.
core-pages-archive-letters = { $page ->
    [0] Der kan ikke laves en PDF/A: bogstaverne »{ $letters }« er ikke i nogen skrift, der findes her.
   *[other] Der kan ikke laves en PDF/A: bogstaverne »{ $letters }« på side { $page } er ikke i nogen skrift, der findes her.
}
# $font: the name of the font, as it names itself.
core-pages-archive-licence = Der kan ikke laves en PDF/A: licensen til skriften »{ $font }« tillader ikke, at den lægges i en fil.
# A shading that repeats or goes round, as a drawing may have, is not allowed in a PDF for an archive. $page as above.
core-pages-archive-shading = { $page ->
    [0] Der kan ikke laves en PDF/A: et billede har et farveforløb, der gentages eller går rundt, og det kan en sådan fil ikke have.
   *[other] Der kan ikke laves en PDF/A: et billede på side { $page } har et farveforløb, der gentages eller går rundt, og det kan en sådan fil ikke have.
}
# A special ink is an ink of its own, printed by its name. $name: its name.
core-pages-archive-ink = Der kan ikke laves en PDF/A: staffagefarven »{ $name }« er defineret på to måder.
core-pages-archive-too-large = Der kan ikke laves en PDF/A: dokumentet er større, end en sådan fil kan være.
core-pages-archive-not-made = Der kunne ikke laves en PDF/A af dette dokument.
# A file that was to be the profile of a press is far larger than any such is.
core-pages-press-too-large = »{ $name }« er for stor til at være en outputprofil.
