# Figures, formulas and equations in the text, and the cross-references to
# them. See locales/README.md.

## An image in the text, and the panel of what can be said of it.

figures-image = Изображение
figures-width = Ширина
figures-width-third = Треть
figures-width-half = Половина
figures-width-three-quarters = Три четверти
figures-width-whole = Вся
figures-shows = Описание
figures-shows-placeholder = Опишите изображение
figures-another-picture = Другое изображение…
figures-remove = Убрать изображение
# The switch that gives an image, a table or an equation a caption, and what an empty caption says.
figures-caption = Подпись
# What a list of figures or of tables has for a caption, instead of what that says.
figures-short-caption = Краткая подпись
# The title of the window in which a picture is chosen among the files of the computer.
figures-choose-picture = Выберите изображение
# What the files that can be chosen there are called.
figures-picture-files = Изображения

## The images of the library, as the text reads them.

figures-picture-not-taken = Не удалось добавить изображение
# It was put where none can be, as in one of two texts side by side.
figures-cannot-stand = Изображение не может здесь стоять
figures-picture-not-kept = Не удалось сохранить подпись

## Where a figure, a table or an equation stands.

figures-stands = Стоит
figures-stands-in-row = рядом с другими, в ряд
figures-stands-alone = Снова отдельно
# Said of the choices of where it stands; the kind is figure (an image), table or equation, for a language that words it by the kind.
figures-stands-where = { $kind ->
       *[other] Положение
    }
figures-side-format = Как в типе документа
figures-side-left = Слева
figures-side-middle = Посередине
figures-side-right = Справа
# What the layout of the document says of where things of a kind stand. The
# flow is none for equations, and for what stands in the middle.
figures-usual = В типе документа { $kind ->
        [figure] изображения
        [table] таблицы
       *[equation] уравнения
    } стоят { $side ->
        [left] слева
        [right] справа
       *[center] посередине
    }{ $flow ->
        [around] , и текст их обтекает
        [apart] , отдельно от текста
       *[none] {""}
    }.
figures-text = Текст
# The kind as above.
figures-flows-where = { $kind ->
       *[other] Обтекание текстом
    }
figures-flow-format = Как в типе документа
figures-flow-around = Обтекает
figures-flow-apart = Стоит отдельно
figures-beside = Поставить рядом с предыдущим

## A formula in the line, and an equation on a line of its own.

figures-formula = Формула
figures-equation = Уравнение
# As of an image, figures-cannot-stand.
figures-equation-cannot-stand = Уравнение не может здесь стоять
figures-formula-field = Формула (TeX)
figures-formula-empty = Написанное показывается здесь так, как будет стоять.
figures-formula-hint = Записывается как в TeX. Enter — готово, Esc — оставить как было.
figures-equation-hint = Записывается как в TeX. Enter — готово, Shift+Enter — новая строка, Esc — оставить как было.
figures-formula-unread = Не удалось прочитать формулу.
# Where no formula could be made, as when Pandoc is not there: the reason is what the program said.
figures-formula-failed = Не удаётся показать формулы: { $reason }
# Shown in the text where a formula has nothing written in it yet.
figures-formula-blank = формула
figures-equation-blank = Уравнение

## What can be put into a formula by pressing.

figures-sign-raised = Надстрочный
figures-sign-lowered = Подстрочный
figures-sign-fraction = Дробь
figures-sign-root = Корень
figures-sign-sum = Сумма
figures-sign-integral = Интеграл
figures-sign-brackets = Большие скобки
figures-sign-alpha = альфа
figures-sign-beta = бета
figures-sign-gamma = гамма
figures-sign-lambda = лямбда
figures-sign-pi = пи
figures-sign-sigma = сигма
figures-sign-less-or-equal = Меньше или равно
figures-sign-greater-or-equal = Больше или равно
figures-sign-not-equal = Не равно
figures-sign-nearly-equal = Приблизительно равно
figures-sign-times = Умножить
figures-sign-plus-or-minus = Плюс-минус
figures-sign-arrow = Стрелка
figures-sign-infinity = Бесконечность
figures-sign-words = Текст
figures-may-break = Здесь можно перенести
figures-may-break-not-here = Формулу нельзя перенести внутри дроби, фигурных скобок или растущих скобок.

## Cross-references to a figure, a table, an equation, a part or words in a text.

figures-points-by = Показывается как
figures-form-full = Слово и номер
figures-form-number = Только номер
figures-form-equation = Номер, как он стоит у уравнения
figures-form-its-number = Его номер
figures-form-its-name = Его название
# Of a figure, a table, an equation and a part: the number of the page that it stands on.
figures-form-page = Номер её страницы
# Seen in the text where that number is to be printed, since the text has no pages. $what: "Figure 2", or the name of a part.
figures-page-of = страница: { $what }
# The same of words in a text that are made a target.
figures-page-of-words = страница с «{ $words }»
# The number that a numbering gives a place in the text, where only the pages know which: the name of the numbering, and the words.
figures-number-of-words = { $name } у «{ $words }»
figures-go-to = Перейти к тому, на что она указывает
figures-pointed-gone = Того, на что она указывает, больше нет в документе
# The same where it is there, but has no number, which the cross-reference is to show.
figures-pointed-unnumbered = У того, на что она указывает, нет номера
figures-point-elsewhere = Указать на другое…

## Choosing what a cross-reference refers to.

figures-targets = Выберите, на что указать
figures-targets-placeholder = Изображение, таблица, уравнение, часть или место в тексте
figures-targets-search = Поиск того, на что можно указать
figures-targets-results = Результаты
figures-targets-figures = Изображения
figures-targets-tables = Таблицы
figures-targets-equations = Уравнения
figures-targets-parts = Части документа
figures-targets-words = Места в тексте
figures-targets-figure-unsaid = Изображение без подписи
figures-targets-table-unsaid = Таблица без названия
figures-targets-no-match = Совпадений нет
figures-targets-none = Указывать пока не на что: нет ни изображения, ни таблицы, ни нумерованного уравнения, ни части с названием, ни слов, сделанных целью.
# A box to tick: what is chosen is referred to by the number of the page it stands on.
figures-targets-by-page = Номером страницы

## Fields: names and numbers in a text that follow what they say. These are the
## names of what there is to choose among, and stand in the text where what a
## field says is known only on the pages.

figures-field-page = Номер страницы
figures-field-pages = Число страниц
figures-field-title = Название
figures-field-subtitle = Подзаголовок
figures-field-author = Автор
figures-field-date = Дата
figures-field-place = Место
figures-field-affiliation = Место работы
figures-field-email = Эл. почта
figures-field-publisher = Издательство
figures-field-edition = Издание
figures-field-isbn = ISBN
figures-field-doi = DOI
figures-field-next = Страница следующего блока
figures-field-previous = Страница предыдущего блока
# The first and the last page that the notes at the end which stand on this page are called on: 12–30.
figures-field-notes = Страницы сносок
# A number of its own for each label: how many there have been by now with the same words before it.
figures-field-count = Счётчик
# The name and the number of an element of a level, by what the document calls the level: Chapter name, Scene number.
figures-field-level-name = { $level }: название
figures-field-level-number = { $level }: номер
# What a level is called there in a document that has none: by how deep the element stands.
figures-field-deep = Уровень { $level }
# Of an element, where the field says of none which it is.
figures-field-name = Название
figures-field-number = Номер
# Over how a count can be written: 1, i, a.
figures-field-written = Записывается как
# Which field it is, in the menu of a field in the text.
figures-field-shows = Показывает
# In the menu of a field: the words before it and after it, which are printed only where the field says something.
figures-field-words = До и после…
# The title of the window for them. $field is what the field is called: Date.
figures-field-words-of = До и после поля «{ $field }»
figures-field-before = До
figures-field-after = После

## Shown by the stylesheet, where the page has no element for the words.

figures-picture-absent = Изображения нет на этом устройстве
# A picture that is on this computer and could not be read: the reason is what the reading said.
figures-picture-unread = Не удалось прочитать изображение: { $reason }

# A simple image editor (docs/plans/a-simple-image-editor.md): the versions of a figure's image.
figures-versions = Версии
# The size of a version, after its name in the menu.
figures-version-size = { $width } × { $height }
