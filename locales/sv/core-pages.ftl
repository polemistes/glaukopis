## What the core says of the pages of a document, shown in the view Pages.

# What could not be found, in error-not-found: "not found: the pages of the document".
core-pages-the-pages = dokumentets sidor
core-pages-stopped = Sidorna skapas inte längre.
core-pages-time = Sidorna tog längre tid att skapa än vad som är tillåtet, och arbetet avbröts.
core-pages-memory = Sidorna tog mer minne än vad som är tillåtet, och arbetet avbröts.
# $message: why, as the system or the program said it, in English.
core-pages-ended = Sidorna kunde inte skapas: { $message }
# The pages are made by a process of their own, and the system would not start it.
core-pages-not-started = Sidorna kunde inte skapas: processen som skapar dem kunde inte startas.
# The design is how the document looks: its letters, its pages. $message: what is wrong in it, in English.
core-pages-design-unread = Utformningen kunde inte läsas, och den förvalda används: { $message }
# $path: the name of the setting, as it is kept: styles/text/size.
core-pages-change-unread = En ändring av hur dokumentet ser ut kunde inte läsas och utelämnas: { $path }
# Words of the text that point to the page something stands on: “see page 47”.
core-pages-nowhere = { $count ->
    [one] En hänvisning till en sida i texten gäller något som inte står på någon sida. Den sätts som ?.
   *[other] { $count } hänvisningar till sidor i texten gäller något som inte står på någon sida. De sätts som ?.
}
# Where a PDF was asked for.
core-pages-none = Dokumentet har inga sidor.
# A profile says how a printing press prints, so that the colours of a document can be made its inks. $name: the name of the profile; $message: why, as the program said it, in English.
core-pages-press-unread = Tryckprofilen ”{ $name }” kunde inte läsas: { $message }
# The profile is of a screen or a scanner, not of a press that prints in inks.
core-pages-press-not-inks = ”{ $name }” är inte en tryckprofil.
# A file for a printing press names the profile of the press in it, which must be of a version that its standard (PDF/X-4) knows. $version: as 4.3.
core-pages-press-too-new = Tryckprofilen ”{ $name }” har version { $version }, som är nyare än vad en PDF för tryck får ha: högst 4.2.
# The title of a PDF for print, where the document has none.
core-pages-untitled = Utan titel
# A PDF for an archive (PDF/A) has every letter drawn in a font that is in it. $letters: the letters; $page: the number of the page, or 0 where it is not known.
core-pages-archive-letters = { $page ->
    [0] En PDF/A kan inte göras: bokstäverna ”{ $letters }” finns inte i något typsnitt här.
   *[other] En PDF/A kan inte göras: bokstäverna ”{ $letters }” på sidan { $page } finns inte i något typsnitt här.
}
# $font: the name of the font, as it names itself.
core-pages-archive-licence = En PDF/A kan inte göras: licensen för typsnittet ”{ $font }” tillåter inte att det läggs in i en fil.
# A shading that repeats or goes round, as a drawing may have, is not allowed in a PDF for an archive. $page as above.
core-pages-archive-shading = { $page ->
    [0] En PDF/A kan inte göras: en bild har en toning som upprepas eller går runt, vilket en sådan fil inte kan ha.
   *[other] En PDF/A kan inte göras: en bild på sidan { $page } har en toning som upprepas eller går runt, vilket en sådan fil inte kan ha.
}
# A special ink is an ink of its own, printed by its name. $name: its name.
core-pages-archive-ink = En PDF/A kan inte göras: dekorfärgen ”{ $name }” är definierad på två sätt.
core-pages-archive-too-large = En PDF/A kan inte göras: dokumentet är större än en sådan fil kan vara.
core-pages-archive-not-made = En PDF/A kunde inte göras av det här dokumentet.
# A file that was to be the profile of a press is far larger than any such is.
core-pages-press-too-large = ”{ $name }” är för stor för att vara en tryckprofil.
