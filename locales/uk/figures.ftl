# Figures, formulas and equations in the text, and the cross-references to
# them. See locales/README.md.

## An image in the text, and the panel of what can be said of it.

figures-image = Зображення
figures-width = Ширина
figures-width-third = Третина
figures-width-half = Половина
figures-width-three-quarters = Три чверті
figures-width-whole = Уся
figures-shows = Опис
figures-shows-placeholder = Опишіть зображення
figures-another-picture = Інше зображення…
figures-remove = Вилучити зображення
# The switch that gives an image, a table or an equation a caption, and what an empty caption says.
figures-caption = Підпис
# What a list of figures or of tables has for a caption, instead of what that says.
figures-short-caption = Короткий підпис
# The title of the window in which a picture is chosen among the files of the computer.
figures-choose-picture = Виберіть зображення
# What the files that can be chosen there are called.
figures-picture-files = Зображення

## The images of the library, as the text reads them.

figures-picture-not-taken = Не вдалося додати зображення
# It was put where none can be, as in one of two texts side by side.
figures-cannot-stand = Зображення тут стояти не може
figures-picture-not-kept = Не вдалося зберегти підпис

## Where a figure, a table or an equation stands.

figures-stands = Стоїть
figures-stands-in-row = поруч з іншими, в ряду
figures-stands-alone = Знову окремо
# Said of the choices of where it stands; the kind is figure (an image), table or equation, for a language that words it by the kind.
figures-stands-where = { $kind ->
       *[other] Розташування
    }
figures-side-format = Як у типі документа
figures-side-left = Ліворуч
figures-side-middle = Посередині
figures-side-right = Праворуч
# What the layout of the document says of where things of a kind stand. The
# flow is none for equations, and for what stands in the middle.
figures-usual = За типом документа { $kind ->
        [figure] зображення
        [table] таблиці
       *[equation] рівняння
    } стоять { $side ->
        [left] ліворуч
        [right] праворуч
       *[center] посередині
    }{ $flow ->
        [around] , і текст їх обтікає
        [apart] , окремо від тексту
       *[none] {""}
    }.
figures-text = Текст
# The kind as above.
figures-flows-where = { $kind ->
       *[other] Обтікання текстом
    }
figures-flow-format = Як у типі документа
figures-flow-around = Обтікає
figures-flow-apart = Стоїть окремо
figures-beside = Поставити поруч із попереднім

## A formula in the line, and an equation on a line of its own.

figures-formula = Формула
figures-equation = Рівняння
# As of an image, figures-cannot-stand.
figures-equation-cannot-stand = Рівняння тут стояти не може
figures-formula-field = Формула (TeX)
figures-formula-empty = Написане показується тут так, як стоятиме.
figures-formula-hint = Пишеться як у TeX. Enter — готово, Esc — залишити як було.
figures-equation-hint = Пишеться як у TeX. Enter — готово, Shift+Enter — новий рядок, Esc — залишити як було.
figures-formula-unread = Не вдалося прочитати формулу.
# Where no formula could be made, as when Pandoc is not there: the reason is what the program said.
figures-formula-failed = Формули не можна показати: { $reason }
# Shown in the text where a formula has nothing written in it yet.
figures-formula-blank = формула
figures-equation-blank = Рівняння

## What can be put into a formula by pressing.

figures-sign-raised = Верхній індекс
figures-sign-lowered = Нижній індекс
figures-sign-fraction = Дріб
figures-sign-root = Корінь
figures-sign-sum = Сума
figures-sign-integral = Інтеграл
figures-sign-brackets = Великі дужки
figures-sign-alpha = альфа
figures-sign-beta = бета
figures-sign-gamma = гамма
figures-sign-lambda = лямбда
figures-sign-pi = пі
figures-sign-sigma = сигма
figures-sign-less-or-equal = Менше або дорівнює
figures-sign-greater-or-equal = Більше або дорівнює
figures-sign-not-equal = Не дорівнює
figures-sign-nearly-equal = Приблизно дорівнює
figures-sign-times = Множення
figures-sign-plus-or-minus = Плюс-мінус
figures-sign-arrow = Стрілка
figures-sign-infinity = Нескінченність
figures-sign-words = Текст
figures-may-break = Тут можна розірвати
figures-may-break-not-here = Формулу не можна розірвати всередині дробу, фігурних дужок або дужок, що розтягуються.

## Cross-references to a figure, a table, an equation, a part or words in a text.

figures-points-by = Показано як
figures-form-full = Слово й номер
figures-form-number = Лише номер
figures-form-equation = Номер, як він стоїть біля рівняння
figures-form-its-number = Його номер
figures-form-its-name = Його назва
# Of a figure, a table, an equation and a part: the number of the page that it stands on.
figures-form-page = Номер його сторінки
# Seen in the text where that number is to be printed, since the text has no pages. $what: "Figure 2", or the name of a part.
figures-page-of = сторінка: { $what }
# The same of words in a text that are made a target.
figures-page-of-words = сторінка: «{ $words }»
# The number that a numbering gives a place in the text, where only the pages know which: the name of the numbering, and the words.
figures-number-of-words = { $name } біля «{ $words }»
figures-go-to = Перейти до того, на що воно вказує
figures-pointed-gone = Того, на що воно вказує, в документі більше немає
# The same where it is there, but has no number, which the cross-reference is to show.
figures-pointed-unnumbered = Те, на що це посилається, не має номера
figures-point-elsewhere = Посилатися на інше…

## Choosing what a cross-reference refers to.

figures-targets = Виберіть, на що посилатися
figures-targets-placeholder = Зображення, таблиця, рівняння, частина або місце в тексті
figures-targets-search = Шукати, на що можна послатися
figures-targets-results = Знайдене
figures-targets-figures = Зображення
figures-targets-tables = Таблиці
figures-targets-equations = Рівняння
figures-targets-parts = Частини документа
figures-targets-words = Місця в тексті
figures-targets-figure-unsaid = Зображення без підпису
figures-targets-table-unsaid = Таблиця без підпису
figures-targets-no-match = Нічого не знайдено
figures-targets-none = Поки що немає на що посилатися: ні зображення, ні таблиці, ні нумерованого рівняння, ні частини з назвою, ні слів, зроблених ціллю.
# A box to tick: what is chosen is referred to by the number of the page it stands on.
figures-targets-by-page = За номером сторінки

## Fields: names and numbers in a text that follow what they say. These are the
## names of what there is to choose among, and stand in the text where what a
## field says is known only on the pages.

figures-field-page = Номер сторінки
figures-field-pages = Кількість сторінок
figures-field-title = Назва документа
figures-field-subtitle = Підзаголовок
figures-field-author = Автор
figures-field-date = Дата
figures-field-place = Місце
figures-field-affiliation = Установа
figures-field-email = Електронна пошта
figures-field-publisher = Видавець
figures-field-edition = Видання
figures-field-isbn = ISBN
figures-field-doi = DOI
figures-field-next = Сторінка наступного блоку
figures-field-previous = Сторінка попереднього блоку
# The first and the last page that the notes at the end which stand on this page are called on: 12–30.
figures-field-notes = Сторінки приміток
# A number of its own for each label: how many there have been by now with the same words before it.
figures-field-count = Лічильник
# The name and the number of an element of a level, by what the document calls the level: Chapter name, Scene number.
figures-field-level-name = { $level }, назва
figures-field-level-number = { $level }, номер
# What a level is called there in a document that has none: by how deep the element stands.
figures-field-deep = Рівень { $level }
# Of an element, where the field says of none which it is.
figures-field-name = Назва
figures-field-number = Номер
# Over how a count can be written: 1, i, a.
figures-field-written = Пишеться як
# Which field it is, in the menu of a field in the text.
figures-field-shows = Показує
# In the menu of a field: the words before it and after it, which are printed only where the field says something.
figures-field-words = Перед і після…
# The title of the window for them. $field is what the field is called: Date.
figures-field-words-of = Перед полем «{ $field }» і після нього
figures-field-before = Перед
figures-field-after = Після

## Shown by the stylesheet, where the page has no element for the words.

figures-picture-absent = Зображення немає на цьому пристрої
# A picture that is on this computer and could not be read: the reason is what the reading said.
figures-picture-unread = Не вдалося прочитати зображення: { $reason }

# A simple image editor (docs/plans/a-simple-image-editor.md): the versions of a figure's image.
figures-versions = Версії
# The size of a version, after its name in the menu.
figures-version-size = { $width } × { $height }
