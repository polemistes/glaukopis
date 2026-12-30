# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

core-export-picture-missing = Изображения «{ $name }» нет на этом компьютере, и оно пропущено.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] { $count } файл изображения не удалось поместить туда, где создаётся документ, и изображение пропущено: { $error }
    [few] { $count } файла изображений не удалось поместить туда, где создаётся документ, и изображения пропущены: { $error }
    [many] { $count } файлов изображений не удалось поместить туда, где создаётся документ, и изображения пропущены: { $error }
   *[other] { $count } файла изображений не удалось поместить туда, где создаётся документ, и изображения пропущены: { $error }
}
core-export-cover-left-out = Изображение обложки не удалось поместить туда, где создаётся книга, и она осталась без обложки: { $error }
core-export-pages-uncounted = Некоторые страницы не считаются. В файлах этого рода считается каждая страница, поэтому номера после них больше, чем на страницах.
core-export-astray = { $count ->
    [one] { $count } перекрёстная ссылка в тексте указывает на то, что не верстается, или на номер того, у чего его нет. Она набрана как [?].
    [few] { $count } перекрёстные ссылки в тексте указывают на то, что не верстается, или на номер того, у чего его нет. Они набраны как [?].
    [many] { $count } перекрёстных ссылок в тексте указывают на то, что не верстается, или на номер того, у чего его нет. Они набраны как [?].
   *[other] { $count } перекрёстные ссылки в тексте указывают на то, что не верстается, или на номер того, у чего его нет. Они набраны как [?].
}
# What was left out of a file for Word or Writer by what was chosen: $name is what a numbering is called.
core-export-left-numbers = { $count ->
    [one] Нумерация «{ $name }»: пропущен { $count } номер.
    [few] Нумерация «{ $name }»: пропущено { $count } номера.
    [many] Нумерация «{ $name }»: пропущено { $count } номеров.
   *[other] Нумерация «{ $name }»: пропущено { $count } номера.
}
core-export-left-annotations = { $count ->
    [one] Пропущена { $count } помета.
    [few] Пропущены { $count } пометы.
    [many] Пропущено { $count } помет.
   *[other] Пропущены { $count } пометы.
}
core-export-left-boxes = { $count ->
    [one] Пропущено то, что показывает на страницах { $count } блок.
    [few] Пропущено то, что показывают на страницах { $count } блока.
    [many] Пропущено то, что показывают на страницах { $count } блоков.
   *[other] Пропущено то, что показывают на страницах { $count } блока.
}
# Of a numbering of the lines as they fall on the pages; $name: what it is called.
core-export-left-lines = Нумерация «{ $name }»: номера пропущены.
# A numbering without a name, by what it numbers.
core-export-numbers-passages = Фрагменты
core-export-numbers-paragraphs = Абзацы
core-export-numbers-lines = Строки
core-export-numbers-page-lines = Строки на странице
core-export-numbers-places = Места в тексте
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count ->
    [one] { $count } текст документа не был отправлен и не сохранён.
    [few] { $count } текста документа не были отправлены и не сохранены.
    [many] { $count } текстов документа не были отправлены и не сохранены.
   *[other] { $count } текста документа не были отправлены и не сохранены.
}
core-export-reading-made = чтение созданного файла

# What Glaukopis makes deeper down than the parts, about the element it stands under; the name is the element's.
core-export-made-kept-citations = Ссылки оставлены такими, как написаны, а библиография элемента «{ $name }» предоставлена программе, которая будет их набирать.
core-export-made-biblatex-within = BibLaTeX не может начать ссылки заново под элементом «{ $name }», под которым есть библиографии: его библиография перечисляет то, на что ссылаются под ним, с нумерацией всего документа.
# What stands for that name, where the element has none.
core-export-element-unnamed = элемент без названия

## The pattern document, from which Word and OpenDocument take their styles.

core-export-pattern-unreadable = не удалось прочитать документ-образец: { $error }
core-export-pattern-lacks = в документе-образце нет { $name }
core-export-pattern-reading = чтение документа-образца
core-export-pattern-writing = запись документа-образца

## Formulas, as they are shown where they are written.

core-export-formula-incomplete = Формула обрывается, не закончившись.
# The command is as it was written: \frac.
core-export-formula-unknown = Команда { $command } неизвестна.
core-export-formula-unexpected = { $what } здесь не ожидалось.
core-export-formula-unreadable = Не удалось прочитать формулу.
core-export-formula-too-long = Формула слишком длинная.
# In what is said of a document that was made: a formula that could not be read. The formula is as it was written, cut where it is long; the problem is one of the sentences above.
core-export-formula-as-written = Формула «{ $formula }» набрана так, как написана. { $problem }

## Reference styles.

core-export-style-bad-id = «{ $id }» не годится как идентификатор стиля
core-export-not-a-style = Это не стиль: { $error }.
core-export-not-a-style-begin = Это не стиль: он не начинается с <style>.
core-export-dependent-style = Этот стиль лишь называет другой стиль, у которого берёт свою форму. Скачайте тот по его имени.
core-export-style-unreadable = Не удалось прочитать стиль обратно.
# The reference style kept in the document is not a style; Harvard is used in its place. $error is what is wrong with it, a sentence.
core-export-style-held-unread = Не удалось прочитать стиль цитирования, который хранится в документе; вместо него используется Harvard. { $error }
core-export-style-needs-name = Стилю нужно имя.
core-export-style-own-only = Удалять можно только свои стили.
# Shown after "not found: ".
core-export-the-reference-style = стиль цитирования «{ $id }»
core-export-any-reference-style = хоть какой-нибудь стиль цитирования
core-export-a-reference-cited = цитируемый источник
core-export-the-style = стиль «{ $id }»

## Templates.

core-export-template-bad-id = «{ $id }» не может быть идентификатором типа документа
core-export-the-template = тип документа «{ $id }»
core-export-output-not-yet = Файл «{ $id }» из типа документа пока создать нельзя: можно создать только сам документ.
core-export-output-unknown = В типе документа нет файла «{ $id }».
