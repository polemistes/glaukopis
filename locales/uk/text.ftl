# An element as text: its own text first, with no name over it, the elements
# under it one after another, each a heading and its text.

text-name = Назва елемента
text-grip = Перемістити або змінити цей елемент
# Where elements dragged in the text would go, said by the line drawn there.
text-drop-under = Під «{ $name }»
text-drop-after = Після «{ $name }»
text-drop-before = Перед «{ $name }»
text-make-paragraph-element = Зробити абзац елементом
text-make-selection-element = Зробити виділене елементом
# In the menu of a paragraph: turns to the page it is printed on, in the view Pages.
text-show-on-page = Показати на сторінці
text-paragraph-holds = Абзац містить { $things }, тож елементом його не зроблено
text-selection-holds = Виділене містить { $things }, тож елементом його не зроблено
# What stands in a paragraph or a selection that a name cannot hold, as the two messages above name it.
text-holds-citation = цитування
text-holds-footnote = примітку
text-holds-math = формулу
text-holds-number = номер
text-holds-crossref = перехресне посилання
text-holds-field = поле
text-holds-linemark = номер, заданий вручну, або анотацію на полях
text-holds-other = щось, чого назва вмістити не може
text-join = Приєднати до елемента вище
text-open-as-map = Увійти

## Associations, in the margin

text-associations = Звʼязки
text-outline = Структура
text-outline-between = Між структурою й текстом
text-go-to = Перейти до «{ $name }»
text-add-label = Додати підпис…
text-change-label = Змінити підпис…
text-remove-association = Вилучити звʼязок
text-hint-linking = Клацніть назву елемента, з яким повʼязати · { $esc } — вийти

## Under the text

text-notes = { $count ->
    [one] { $count } примітка
    [few] { $count } примітки
    [many] { $count } приміток
   *[other] { $count } примітки
}
# The keys are shown as keys, where the variables stand.
text-keys = { $alt }+{ $enter } — новий елемент · { $alt }+{ $shift }+{ $enter } — під ним · { $at } — цитувати
# The same while the cursor is in a paragraph with words, and while words are selected: these are made the element.
text-keys-paragraph = { $alt }+{ $enter } — зробити абзац елементом · { $alt }+{ $shift }+{ $enter } — під ним · { $at } — цитувати
text-keys-selection = { $alt }+{ $enter } — зробити виділене елементом · { $alt }+{ $shift }+{ $enter } — під ним · { $at } — цитувати

## Fewer words, stage 2 (agent "chrome")

text-unfold = Розгорнути цей елемент
text-fold-this = Згорнути цей елемент
text-unfold-all-under = Розгорнути всі дочірні елементи
text-fold-all-sub = Згорнути всі дочірні елементи
# The tooltips of the mark that folds an element in the text.
text-unfold-shift = Розгорнути · із Shift — разом з усіма дочірніми елементами
text-fold-this-shift = Згорнути цей елемент · із Shift — розгорнути всі дочірні елементи
# The buttons of the outline.
text-outline-unfold = Розгорнути дочірні елементи
text-outline-fold-sub = Згорнути дочірні елементи
