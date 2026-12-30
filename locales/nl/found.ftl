# Citations that were found in a text written elsewhere, and the panel at
# the side in which they are gone through (ADR 0015), in English. See
# locales/README.md.

## The panel.

found-title = Losse verwijzingen
# On the tab of the panel, beside the other tabs: short.
found-tab = Losse verwijzingen
found-between = Paneelgrootte wijzigen
found-taken-years = Haakjes met een jaartal erin
found-taken-named = Noten die een van je referenties noemen
found-taken-notes = Elke noot
found-asking = Je referenties worden doorzocht…
found-make-certain = { $count ->
    [one] Van de zekere een verwijzing maken
   *[other] Van de { $count } zekere verwijzingen maken
}
found-made = { $count ->
    [one] Eén verwijzing is gemaakt
   *[other] { $count } verwijzingen zijn gemaakt
}
found-made-undo = Ctrl+Z neemt ze terug, als één stap.
found-library-failed = Je referenties konden niet worden doorzocht.
found-nothing = Niets om door te nemen
found-nothing-looked = In de tekst in beeld is geen losse verwijzing meer over, ook geen tekst die er alleen maar op lijkt.
found-nothing-looked-more = In de tekst in beeld is geen losse verwijzing meer over, ook geen tekst die er alleen maar op lijkt. Hierboven kan worden gekozen dat meer als verwijzing wordt opgevat.
found-nothing-not-looked = In de tekst in beeld is geen losse verwijzing meer over die door een programma is gemaakt, en geen tag. Tekst die alleen maar op een verwijzing lijkt, wordt gezocht wanneer je hierboven aangeeft wat als verwijzing moet worden opgevat: haakjes met een jaartal erin, of noten.
found-list-label = Losse verwijzingen
found-untitled = Zonder titel
found-in-a-note = In een noot
# The element of the document a citation stands in.
found-in = In ‘{ $element }’
found-in-note-of = In een noot van ‘{ $element }’
# Set small and high after the words a note stands after.
found-note-mark = noot
found-position = { $index } van { $count }
found-previous = Vorige
found-next = Volgende
found-list-show = De lijst tonen
found-list-hide = De lijst verbergen
found-later = Later
found-leave = Als tekst laten
found-make = Er een verwijzing van maken

## How sure the library is of what it proposes.

found-sure-certain = Zekere overeenkomst
found-sure-likely = Waarschijnlijke overeenkomst
found-sure-possible = Mogelijke overeenkomst
found-sure-none = Geen overeenkomst

## By what a citation was found.

found-by-zotero = Gemaakt door Zotero
found-by-mendeley = Mendeley
found-by-key = Citeersleutel
found-by-form = Lijkt op een verwijzing

## The citation that is to be made.

found-the-citation = De verwijzing
found-no-works = Er wordt geen werk in genoemd. Voeg er een toe, of laat het gewone tekst blijven.
found-add-work = Een werk toevoegen
found-author-in-text = Auteur in de tekst: Nagy (1979)
found-pick-work = Het werk dat wordt geciteerd: auteur, titel, jaar
found-pick-add = Een werk aan de verwijzing toevoegen
found-too-little = Het bestand zegt te weinig over dit werk om er een referentie van te maken
found-reference-failed = De referentie kon niet worden gemaakt

## A citation that stands in a note.

found-in-note = Ze staat in een noot
found-note-becomes = De noot wordt een verwijzing
# What the note says besides its works, which becomes the words before them, after them, or both.
found-note-around = Wat de noot verder zegt, komt voor en na de werken erin{ $has ->
        [before] : ‘{ $before }’ ervoor
        [after] : ‘{ $after }’ erna
       *[both] : ‘{ $before }’ ervoor, ‘{ $after }’ erna
    }. De citeerstijl zet het in de regel of in een noot.
found-note-style = De citeerstijl zet het in de regel of in een noot.
found-citation-in-note = De verwijzing staat in de noot
    .hint = De noot blijft een noot, met wat ze verder zegt.
found-for-all = Zo voor alle volgende
found-note-not = Ze staat niet in een noot.
# What else the note holds, by the name of what it is in the text.
found-note-holds = De noot bevat { $what ->
        [math] een formule
        [crossref] een kruisverwijzing
        [citation] een verwijzing
        [hard_break] een tweede regel
       *[other] iets dat geen tekst is
    }, wat de woorden voor en na een werk niet kunnen bevatten.
found-note-another = De noot bevat nog een losse verwijzing, die verloren zou gaan in de woorden na deze.

## Why what was asked could not be done.

found-trouble-gone = Ze staat niet meer in de tekst.
found-trouble-changed = De tekst is hier veranderd sinds het voorstel, en is opnieuw bekeken.
found-trouble-cannot = Er kan hier geen verwijzing van worden gemaakt.

## One work of a citation, as the text says it is.

# Those who made it: “Nagy and Lord”, “Nagy et al.”
found-people-two = { $first } en { $second }
found-people-more = { $first } e.a.
found-work-a-work = Een werk
found-work-looking = { $work } wordt gezocht tussen je referenties…
found-work-no-tag = { $work } is een tag die geen van je referenties heeft.
found-work-not-found = { $work } is niet gevonden tussen je referenties.
found-work-chosen = Door jou gekozen
# The writer chose this reference for another citation of the same work, and this one followed.
found-work-followed = Zoals je voor hetzelfde werk hebt gekozen
found-work-certain = Zeker
found-work-likely = Waarschijnlijk
found-work-possible = Mogelijk
# What the text says the work is.
found-work-for = voor ‘{ $work }’
found-work-others = Andere overeenkomsten
found-work-or = Of
found-work-may-be = Het kan zijn
found-work-another = Een andere…
found-work-find = Zoek het…
found-work-add = Aan je referenties toevoegen

## Fewer words, stage 2 (agent "chrome")

# Over the switches of what is taken for citations in plain text.
found-plain-text = Verwijzingen in gewone tekst
