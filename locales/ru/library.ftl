# The library: the references, the form they are written in, and what
# brings them in, in English. The fields and types of the form are in
# fields.ftl. See locales/README.md.

## The form of a reference.

library-form-often-used = Часто используемые
library-form-add-field = Добавить поле
library-form-citation-key = Ключ цитирования
# In the empty field of the citation key: what it is given if nothing is written.
library-form-key-made = из автора и года
library-form-date-problem = Дату пишите как 1979, 1979-05 или 1979-05-12; диапазон — как 1979/1985.
library-form-remove-field = Убрать поле «{ $field }»
# A button at a title: it is written in small letters but for its first word.
library-form-sentence = Как в предложении

## The people of a reference, with the name of their field: “Author: family name”.

library-names-kept-whole = Одним полем
library-names-prefix-suffix = Приставка и суффикс
library-names-move-up = Выше
library-names-move-down = Ниже
library-names-more = Ещё
library-names-name = Имя целиком
library-names-name-of = { $role }: имя целиком
library-names-family = Фамилия
library-names-family-of = { $role }: фамилия
library-names-given = Имя
library-names-given-of = { $role }: имя
library-names-prefix = Приставка
library-names-prefix-of = { $role }: приставка
library-names-suffix = Суффикс
library-names-suffix-of = { $role }: суффикс
# The button under a field of names. Its own words, not the field's label
# put in small letters, which is wrong in a language that writes nouns with
# a capital.
library-names-add = Добавить имя
library-names-add-of = { $role }: добавить имя

## Words for references, wherever they are shown.

library-untitled = Без названия
library-no-author = Без автора
library-no-title = Без названия
library-in-library = Среди ваших источников

## Why a reference is taken for another: “the same DOI and the same file”.

library-reason-doi = тот же DOI
library-reason-isbn = тот же ISBN
library-reason-identical = одинаковые сведения
# How far the title, the author and the year agree: the same, like (titles
# that differ in a few letters or a subtitle, an author in common, years a
# year apart), or none (one of them says nothing of it).
library-reason-alike = { $title ->
    [same] { $author ->
        [same] { $year ->
            [same] те же название, автор и год
            [like] те же название и автор, разница в год
           *[none] те же название и автор, год указан лишь у одной
        }
        [like] { $year ->
            [same] те же название и год, общий автор
            [like] то же название, общий автор, разница в год
           *[none] то же название, общий автор, год указан лишь у одной
        }
       *[none] { $year ->
            [same] те же название и год, автор указан лишь у одной
            [like] то же название, разница в год, автор указан лишь у одной
           *[none] то же название, автор и год указаны лишь у одной
        }
    }
   *[like] { $author ->
        [same] { $year ->
            [same] те же автор и год, похожее название
            [like] тот же автор, похожее название, разница в год
           *[none] тот же автор, похожее название, год указан лишь у одной
        }
        [like] { $year ->
            [same] тот же год, похожее название, общий автор
            [like] похожее название, общий автор, разница в год
           *[none] похожее название, общий автор, год указан лишь у одной
        }
       *[none] { $year ->
            [same] тот же год, похожее название, автор указан лишь у одной
            [like] похожее название, разница в год, автор указан лишь у одной
           *[none] похожее название, автор и год указаны лишь у одной
        }
    }
}
library-reason-file = тот же файл
library-reason-name = назван так же
library-reason-first-page = первая страница совпадает
library-reason-folder = в папке с таким же названием
library-reason-searched = из сервисов, по названию
library-reason-words = по словам поиска
# Several reasons: those before the last, set apart by commas, and the last.
library-reasons = { $others } и { $last }

## The size of a file.

library-size-bytes = { $size } Б
library-size-kilobytes = { $size } кБ
library-size-megabytes = { $size } МБ

## What may be in the library already, while a reference is written.

library-duplicate-certain = У вас уже есть этот источник.
library-duplicate-probable = Возможно, у вас уже есть этот источник.
library-duplicate-use = Взять этот

## Duplicates in the library.

library-duplicates-title = Дубликаты
library-duplicates-count = { $count ->
    [one] { $count } источник, похоже, есть там не один раз
    [few] { $count } источника, похоже, есть там не один раз
    [many] { $count } источников, похоже, есть там не один раз
   *[other] { $count } источника, похоже, есть там не один раз
}
library-duplicates-none = Дубликатов нет
    .text = Ни один источник, похоже, не встречается дважды.
library-duplicates-no-more = Дубликатов больше нет
    .text = Ссылки на объединённые источники теперь ведут на те, что оставлены.
library-duplicates-how = Когда источники объединяются, тот, который вы оставляете, получает от остальных то, чего ему не хватает, а там, где они расходятся, сохраняет своё. Их файлы и коллекции сводятся вместе, а всё, что на них ссылалось, ссылается на оставленный.
library-duplicates-same = Одно и то же
library-duplicates-probably-same = Вероятно, одно и то же
library-duplicates-keep-which = Какой оставить
library-duplicates-kept = Оставлен
library-duplicates-different = Не дубликаты
library-duplicates-merge = Объединить
library-duplicates-merging = Объединение…
library-duplicates-failed = Не удалось поискать дубликаты среди источников
library-duplicates-merge-failed = Не удалось объединить

## Importing references: what a file holds, against what the library has.

library-import = Импорт
library-import-title = Импорт источников
# What is imported, and from where: a file, Zotero.
library-import-subtitle = { $count ->
    [one] { $count } источник из { $source }
    [few] { $count } источника из { $source }
    [many] { $count } источников из { $source }
   *[other] { $count } источника из { $source }
}
library-import-review = { $count ->
    [one] { $count } источник, который, возможно, у вас уже есть
    [few] { $count } источника, которые, возможно, у вас уже есть
    [many] { $count } источников, которые, возможно, у вас уже есть
   *[other] { $count } источника, которые, возможно, у вас уже есть
}
library-import-new = { $count ->
    [one] { $count } новый источник
    [few] { $count } новых источника
    [many] { $count } новых источников
   *[other] { $count } новых источника
}
library-import-complete = { $count ->
    [one] { $count } источник, который у вас уже есть, получит дополнения
    [few] { $count } источника, которые у вас уже есть, получат дополнения
    [many] { $count } источников, которые у вас уже есть, получат дополнения
   *[other] { $count } источника, которые у вас уже есть, получат дополнения
}
library-import-known = { $count ->
    [one] { $count } источник, который у вас уже есть
    [few] { $count } источника, которые у вас уже есть
    [many] { $count } источников, которые у вас уже есть
   *[other] { $count } источника, которые у вас уже есть
}
library-import-repeated = { $count ->
    [one] { $count } источник повторяется внутри импорта
    [few] { $count } источника повторяются внутри импорта
    [many] { $count } источников повторяются внутри импорта
   *[other] { $count } источника повторяются внутри импорта
}
# The fields a reference of the library would be given: “Would gain: Publisher, Place”.
library-import-would-gain = Получит: { $fields }
library-import-gains-file = Файл
library-import-gains-zotero = Ключ Zotero
library-import-what-to-do = Что делать
library-import-merge = Та же работа: дополнить мой
library-import-skip = Та же работа: оставить мой как есть
library-import-add = Другая работа: добавить
# One answer for every candidate in the same case: “For all 16 that are the same: …”.
library-import-all-certain = Для всех { $count }, что совпадают:
library-import-all-probable = Для всех { $count }, что, вероятно, совпадают:
library-import-all-merge = Дополнить мои
library-import-all-skip = Оставить мои как есть
library-import-all-add = Всё равно добавить все
library-import-more = …и ещё { $count }.
library-import-unread = { $count ->
    [one] { $count } часть файла не удалось прочитать
    [few] { $count } части файла не удалось прочитать
    [many] { $count } частей файла не удалось прочитать
   *[other] { $count } части файла не удалось прочитать
}
library-import-importing = Импорт…
# How many are to be added, completed and left out: “3 to add, 1 to complete, 2 left out”.
library-import-counts = Добавить { $add }{ $merge ->
        [0] {""}
       *[other] , дополнить { $merge }
    }{ $skip ->
        [0] {""}
       *[other] , пропустить { $skip }
    }
library-import-failed = Импорт не удался.

## The library: the list of references, and what can be done with them.

library-references = Источники
library-unread = Не удалось прочитать источники
library-all-references = Все источники
library-count = { $count ->
    [one] { $count } источник
    [few] { $count } источника
    [many] { $count } источников
   *[other] { $count } источника
}
library-selected = { $count ->
    [one] Выделен { $count } источник
    [few] Выделены { $count } источника
    [many] Выделено { $count } источников
   *[other] Выделены { $count } источника
}
library-selected-of = { $count ->
    [one] Выделено { $selected } из { $count } источника
    [few] Выделено { $selected } из { $count } источников
    [many] Выделено { $selected } из { $count } источников
   *[other] Выделено { $selected } из { $count } источника
}
library-new-reference = Новый источник
library-search = Поиск
library-search-in = Поиск в { $name }
library-search-clear = Очистить поиск
library-sort = Сортировка
library-sort-author = По автору
library-sort-year = По году
library-sort-title = По названию
library-sort-added = По дате добавления
library-sort-modified = По дате изменения
# Which way the references are sorted, under what they are sorted by: the words fit what that is.
library-sort-a-z = От А до Я
library-sort-z-a = От Я до А
library-sort-newest = Сначала новые
library-sort-oldest = Сначала старые

## The filters, beside the search: what kind of publication, who published it, and when.

library-filters = Фильтр
library-filters-on = Фильтр: включено { $count }
library-filter-kind = Тип
library-filter-publisher = Издательство
library-filter-publisher-hint = Часть названия
library-filter-any-publisher = Любое издательство
library-filter-year = Год
library-filter-from = С
library-filter-to = По
library-filter-clear = Сбросить фильтры
library-filter-nothing-here = Здесь нечего фильтровать.
# When the filters let nothing through.
library-nothing-passes = Ни один источник из показанных не проходит фильтры.
library-import-export = Импорт и экспорт
library-paste = Вставить источники…
library-add-pdfs = Добавить файлы PDF…
library-import-zotero = Импортировать из Zotero…
library-find-duplicates = Найти дубликаты…
library-map-library = Все источники в виде элементов…
library-map-collection = Коллекция «{ $name }» в виде элементов…
library-export-library = Экспортировать все источники…
library-export-collection = Экспортировать «{ $name }»…
library-export-one = Экспортировать…
library-export-many = { $count ->
    [one] Экспортировать { $count } источник…
    [few] Экспортировать { $count } источника…
    [many] Экспортировать { $count } источников…
   *[other] Экспортировать { $count } источника…
}
library-export-title = Экспорт источников
# What a file of exported references is called, before it is given a name.
library-export-file-references = источники
library-export-file-library = источники
library-exported = { $count ->
    [one] Экспортирован { $count } источник
    [few] Экспортированы { $count } источника
    [many] Экспортировано { $count } источников
   *[other] Экспортированы { $count } источника
}
library-export-failed = Экспорт не удался
library-empty = Источников пока нет
    .text = Источники, добавленные сюда, доступны во всех ваших документах. Начните с одного или загрузите те, что у вас уже есть.
library-collection-empty = В этой коллекции пока ничего нет
    .text = Перетащите сюда источники или добавьте новый.
library-nothing-found = Ничего не найдено
    .text = Ни один источник не содержит всех этих слов.
library-open-file = Открыть файл
library-file-open-failed = Не удалось открыть файл
library-add-to-collection = Добавить в коллекцию
library-remove-from = Убрать из «{ $name }»
# Copying references as the usual reference style writes them in a bibliography.
library-copy = Копировать
library-copy-key = Копировать ключ цитирования
library-copied-key = Скопировано: «{ $key }»
library-copy-biblatex = Копировать как BibLaTeX
library-copied = Скопировано
library-copy-failed = Ничего не скопировано
# Said under "Nothing was copied": the reference style made nothing of what was to be copied.
library-copy-nothing-written = Стиль цитирования ничего не записал.
library-delete-one-title = Удалить «{ $name }»?
library-delete-many-title = { $count ->
    [one] Удалить { $count } источник?
    [few] Удалить { $count } источника?
    [many] Удалить { $count } источников?
   *[other] Удалить { $count } источника?
}
# $projects is the number of documents that cite what is deleted, which keep copies of their own.
library-delete-one-message = Источник будет удалён и исчезнет из всех коллекций.{ $projects ->
        [0] {""}
        [one] {" "}На него ссылаются в { $projects } документе, который сохраняет его копию.
        [few] {" "}На него ссылаются в { $projects } документах, которые сохраняют его копию.
        [many] {" "}На него ссылаются в { $projects } документах, которые сохраняют его копию.
       *[other] {" "}На него ссылаются в { $projects } документа, которые сохраняют его копию.
    }
library-delete-many-message = Они будут удалены и исчезнут из всех коллекций.{ $projects ->
        [0] {""}
        [one] {" "}{ $projects } документ, который ссылается на некоторые из них, сохраняет их копии.
        [few] {" "}{ $projects } документа, которые ссылаются на некоторые из них, сохраняют их копии.
        [many] {" "}{ $projects } документов, которые ссылаются на некоторые из них, сохраняют их копии.
       *[other] {" "}{ $projects } документа, которые ссылаются на некоторые из них, сохраняют их копии.
    }
# Said after the message above, where what is deleted has files.
library-delete-files = { $files ->
        [1] К удаляемому относится один файл. Он остаётся среди ваших файлов, если вы не удалите и его.
        [one] К удаляемому относится { $files } файл. Они остаются среди ваших файлов, если вы не удалите и их.
        [few] К удаляемому относятся { $files } файла. Они остаются среди ваших файлов, если вы не удалите и их.
        [many] К удаляемому относятся { $files } файлов. Они остаются среди ваших файлов, если вы не удалите и их.
       *[other] К удаляемому относятся { $files } файла. Они остаются среди ваших файлов, если вы не удалите и их.
    } Файл, который есть у другого источника, остаётся в любом случае.
library-delete-keep-files = Удалить, оставив файлы
library-delete-failed = Не удалось удалить источники
library-not-done = Этого не удалось сделать

## Collections.

library-collections = Коллекции
# The documents that cite a work, in its pane.
library-cited-in = Цитируется в
library-not-cited = Не цитируется ни в одном документе.
library-cited-reading = Чтение документов…
library-collections-hint = Коллекции собирают источники по теме или по работе. Источник может быть в любом числе коллекций.
library-collection-new = Новая коллекция
library-collection-new-inside = Новая коллекция внутри
library-collection-new-under = Новая коллекция в «{ $name }»
library-collection-move-to = Переместить в
library-collection-name = Название коллекции
library-collection-name-failed = Не удалось назвать коллекцию
library-collection-expand = Развернуть
library-collection-collapse = Свернуть
library-collection-to-top = На верхний уровень
library-collection-move-failed = Не удалось переместить коллекцию
library-collection-added = { $count ->
    [one] { $count } источник добавлен в «{ $name }»
    [few] { $count } источника добавлены в «{ $name }»
    [many] { $count } источников добавлены в «{ $name }»
   *[other] { $count } источника добавлены в «{ $name }»
}
library-collection-already = Уже в «{ $name }»
library-collection-delete = Удалить коллекцию
library-collection-delete-title = Удалить коллекцию «{ $name }»?
# The number is that of the collections inside the one that is deleted.
library-collection-delete-message = { $inside ->
    [0] Сами источники остаются.
   *[other] Коллекции внутри неё тоже будут удалены. Сами источники остаются.
}
library-collection-delete-failed = Не удалось удалить коллекцию
library-collection-count = { $count ->
    [one] { $count } коллекция
    [few] { $count } коллекции
    [many] { $count } коллекций
   *[other] { $count } коллекции
}

## The library, or a collection, as elements: a tree of elements at the top of a document, new or chosen.

library-map-title-library = Все источники в виде элементов
library-map-title-collection = Коллекция в виде элементов
# The name a document made of the whole library is given.
library-map-library-name = Источники
library-map-name = Название
library-map-name-hint = Название верхнего элемента и нового документа, созданного для него.
library-map-into = В документ
library-map-new-project = Новый документ с тем же названием
library-map-what-library = Коллекции становятся элементами, вложенными как есть, а каждый источник — элементом под своей коллекцией, текст которого — ссылка на него. Источники вне коллекций стоят наверху.
library-map-what-collection = Коллекции внутри неё становятся элементами, вложенными как есть, а каждый источник — элементом под своей коллекцией, текст которого — ссылка на него.
# What they are made of, under the number of them.
library-map-collections = { $count ->
    [one] Коллекция
    [few] Коллекции
    [many] Коллекций
   *[other] Коллекции
}
library-map-references = { $count ->
    [one] Источник
    [few] Источника
    [many] Источников
   *[other] Источника
}
library-map-nothing = Нет источников, из которых можно создать элементы.
library-map-make = Создать элементы
library-map-making = Создание элементов…
library-map-failed = Не удалось создать элементы.

## Bringing references in, from anywhere in the application.

library-files = { $count ->
    [one] { $count } файл
    [few] { $count } файла
    [many] { $count } файлов
   *[other] { $count } файла
}
library-open-failed = Не удалось открыть источник
library-known = { $count ->
    [1] Он у вас уже есть
    [one] Они у вас уже есть
    [few] Они у вас уже есть
    [many] Они у вас уже есть
   *[other] Они у вас уже есть
}
library-nothing-to-import = Импортировать нечего
library-none-found = Источников не найдено.
library-import-kinds = Источники читаются из файлов .bib и создаются из файлов PDF.
library-filter-bib = BibLaTeX и BibTeX
library-filter-all = Все файлы
library-files-read-failed = { $count ->
    [1] Не удалось прочитать файл
    [one] Не удалось прочитать файлы ({ $count })
    [few] Не удалось прочитать файлы ({ $count })
    [many] Не удалось прочитать файлы ({ $count })
   *[other] Не удалось прочитать файлы ({ $count })
}
library-text-read-failed = Не удалось прочитать текст
library-add-pdfs-title = Добавить файлы PDF
library-pdfs-working = { $count ->
    [1] Выясняется, что это за файл…
    [one] Выясняется, что это за файлы ({ $count })…
    [few] Выясняется, что это за файлы ({ $count })…
    [many] Выясняется, что это за файлы ({ $count })…
   *[other] Выясняется, что это за файлы ({ $count })…
}
# While PDF files are found out about, one after another.
library-pdfs-progress = { $done } из { $count }: { $name }
library-stop = Остановить
# What came of an import, as a list: “3 references added, 1 completed, 2 files stored”.
library-imported-added = { $count ->
    [one] { $count } источник добавлен
    [few] { $count } источника добавлены
    [many] { $count } источников добавлено
   *[other] { $count } источника добавлены
}
library-imported-completed = { $count } дополнено
library-imported-skipped = { $count } у вас уже было
library-imported-files = { $count ->
    [one] { $count } файл сохранён
    [few] { $count } файла сохранены
    [many] { $count } файлов сохранено
   *[other] { $count } файла сохранены
}
library-imported-nothing = Ничего не изменилось
library-paste-title = Вставить источники
library-paste-subtitle = BibLaTeX или BibTeX, сколько угодно записей
library-paste-continue = Продолжить
library-source-label = Исходный текст BibLaTeX

## Importing from Zotero.

library-zotero-title = Импорт из Zotero
# The file is the database of Zotero, zotero.sqlite, shown as code.
library-zotero-not-found = На этом компьютере не найден Zotero в тех местах, где он обычно хранит данные. Если он хранит их в другом месте, покажите где: папку, в которой лежит { $file }.
library-zotero-lead = Импортируемое копируется сюда вместе с файлами. Zotero только читается, и ничего в нём не меняется; он может быть запущен в это время.
library-zotero-look = Поискать Zotero на этом компьютере
library-zotero-choose = Папка данных Zotero
library-zotero-none-there = Там нет Zotero.
library-zotero-unread = Не удалось прочитать Zotero.
# Looking in the places where Zotero usually keeps its data failed; the reason is shown under it.
library-zotero-find-failed = Не удалось просмотреть места, где Zotero обычно хранит свои данные. Если вы знаете, где они, укажите это место.
library-zotero-collections-unread = Не удалось прочитать коллекции, поэтому импортируется всё: { $reason }
library-zotero-library = Библиотека
# A library of Zotero, with the number of its references.
library-zotero-library-option = { $name } ({ $count })
library-zotero-my-library = Моя библиотека
library-zotero-what = Что импортировать
library-zotero-everything = Всё
library-zotero-with-files = С вложенными файлами
library-zotero-with-notes = С заметками, как замечания
library-zotero-elsewhere = Другое место…
library-zotero-show-where = Показать где…
library-zotero-reading = Чтение…
library-zotero-read = { $count ->
    [0] Прочитать
    [one] Прочитать { $count } источник
    [few] Прочитать { $count } источника
    [many] Прочитать { $count } источников
   *[other] Прочитать { $count } источника
}

## Writing a reference.

library-dialog-edit = Изменить источник
library-dialog-add = Добавить источник
library-dialog-back = Назад к форме
library-dialog-open-failed = Не удалось открыть источник.
library-dialog-save-failed = Не удалось сохранить источник.
# The entry as BibLaTeX, as against the form.
library-source = Исходный текст
library-source-unread = Не удалось прочитать исходный текст.

## A reference, beside the list.

library-pane-label = Источник
library-pane-more = Ещё
library-pane-saved = Сохранено
library-pane-editing = Правка…
library-pane-not-saved = Не сохранено
library-pane-unread = Не удалось прочитать источник.
library-pane-save-failed = Не удалось сохранить изменения.
library-pane-files = Файлы
library-pane-attach = Вложить
library-pane-attach-title = Вложить файлы
library-pane-attach-failed = Не удалось вложить файл
library-pane-attach-many-title = { $count ->
    [one] Вложить { $count } файл в источник «{ $title }»?
    [few] Вложить { $count } файла в источник «{ $title }»?
    [many] Вложить { $count } файлов в источник «{ $title }»?
   *[other] Вложить { $count } файла в источник «{ $title }»?
}
library-pane-attach-many-message = Каждый становится файлом этого источника. Чтобы отнести много файлов каждый к своему источнику, разберите их среди файлов.
library-pane-attach-many = { $count ->
    [one] Вложить { $count } файл
    [few] Вложить { $count } файла
    [many] Вложить { $count } файлов
   *[other] Вложить { $count } файла
}
library-pane-add-files = Добавить из «Файлов»…
library-pane-add-files-title = Добавить файлы к источнику «{ $title }»
library-pane-unassign-all = Убрать все { $count } из этого источника
library-pane-unassign-all-title = { $count ->
    [one] Убрать { $count } файл из источника «{ $title }»?
    [few] Убрать все { $count } файла из источника «{ $title }»?
    [many] Убрать все { $count } файлов из источника «{ $title }»?
   *[other] Убрать все { $count } файла из источника «{ $title }»?
}
library-pane-unassign-all-message = Они остаются среди ваших файлов, где их можно найти и отнести к другим источникам. Удалить их можно только там.
library-pane-unassign-all-confirm = { $count ->
    [one] Убрать { $count } файл
    [few] Убрать { $count } файла
    [many] Убрать { $count } файлов
   *[other] Убрать { $count } файла
}
# Of a file that is attached, and not where it should be.
library-pane-missing = отсутствует
library-pane-no-files = Файлов нет. Вложите PDF или перетащите его сюда.
library-pane-detach-failed = Не удалось убрать файл
library-pane-unassign = Убрать из этого источника
library-pane-unassign-title = Убрать файл «{ $name }» из этого источника?
library-pane-unassign-message = Он остаётся среди ваших файлов, где его можно найти и отнести к другому источнику. Удалить его можно только там.
library-pane-leave-collection = Убрать из «{ $name }»
library-pane-duplicate = Дублировать
library-pane-edit-source = Изменить исходный текст…
library-pane-source-subtitle = BibLaTeX
library-pane-source-failed = Не удалось показать исходный текст
library-pane-added = Добавлен { $date }
library-pane-added-changed = Добавлен { $added } · изменён { $changed }

## Looking up a reference.

library-lookup-placeholder = Найти в сети: DOI, ISBN или слова из названия и автор
library-lookup-label = Найти источник в сети
library-lookup-failed = Ничего найти не удалось.
# Where the reference came from: a service such as Crossref.
library-lookup-filled = Заполнено из { $source }.
library-lookup-filled-empty = Из { $source } заполнены только поля, которые ещё были пусты: в остальных вы тем временем уже что-то написали.
library-lookup-fill-all = Заполнить всем, что есть
library-lookup-others = { $count ->
    [one] Ещё { $count } запись
    [few] Ещё { $count } записи
    [many] Ещё { $count } записей
   *[other] Ещё { $count } записи
}
library-lookup-scope = Тип
library-lookup-any = Что угодно
library-lookup-books = Книги
library-lookup-articles = Статьи
library-lookup-none = Ничего не найдено. Меньше слов могут найти больше: фамилия автора и одно-два слова из названия.
# What was asked for: a DOI, an ISBN, a number of arXiv or of PubMed.
library-lookup-unknown = Об этом { $kind ->
        [doi] DOI
        [isbn] ISBN
        [arxiv] номере arXiv
       *[pmid] номере PubMed
    } ничего не известно там, где его спрашивали. Источник можно ввести вручную ниже.

## What the writer writes about a work.

library-notes = Заметки
library-notes-yours = Ваши заметки
library-notes-on-work = Ваши заметки об этой работе
library-notes-read = Прочитать ваши заметки
library-notes-write = Написать заметку
library-notes-write-on-work = Написать заметку об этой работе
library-notes-not-in-library = Источник, которого у вас нет
library-notes-this-project = В этом документе
library-notes-all-projects = Во всех документах
library-notes-keep-for-all = Хранить для всех документов
library-notes-write-for-all = Написать для всех документов
library-notes-carried = Источник пришёл вместе с документом, и среди ваших его нет. Написанное здесь есть у всех, у кого есть документ.
library-notes-kept = Хранится с источником. Идёт вместе с документом, который цитирует работу.
library-notes-unread = Не удалось прочитать ваши заметки
library-notes-unsaved = Не удалось сохранить вашу заметку

## The switch at the head of the library: its references, Snippets, which stands in the library's place too, and its files.

## The columns of the library, which can be dragged wider or narrower.

library-resize-detail = Изменить ширину панели

## Fewer words, stage 2 (agent "chrome")

# Importing a file of references: .bib, BibLaTeX or BibTeX.
library-import-bibtex = Импортировать Bib(La)TeX…

# The files of a reference in its pane (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
