# Citations that were found in a text written elsewhere, and the panel at
# the side in which they are gone through (ADR 0015), in English. See
# locales/README.md.

## The panel.

found-title = Løse kildehenvisninger
# On the tab of the panel, beside the other tabs: short.
found-tab = Løse kildehenvisninger
found-between = Endre størrelse på panelet
found-taken-years = Parenteser med et årstall i
found-taken-named = Noter som nevner en av referansene dine
found-taken-notes = Alle noter
found-asking = Ser gjennom referansene dine …
found-make-certain = { $count ->
    [one] Lag en kildehenvisning av den som er sikker
   *[other] Lag kildehenvisninger av de { $count } som er sikre
}
found-made = { $count ->
    [one] Én kildehenvisning ble laget
   *[other] { $count } kildehenvisninger ble laget
}
found-made-undo = Ctrl+Z angrer dem, i ett steg.
found-library-failed = Det gikk ikke å se gjennom referansene dine.
found-nothing = Ingenting å gå gjennom
found-nothing-looked = Det er ingen løse kildehenvisninger igjen i teksten som vises, heller ikke tekst som bare ser ut som en.
found-nothing-looked-more = Det er ingen løse kildehenvisninger igjen i teksten som vises, heller ikke tekst som bare ser ut som en. Ovenfor kan du velge at mer skal regnes som kildehenvisninger.
found-nothing-not-looked = Det er ingen løse kildehenvisninger laget av et program, og ingen tagger, igjen i teksten som vises. Tekst som bare ser ut som en kildehenvisning, letes det etter når du ovenfor velger hva som skal regnes som en: parenteser med et årstall i, eller noter.
found-list-label = Løse kildehenvisninger
found-untitled = Uten navn
found-in-a-note = I en note
# The element of the document a citation stands in.
found-in = I «{ $element }»
found-in-note-of = I en note i «{ $element }»
# Set small and high after the words a note stands after.
found-note-mark = note
found-position = { $index } av { $count }
found-previous = Forrige
found-next = Neste
found-list-show = Vis listen
found-list-hide = Skjul listen
found-later = Senere
found-leave = La det stå som tekst
found-make = Gjør det til en kildehenvisning

## How sure the library is of what it proposes.

found-sure-certain = Sikkert treff
found-sure-likely = Sannsynlig treff
found-sure-possible = Mulig treff
found-sure-none = Ingen treff

## By what a citation was found.

found-by-zotero = Laget av Zotero
found-by-mendeley = Mendeley
found-by-key = Referansenøkkel
found-by-form = Ser ut som en kildehenvisning

## The citation that is to be made.

found-the-citation = Kildehenvisningen
found-no-works = Den nevner ikke noe verk. Legg til ett, eller la den stå som teksten den er.
found-add-work = Legg til et verk
found-author-in-text = Forfatter i teksten: Nagy (1979)
found-pick-work = Verket det vises til: forfatter, tittel, år
found-pick-add = Legg til et verk i kildehenvisningen
found-too-little = Filen sier for lite om dette verket til at det kan lages en referanse av det
found-reference-failed = Referansen kunne ikke lages

## A citation that stands in a note.

found-in-note = Den står i en note
found-note-becomes = Noten blir en kildehenvisning
# What the note says besides its works, which becomes the words before them, after them, or both.
found-note-around = Det noten ellers sier, blir tekst foran og etter verkene{ $has ->
        [before] : «{ $before }» foran
        [after] : «{ $after }» etter
       *[both] : «{ $before }» foran, «{ $after }» etter
    }. Referansestilen setter den i løpende tekst eller i en note.
found-note-style = Referansestilen setter den i løpende tekst eller i en note.
found-citation-in-note = Kildehenvisningen står i noten
    .hint = Noten forblir en note, med det den ellers sier.
found-for-all = Slik for alle som følger
found-note-not = Den står ikke i en note.
# What else the note holds, by the name of what it is in the text.
found-note-holds = Noten inneholder { $what ->
        [math] en formel
        [crossref] en kryssreferanse
        [citation] en kildehenvisning
        [hard_break] et linjeskift
       *[other] noe som ikke er tekst
    }, som teksten foran og etter et verk ikke kan inneholde.
found-note-another = Noten inneholder en annen løs kildehenvisning, som ville gått tapt i teksten etter denne.

## Why what was asked could not be done.

found-trouble-gone = Den står ikke lenger i teksten.
found-trouble-changed = Teksten her er endret siden den ble foreslått, og er sett på igjen.
found-trouble-cannot = Det kan ikke lages en kildehenvisning av den her.

## One work of a citation, as the text says it is.

# Those who made it: “Nagy and Lord”, “Nagy et al.”
found-people-two = { $first } og { $second }
found-people-more = { $first } et al.
found-work-a-work = Et verk
found-work-looking = Leter etter { $work } blant referansene dine …
found-work-no-tag = { $work } er en tagg som ingen av referansene dine har.
found-work-not-found = { $work } ble ikke funnet blant referansene dine.
found-work-chosen = Valgt av deg
# The writer chose this reference for another citation of the same work, and this one followed.
found-work-followed = Som du valgte for samme verk
found-work-certain = Sikker
found-work-likely = Trolig
found-work-possible = Mulig
# What the text says the work is.
found-work-for = for «{ $work }»
found-work-others = Andre treff
found-work-or = Eller
found-work-may-be = Det kan være
found-work-another = En annen …
found-work-find = Finn det …
found-work-add = Legg det til blant referansene dine

## Fewer words, stage 2 (agent "chrome")

# Over the switches of what is taken for citations in plain text.
found-plain-text = Kildehenvisninger i ren tekst
