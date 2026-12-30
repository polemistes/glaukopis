# Timelines: when elements are, and a document seen along an axis of time.

timeline-title = Шкала времени
timeline-view = Шкала времени
timeline-settings = Шкала времени
timeline-axis = Ось
timeline-axis-dates = Даты
timeline-axis-units = Свои единицы
timeline-dates-hint = Годы, где нужно — с BC: 431 BC, c. 480 BCE, May 1453, 1453-05-29, 5th century BC. Русские названия месяцев и «до н. э.» пока не читаются.
timeline-unit = Название единицы
timeline-units-hint = Времена — числа единиц: Год 12, День 3 или просто 12. Они могут быть отрицательными.
timeline-lanes = Дорожки
timeline-lanes-given = Каждый дочерний элемент того, что в центре, — дорожка, пока вы не выберете иначе. Дорожка держит то, что размещено в её ветви; её собственное время, если оно есть, — протяжённость дорожки.
timeline-lanes-chosen = Выбранные вами дорожки, в порядке текста.
timeline-lanes-reset = Снова каждый дочерний элемент того, что в центре
timeline-one-lane = Одна дорожка
timeline-each-child = { $count ->
    [1] Дочерний элемент — дорожка
    [one] Каждый из { $count } дочернего элемента — дорожка
    [few] Каждый из { $count } дочерних элементов — дорожка
    [many] Каждый из { $count } дочерних элементов — дорожка
   *[other] Каждый из { $count } дочернего элемента — дорожка
}
timeline-no-branches = Под элементом в центре пока ничего нет.
timeline-lanes-by-kind = Дорожки по меткам
timeline-lanes-by-kind-hint = Каждый элемент с одной и той же меткой — своя дорожка: каждый персонаж, каждое место.
timeline-each-of-kind = Каждый — дорожка
timeline-chronology = Добавить в документ хронологию
timeline-chronology-title = Хронология
timeline-chronology-when = Когда
timeline-chronology-what = Что
timeline-chronology-made = Хронология добавлена в документ
timeline-elsewhere = В других местах документа
timeline-elsewhere-chosen = Дорожки выбраны: то, что не стоит ни в одной из них, стоит здесь. Нажмите, чтобы выбрать дорожки заново.
timeline-ordered = По порядку, без дат
timeline-unplaced = { $count ->
    [one] { $count } элемент не удалось разместить:
    [few] { $count } элемента не удалось разместить:
    [many] { $count } элементов не удалось разместить:
   *[other] { $count } элемента не удалось разместить:
}
timeline-contradiction = не может быть там, где сказано
# Dragging what is placed, and placing what is not.
timeline-moving = Перемещать перетаскиванием
timeline-without = Элементы без времени
timeline-waiting-hint = Без отметки времени
timeline-unknown = отсылает к неразмещённому или ко времени, которое нельзя прочитать

## Saying when an element is
when-clear = Убрать отметку времени
when-kind = В точке или на отрезке
when-point = В точке
when-span = На отрезке
when-when = Когда
when-start = С
when-end = По
when-at = В определённое время
when-after = После элемента
when-before = До элемента
when-between = Между двумя элементами
when-during = Во время элемента
when-time = Время
when-unread = Это нельзя прочитать как время.
when-after-what = После
when-before-what = До
when-during-what = Во время
when-choose = Выбрать элемент…
when-approx = Приблизительно
# A margin either side of a written time, drawn fading away both ways from it.
when-margin = Плюс-минус
when-margin-unread = Это нельзя прочитать как промежуток времени.
when-hint-dates = Читаются годы, даты, месяцы, века и десятилетия, написанные по-английски, где нужно — с BC или BCE: May 1453, 5th century BC. Год означает весь год.
when-hint-units = Времена — числа единиц шкалы, заданных под её дорожками. «Год 12» и «12» — одно и то же.
when-bc = до н. э.
# $month: 1 to 12; $year: as written.
when-month-of = { $year }, месяц { $month }
# How a placement is said beside the element: "after the quarrel, before the embassy";
# $name is the name of the element it is placed by.
when-said-after-name = после «{ $name }»
when-said-before-name = до «{ $name }»
when-said-during-name = во время «{ $name }»
when-said-to = по
when-said-approx = ок.

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

when-stamp = Отметка времени…
# The title of the dialog that says when an element is.
when-stamp-title = Отметка времени
timeline-empty-stamp = Отметок времени пока ни у чего нет. Выберите «Отметка времени…» в меню элемента.
