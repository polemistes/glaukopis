# Tables in the text: making them, their tools, and what can be said of them.
# See locales/README.md.

## A table and its size, as its panel and the reading of a file show them.

tables-table = Таблица
tables-size = { $rows ->
        [one] { $rows } строка
        [few] { $rows } строки
        [many] { $rows } строк
       *[other] { $rows } строки
    }, { $columns ->
        [one] { $columns } столбец
        [few] { $columns } столбца
        [many] { $columns } столбцов
       *[other] { $columns } столбца
    }
# The size, where only the first rows of what was read are shown.
tables-size-shown = { tables-size }. Показаны первые { $shown }.

## The bar over a table, and the menu on its cells.

tables-row = Строка
tables-row-above = Строка выше
tables-row-below = Строка ниже
tables-row-remove = Убрать строку
tables-column = Столбец
tables-column-before = Столбец до
tables-column-after = Столбец после
tables-column-remove = Убрать столбец
tables-join = Объединить ячейки
tables-split = Разделить ячейку
tables-headings = Заголовки
tables-first-row-headings = Строка заголовков
tables-first-column-headings = Столбец заголовков
tables-cell-stands = Выравнивание
tables-left = Слева
tables-middle = По центру
tables-right = Справа
tables-the-table = Свойства таблицы…
tables-remove = Убрать таблицу

## The panel of what can be said of a table as a whole.

tables-width = Ширина
tables-width-needed = Авто
tables-width-half = Половина
tables-width-three-quarters = Три четверти
tables-width-whole = Вся

## A table asked for by its size.

tables-ask = Вставить таблицу
tables-ask-heading = Таблица
tables-ask-grid = Размер таблицы
tables-ask-by = { $rows } на { $columns }
tables-ask-rows = Строк
tables-ask-columns = Столбцов
tables-ask-put = Вставить

## A table from a file.

tables-from-file = Таблица из файла
tables-sheet = Лист
# A sheet of a file that has no name of its own.
tables-sheet-number = Лист { $number }
tables-first-rows = Предпросмотр
tables-caption = Название
tables-caption-placeholder = Название
tables-header-row = Строка заголовков
tables-header-column = Столбец заголовков
tables-numbers-right = Столбцы с числами выравниваются вправо.
tables-put = Вставить
# The title of the window in which a file is chosen among the files of the computer.
tables-choose = Выберите таблицу
# What the files that can be chosen there are called.
tables-files = Таблицы
tables-unreadable = { $file } не удалось прочитать как таблицу
tables-paste-rows = { $rows ->
    [one] В тексте { $rows } строка.
    [few] В тексте { $rows } строки.
    [many] В тексте { $rows } строк.
   *[other] В тексте { $rows } строки.
} В таблице внутри текста их может быть не больше { $most }: это не электронная таблица. Ничего не вставлено.
tables-paste-columns = { $columns ->
    [one] В тексте { $columns } столбец.
    [few] В тексте { $columns } столбца.
    [many] В тексте { $columns } столбцов.
   *[other] В тексте { $columns } столбца.
} В таблице внутри текста их может быть не больше { $most }: это не электронная таблица. Ничего не вставлено.
tables-cannot-stand = Таблица здесь стоять не может
tables-drop-on-text = Перетащите таблицу на текст, к которому она относится

## Shown by the stylesheet, where the page has no element for the words.
