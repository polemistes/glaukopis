# An element as text: its own text first, with no name over it, the elements
# under it one after another, each a heading and its text.

text-name = Название элемента
text-grip = Переместить или изменить этот элемент
# Where elements dragged in the text would go, said by the line drawn there.
text-drop-under = Под элемент «{ $name }»
text-drop-after = После элемента «{ $name }»
text-drop-before = Перед элементом «{ $name }»
text-make-paragraph-element = Сделать абзац элементом
text-make-selection-element = Сделать выделенное элементом
# In the menu of a paragraph: turns to the page it is printed on, in the view Pages.
text-show-on-page = Показать на странице
text-paragraph-holds = Абзац не сделан элементом: в нём есть { $things }
text-selection-holds = Выделенное не сделано элементом: в нём есть { $things }
# What stands in a paragraph or a selection that a name cannot hold, as the two messages above name it.
text-holds-citation = ссылка
text-holds-footnote = сноска
text-holds-math = формула
text-holds-number = номер
text-holds-crossref = перекрёстная ссылка
text-holds-field = поле
text-holds-linemark = номер, поставленный вручную, или помета
text-holds-other = то, чего не может быть в названии
text-join = Присоединить к элементу выше
text-open-as-map = Войти

## Associations, in the margin

text-associations = Связи
text-outline = Структура
text-outline-between = Между структурой и текстом
text-go-to = Перейти к «{ $name }»
text-add-label = Добавить подпись…
text-change-label = Изменить подпись…
text-remove-association = Убрать связь
text-hint-linking = Щёлкните название элемента, с которым связать · { $esc } — выйти

## Under the text

text-notes = { $count ->
    [one] { $count } сноска
    [few] { $count } сноски
    [many] { $count } сносок
   *[other] { $count } сноски
}
# The keys are shown as keys, where the variables stand.
text-keys = { $alt }+{ $enter } — новый элемент · { $alt }+{ $shift }+{ $enter } — под ним · { $at } — сослаться
# The same while the cursor is in a paragraph with words, and while words are selected: these are made the element.
text-keys-paragraph = { $alt }+{ $enter } — сделать абзац элементом · { $alt }+{ $shift }+{ $enter } — под ним · { $at } — сослаться
text-keys-selection = { $alt }+{ $enter } — сделать выделенное элементом · { $alt }+{ $shift }+{ $enter } — под ним · { $at } — сослаться

## Fewer words, stage 2 (agent "chrome")

text-unfold = Развернуть этот элемент
text-fold-this = Свернуть этот элемент
text-unfold-all-under = Развернуть все подэлементы
text-fold-all-sub = Свернуть все подэлементы
# The tooltips of the mark that folds an element in the text.
text-unfold-shift = Развернуть · с Shift — и все подэлементы
text-fold-this-shift = Свернуть этот элемент · с Shift — развернуть все подэлементы
# The buttons of the outline.
text-outline-unfold = Развернуть подэлементы
text-outline-fold-sub = Свернуть подэлементы
