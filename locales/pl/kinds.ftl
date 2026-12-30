# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = Rodzaj
kinds-title = Rodzaje elementów
kinds-subtitle = Czym mogą być elementy tego projektu: tyle rodzajów, ile praca potrzebuje, każdy z kolorem.
kinds-new = Nowy rodzaj
kinds-new-ellipsis = Nowy rodzaj…
kinds-change = Zmień rodzaj
kinds-manage = Rodzaje w tym projekcie…
kinds-none-of-them = Żaden
kinds-none = Nie ma jeszcze rodzajów. Rodzaj to nazwa i kolor: postać, miejsce, zdarzenie, źródło, argument, cokolwiek praca potrzebuje.
kinds-name = Nazwa
kinds-name-taken = Jest już rodzaj o tej nazwie.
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
kinds-template-hint = Element bez tekstu, któremu nada się ten rodzaj, zaczyna się od tych wierszy, po jednym akapicie każdy.
kinds-begins = Element tego rodzaju pisze w
kinds-create = Utwórz
kinds-elements = { $count ->
    [one] { $count } element
    [few] { $count } elementy
    [many] { $count } elementów
   *[other] { $count } elementów
}
kinds-delete-title = Usunąć rodzaj „{ $name }”?
kinds-delete-message = { $count ->
    [0] Żaden element nie jest tego rodzaju.
    [one] Ten jeden element, który jest tego rodzaju, nie będzie miał rodzaju.
    [few] { $count } elementy, które są tego rodzaju, nie będą miały rodzaju.
    [many] { $count } elementów, które są tego rodzaju, nie będzie miało rodzaju.
   *[other] { $count } elementów, które są tego rodzaju, nie będzie miało rodzaju.
}
