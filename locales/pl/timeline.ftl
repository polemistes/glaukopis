# Timelines: when elements are, and a document seen along an axis of time.

timeline-title = Oś czasu
timeline-view = Oś czasu
timeline-settings = Oś czasu
timeline-axis = Oś
timeline-axis-dates = Daty
timeline-axis-units = Własne jednostki
timeline-dates-hint = Lata, z BC tam, gdzie trzeba: 431 BC, c. 480 BCE, May 1453, 1453-05-29, 5th century BC.
timeline-unit = Nazwa jednostki
timeline-units-hint = Czasy to liczby jednostek: Rok 12, Dzień 3 albo po prostu 12. Mogą być ujemne.
timeline-lanes = Tory
timeline-lanes-given = Każdy element bezpośrednio pod elementem w widoku jest torem, póki nie wybierzesz inaczej. Tor mieści to, co umieszczono w jego gałęzi; jego własne umieszczenie, jeśli je ma, jest rozpiętością toru.
timeline-lanes-chosen = Wybrane przez ciebie tory, w kolejności tekstu.
timeline-lanes-reset = Znów elementy bezpośrednio pod elementem w widoku
timeline-one-lane = Jeden tor
timeline-each-child = { $count ->
    [one] Element pod nim torem
    [few] Każdy z { $count } elementów pod nim torem
    [many] Każdy z { $count } elementów pod nim torem
   *[other] Każdy z { $count } elementów pod nim torem
}
timeline-no-branches = Element w widoku nie ma jeszcze nic pod sobą.
timeline-lanes-by-kind = Tory według etykiety
timeline-lanes-by-kind-hint = Każdy element z tą samą etykietą osobnym torem: każda postać, każde miejsce.
timeline-each-of-kind = Każdy torem
timeline-chronology = Dodaj do dokumentu chronologię
timeline-chronology-title = Chronologia
timeline-chronology-when = Kiedy
timeline-chronology-what = Co
timeline-chronology-made = Do dokumentu dodano chronologię
timeline-elsewhere = Gdzie indziej w dokumencie
timeline-elsewhere-chosen = Tory są wybrane: to, czego nie ma w żadnym z nich, jest tutaj. Naciśnij, by wybrać tory na nowo.
timeline-ordered = Po kolei, bez dat
timeline-unplaced = { $count ->
    [one] Jednego elementu nie udało się umieścić:
    [few] { $count } elementów nie udało się umieścić:
    [many] { $count } elementów nie udało się umieścić:
   *[other] { $count } elementów nie udało się umieścić:
}
timeline-contradiction = nie może być tam, gdzie mówi, że jest
# Dragging what is placed, and placing what is not.
timeline-moving = Przesuwaj przeciąganiem
timeline-without = Elementy bez czasu
timeline-waiting-hint = Bez znacznika czasu
timeline-unknown = odnosi się do tego, co nie jest umieszczone, albo do czasu, którego nie da się odczytać

## Saying when an element is
when-clear = Usuń znacznik czasu
when-kind = W punkcie czy w okresie
when-point = W punkcie
when-span = W okresie
when-when = Kiedy
when-start = Od
when-end = Do
when-at = W czasie
when-after = Po elemencie
when-before = Przed elementem
when-between = Między dwoma elementami
when-during = Podczas elementu
when-time = Czas
when-unread = Nie da się tego odczytać jako czasu.
when-after-what = Po
when-before-what = Przed
when-during-what = Podczas
when-choose = Wybierz element…
when-approx = W przybliżeniu
# A margin either side of a written time, drawn fading away both ways from it.
when-margin = Plus minus
when-margin-unread = Nie da się tego odczytać jako długości czasu.
when-hint-dates = Czyta się lata, daty, miesiące, wieki i dekady, z BC lub BCE tam, gdzie trzeba. Rok oznacza cały rok.
when-hint-units = Czasy to liczby jednostek osi czasu, ustawianej pod jej torami. „Rok 12” i „12” to to samo.
when-bc = p.n.e.
# $month: 1 to 12; $year: as written.
when-month-of = { $year }, miesiąc { $month }
# How a placement is said beside the element: "after the quarrel, before the embassy";
# $name is the name of the element it is placed by.
when-said-after-name = po: { $name }
when-said-before-name = przed: { $name }
when-said-during-name = w czasie: { $name }
when-said-to = do
when-said-approx = ok.

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

when-stamp = Znacznik czasu…
# The title of the dialog that says when an element is.
when-stamp-title = Znacznik czasu
timeline-empty-stamp = Nic nie ma jeszcze znacznika czasu. Wybierz „Znacznik czasu…” w menu elementu.
