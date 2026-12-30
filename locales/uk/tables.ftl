# Tables in the text: making them, their tools, and what can be said of them.
# See locales/README.md.

## A table and its size, as its panel and the reading of a file show them.

tables-table = Таблиця
tables-size = { $rows ->
        [one] { $rows } рядок
        [few] { $rows } рядки
        [many] { $rows } рядків
       *[other] { $rows } рядка
    }, { $columns ->
        [one] { $columns } стовпець
        [few] { $columns } стовпці
        [many] { $columns } стовпців
       *[other] { $columns } стовпця
    }
# The size, where only the first rows of what was read are shown.
tables-size-shown = { tables-size }. Показано перші { $shown }.

## The bar over a table, and the menu on its cells.

tables-row = Рядок
tables-row-above = Рядок угорі
tables-row-below = Рядок унизу
tables-row-remove = Вилучити рядок
tables-column = Стовпець
tables-column-before = Стовпець перед
tables-column-after = Стовпець після
tables-column-remove = Вилучити стовпець
tables-join = Обʼєднати клітинки
tables-split = Поділити клітинку
tables-headings = Заголовки
tables-first-row-headings = Рядок заголовків
tables-first-column-headings = Стовпець заголовків
tables-cell-stands = Вирівнювання
tables-left = Ліворуч
tables-middle = По центру
tables-right = Праворуч
tables-the-table = Властивості таблиці…
tables-remove = Вилучити таблицю

## The panel of what can be said of a table as a whole.

tables-width = Ширина
tables-width-needed = Автоматично
tables-width-half = Половина
tables-width-three-quarters = Три чверті
tables-width-whole = Уся

## A table asked for by its size.

tables-ask = Вставити таблицю
tables-ask-heading = Таблиця
tables-ask-grid = Розмір таблиці
tables-ask-by = { $rows } на { $columns }
tables-ask-rows = Рядки
tables-ask-columns = Стовпці
tables-ask-put = Вставити

## A table from a file.

tables-from-file = Таблиця з файлу
tables-sheet = Аркуш
# A sheet of a file that has no name of its own.
tables-sheet-number = Аркуш { $number }
tables-first-rows = Попередній перегляд
tables-caption = Підпис
tables-caption-placeholder = Підпис
tables-header-row = Рядок заголовків
tables-header-column = Стовпець заголовків
tables-numbers-right = Стовпці з числами вирівнюються праворуч.
tables-put = Вставити
# The title of the window in which a file is chosen among the files of the computer.
tables-choose = Виберіть таблицю
# What the files that can be chosen there are called.
tables-files = Таблиці
tables-unreadable = Не вдалося прочитати { $file } як таблицю
tables-paste-rows = Рядків у тексті: { $rows }. У таблиці в тексті їх може бути щонайбільше { $most }: це не електронна таблиця. Нічого не вставлено.
tables-paste-columns = Стовпців у тексті: { $columns }. У таблиці в тексті їх може бути щонайбільше { $most }: це не електронна таблиця. Нічого не вставлено.
tables-cannot-stand = Таблиця тут стояти не може
tables-drop-on-text = Киньте таблицю на текст, якому вона належить

## Shown by the stylesheet, where the page has no element for the words.
