# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Etykieta
# For those who hear it read: what an element is in the document, at its name. $name: the element's name; $part: Chapter, Abstract.
kinds-what-it-is = { $name }: { $part }
kinds-what-it-is-nothing = { $name }: według położenia
kinds-title = Etykiety
kinds-subtitle = Własne etykiety dla elementów tego dokumentu, każda z kolorem. Nie zmieniają niczego, co się drukuje.
kinds-new = Nowa etykieta
kinds-new-ellipsis = Nowa etykieta…
kinds-change = Zmień etykietę
kinds-manage = Etykiety w tym dokumencie…
kinds-none-of-them = Żaden
kinds-none = Nie ma jeszcze etykiet. Etykieta to twoja nazwa i kolor dla elementów: postać, miejsce, pomysł.
kinds-name = Nazwa
kinds-name-taken = Jest już etykieta o tej nazwie.
kinds-colour = Kolor
kinds-colour-teal = Morski
kinds-colour-amber = Bursztynowy
kinds-colour-violet = Fioletowy
kinds-colour-rose = Różowy
kinds-colour-green = Zielony
kinds-colour-blue = Niebieski
kinds-colour-rust = Rdzawy
kinds-colour-olive = Oliwkowy
kinds-colour-slate = Łupkowy
kinds-colour-plum = Śliwkowy
kinds-template = Tekst na początek
kinds-template-hint = Element bez tekstu, któremu nada się tę etykietę, zaczyna się od tych wierszy, po jednym akapicie każdy.
kinds-begins = Rodzaj akapitu
kinds-create = Utwórz
kinds-elements = { $count ->
    [one] { $count } element
    [few] { $count } elementy
    [many] { $count } elementów
   *[other] { $count } elementów
}
kinds-delete-title = Usunąć etykietę „{ $name }”?
kinds-delete-message = { $count ->
    [0] Żaden element nie ma tej etykiety.
    [one] Jedyny element z tą etykietą nie będzie miał żadnej.
    [few] { $count } elementy z tą etykietą nie będą miały żadnej.
    [many] { $count } elementów z tą etykietą nie będzie miało żadnej.
   *[other] { $count } elementów z tą etykietą nie będzie miało żadnej.
}
