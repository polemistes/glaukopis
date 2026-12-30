## What the core says of the pages of a document, shown in the view Pages.

# What could not be found, in error-not-found: "not found: the pages of the document".
core-pages-the-pages = stránky dokumentu
core-pages-stopped = Stránky se už nevytvářejí.
core-pages-time = Vytváření stránek trvalo déle, než smí, a bylo zastaveno.
core-pages-memory = Stránky potřebovaly víc paměti, než smějí, a byly zastaveny.
# $message: why, as the system or the program said it, in English.
core-pages-ended = Stránky nelze vytvořit: { $message }
# The pages are made by a process of their own, and the system would not start it.
core-pages-not-started = Stránky nelze vytvořit: proces, který je vytváří, nelze spustit.
# The design is how the document looks: its letters, its pages. $message: what is wrong in it, in English.
core-pages-design-unread = Vzhled dokumentu nelze přečíst a použije se výchozí: { $message }
# $path: the name of the setting, as it is kept: styles/text/size.
core-pages-change-unread = Změnu vzhledu dokumentu nelze přečíst a je vynechána: { $path }
# Words of the text that point to the page something stands on: “see page 47”.
core-pages-nowhere = { $count ->
    [one] Jeden odkaz na stránku v textu míří na něco, co nestojí na žádné stránce. Je vysázen jako ?.
    [few] { $count } odkazy na stránky v textu míří na něco, co nestojí na žádné stránce. Jsou vysázeny jako ?.
   *[other] { $count } odkazů na stránky v textu míří na něco, co nestojí na žádné stránce. Jsou vysázeny jako ?.
}
# Where a PDF was asked for.
core-pages-none = Dokument nemá žádné stránky.
# A profile says how a printing press prints, so that the colours of a document can be made its inks. $name: the name of the profile; $message: why, as the program said it, in English.
core-pages-press-unread = Výstupní profil „{ $name }“ nelze přečíst: { $message }
# The profile is of a screen or a scanner, not of a press that prints in inks.
core-pages-press-not-inks = „{ $name }“ není výstupní profil.
# A file for a printing press names the profile of the press in it, which must be of a version that its standard (PDF/X-4) knows. $version: as 4.3.
core-pages-press-too-new = Výstupní profil „{ $name }“ má verzi { $version }, která je novější, než PDF pro tisk smí mít: nejvýše 4.2.
# The title of a PDF for print, where the document has none.
core-pages-untitled = Bez názvu
# A PDF for an archive (PDF/A) has every letter drawn in a font that is in it. $letters: the letters; $page: the number of the page, or 0 where it is not known.
core-pages-archive-letters = { $page ->
    [0] PDF/A nelze vytvořit: písmena „{ $letters }“ nejsou v žádném dostupném písmu.
   *[other] PDF/A nelze vytvořit: písmena „{ $letters }“ na stránce { $page } nejsou v žádném dostupném písmu.
}
# $font: the name of the font, as it names itself.
core-pages-archive-licence = PDF/A nelze vytvořit: licence písma „{ $font }“ nedovoluje vložit ho do souboru.
# A shading that repeats or goes round, as a drawing may have, is not allowed in a PDF for an archive. $page as above.
core-pages-archive-shading = { $page ->
    [0] PDF/A nelze vytvořit: jeden obrázek má barevný přechod, který se opakuje nebo jde dokola, což takový soubor mít nesmí.
   *[other] PDF/A nelze vytvořit: obrázek na stránce { $page } má barevný přechod, který se opakuje nebo jde dokola, což takový soubor mít nesmí.
}
# A special ink is an ink of its own, printed by its name. $name: its name.
core-pages-archive-ink = PDF/A nelze vytvořit: přímá barva „{ $name }“ je určena dvěma způsoby.
core-pages-archive-too-large = PDF/A nelze vytvořit: dokument je větší, než takový soubor může být.
core-pages-archive-not-made = Z tohoto dokumentu nelze vytvořit PDF/A.
# A file that was to be the profile of a press is far larger than any such is.
core-pages-press-too-large = „{ $name }“ je na výstupní profil příliš velký.
