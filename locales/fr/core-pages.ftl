## What the core says of the pages of a document, shown in the view Pages.

# What could not be found, in error-not-found: "not found: the pages of the document".
core-pages-the-pages = les pages du document
core-pages-stopped = La composition des pages a été arrêtée.
core-pages-time = Les pages ont demandé plus de temps que permis, et ont été arrêtées.
core-pages-memory = Les pages ont demandé plus de mémoire que permis, et ont été arrêtées.
# $message: why, as the system or the program said it, in English.
core-pages-ended = Les pages n’ont pas pu être composées : { $message }
# The pages are made by a process of their own, and the system would not start it.
core-pages-not-started = Les pages n’ont pas pu être composées : le processus qui les compose n’a pas pu être lancé.
# The design is how the document looks: its letters, its pages. $message: what is wrong in it, in English.
core-pages-design-unread = L’aspect n’a pas pu être lu, et celui par défaut est utilisé : { $message }
# $path: the name of the setting, as it is kept: styles/text/size.
core-pages-change-unread = Une modification de l’aspect du document n’a pas pu être lue, et est laissée de côté : { $path }
# Words of the text that point to the page something stands on: “see page 47”.
core-pages-nowhere = { $count ->
    [one] Un renvoi à une page dans le texte vise quelque chose qui n’est sur aucune page. Il apparaît sous la forme ?.
    [many] { $count } renvois à des pages dans le texte visent quelque chose qui n’est sur aucune page. Ils apparaissent sous la forme ?.
   *[other] { $count } renvois à des pages dans le texte visent quelque chose qui n’est sur aucune page. Ils apparaissent sous la forme ?.
}
# Where a PDF was asked for.
core-pages-none = Le document n’a pas de pages.
# A profile says how a printing press prints, so that the colours of a document can be made its inks. $name: the name of the profile; $message: why, as the program said it, in English.
core-pages-press-unread = Le profil de sortie « { $name } » n’a pas pu être lu : { $message }
# The profile is of a screen or a scanner, not of a press that prints in inks.
core-pages-press-not-inks = « { $name } » n’est pas un profil de sortie.
# A file for a printing press names the profile of the press in it, which must be of a version that its standard (PDF/X-4) knows. $version: as 4.3.
core-pages-press-too-new = Le profil de sortie « { $name } » est de version { $version }, plus récente que ce que peut avoir un PDF pour l’imprimerie : 4.2 au plus.
# The title of a PDF for print, where the document has none.
core-pages-untitled = Sans titre
# A PDF for an archive (PDF/A) has every letter drawn in a font that is in it. $letters: the letters; $page: the number of the page, or 0 where it is not known.
core-pages-archive-letters = { $page ->
    [0] Un PDF/A ne peut pas être créé : les lettres « { $letters } » ne sont dans aucune des polices présentes.
   *[other] Un PDF/A ne peut pas être créé : les lettres « { $letters } » de la page { $page } ne sont dans aucune des polices présentes.
}
# $font: the name of the font, as it names itself.
core-pages-archive-licence = Un PDF/A ne peut pas être créé : la licence de la police « { $font } » ne permet pas de la mettre dans un fichier.
# A shading that repeats or goes round, as a drawing may have, is not allowed in a PDF for an archive. $page as above.
core-pages-archive-shading = { $page ->
    [0] Un PDF/A ne peut pas être créé : une image a un dégradé qui se répète ou qui tourne, ce qu’un tel fichier ne peut pas avoir.
   *[other] Un PDF/A ne peut pas être créé : une image de la page { $page } a un dégradé qui se répète ou qui tourne, ce qu’un tel fichier ne peut pas avoir.
}
# A special ink is an ink of its own, printed by its name. $name: its name.
core-pages-archive-ink = Un PDF/A ne peut pas être créé : le ton direct « { $name } » est défini de deux façons.
core-pages-archive-too-large = Un PDF/A ne peut pas être créé : le document est plus grand que ne peut l’être un tel fichier.
core-pages-archive-not-made = Un PDF/A n’a pas pu être fait de ce document.
# A file that was to be the profile of a press is far larger than any such is.
core-pages-press-too-large = « { $name } » est trop grand pour être un profil de sortie.
