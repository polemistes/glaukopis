# Reviewing changes afterwards (ADR 0022): the panel of changes beside the
# text, in English. See locales/README.md.

review-title = Ændringer
review-since-last = Siden du sidst gennemgik
review-since-beginning = Siden historikken begyndte
review-since-session = Siden { $who } begyndte, { $when }
review-since-named = Siden »{ $name }«
# When the moment compared with was, under what it is.
review-since-when = Fra { $when }
# Mends a review that has gone wrong: what was accepted since the moment
# reviewed from is forgotten, and those changes are shown again.
review-forget-accepted = Glem det, du har godtaget
review-own = Også dine egne ændringer
review-show-org = Vis som Org
review-unit = Gennemgå efter
review-by-sentence = Sætning
review-by-paragraph = Afsnit
review-left = { $count ->
    [one] Én ændring tilbage
   *[other] { $count } ændringer tilbage
}
review-position = { $index } af { $count }
review-working = Finder ændringerne…
review-failed = Ændringerne kunne ikke findes.
review-nothing = Intet tilbage at gennemgå
review-nothing-text = Alle de ændringer, de andre har lavet siden da, er godtaget.
review-list = Ændringerne

## What a change is.

review-kind-changed = Ændret
review-kind-added = Ny tekst
review-kind-removed = Slettet tekst
review-kind-moved = Flyttet
review-kind-divided = Delt
review-kind-joined = Slået sammen
review-kind-object = { $what ->
    [figure] Billede
    [table] Tabel
    [equation] Ligning
    [citation] Kildehenvisning
    [math] Formel
    [footnote] Note
    [crossref] Krydshenvisning
    [place] Nummer
   *[other] Noget, der ikke er tekst
}
review-kind-put-in = { $what } sat ind
review-kind-taken-out = { $what } taget ud
review-kind-altered = { $what } ændret
review-element-added = Element tilføjet
review-element-removed = Element slettet
review-element-moved = Element flyttet
review-element-heading = Udskrives som overskrift
review-element-no-heading = Udskrives ikke længere som overskrift
review-element-printed-usual = Navnet udskrives, som dokumentet siger
review-element-excluded = Udskrives ikke længere
review-element-included = Udskrives igen
review-element-only-in-boxes = Kun i bokse fra nu af
review-element-not-only-in-boxes = Ikke længere kun i bokse
review-element-other = Element ændret
# One of the numberings of an element, by its name: Numbering “Verse” added.
review-numbering-added = Nummereringen »{ $name }« tilføjet
review-numbering-removed = Nummereringen »{ $name }« slettet
review-numbering-changed = Nummereringen »{ $name }« ændret
# For an element and what is under it.
review-numbering-off = Nummereringen »{ $name }« slået fra
review-numbering-on = Nummereringen »{ $name }« slået til
review-numbering-turned = Nummereringen »{ $name }« startet eller stoppet i teksten
review-numbering-ordered = Nummereringer i en anden rækkefølge
# Where a change is: the name of the element.
review-in = I »{ $element }«
review-moved-from = Fra »{ $element }«
review-untitled = Uden titel
review-gone-element = Et element, der ikke længere er der
review-was = Som det var
review-is = Som det er
review-nothing-there = Intet
review-someone = Nogen
review-now-under = Nu under »{ $element }«
review-was-under = Var under »{ $element }«

## What is done with a change.

review-accept = Godtag
review-reject = Afvis
review-later = Senere
review-previous = Forrige ændring
review-rejected-elsewhere = Et element, der blev slettet, hentes tilbage fra historikken, og en celle med sin tabel.
review-versions = Dens historik
review-versions-count = { $count ->
    [one] Én version
   *[other] { $count } versioner
}
review-versions-reading = Læser dens historik…
review-versions-none = Intet skete mellem de to ender.
review-versions-failed = Dens historik kunne ikke læses.
review-version-by = { $who }, { $when }
review-accept-up-to = Godtag hertil
review-use-version = Brug denne version

## Without the history.

review-no-history = Historikken for dette dokument gemmes ikke
review-no-history-text = Ændringer gennemgås ud fra dokumentets historik, som fortæller, hvem der ændrede hvad, og hvornår. Den gemmes fra det øjeblik, den slås til.
review-turn-on = Gem historikken
review-turn-on-elsewhere = Den slås til sammen med dokumentets historik.
