# Reviewing changes afterwards (ADR 0022): the panel of changes beside the
# text, in English. See locales/README.md.

review-title = Endringer
review-since-last = Siden du sist gikk gjennom
review-since-beginning = Siden historikken begynte
review-since-session = Siden { $who } begynte, { $when }
review-since-named = Siden «{ $name }»
# When the moment compared with was, under what it is.
review-since-when = Fra { $when }
# Mends a review that has gone wrong: what was accepted since the moment
# reviewed from is forgotten, and those changes are shown again.
review-forget-accepted = Glem det du har godtatt
review-own = Dine egne endringer også
review-show-org = Vis som Org
review-unit = Gå gjennom etter
review-by-sentence = Setning
review-by-paragraph = Avsnitt
review-left = { $count ->
    [one] Én endring igjen
   *[other] { $count } endringer igjen
}
review-position = { $index } av { $count }
review-working = Finner endringene …
review-failed = Det gikk ikke å finne endringene.
review-nothing = Ingenting igjen å gå gjennom
review-nothing-text = Alle endringene de andre har gjort siden da, er godtatt.
review-list = Endringene

## What a change is.

review-kind-changed = Endret
review-kind-added = Ny tekst
review-kind-removed = Slettet tekst
review-kind-moved = Flyttet
review-kind-divided = Delt
review-kind-joined = Slått sammen
review-kind-object = { $what ->
    [figure] Bilde
    [table] Tabell
    [equation] Ligning
    [citation] Kildehenvisning
    [math] Formel
    [footnote] Note
    [crossref] Kryssreferanse
    [place] Nummer
   *[other] Noe som ikke er tekst
}
review-kind-put-in = { $what } satt inn
review-kind-taken-out = { $what } tatt ut
review-kind-altered = { $what } endret
review-element-added = Element lagt til
review-element-removed = Element slettet
review-element-moved = Element flyttet
review-element-heading = Skrives ut som overskrift
review-element-no-heading = Skrives ikke lenger ut som overskrift
review-element-printed-usual = Navnet skrives ut slik dokumentet sier
review-element-excluded = Skrives ikke lenger ut
review-element-included = Skrives ut igjen
review-element-only-in-boxes = Bare i bokser fra nå av
review-element-not-only-in-boxes = Ikke lenger bare i bokser
review-element-other = Element endret
# One of the numberings of an element, by its name: Numbering “Verse” added.
review-numbering-added = Nummereringen «{ $name }» lagt til
review-numbering-removed = Nummereringen «{ $name }» slettet
review-numbering-changed = Nummereringen «{ $name }» endret
# For an element and what is under it.
review-numbering-off = Nummereringen «{ $name }» slått av
review-numbering-on = Nummereringen «{ $name }» slått på
review-numbering-turned = Nummereringen «{ $name }» startet eller stoppet i teksten
review-numbering-ordered = Nummereringene i en annen rekkefølge
# Where a change is: the name of the element.
review-in = I «{ $element }»
review-moved-from = Fra «{ $element }»
review-untitled = Uten navn
review-gone-element = Et element som ikke finnes lenger
review-was = Slik det var
review-is = Slik det er
review-nothing-there = Ingenting
review-someone = Noen
review-now-under = Nå under «{ $element }»
review-was-under = Var under «{ $element }»

## What is done with a change.

review-accept = Godta
review-reject = Avvis
review-later = Senere
review-previous = Forrige endring
review-rejected-elsewhere = Et element som ble slettet, hentes tilbake fra historikken, og en celle sammen med tabellen sin.
review-versions = Historikken
review-versions-count = { $count ->
    [one] Én versjon
   *[other] { $count } versjoner
}
review-versions-reading = Leser historikken …
review-versions-none = Ingenting skjedde mellom de to endene.
review-versions-failed = Historikken kunne ikke leses.
review-version-by = { $who }, { $when }
review-accept-up-to = Godta hit
review-use-version = Bruk denne versjonen

## Without the history.

review-no-history = Historikken for dette dokumentet tas ikke vare på
review-no-history-text = Endringer gås gjennom ut fra dokumentets historikk, som forteller hvem som endret hva, og når. Den tas vare på fra den blir slått på.
review-turn-on = Ta vare på historikken
review-turn-on-elsewhere = Den slås på sammen med dokumentets historikk.
