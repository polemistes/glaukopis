# Reviewing changes afterwards (ADR 0022): the panel of changes beside the
# text, in English. See locales/README.md.

review-title = Endringar
review-since-last = Sidan du sist gjekk gjennom
review-since-beginning = Sidan historikken byrja
review-since-session = Sidan { $who } byrja, { $when }
review-since-named = Sidan «{ $name }»
# When the moment compared with was, under what it is.
review-since-when = Frå { $when }
# Mends a review that has gone wrong: what was accepted since the moment
# reviewed from is forgotten, and those changes are shown again.
review-forget-accepted = Gløym det du har godteke
review-own = Dine eigne endringar òg
review-show-org = Vis som Org
review-unit = Gå gjennom etter
review-by-sentence = Setning
review-by-paragraph = Avsnitt
review-left = { $count ->
    [one] Éi endring att
   *[other] { $count } endringar att
}
review-position = { $index } av { $count }
review-working = Finn endringane …
review-failed = Det gjekk ikkje å finne endringane.
review-nothing = Ingenting att å gå gjennom
review-nothing-text = Alle endringane dei andre har gjort sidan då, er godtekne.
review-list = Endringane

## What a change is.

review-kind-changed = Endra
review-kind-added = Ny tekst
review-kind-removed = Sletta tekst
review-kind-moved = Flytta
review-kind-divided = Delt
review-kind-joined = Slått saman
review-kind-object = { $what ->
    [figure] Bilete
    [table] Tabell
    [equation] Likning
    [citation] Kjeldetilvising
    [math] Formel
    [footnote] Note
    [crossref] Kryssreferanse
    [place] Nummer
   *[other] Noko som ikkje er tekst
}
review-kind-put-in = { $what } sett inn
review-kind-taken-out = { $what } teken ut
review-kind-altered = { $what } endra
review-element-added = Element lagt til
review-element-removed = Element sletta
review-element-moved = Element flytta
review-element-heading = Blir skrive ut som overskrift
review-element-no-heading = Blir ikkje lenger skrive ut som overskrift
review-element-printed-usual = Namnet blir skrive ut slik dokumentet seier
review-element-excluded = Blir ikkje lenger skrive ut
review-element-included = Blir skrive ut igjen
review-element-only-in-boxes = Berre i boksar frå no av
review-element-not-only-in-boxes = Ikkje lenger berre i boksar
review-element-other = Element endra
# One of the numberings of an element, by its name: Numbering “Verse” added.
review-numbering-added = Nummereringa «{ $name }» lagd til
review-numbering-removed = Nummereringa «{ $name }» sletta
review-numbering-changed = Nummereringa «{ $name }» endra
# For an element and what is under it.
review-numbering-off = Nummereringa «{ $name }» slått av
review-numbering-on = Nummereringa «{ $name }» slått på
review-numbering-turned = Nummereringa «{ $name }» starta eller stoppa i teksten
review-numbering-ordered = Nummereringane i ei anna rekkjefølgje
# Where a change is: the name of the element.
review-in = I «{ $element }»
review-moved-from = Frå «{ $element }»
review-untitled = Utan namn
review-gone-element = Eit element som ikkje finst lenger
review-was = Slik det var
review-is = Slik det er
review-nothing-there = Ingenting
review-someone = Nokon
review-now-under = No under «{ $element }»
review-was-under = Var under «{ $element }»

## What is done with a change.

review-accept = Godta
review-reject = Avvis
review-later = Seinare
review-previous = Førre endring
review-rejected-elsewhere = Eit element som vart sletta, blir henta tilbake frå historikken, og ei celle saman med tabellen sin.
review-versions = Historikken
review-versions-count = { $count ->
    [one] Éin versjon
   *[other] { $count } versjonar
}
review-versions-reading = Les historikken …
review-versions-none = Ingenting hende mellom dei to endane.
review-versions-failed = Historikken kunne ikkje lesast.
review-version-by = { $who }, { $when }
review-accept-up-to = Godta hit
review-use-version = Bruk denne versjonen

## Without the history.

review-no-history = Historikken for dette dokumentet blir ikkje teken vare på
review-no-history-text = Ein går gjennom endringar ut frå historikken til dokumentet, som fortel kven som endra kva, og når. Den blir teken vare på frå den blir slått på.
review-turn-on = Ta vare på historikken
review-turn-on-elsewhere = Den blir slått på saman med historikken til dokumentet.
