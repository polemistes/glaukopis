## What the core says of the pages of a document, shown in the view Pages.

# What could not be found, in error-not-found: "not found: the pages of the document".
core-pages-the-pages = de pagina's van het document
core-pages-stopped = De pagina's worden niet meer gemaakt.
core-pages-time = Het maken van de pagina's duurde langer dan is toegestaan, en is gestopt.
core-pages-memory = Het maken van de pagina's gebruikte meer geheugen dan is toegestaan, en is gestopt.
# $message: why, as the system or the program said it, in English.
core-pages-ended = De pagina's konden niet worden gemaakt: { $message }
# The pages are made by a process of their own, and the system would not start it.
core-pages-not-started = De pagina's konden niet worden gemaakt: het proces dat ze maakt, kon niet worden gestart.
# The design is how the document looks: its letters, its pages. $message: what is wrong in it, in English.
core-pages-design-unread = Het ontwerp kon niet worden gelezen, en het standaardontwerp wordt gebruikt: { $message }
# $path: the name of the setting, as it is kept: styles/text/size.
core-pages-change-unread = Een wijziging van hoe het document eruitziet, kon niet worden gelezen, en is weggelaten: { $path }
# Words of the text that point to the page something stands on: “see page 47”.
core-pages-nowhere = { $count ->
    [one] Een verwijzing naar een pagina in de tekst wijst naar iets dat op geen pagina staat. Ze is gezet als ?.
   *[other] { $count } verwijzingen naar pagina's in de tekst wijzen naar iets dat op geen pagina staat. Ze zijn gezet als ?.
}
# Where a PDF was asked for.
core-pages-none = Het document heeft geen pagina's.
# A profile says how a printing press prints, so that the colours of a document can be made its inks. $name: the name of the profile; $message: why, as the program said it, in English.
core-pages-press-unread = Het uitvoerprofiel ‘{ $name }’ kon niet worden gelezen: { $message }
# The profile is of a screen or a scanner, not of a press that prints in inks.
core-pages-press-not-inks = ‘{ $name }’ is geen uitvoerprofiel.
# A file for a printing press names the profile of the press in it, which must be of a version that its standard (PDF/X-4) knows. $version: as 4.3.
core-pages-press-too-new = Het uitvoerprofiel ‘{ $name }’ is van versie { $version }, en dat is nieuwer dan een PDF voor drukwerk mag hebben: ten hoogste 4.2.
# The title of a PDF for print, where the document has none.
core-pages-untitled = Zonder titel
# A PDF for an archive (PDF/A) has every letter drawn in a font that is in it. $letters: the letters; $page: the number of the page, or 0 where it is not known.
core-pages-archive-letters = { $page ->
    [0] Er kan geen PDF/A worden gemaakt: de letters ‘{ $letters }’ staan in geen lettertype dat er is.
   *[other] Er kan geen PDF/A worden gemaakt: de letters ‘{ $letters }’ op pagina { $page } staan in geen lettertype dat er is.
}
# $font: the name of the font, as it names itself.
core-pages-archive-licence = Er kan geen PDF/A worden gemaakt: de licentie van het lettertype ‘{ $font }’ staat niet toe dat het in een bestand wordt gezet.
# A shading that repeats or goes round, as a drawing may have, is not allowed in a PDF for an archive. $page as above.
core-pages-archive-shading = { $page ->
    [0] Er kan geen PDF/A worden gemaakt: een afbeelding heeft een verloop dat zich herhaalt of rondgaat, en dat kan zo'n bestand niet hebben.
   *[other] Er kan geen PDF/A worden gemaakt: een afbeelding op pagina { $page } heeft een verloop dat zich herhaalt of rondgaat, en dat kan zo'n bestand niet hebben.
}
# A special ink is an ink of its own, printed by its name. $name: its name.
core-pages-archive-ink = Er kan geen PDF/A worden gemaakt: de steunkleur ‘{ $name }’ is op twee manieren bepaald.
core-pages-archive-too-large = Er kan geen PDF/A worden gemaakt: het document is groter dan zo'n bestand kan zijn.
core-pages-archive-not-made = Van dit document kon geen PDF/A worden gemaakt.
# A file that was to be the profile of a press is far larger than any such is.
core-pages-press-too-large = ‘{ $name }’ is te groot om een uitvoerprofiel te zijn.
