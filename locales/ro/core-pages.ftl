## What the core says of the pages of a document, shown in the view Pages.

# What could not be found, in error-not-found: "not found: the pages of the document".
core-pages-the-pages = paginile documentului
core-pages-stopped = Paginile nu se mai fac.
core-pages-time = Facerea paginilor a durat mai mult decât are voie și a fost oprită.
core-pages-memory = Paginile au luat mai multă memorie decât au voie și au fost oprite.
# $message: why, as the system or the program said it, in English.
core-pages-ended = Paginile nu s-au putut face: { $message }
# The pages are made by a process of their own, and the system would not start it.
core-pages-not-started = Paginile nu s-au putut face: procesul care le face nu s-a putut porni.
# The design is how the document looks: its letters, its pages. $message: what is wrong in it, in English.
core-pages-design-unread = Macheta nu s-a putut citi, și se folosește cea implicită: { $message }
# $path: the name of the setting, as it is kept: styles/text/size.
core-pages-change-unread = O modificare a felului cum arată documentul nu s-a putut citi și este lăsată afară: { $path }
# Words of the text that point to the page something stands on: “see page 47”.
core-pages-nowhere = { $count ->
    [one] O trimitere din text la o pagină este la ceva ce nu stă pe nicio pagină. Este așezată ca ?.
    [few] { $count } trimiteri din text la pagini sunt la ceva ce nu stă pe nicio pagină. Sunt așezate ca ?.
   *[other] { $count } de trimiteri din text la pagini sunt la ceva ce nu stă pe nicio pagină. Sunt așezate ca ?.
}
# Where a PDF was asked for.
core-pages-none = Documentul nu are pagini.
# A profile says how a printing press prints, so that the colours of a document can be made its inks. $name: the name of the profile; $message: why, as the program said it, in English.
core-pages-press-unread = Profilul de ieșire „{ $name }” nu s-a putut citi: { $message }
# The profile is of a screen or a scanner, not of a press that prints in inks.
core-pages-press-not-inks = „{ $name }” nu este un profil de ieșire.
# A file for a printing press names the profile of the press in it, which must be of a version that its standard (PDF/X-4) knows. $version: as 4.3.
core-pages-press-too-new = Profilul de ieșire „{ $name }” este de versiunea { $version }, mai nouă decât poate avea un PDF pentru tipar: cel mult 4.2.
# The title of a PDF for print, where the document has none.
core-pages-untitled = Fără titlu
# A PDF for an archive (PDF/A) has every letter drawn in a font that is in it. $letters: the letters; $page: the number of the page, or 0 where it is not known.
core-pages-archive-letters = { $page ->
    [0] Nu se poate face un PDF/A: literele „{ $letters }” nu sunt în niciun font la îndemână.
   *[other] Nu se poate face un PDF/A: literele „{ $letters }” de la pagina { $page } nu sunt în niciun font la îndemână.
}
# $font: the name of the font, as it names itself.
core-pages-archive-licence = Nu se poate face un PDF/A: licența fontului „{ $font }” nu îngăduie punerea lui într-un fișier.
# A shading that repeats or goes round, as a drawing may have, is not allowed in a PDF for an archive. $page as above.
core-pages-archive-shading = { $page ->
    [0] Nu se poate face un PDF/A: o imagine are un gradient care se repetă sau merge în cerc, ceea ce un asemenea fișier nu poate avea.
   *[other] Nu se poate face un PDF/A: o imagine de la pagina { $page } are un gradient care se repetă sau merge în cerc, ceea ce un asemenea fișier nu poate avea.
}
# A special ink is an ink of its own, printed by its name. $name: its name.
core-pages-archive-ink = Nu se poate face un PDF/A: culoarea spot „{ $name }” este definită în două feluri.
core-pages-archive-too-large = Nu se poate face un PDF/A: documentul este mai mare decât poate fi un asemenea fișier.
core-pages-archive-not-made = Din acest document nu s-a putut face un PDF/A.
# A file that was to be the profile of a press is far larger than any such is.
core-pages-press-too-large = „{ $name }” este prea mare ca să fie un profil de ieșire.
