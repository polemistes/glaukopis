# Reviewing changes afterwards (ADR 0022): the panel of changes beside the
# text, in English. See locales/README.md.

review-title = Wijzigingen
review-since-last = Sinds je voor het laatst hebt nagekeken
review-since-beginning = Sinds het begin van de geschiedenis
review-since-session = Sinds { $who } begon, { $when }
review-since-named = Sinds ‘{ $name }’
# When the moment compared with was, under what it is.
review-since-when = Vanaf { $when }
# Mends a review that has gone wrong: what was accepted since the moment
# reviewed from is forgotten, and those changes are shown again.
review-forget-accepted = Vergeten wat je hebt aanvaard
review-own = Ook je eigen wijzigingen
review-show-org = Als Org tonen
review-unit = Nakijken per
review-by-sentence = Zin
review-by-paragraph = Alinea
review-left = { $count ->
    [one] Nog één wijziging
   *[other] Nog { $count } wijzigingen
}
review-position = { $index } van { $count }
review-working = De wijzigingen worden uitgewerkt…
review-failed = De wijzigingen konden niet worden uitgewerkt.
review-nothing = Niets meer na te kijken
review-nothing-text = Elke wijziging die de anderen sindsdien hebben gemaakt, is aanvaard.
review-list = De wijzigingen

## What a change is.

review-kind-changed = Gewijzigd
review-kind-added = Nieuwe tekst
review-kind-removed = Gewiste tekst
review-kind-moved = Verplaatst
review-kind-divided = Gesplitst
review-kind-joined = Samengevoegd
review-kind-object = { $what ->
    [figure] Afbeelding
    [table] Tabel
    [equation] Vergelijking
    [citation] Verwijzing
    [math] Formule
    [footnote] Noot
    [crossref] Kruisverwijzing
    [place] Nummer
   *[other] Iets dat geen tekst is
}
review-kind-put-in = { $what } ingevoegd
review-kind-taken-out = { $what } verwijderd
review-kind-altered = { $what } gewijzigd
review-element-added = Element toegevoegd
review-element-removed = Element gewist
review-element-moved = Element verplaatst
review-element-heading = Als kop afgedrukt
review-element-no-heading = Niet meer als kop afgedrukt
review-element-printed-usual = Naam afgedrukt zoals het document zegt
review-element-excluded = Niet meer afgedrukt
review-element-included = Weer afgedrukt
review-element-only-in-boxes = Voortaan alleen in kaders
review-element-not-only-in-boxes = Niet meer alleen in kaders
review-element-other = Element gewijzigd
# One of the numberings of an element, by its name: Numbering “Verse” added.
review-numbering-added = Nummering ‘{ $name }’ toegevoegd
review-numbering-removed = Nummering ‘{ $name }’ gewist
review-numbering-changed = Nummering ‘{ $name }’ gewijzigd
# For an element and what is under it.
review-numbering-off = Nummering ‘{ $name }’ uitgezet
review-numbering-on = Nummering ‘{ $name }’ aangezet
review-numbering-turned = Nummering ‘{ $name }’ in de tekst begonnen of gestopt
review-numbering-ordered = Nummeringen in een andere volgorde
# Where a change is: the name of the element.
review-in = In ‘{ $element }’
review-moved-from = Uit ‘{ $element }’
review-untitled = Zonder titel
review-gone-element = Een element dat er niet meer is
review-was = Zoals het was
review-is = Zoals het is
review-nothing-there = Niets
review-someone = Iemand
review-now-under = Nu onder ‘{ $element }’
review-was-under = Stond onder ‘{ $element }’

## What is done with a change.

review-accept = Aanvaarden
review-reject = Afwijzen
review-later = Later
review-previous = Vorige wijziging
review-rejected-elsewhere = Een element dat is gewist, wordt uit de geschiedenis teruggehaald, en een cel samen met de tabel waarin ze stond.
review-versions = Zijn geschiedenis
review-versions-count = { $count ->
    [one] Eén versie
   *[other] { $count } versies
}
review-versions-reading = Zijn geschiedenis wordt gelezen…
review-versions-none = Er is niets gebeurd tussen de twee uiteinden.
review-versions-failed = De geschiedenis ervan kon niet worden gelezen.
review-version-by = { $who }, { $when }
review-accept-up-to = Tot hier aanvaarden
review-use-version = Deze versie gebruiken

## Without the history.

review-no-history = De geschiedenis van dit document wordt niet bijgehouden
review-no-history-text = Wijzigingen worden nagekeken vanuit de geschiedenis van het document, die zegt wie wat heeft gewijzigd, en wanneer. Ze wordt bijgehouden vanaf het moment dat ze wordt aangezet.
review-turn-on = De geschiedenis bijhouden
review-turn-on-elsewhere = Dit wordt aangezet met de geschiedenis van het document.
