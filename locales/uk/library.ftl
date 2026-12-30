# The library: the references, the form they are written in, and what
# brings them in, in English. The fields and types of the form are in
# fields.ftl. See locales/README.md.

## The form of a reference.

library-form-often-used = Часто вживані
library-form-add-field = Додати поле
library-form-citation-key = Ключ цитування
# In the empty field of the citation key: what it is given if nothing is written.
library-form-key-made = складається з автора й року
library-form-date-problem = Пишіть дату як 1979, 1979-05 або 1979-05-12; проміжок — як 1979/1985.
library-form-remove-field = Вилучити { $field }
# A button at a title: it is written in small letters but for its first word.
library-form-sentence = Як у реченні

## The people of a reference, with the name of their field: “Author: family name”.

library-names-kept-whole = Одне поле
library-names-prefix-suffix = Префікс і суфікс
library-names-move-up = Угору
library-names-move-down = Униз
library-names-more = Більше
library-names-name = Назва
library-names-name-of = { $role }: назва
library-names-family = Прізвище
library-names-family-of = { $role }: прізвище
library-names-given = Імена
library-names-given-of = { $role }: імена
library-names-prefix = Префікс
library-names-prefix-of = { $role }: префікс
library-names-suffix = Суфікс
library-names-suffix-of = { $role }: суфікс
# The button under a field of names. Its own words, not the field's label
# put in small letters, which is wrong in a language that writes nouns with
# a capital.
library-names-add = Додати імʼя
library-names-add-of = { $role }: додати імʼя

## Words for references, wherever they are shown.

library-untitled = Без назви
library-no-author = Без автора
library-no-title = Без назви
library-in-library = Серед ваших джерел

## Why a reference is taken for another: “the same DOI and the same file”.

library-reason-doi = той самий DOI
library-reason-isbn = той самий ISBN
library-reason-identical = однакові відомості
# How far the title, the author and the year agree: the same, like (titles
# that differ in a few letters or a subtitle, an author in common, years a
# year apart), or none (one of them says nothing of it).
library-reason-alike = { $title ->
    [same] { $author ->
        [same] { $year ->
            [same] ті самі назва, автор і рік
            [like] ті самі назва й автор, роки різняться на один
           *[none] ті самі назва й автор, рік лише в одного
        }
        [like] { $year ->
            [same] ті самі назва й рік, спільний автор
            [like] та сама назва, спільний автор, роки різняться на один
           *[none] та сама назва, спільний автор, рік лише в одного
        }
       *[none] { $year ->
            [same] ті самі назва й рік, автор лише в одного
            [like] та сама назва, роки різняться на один, автор лише в одного
           *[none] та сама назва, автор і рік лише в одного
        }
    }
   *[like] { $author ->
        [same] { $year ->
            [same] ті самі автор і рік, схожа назва
            [like] той самий автор, схожа назва, роки різняться на один
           *[none] той самий автор, схожа назва, рік лише в одного
        }
        [like] { $year ->
            [same] той самий рік, схожа назва, спільний автор
            [like] схожа назва, спільний автор, роки різняться на один
           *[none] схожа назва, спільний автор, рік лише в одного
        }
       *[none] { $year ->
            [same] той самий рік, схожа назва, автор лише в одного
            [like] схожа назва, роки різняться на один, автор лише в одного
           *[none] схожа назва, автор і рік лише в одного
        }
    }
}
library-reason-file = той самий файл
library-reason-name = схожа назва файлу
library-reason-first-page = збігається перша сторінка
library-reason-folder = у теці зі схожою назвою
library-reason-searched = із мережевих служб, за назвою
library-reason-words = за словами пошуку
# Several reasons: those before the last, set apart by commas, and the last.
library-reasons = { $others } і { $last }

## The size of a file.

library-size-bytes = { $size } Б
library-size-kilobytes = { $size } кБ
library-size-megabytes = { $size } МБ

## What may be in the library already, while a reference is written.

library-duplicate-certain = Це джерело у вас уже є.
library-duplicate-probable = Можливо, це джерело у вас уже є.
library-duplicate-use = Узяти це

## Duplicates in the library.

library-duplicates-title = Дублікати
library-duplicates-count = { $count ->
    [one] { $count } джерело, здається, є тут більше ніж раз
    [few] { $count } джерела, здається, є тут більше ніж раз
    [many] { $count } джерел, здається, є тут більше ніж раз
   *[other] { $count } джерела, здається, є тут більше ніж раз
}
library-duplicates-none = Дублікатів немає
    .text = Жодне джерело, здається, не трапляється тут більше ніж раз.
library-duplicates-no-more = Дублікатів більше немає
    .text = Цитування обʼєднаних джерел тепер цитують ті, що залишені.
library-duplicates-how = Коли джерела обʼєднуються в одне, те, яке ви залишаєте, дістає від інших те, чого йому бракує, а там, де вони різняться, зберігає своє. Їхні файли й колекції зводяться докупи, а те, що їх цитує, цитує залишене.
library-duplicates-same = Ті самі
library-duplicates-probably-same = Імовірно, ті самі
library-duplicates-keep-which = Яке залишити
library-duplicates-kept = Залишено
library-duplicates-different = Не дублікати
library-duplicates-merge = Обʼєднати
library-duplicates-merging = Обʼєднання…
library-duplicates-failed = Не вдалося пошукати дублікати серед джерел
library-duplicates-merge-failed = Не вдалося їх обʼєднати

## Importing references: what a file holds, against what the library has.

library-import = Імпорт
library-import-title = Імпортувати джерела
# What is imported, and from where: a file, Zotero.
library-import-subtitle = { $count ->
    [one] { $count } джерело у { $source }
    [few] { $count } джерела у { $source }
    [many] { $count } джерел у { $source }
   *[other] { $count } джерела у { $source }
}
library-import-review = { $count ->
    [one] { $count } джерело, яке, можливо, у вас уже є
    [few] { $count } джерела, які, можливо, у вас уже є
    [many] { $count } джерел, які, можливо, у вас уже є
   *[other] { $count } джерела, які, можливо, у вас уже є
}
library-import-new = { $count ->
    [one] { $count } нове джерело
    [few] { $count } нові джерела
    [many] { $count } нових джерел
   *[other] { $count } нового джерела
}
library-import-complete = { $count ->
    [one] { $count } джерело, яке у вас уже є, доповнюється новими відомостями
    [few] { $count } джерела, які у вас уже є, доповнюються новими відомостями
    [many] { $count } джерел, які у вас уже є, доповнюються новими відомостями
   *[other] { $count } джерела, які у вас уже є, доповнюються новими відомостями
}
library-import-known = { $count ->
    [one] { $count } джерело, яке у вас уже є
    [few] { $count } джерела, які у вас уже є
    [many] { $count } джерел, які у вас уже є
   *[other] { $count } джерела, які у вас уже є
}
library-import-repeated = { $count ->
    [one] { $count } джерело повторюється в імпорті
    [few] { $count } джерела повторюються в імпорті
    [many] { $count } джерел повторюються в імпорті
   *[other] { $count } джерела повторюється в імпорті
}
# The fields a reference of the library would be given: “Would gain: Publisher, Place”.
library-import-would-gain = Дістане: { $fields }
library-import-gains-file = Файл
library-import-gains-zotero = Ключ Zotero
library-import-what-to-do = Що робити
library-import-merge = Та сама праця: доповнити моє
library-import-skip = Та сама праця: залишити моє як є
library-import-add = Інша праця: додати
# One answer for every candidate in the same case: “For all 16 that are the same: …”.
library-import-all-certain = Для всіх { $count }, що ті самі:
library-import-all-probable = Для всіх { $count }, що, ймовірно, ті самі:
library-import-all-merge = Доповнити мої
library-import-all-skip = Залишити мої як є
library-import-all-add = Усе одно додати всі
library-import-more = …і ще { $count }.
library-import-unread = { $count ->
    [one] { $count } частину файлу не вдалося прочитати
    [few] { $count } частини файлу не вдалося прочитати
    [many] { $count } частин файлу не вдалося прочитати
   *[other] { $count } частини файлу не вдалося прочитати
}
library-import-importing = Імпортування…
# How many are to be added, completed and left out: “3 to add, 1 to complete, 2 left out”.
library-import-counts = додати: { $add }{ $merge ->
        [0] {""}
       *[other] , доповнити: { $merge }
    }{ $skip ->
        [0] {""}
       *[other] , пропустити: { $skip }
    }
library-import-failed = Імпорт не вдався.

## The library: the list of references, and what can be done with them.

library-references = Джерела
library-unread = Не вдалося прочитати джерела
library-all-references = Усі джерела
library-count = { $count ->
    [one] { $count } джерело
    [few] { $count } джерела
    [many] { $count } джерел
   *[other] { $count } джерела
}
library-selected = { $count ->
    [one] Виділено { $count } джерело
    [few] Виділено { $count } джерела
    [many] Виділено { $count } джерел
   *[other] Виділено { $count } джерела
}
library-selected-of = { $count ->
    [one] Виділено { $selected } з { $count } джерела
    [few] Виділено { $selected } з { $count } джерел
    [many] Виділено { $selected } з { $count } джерел
   *[other] Виділено { $selected } з { $count } джерела
}
library-new-reference = Нове джерело
library-search = Пошук
library-search-in = Шукати в колекції «{ $name }»
library-search-clear = Очистити пошук
library-sort = Сортувати
library-sort-author = За автором
library-sort-year = За роком
library-sort-title = За назвою
library-sort-added = За датою додавання
library-sort-modified = За датою зміни
# Which way the references are sorted, under what they are sorted by: the words fit what that is.
library-sort-a-z = Від А до Я
library-sort-z-a = Від Я до А
library-sort-newest = Спершу найновіші
library-sort-oldest = Спершу найдавніші

## The filters, beside the search: what kind of publication, who published it, and when.

library-filters = Фільтр
library-filters-on = { $count ->
    [one] Фільтр: увімкнено { $count }
    [few] Фільтр: увімкнено { $count }
    [many] Фільтр: увімкнено { $count }
   *[other] Фільтр: увімкнено { $count }
}
library-filter-kind = Тип
library-filter-publisher = Видавець
library-filter-publisher-hint = Частина назви
library-filter-any-publisher = Будь-який видавець
library-filter-year = Рік
library-filter-from = Від
library-filter-to = До
library-filter-clear = Скинути фільтри
library-filter-nothing-here = Тут нема що фільтрувати.
# When the filters let nothing through.
library-nothing-passes = Жодне джерело з показаних не проходить фільтри.
library-import-export = Імпорт та експорт
library-paste = Вставити джерела…
library-add-pdfs = Додати файли PDF…
library-import-zotero = Імпортувати із Zotero…
library-find-duplicates = Знайти дублікати…
library-map-library = Усі джерела як елементи…
library-map-collection = «{ $name }» як елементи…
library-export-library = Експортувати всі джерела…
library-export-collection = Експортувати «{ $name }»…
library-export-one = Експортувати…
library-export-many = { $count ->
    [one] Експортувати { $count } джерело…
    [few] Експортувати { $count } джерела…
    [many] Експортувати { $count } джерел…
   *[other] Експортувати { $count } джерела…
}
library-export-title = Експортувати джерела
# What a file of exported references is called, before it is given a name.
library-export-file-references = джерела
library-export-file-library = джерела
library-exported = { $count ->
    [one] Експортовано { $count } джерело
    [few] Експортовано { $count } джерела
    [many] Експортовано { $count } джерел
   *[other] Експортовано { $count } джерела
}
library-export-failed = Експорт не вдався
library-empty = Джерел ще немає
    .text = Джерела, які ви додаєте сюди, доступні в усіх ваших документах. Почніть з одного або внесіть ті, що вже маєте.
library-collection-empty = У цій колекції ще нічого немає
    .text = Перетягніть сюди джерела або додайте нове.
library-nothing-found = Нічого не знайдено
    .text = Жодне джерело не містить усіх цих слів.
library-open-file = Відкрити файл
library-file-open-failed = Не вдалося відкрити файл
library-add-to-collection = Додати до колекції
library-remove-from = Вилучити з «{ $name }»
# Copying references as the usual reference style writes them in a bibliography.
library-copy = Копіювати
library-copy-key = Копіювати ключ цитування
library-copied-key = Скопійовано «{ $key }»
library-copy-biblatex = Копіювати як BibLaTeX
library-copied = Скопійовано
library-copy-failed = Нічого не скопійовано
# Said under "Nothing was copied": the reference style made nothing of what was to be copied.
library-copy-nothing-written = Стиль цитування нічого не написав.
library-delete-one-title = Видалити «{ $name }»?
library-delete-many-title = { $count ->
    [one] Видалити { $count } джерело?
    [few] Видалити { $count } джерела?
    [many] Видалити { $count } джерел?
   *[other] Видалити { $count } джерела?
}
# $projects is the number of documents that cite what is deleted, which keep copies of their own.
library-delete-one-message = Джерело буде видалено, також з усіх колекцій.{ $projects ->
        [0] {""}
        [one] {" "}Його процитовано в { $projects } документі, який зберігає його копію.
        [few] {" "}Його процитовано у { $projects } документах, які зберігають його копію.
        [many] {" "}Його процитовано у { $projects } документах, які зберігають його копію.
       *[other] {" "}Його процитовано у { $projects } документа, які зберігають його копію.
    }
library-delete-many-message = Їх буде видалено, також з усіх колекцій.{ $projects ->
        [0] {""}
        [one] {" "}{ $projects } документ, що цитує деякі з них, зберігає їхні копії.
        [few] {" "}{ $projects } документи, що цитують деякі з них, зберігають їхні копії.
        [many] {" "}{ $projects } документів, що цитують деякі з них, зберігають їхні копії.
       *[other] {" "}{ $projects } документа, що цитують деякі з них, зберігають їхні копії.
    }
# Said after the message above, where what is deleted has files.
library-delete-files = { $files ->
        [one] До видалюваного належить { $files } файл. Він залишається серед ваших файлів, якщо ви не видалите і його.
        [few] До видалюваного належать { $files } файли. Вони залишаються серед ваших файлів, якщо ви не видалите і їх.
        [many] До видалюваного належать { $files } файлів. Вони залишаються серед ваших файлів, якщо ви не видалите і їх.
       *[other] До видалюваного належать { $files } файлу. Вони залишаються серед ваших файлів, якщо ви не видалите і їх.
    } Файл, який має ще якесь джерело, все одно залишається.
library-delete-keep-files = Видалити, файли залишити
library-delete-failed = Не вдалося видалити джерела
library-not-done = Цього не вдалося зробити

## Collections.

library-collections = Колекції
# The documents that cite a work, in its pane.
library-cited-in = Цитується в
library-not-cited = Не цитується в жодному документі.
library-cited-reading = Читання документів…
library-collections-hint = Колекції збирають джерела для теми або праці. Джерело може бути в будь-якій кількості їх.
library-collection-new = Нова колекція
library-collection-new-inside = Нова колекція всередині
library-collection-new-under = Нова колекція в «{ $name }»
library-collection-move-to = Перемістити до
library-collection-name = Назва колекції
library-collection-name-failed = Не вдалося назвати колекцію
library-collection-expand = Розгорнути
library-collection-collapse = Згорнути
library-collection-to-top = Перемістити на верхній рівень
library-collection-move-failed = Не вдалося перемістити колекцію
library-collection-added = { $count ->
    [one] { $count } джерело додано до «{ $name }»
    [few] { $count } джерела додано до «{ $name }»
    [many] { $count } джерел додано до «{ $name }»
   *[other] { $count } джерела додано до «{ $name }»
}
library-collection-already = Уже в «{ $name }»
library-collection-delete = Видалити колекцію
library-collection-delete-title = Видалити колекцію «{ $name }»?
# The number is that of the collections inside the one that is deleted.
library-collection-delete-message = { $inside ->
    [0] Самі джерела залишаються.
   *[other] Колекції всередині неї також видаляються. Самі джерела залишаються.
}
library-collection-delete-failed = Не вдалося видалити колекцію
library-collection-count = { $count ->
    [one] { $count } колекція
    [few] { $count } колекції
    [many] { $count } колекцій
   *[other] { $count } колекції
}

## The library, or a collection, as elements: a tree of elements at the top of a document, new or chosen.

library-map-title-library = Усі джерела як елементи
library-map-title-collection = Колекція як елементи
# The name a document made of the whole library is given.
library-map-library-name = Джерела
library-map-name = Назва
library-map-name-hint = Назва найвищого елемента й нового документа, якщо його створено для цього.
library-map-into = У документ
library-map-new-project = Новий документ із такою назвою
library-map-what-library = Колекції стають елементами, вкладеними як є, а кожне джерело — елементом під своєю колекцією, текст якого — цитування цього джерела. Джерела поза колекціями стоять на верхньому рівні.
library-map-what-collection = Колекції всередині неї стають елементами, вкладеними як є, а кожне джерело — елементом під своєю колекцією, текст якого — цитування цього джерела.
# What they are made of, under the number of them.
library-map-collections = { $count ->
    [one] Колекція
    [few] Колекції
    [many] Колекцій
   *[other] Колекції
}
library-map-references = { $count ->
    [one] Джерело
    [few] Джерела
    [many] Джерел
   *[other] Джерела
}
library-map-nothing = Немає джерел, з яких можна зробити елементи.
library-map-make = Створити елементи
library-map-making = Створення елементів…
library-map-failed = Не вдалося створити елементи.

## Bringing references in, from anywhere in the application.

library-files = { $count ->
    [one] { $count } файл
    [few] { $count } файли
    [many] { $count } файлів
   *[other] { $count } файлу
}
library-open-failed = Не вдалося відкрити джерело
library-known = { $count ->
    [1] Воно у вас уже є
    [one] Вони у вас уже є
    [few] Вони у вас уже є
    [many] Вони у вас уже є
   *[other] Вони у вас уже є
}
library-nothing-to-import = Нема чого імпортувати
library-none-found = Джерел не знайдено.
library-import-kinds = Джерела читаються з файлів .bib і робляться з файлів PDF.
library-filter-bib = BibLaTeX і BibTeX
library-filter-all = Усі файли
library-files-read-failed = { $count ->
    [1] Не вдалося прочитати файл
    [one] Не вдалося прочитати файли
    [few] Не вдалося прочитати файли
    [many] Не вдалося прочитати файли
   *[other] Не вдалося прочитати файли
}
library-text-read-failed = Не вдалося прочитати текст
library-add-pdfs-title = Додати файли PDF
library-pdfs-working = { $count ->
    [one] Зʼясування, що це за { $count } файл…
    [few] Зʼясування, що це за { $count } файли…
    [many] Зʼясування, що це за { $count } файлів…
   *[other] Зʼясування, що це за { $count } файлу…
}
# While PDF files are found out about, one after another.
library-pdfs-progress = { $done } з { $count }: { $name }
library-stop = Зупинити
# What came of an import, as a list: “3 references added, 1 completed, 2 files stored”.
library-imported-added = { $count ->
    [one] { $count } джерело додано
    [few] { $count } джерела додано
    [many] { $count } джерел додано
   *[other] { $count } джерела додано
}
library-imported-completed = { $count } доповнено
library-imported-skipped = { $count } у вас уже було
library-imported-files = { $count ->
    [one] { $count } файл збережено
    [few] { $count } файли збережено
    [many] { $count } файлів збережено
   *[other] { $count } файлу збережено
}
library-imported-nothing = Нічого не змінено
library-paste-title = Вставити джерела
library-paste-subtitle = BibLaTeX або BibTeX, скільки завгодно записів
library-paste-continue = Далі
library-source-label = Код BibLaTeX

## Importing from Zotero.

library-zotero-title = Імпортувати із Zotero
# The file is the database of Zotero, zotero.sqlite, shown as code.
library-zotero-not-found = На цьому компʼютері не знайдено Zotero в місцях, де він зазвичай тримає свої дані. Якщо він тримає їх деінде, покажіть де: теку, що містить { $file }.
library-zotero-lead = Імпортоване копіюється сюди разом із файлами. Zotero лише читається, і нічого в ньому не змінюється; він може тим часом працювати.
library-zotero-look = Шукати Zotero на цьому компʼютері
library-zotero-choose = Тека даних Zotero
library-zotero-none-there = Там немає Zotero.
library-zotero-unread = Не вдалося прочитати Zotero.
# Looking in the places where Zotero usually keeps its data failed; the reason is shown under it.
library-zotero-find-failed = Не вдалося переглянути місця, де Zotero зазвичай тримає свої дані. Якщо ви знаєте, де він їх тримає, покажіть де.
library-zotero-collections-unread = Не вдалося прочитати колекції, тому імпортується все: { $reason }
library-zotero-library = Бібліотека
# A library of Zotero, with the number of its references.
library-zotero-library-option = { $name } ({ $count })
library-zotero-my-library = Моя бібліотека
library-zotero-what = Що імпортувати
library-zotero-everything = Усе
library-zotero-with-files = Із вкладеними файлами
library-zotero-with-notes = Із нотатками, як анотаціями
library-zotero-elsewhere = Інше місце…
library-zotero-show-where = Показати де…
library-zotero-reading = Читання…
library-zotero-read = { $count ->
    [0] Прочитати
    [one] Прочитати { $count } джерело
    [few] Прочитати { $count } джерела
    [many] Прочитати { $count } джерел
   *[other] Прочитати { $count } джерела
}

## Writing a reference.

library-dialog-edit = Редагувати джерело
library-dialog-add = Додати джерело
library-dialog-back = Назад до форми
library-dialog-open-failed = Не вдалося відкрити джерело.
library-dialog-save-failed = Не вдалося зберегти джерело.
# The entry as BibLaTeX, as against the form.
library-source = Код
library-source-unread = Не вдалося прочитати код.

## A reference, beside the list.

library-pane-label = Джерело
library-pane-more = Більше
library-pane-saved = Збережено
library-pane-editing = Редагування…
library-pane-not-saved = Не збережено
library-pane-unread = Не вдалося прочитати джерело.
library-pane-save-failed = Не вдалося зберегти зміни.
library-pane-files = Файли
library-pane-attach = Вкласти
library-pane-attach-title = Вкласти файли
library-pane-attach-failed = Не вдалося вкласти файл
library-pane-attach-many-title = { $count ->
    [one] Вкласти { $count } файл до джерела «{ $title }»?
    [few] Вкласти { $count } файли до джерела «{ $title }»?
    [many] Вкласти { $count } файлів до джерела «{ $title }»?
   *[other] Вкласти { $count } файлу до джерела «{ $title }»?
}
library-pane-attach-many-message = Кожен стане файлом цього джерела. Щоб додати багато файлів кожен до свого джерела, перегляньте їх серед файлів.
library-pane-attach-many = { $count ->
    [one] Вкласти { $count } файл
    [few] Вкласти { $count } файли
    [many] Вкласти { $count } файлів
   *[other] Вкласти { $count } файлу
}
library-pane-add-files = Додати з «Файлів»…
library-pane-add-files-title = Додати файли до джерела «{ $title }»
library-pane-unassign-all = { $count ->
    [one] Забрати { $count } файл від цього джерела
    [few] Забрати всі { $count } від цього джерела
    [many] Забрати всі { $count } від цього джерела
   *[other] Забрати всі { $count } від цього джерела
}
library-pane-unassign-all-title = { $count ->
    [one] Забрати { $count } файл від джерела «{ $title }»?
    [few] Забрати всі { $count } файли від джерела «{ $title }»?
    [many] Забрати всі { $count } файлів від джерела «{ $title }»?
   *[other] Забрати всі { $count } файлу від джерела «{ $title }»?
}
library-pane-unassign-all-message = Вони залишаються серед ваших файлів, де їх можна знайти й додати до інших джерел. Видалити їх можна лише звідти.
library-pane-unassign-all-confirm = { $count ->
    [one] Забрати { $count } файл
    [few] Забрати { $count } файли
    [many] Забрати { $count } файлів
   *[other] Забрати { $count } файлу
}
# Of a file that is attached, and not where it should be.
library-pane-missing = відсутній
library-pane-no-files = Файлів немає. Вкладіть PDF або перетягніть його сюди.
library-pane-detach-failed = Не вдалося вилучити файл
library-pane-unassign = Забрати від цього джерела
library-pane-unassign-title = Забрати «{ $name }» від цього джерела?
library-pane-unassign-message = Файл залишається серед ваших файлів, де його можна знайти й додати до іншого джерела. Видалити його можна лише звідти.
library-pane-leave-collection = Вилучити з колекції «{ $name }»
library-pane-duplicate = Дублювати
library-pane-edit-source = Редагувати код…
library-pane-source-subtitle = BibLaTeX
library-pane-source-failed = Не вдалося показати код
library-pane-added = Додано { $date }
library-pane-added-changed = Додано { $added } · змінено { $changed }

## Looking up a reference.

library-lookup-placeholder = Знайти відомості: DOI, ISBN або слова з назви й автора
library-lookup-label = Знайти відомості про джерело
library-lookup-failed = Нічого не вдалося знайти.
# Where the reference came from: a service such as Crossref.
library-lookup-filled = Заповнено з { $source }.
library-lookup-filled-empty = Із { $source } заповнено лише ті поля, що ще були порожні, бо в інші ви тим часом щось написали.
library-lookup-fill-all = Заповнити всім, що там є
library-lookup-others = { $count ->
    [one] Ще { $count } запис
    [few] Ще { $count } записи
    [many] Ще { $count } записів
   *[other] Ще { $count } запису
}
library-lookup-scope = Тип
library-lookup-any = Будь-що
library-lookup-books = Книжки
library-lookup-articles = Статті
library-lookup-none = Нічого не знайдено. Менше слів може знайти більше: прізвище автора й слово-два з назви.
# What was asked for: a DOI, an ISBN, a number of arXiv or of PubMed.
library-lookup-unknown = Про цей { $kind ->
        [doi] DOI
        [isbn] ISBN
        [arxiv] номер arXiv
       *[pmid] номер PubMed
    } нічого не відомо там, де питали. Джерело можна ввести вручну нижче.

## What the writer writes about a work.

library-notes = Нотатки
library-notes-yours = Ваші нотатки
library-notes-on-work = Ваші нотатки про цю працю
library-notes-read = Читати ваші нотатки
library-notes-write = Написати нотатку
library-notes-write-on-work = Написати нотатку про цю працю
library-notes-not-in-library = Джерело, якого у вас немає
library-notes-this-project = У цьому документі
library-notes-all-projects = В усіх документах
library-notes-keep-for-all = Зберегти для всіх документів
library-notes-write-for-all = Писати для всіх документів
library-notes-carried = Джерело прийшло з документом, і серед ваших його немає. Написане тут має кожен, хто має документ.
library-notes-kept = Зберігається разом із джерелом. Іде з документом, що цитує працю.
library-notes-unread = Не вдалося прочитати ваші нотатки
library-notes-unsaved = Не вдалося зберегти вашу нотатку

## The switch at the head of the library: its references, Snippets, which stands in the library's place too, and its files.

## The columns of the library, which can be dragged wider or narrower.

library-resize-detail = Змінити ширину панелі

## Fewer words, stage 2 (agent "chrome")

# Importing a file of references: .bib, BibLaTeX or BibTeX.
library-import-bibtex = Імпортувати Bib(La)TeX…

# The files of a reference in its pane (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
