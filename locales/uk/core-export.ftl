# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

core-export-picture-missing = Зображення «{ $name }» немає на цьому компʼютері, і його пропущено.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] Файл { $count } зображення не вдалося покласти туди, де створюється документ, і зображення в ньому пропущено: { $error }
    [few] Файли { $count } зображень не вдалося покласти туди, де створюється документ, і ці зображення в ньому пропущено: { $error }
    [many] Файли { $count } зображень не вдалося покласти туди, де створюється документ, і ці зображення в ньому пропущено: { $error }
   *[other] Файли { $count } зображення не вдалося покласти туди, де створюється документ, і ці зображення в ньому пропущено: { $error }
}
core-export-cover-left-out = Зображення обкладинки не вдалося покласти туди, де створюється книжка, і книжка не має обкладинки: { $error }
core-export-pages-uncounted = Деякі сторінки не раховано. Файл цього типу рахує кожну сторінку, тож номери після них більші, ніж на сторінках.
core-export-astray = { $count ->
    [one] { $count } перехресне посилання в тексті вказує на те, що не верстається, або на номер того, що номера не має. Його набрано як [?].
    [few] { $count } перехресні посилання в тексті вказують на те, що не верстається, або на номер того, що номера не має. Їх набрано як [?].
    [many] { $count } перехресних посилань у тексті вказують на те, що не верстається, або на номер того, що номера не має. Їх набрано як [?].
   *[other] { $count } перехресного посилання в тексті вказують на те, що не верстається, або на номер того, що номера не має. Їх набрано як [?].
}
# What was left out of a file for Word or Writer by what was chosen: $name is what a numbering is called.
core-export-left-numbers = { $count ->
    [one] Пропущено { $count } номер: { $name }.
    [few] Пропущено { $count } номери: { $name }.
    [many] Пропущено { $count } номерів: { $name }.
   *[other] Пропущено { $count } номера: { $name }.
}
core-export-left-annotations = { $count ->
    [one] Пропущено { $count } анотацію на полях.
    [few] Пропущено { $count } анотації на полях.
    [many] Пропущено { $count } анотацій на полях.
   *[other] Пропущено { $count } анотації на полях.
}
core-export-left-boxes = { $count ->
    [one] Пропущено те, що показує на сторінках { $count } блок.
    [few] Пропущено те, що показують на сторінках { $count } блоки.
    [many] Пропущено те, що показують на сторінках { $count } блоків.
   *[other] Пропущено те, що показують на сторінках { $count } блоку.
}
# Of a numbering of the lines as they fall on the pages; $name: what it is called.
core-export-left-lines = Номери пропущено: { $name }.
# A numbering without a name, by what it numbers.
core-export-numbers-passages = Уривки
core-export-numbers-paragraphs = Абзаци
core-export-numbers-lines = Рядки
core-export-numbers-page-lines = Рядки на сторінці
core-export-numbers-places = Місця в тексті
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count ->
    [one] { $count } текст документа не надіслано, і його не збережено.
    [few] { $count } тексти документа не надіслано, і їх не збережено.
    [many] { $count } текстів документа не надіслано, і їх не збережено.
   *[other] { $count } тексту документа не надіслано, і їх не збережено.
}
core-export-reading-made = читання створеного файлу

# What Glaukopis makes deeper down than the parts, about the element it stands under; the name is the element's.
core-export-made-kept-citations = Цитування збережено так, як їх написано, а бібліографію елемента { $name } залишено програмі, яка їх набирає.
core-export-made-biblatex-within = BibLaTeX не може почати цитування заново під елементом { $name }, під яким є бібліографії: його бібліографія перелічує те, що процитовано під ним, із номерами всього документа.
# What stands for that name, where the element has none.
core-export-element-unnamed = без назви

## The pattern document, from which Word and OpenDocument take their styles.

core-export-pattern-unreadable = не вдалося прочитати документ-зразок: { $error }
core-export-pattern-lacks = у документі-зразку немає { $name }
core-export-pattern-reading = читання документа-зразка
core-export-pattern-writing = запис документа-зразка

## Formulas, as they are shown where they are written.

core-export-formula-incomplete = Формула обривається незавершеною.
# The command is as it was written: \frac.
core-export-formula-unknown = { $command } — невідома команда.
core-export-formula-unexpected = { $what } не очікується на цьому місці.
core-export-formula-unreadable = Не вдалося прочитати формулу.
core-export-formula-too-long = Формула надто довга.
# In what is said of a document that was made: a formula that could not be read. The formula is as it was written, cut where it is long; the problem is one of the sentences above.
core-export-formula-as-written = «{ $formula }» набрано так, як написано. { $problem }

## Reference styles.

core-export-style-bad-id = «{ $id }» не може бути ідентифікатором стилю
core-export-not-a-style = Це не стиль: { $error }.
core-export-not-a-style-begin = Це не стиль: він не починається з <style>.
core-export-dependent-style = Цей стиль лише називає інший стиль, з якого бере свою форму. Натомість отримайте той за його назвою.
core-export-style-unreadable = Збережений стиль не вдалося прочитати знову.
# The reference style kept in the document is not a style; Harvard is used in its place. $error is what is wrong with it, a sentence.
core-export-style-held-unread = Стиль цитування, що зберігається в документі, не вдалося прочитати, і замість нього використано Harvard. { $error }
core-export-style-needs-name = Стилю потрібна назва.
core-export-style-own-only = Видаляти можна лише власні стилі.
# Shown after "not found: ".
core-export-the-reference-style = стиль цитування «{ $id }»
core-export-any-reference-style = жодного стилю цитування
core-export-a-reference-cited = цитоване джерело
core-export-the-style = стиль «{ $id }»

## Templates.

core-export-template-bad-id = «{ $id }» не може бути ідентифікатором типу документа
core-export-the-template = тип документа «{ $id }»
core-export-output-not-yet = Файл «{ $id }» цього типу документа ще не можна створити: поки що лише сам документ.
core-export-output-unknown = Тип документа не має файлу «{ $id }».
