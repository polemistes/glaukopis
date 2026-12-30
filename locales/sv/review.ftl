# Reviewing changes afterwards (ADR 0022): the panel of changes beside the
# text, in English. See locales/README.md.

review-title = Ändringar
review-since-last = Sedan du senast granskade
review-since-beginning = Sedan historiken började
review-since-session = Sedan { $who } började, { $when }
review-since-named = Sedan ”{ $name }”
# When the moment compared with was, under what it is.
review-since-when = Från { $when }
# Mends a review that has gone wrong: what was accepted since the moment
# reviewed from is forgotten, and those changes are shown again.
review-forget-accepted = Glöm det du godtog
review-own = Dina egna ändringar också
review-show-org = Visa som Org
review-unit = Granska per
review-by-sentence = Mening
review-by-paragraph = Stycke
review-left = { $count ->
    [one] En ändring kvar
   *[other] { $count } ändringar kvar
}
review-position = { $index } av { $count }
review-working = Räknar ut ändringarna…
review-failed = Ändringarna kunde inte räknas ut.
review-nothing = Inget kvar att granska
review-nothing-text = Varje ändring de andra har gjort sedan dess har godtagits.
review-list = Ändringarna

## What a change is.

review-kind-changed = Ändrat
review-kind-added = Ny text
review-kind-removed = Raderad text
review-kind-moved = Flyttat
review-kind-divided = Delat
review-kind-joined = Sammanslaget
review-kind-object = { $what ->
    [figure] Bild
    [table] Tabell
    [equation] Ekvation
    [citation] Källhänvisning
    [math] Formel
    [footnote] Not
    [crossref] Korshänvisning
    [place] Nummer
   *[other] Något som inte är text
}
review-kind-put-in = Infogat: { $what }
review-kind-taken-out = Borttaget: { $what }
review-kind-altered = Ändrat: { $what }
review-element-added = Element tillagt
review-element-removed = Element raderat
review-element-moved = Element flyttat
review-element-heading = Skrivs ut som rubrik
review-element-no-heading = Skrivs inte längre ut som rubrik
review-element-printed-usual = Namnet skrivs ut som dokumentet säger
review-element-excluded = Skrivs inte längre ut
review-element-included = Skrivs ut igen
review-element-only-in-boxes = Bara i rutor från och med nu
review-element-not-only-in-boxes = Inte längre bara i rutor
review-element-other = Element ändrat
# One of the numberings of an element, by its name: Numbering “Verse” added.
review-numbering-added = Numreringen ”{ $name }” tillagd
review-numbering-removed = Numreringen ”{ $name }” raderad
review-numbering-changed = Numreringen ”{ $name }” ändrad
# For an element and what is under it.
review-numbering-off = Numreringen ”{ $name }” avslagen
review-numbering-on = Numreringen ”{ $name }” påslagen
review-numbering-turned = Numreringen ”{ $name }” startad eller stoppad i texten
review-numbering-ordered = Numreringarna i en annan ordning
# Where a change is: the name of the element.
review-in = I ”{ $element }”
review-moved-from = Från ”{ $element }”
review-untitled = Utan titel
review-gone-element = Ett element som inte längre finns
review-was = Som det var
review-is = Som det är
review-nothing-there = Inget
review-someone = Någon
review-now-under = Nu under ”{ $element }”
review-was-under = Var under ”{ $element }”

## What is done with a change.

review-accept = Godta
review-reject = Avvisa
review-later = Senare
review-previous = Föregående ändring
review-rejected-elsewhere = Ett element som raderades återställs från historiken, och en cell med sin tabell.
review-versions = Dess historik
review-versions-count = { $count ->
    [one] En version
   *[other] { $count } versioner
}
review-versions-reading = Läser dess historik…
review-versions-none = Inget hände mellan de två ändarna.
review-versions-failed = Dess historik kunde inte läsas.
review-version-by = { $who }, { $when }
review-accept-up-to = Godta fram till hit
review-use-version = Använd den här versionen

## Without the history.

review-no-history = Historiken för det här dokumentet förs inte
review-no-history-text = Ändringar granskas utifrån dokumentets historik, som säger vem som ändrade vad, och när. Den förs från det ögonblick den slås på.
review-turn-on = För historik
review-turn-on-elsewhere = Den slås på med dokumentets historik.
