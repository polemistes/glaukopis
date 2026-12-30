# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

core-export-picture-missing = Obrazu „{ $name }” nie ma na tym komputerze, więc został pominięty.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] Pliku obrazu nie udało się umieścić tam, gdzie powstaje dokument, i obraz został w nim pominięty: { $error }
    [few] Plików { $count } obrazów nie udało się umieścić tam, gdzie powstaje dokument, i obrazy zostały w nim pominięte: { $error }
    [many] Plików { $count } obrazów nie udało się umieścić tam, gdzie powstaje dokument, i obrazy zostały w nim pominięte: { $error }
   *[other] Plików { $count } obrazów nie udało się umieścić tam, gdzie powstaje dokument, i obrazy zostały w nim pominięte: { $error }
}
core-export-cover-left-out = Obrazu okładki nie udało się umieścić tam, gdzie powstaje książka, więc książka nie ma okładki: { $error }
core-export-pages-uncounted = Niektóre strony nie są liczone. Pliki tego typu liczą każdą stronę, więc numery po nich są wyższe niż na stronach.
core-export-astray = { $count ->
    [one] Jeden odsyłacz w tekście wskazuje coś, co nie jest składane, albo numer czegoś, co numeru nie ma. Jest składany jako [?].
    [few] { $count } odsyłacze w tekście wskazują to, co nie jest składane, albo numer czegoś, co numeru nie ma. Są składane jako [?].
    [many] { $count } odsyłaczy w tekście wskazuje to, co nie jest składane, albo numer czegoś, co numeru nie ma. Są składane jako [?].
   *[other] { $count } odsyłaczy w tekście wskazuje to, co nie jest składane, albo numer czegoś, co numeru nie ma. Są składane jako [?].
}
# What was left out of a file for Word or Writer by what was chosen: $name is what a numbering is called.
core-export-left-numbers = { $count ->
    [one] Pominięto jeden numer z numeracji „{ $name }”.
    [few] Pominięto { $count } numery z numeracji „{ $name }”.
    [many] Pominięto { $count } numerów z numeracji „{ $name }”.
   *[other] Pominięto { $count } numerów z numeracji „{ $name }”.
}
core-export-left-annotations = { $count ->
    [one] Pominięto jedną adnotację.
    [few] Pominięto { $count } adnotacje.
    [many] Pominięto { $count } adnotacji.
   *[other] Pominięto { $count } adnotacji.
}
core-export-left-boxes = { $count ->
    [one] Pominięto to, co na stronach pokazuje jedna ramka.
    [few] Pominięto to, co na stronach pokazują { $count } ramki.
    [many] Pominięto to, co na stronach pokazuje { $count } ramek.
   *[other] Pominięto to, co na stronach pokazuje { $count } ramek.
}
# Of a numbering of the lines as they fall on the pages; $name: what it is called.
core-export-left-lines = Pominięto numery z numeracji „{ $name }”.
# A numbering without a name, by what it numbers.
core-export-numbers-passages = Fragmenty
core-export-numbers-paragraphs = Akapity
core-export-numbers-lines = Wiersze
core-export-numbers-page-lines = Wiersze na stronie
core-export-numbers-places = Miejsca w tekście
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count ->
    [one] Jeden tekst dokumentu nie został przysłany i nie jest przechowywany.
    [few] { $count } teksty dokumentu nie zostały przysłane i nie są przechowywane.
    [many] { $count } tekstów dokumentu nie zostało przysłanych i nie jest przechowywanych.
   *[other] { $count } tekstów dokumentu nie zostało przysłanych i nie jest przechowywanych.
}
core-export-reading-made = odczyt utworzonego pliku

# What Glaukopis makes deeper down than the parts, about the element it stands under; the name is the element's.
core-export-made-kept-citations = Cytowania pozostają tak, jak je zapisano, a bibliografię elementu „{ $name }” zostawiono programowi, który je składa.
core-export-made-biblatex-within = BibLaTeX nie może zacząć cytowań od nowa w elemencie „{ $name }”, pod którym są bibliografie: jego bibliografia wymienia to, co jest pod nim cytowane, z numeracją całego dokumentu.
# What stands for that name, where the element has none.
core-export-element-unnamed = element bez nazwy

## The pattern document, from which Word and OpenDocument take their styles.

core-export-pattern-unreadable = nie udało się odczytać dokumentu wzorcowego: { $error }
core-export-pattern-lacks = w dokumencie wzorcowym brakuje { $name }
core-export-pattern-reading = odczyt dokumentu wzorcowego
core-export-pattern-writing = zapis dokumentu wzorcowego

## Formulas, as they are shown where they are written.

core-export-formula-incomplete = Wzór urywa się przed końcem.
# The command is as it was written: \frac.
core-export-formula-unknown = Polecenie { $command } nie jest znane.
core-export-formula-unexpected = W tym miejscu nie oczekiwano { $what }.
core-export-formula-unreadable = Nie udało się odczytać wzoru.
core-export-formula-too-long = Wzór jest za długi.
# In what is said of a document that was made: a formula that could not be read. The formula is as it was written, cut where it is long; the problem is one of the sentences above.
core-export-formula-as-written = Wzór „{ $formula }” jest składany tak, jak go napisano. { $problem }

## Reference styles.

core-export-style-bad-id = „{ $id }” nie może być identyfikatorem stylu
core-export-not-a-style = To nie jest styl: { $error }.
core-export-not-a-style-begin = To nie jest styl: nie zaczyna się od <style>.
core-export-dependent-style = Ten styl tylko wskazuje inny styl, z którego bierze swoją postać. Pobierz zamiast niego tamten, po nazwie.
core-export-style-unreadable = Nie udało się odczytać zapisanego stylu.
# The reference style kept in the document is not a style; Harvard is used in its place. $error is what is wrong with it, a sentence.
core-export-style-held-unread = Nie udało się odczytać stylu cytowania przechowywanego w dokumencie; zamiast niego użyto stylu Harvard. { $error }
core-export-style-needs-name = Styl musi mieć nazwę.
core-export-style-own-only = Usunąć można tylko własne style.
# Shown after "not found: ".
core-export-the-reference-style = styl cytowania „{ $id }”
core-export-any-reference-style = jakikolwiek styl cytowania
core-export-a-reference-cited = cytowana pozycja
core-export-the-style = styl „{ $id }”

## Templates.

core-export-template-bad-id = „{ $id }” nie może być identyfikatorem typu dokumentu
core-export-the-template = typ dokumentu „{ $id }”
core-export-output-not-yet = Pliku „{ $id }” z typu dokumentu nie da się jeszcze utworzyć: na razie powstaje tylko dokument.
core-export-output-unknown = Typ dokumentu nie przewiduje pliku „{ $id }”.
