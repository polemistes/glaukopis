# The full history of a document, in English.
# See locales/README.md.

history-title = Historik
history-between = Mellem dokumentet og historikken
history-settings = Historikkens indstillinger
history-failed = Historikken kunne ikke læses.
history-reading = Læser historikken…

## When it is not kept

history-off = Historikken for dette dokument gemmes ikke.
history-on-word = Hver ændring gemmes
history-off-word = Gemmes ikke
history-off-about = Mens den gemmes, gemmes hver ændring, med oplysning om, hvem der lavede den, og hvornår: dokumentet kan ses, som det var på ethvert tidspunkt, og hentes tilbage. Det tager plads, og i et delt dokument viser det de andre, hvad hver især skrev, og hvornår.
history-turn-on = Gem historikken

## The moments

# Someone whose name the history does not know.
history-someone = Nogen
history-began = Historikken begynder
# The time a session began and ended.
history-span = { $from } – { $to }
# Older history that was merged, so that moments within it are gone.
history-merged = gemt mere groft
history-added = { $count ->
    [one] +1 tegn
   *[other] +{ $count } tegn
}
history-removed = { $count ->
    [one] −1 tegn
   *[other] −{ $count } tegn
}

## The document as it was

history-back = Tilbage til nu
history-as-it-was = Som det var { $when }
history-marked = Det, der er ændret siden øjeblikket før, er markeret i farven på den, der ændrede det.
history-map-not-there = Dette element fandtes ikke dengang.
history-added-by = Tilføjet af { $name }
history-removed-by = Fjernet af { $name }
history-changed-by = Ændret af { $name }
# A cross-reference to a figure, a table or a part, where it is not known what it said.
history-pointer = krydshenvisning
# What was said by hand of a number along the text, after the number that was typed, if one was: 312, not shown.
history-number-counted = nummereret
history-number-not-counted = ikke nummereret
history-number-shown = vises
history-number-not-shown = vises ikke
history-number-again = begynder forfra
history-number-not-again = fortsætter
history-number-joined = del af det foregående
history-number-position = { $position ->
    [left] venstre margen
    [right] højre margen
    [inner] indre margen
    [outer] ydre margen
    [text] i teksten
   *[above] over
}
history-name-moment = Giv øjeblikket et navn
history-name-placeholder = Navn
history-named = Øjeblikket hedder »{ $name }«.
history-bring-back-element = Hent elementet tilbage, som det var
history-bring-back-map = Hent alt det viste tilbage, som det var
history-brought-back = Hentet tilbage, som det var. Fortryd tager det tilbage.
history-bring-back-failed = Det kunne ikke hentes tilbage.
history-open-copy = Åbn som et dokument for sig
history-copy-name = { $name }, som det var { $day }
history-copy-failed = Dokumentet kunne ikke laves.

## Archives

history-open-archive = Åbn et arkiv…
history-archive-kind = Historik fra Glaukopis
history-archive-unread = Arkivet kunne ikke læses.
history-archive-of = Arkiv: { $name }
history-archive-close = Luk

## Settings

history-keep = Gem historikken
history-room = Historikken fylder { $size }.
history-turn-off-title = Hold op med at gemme historikken?
history-turn-off-message = Det, der er gemt, slettes. Selve dokumentet bliver, som det er.
history-turn-off-shared = Det, der er gemt, slettes, her og på computerne hos dem, dokumentet er delt med. Selve dokumentet bliver, som det er.
history-turn-off = Slet historikken
history-finely = Ældre historik
history-finely-about = Ældre ændringer slås sammen, så de fylder mindre og læses hurtigere; øjeblikke inden for dem kan så ikke længere skelnes fra hinanden. Navngivne øjeblikke, og dem gennemgange sammenligner med, gemmes.
history-hourly = Slå hver time sammen til ét efter
history-weeks = { $count ->
    [one] uge
   *[other] uger
}
history-daily = Slå hver dag sammen til ét efter
history-months = { $count ->
    [one] måned
   *[other] måneder
}
history-before = Tidligere historik
history-before-choose = Vælg et øjeblik i historikken for at arkivere eller slette det, der kom før det.
history-before-about = Historikken før { $when } kan arkiveres i en fil, så den kan ses senere, eller slettes.
history-archive = Arkiver…
history-delete = Slet
history-archive-title = Arkiver historikken før { $when }?
history-delete-title = Slet historikken før { $when }?
history-cut-message = Det, der bliver tilbage, begynder med dokumentet, som det var da.
history-cut-kept = { $count ->
    [one] Et navngivet eller gennemgået øjeblik ligger før det og kan ikke længere ses her.
   *[other] { $count } navngivne eller gennemgåede øjeblikke ligger før det og kan ikke længere ses her.
}
history-cut-not-here = Historikken kan ikke tages ud før dette øjeblik.
history-cut-failed = Historikken kunne ikke tages ud.
history-archive-until = indtil { $when }
history-archived = Historikken før { $when } er arkiveret.
history-deleted = Historikken før { $when } er slettet.

## The text as Org: as it was and as it is, as a difference of two Org texts

history-show-org = Vis som Org
history-org-about = Teksten i det viste element og alt under det, som Org: som den var dengang, og som den er nu. Linjer, der er taget ud, er mærket −, linjer, der er sat ind, +, og inden for en ændret linje de ord, der er ændret.
history-org-same = Teksten er nu, som den var dengang.
