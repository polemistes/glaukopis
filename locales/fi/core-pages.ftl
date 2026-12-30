## What the core says of the pages of a document, shown in the view Pages.

# What could not be found, in error-not-found: "not found: the pages of the document".
core-pages-the-pages = asiakirjan sivut
core-pages-stopped = Sivuja ei enää tehdä.
core-pages-time = Sivujen tekeminen kesti sallittua kauemmin, ja se keskeytettiin.
core-pages-memory = Sivujen tekeminen vei sallittua enemmän muistia, ja se keskeytettiin.
# $message: why, as the system or the program said it, in English.
core-pages-ended = Sivuja ei voitu tehdä: { $message }
# The pages are made by a process of their own, and the system would not start it.
core-pages-not-started = Sivuja ei voitu tehdä: niitä tekevää prosessia ei voitu käynnistää.
# The design is how the document looks: its letters, its pages. $message: what is wrong in it, in English.
core-pages-design-unread = Ulkoasua ei voitu lukea, ja käytössä on oletus: { $message }
# $path: the name of the setting, as it is kept: styles/text/size.
core-pages-change-unread = Yhtä asiakirjan ulkoasun muutosta ei voitu lukea, ja se jätetään pois: { $path }
# Words of the text that point to the page something stands on: “see page 47”.
core-pages-nowhere = { $count ->
    [one] Yksi tekstin sivuviittaus osoittaa kohteeseen, joka ei ole millään sivulla. Sen tilalla on ?.
   *[other] { $count } tekstin sivuviittausta osoittaa kohteeseen, joka ei ole millään sivulla. Niiden tilalla on ?.
}
# Where a PDF was asked for.
core-pages-none = Asiakirjassa ei ole sivuja.
# A profile says how a printing press prints, so that the colours of a document can be made its inks. $name: the name of the profile; $message: why, as the program said it, in English.
core-pages-press-unread = Tulostusprofiilia ”{ $name }” ei voitu lukea: { $message }
# The profile is of a screen or a scanner, not of a press that prints in inks.
core-pages-press-not-inks = ”{ $name }” ei ole tulostusprofiili.
# A file for a printing press names the profile of the press in it, which must be of a version that its standard (PDF/X-4) knows. $version: as 4.3.
core-pages-press-too-new = Tulostusprofiilin ”{ $name }” versio on { $version }, joka on uudempi kuin painettavassa PDF:ssä saa olla: enintään 4.2.
# The title of a PDF for print, where the document has none.
core-pages-untitled = Nimetön
# A PDF for an archive (PDF/A) has every letter drawn in a font that is in it. $letters: the letters; $page: the number of the page, or 0 where it is not known.
core-pages-archive-letters = { $page ->
    [0] PDF/A-tiedostoa ei voi tehdä: merkkejä ”{ $letters }” ei ole missään käytettävissä olevassa fontissa.
   *[other] PDF/A-tiedostoa ei voi tehdä: sivun { $page } merkkejä ”{ $letters }” ei ole missään käytettävissä olevassa fontissa.
}
# $font: the name of the font, as it names itself.
core-pages-archive-licence = PDF/A-tiedostoa ei voi tehdä: fontin ”{ $font }” käyttöoikeus ei salli sen panemista tiedostoon.
# A shading that repeats or goes round, as a drawing may have, is not allowed in a PDF for an archive. $page as above.
core-pages-archive-shading = { $page ->
    [0] PDF/A-tiedostoa ei voi tehdä: kuvassa on toistuva tai kiertävä liukuväri, jota tällaisessa tiedostossa ei voi olla.
   *[other] PDF/A-tiedostoa ei voi tehdä: sivun { $page } kuvassa on toistuva tai kiertävä liukuväri, jota tällaisessa tiedostossa ei voi olla.
}
# A special ink is an ink of its own, printed by its name. $name: its name.
core-pages-archive-ink = PDF/A-tiedostoa ei voi tehdä: spottiväri ”{ $name }” on määritelty kahdella tavalla.
core-pages-archive-too-large = PDF/A-tiedostoa ei voi tehdä: asiakirja on suurempi kuin tällainen tiedosto voi olla.
core-pages-archive-not-made = Tästä asiakirjasta ei voitu tehdä PDF/A-tiedostoa.
# A file that was to be the profile of a press is far larger than any such is.
core-pages-press-too-large = ”{ $name }” on liian suuri tulostusprofiiliksi.
