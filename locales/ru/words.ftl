# The words of a language made into a document, to be read through and
# mended in Glaukopis, and written back as Fluent files (ADR 0034). In the
# settings of languages, and over such a document. See locales/README.md.

words-title = Создать документ для перевода строк Glaukopis
words-hint = Для тех, кто переводит интерфейс Glaukopis. С его помощью можно и просто изменить слова интерфейса на своём языке в собственной копии Glaukopis.
words-language = Язык
words-make = Создать документ
words-making = Создание…
words-make-failed = Не удалось создать документ со словами
# $language is the name of the language: "Norwegian Bokmål".
words-project-name = Слова: { $language }
words-not-a-project = В этом документе нет слов Glaukopis.
words-bar = Слова Glaukopis, язык: { $language }. Изменяйте слова под английскими; то, что вы измените, записывается обратно файлами Fluent.
words-write = Записать файлами Fluent…
words-writing = Запись…
words-write-choose = Папка с файлами Fluent этого языка
words-write-failed = Не удалось записать слова
# $count is how many messages; $files how many files.
words-written = { $count ->
    [0] Ничего не изменено, и ничего не записано.
    [one] Записано { $count } сообщение { $files ->
        [one] в { $files } файл
        [few] в { $files } файла
        [many] в { $files } файлов
       *[other] в { $files } файла
    }.
    [few] Записано { $count } сообщения { $files ->
        [one] в { $files } файл
        [few] в { $files } файла
        [many] в { $files } файлов
       *[other] в { $files } файла
    }.
    [many] Записано { $count } сообщений { $files ->
        [one] в { $files } файл
        [few] в { $files } файла
        [many] в { $files } файлов
       *[other] в { $files } файла
    }.
   *[other] Записано { $count } сообщения { $files ->
        [one] в { $files } файл
        [few] в { $files } файла
        [many] в { $files } файлов
       *[other] в { $files } файла
    }.
}
words-result-title = Записанные слова
words-conflicts = Изменено в файлах с тех пор, как создан документ, и оставлено, как в файлах
words-refused = Не записано, нужно исправить в документе
# $detail says more: the variables it has and must have, the plural forms it lacks.
words-refused-fluent = это неправильный Fluent: { $detail }
words-refused-variables = переменные не те, что в английском: { $detail }
words-refused-reference = отсылает к { $detail }, а английское сообщение — нет
words-refused-plurals = формы множественного числа не те, что в этом языке: { $detail }
words-refused-missing = в английском нет такого сообщения, или текст сообщения не был записан
words-refused-file = файл { $detail } после этого не читался бы

# Putting the changed words to use at once, without a new version of
# Glaukopis (ADR 0035): they are written into the data directory and laid
# over the words Glaukopis came with.
words-use = Использовать сейчас
words-using = Применение…
words-use-hint = Изменённое сразу идёт в дело вместо слов, с которыми поставляется Glaukopis, без новой версии. Файлы Fluent при этом не записываются.
words-use-failed = Не удалось применить слова
# $count is how many messages.
words-used = { $count ->
    [0] Ничего не изменено, и ничего не применено.
    [one] Теперь используется { $count } сообщение.
    [few] Теперь используются { $count } сообщения.
    [many] Теперь используются { $count } сообщений.
   *[other] Теперь используются { $count } сообщения.
}
words-used-title = Применённые слова
words-used-refused = Не применено, нужно исправить в документе
# $languages are the names of the languages: "English, Norwegian Bokmål".
words-own-in-use = Вместо слов, с которыми поставляется Glaukopis, используются изменённые вами. Языки: { $languages }.
words-own-remove = Убрать их
words-own-remove-title = Убрать изменённые вами слова?
words-own-remove-message = Слова, которые вы применили, будут убраны, и снова будут использоваться те, с которыми поставляется Glaukopis. Языки: { $languages }. Документы со словами сохраняются.
words-own-removed = Снова используются слова, с которыми поставляется Glaukopis.
words-own-remove-failed = Не удалось убрать изменённые вами слова
