## The numbers along a text: the menu of a number, and of the lines that are selected

# The field in which another number is typed.
number-number = Номер
# In the right-click menu of the text: what can be done with the numbers of the lines there.
number-this = { $count ->
    [one] { $count ->
        [1] Этот номер
       *[other] Эти номера
    }
    [few] Эти номера
    [many] Эти номера
   *[other] Эти номера
}
# Ticked where a line, a paragraph or a passage is counted together with the one before it, as one.
number-joined = Часть предыдущей
number-counted = Нумеруется
# In the stead of that, of a number that was put at a place in the text.
number-remove = Убрать
number-shown = Показан
number-position = Положение
number-position-left = Левое поле
number-position-right = Правое поле
number-position-inner = Внутреннее поле
number-position-outer = Внешнее поле
number-position-text = В тексте
number-position-above = Сверху
# Ticked wherever the count begins again, as at a start of the numbering.
number-begins = Начать здесь заново
# Takes away what was changed of a number by hand.
number-as-counted = Как по счёту
number-settings = Настройки…

## Which numberings are on for some paragraphs, in the right-click menu of the text and in the menu of the name of a kind in the margin

number-numbering = Нумерация
# Makes one that is started for those paragraphs.
number-new-numbering = Новая…
# Opens the list of the numberings of the element whose text it is, where one is added for all of it: Numbering › This element…
number-of-element = Этот элемент…
# The same in the text of the topmost element, whose numberings hold for the whole document.
number-of-document = Весь документ…
