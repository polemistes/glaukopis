# Reference styles: their kinds, the search for more, and the style editor,
# with the words it tells the parts of a style by.

## The kinds of reference style, as the styles are grouped by them.

style-kind-note = Сноски
style-kind-author-date = Автор и год
style-kind-numeric = Номера
style-kind-label = Метки
style-kind-author = Автор
style-kind-other = Прочее

## The search for reference styles of journals and publishers.

style-browser = Стили цитирования
style-browser-subtitle = Больше десяти тысяч стилей журналов и издательств, по названию
style-browser-placeholder = Название журнала, издательства или стиля
style-browser-search = Поиск стилей
# Beside a style that has been fetched already.
style-browser-here = Добавлен
style-browser-fetch = Скачать
style-browser-none-found = Ни у одного стиля нет этих слов в названии.
style-browser-about = Стили скачиваются из хранилища проекта Citation Style Language и сохраняются вместе с вашими. Те, что у вас есть, можно изменить по требованиям издательства в редакторе стилей.
style-browser-import = Импортировать файл…
style-browser-import-title = Импортировать стиль цитирования
style-browser-fetch-failed = Не удалось скачать стиль.
style-browser-file-unread = Не удалось прочитать файл.

## A new style, and a style kept in a document.

style-new = Новый стиль…
style-new-title = Новый стиль
style-new-name = Название
# What a new style is first made of: a shape (Author and date, Numbers, Notes) or a style there is.
style-new-from = Начать с
style-new-create = Создать
style-new-failed = Не удалось создать стиль.
# A reference style kept in the document and not on this computer, in the list of styles.
style-held = { $name } (хранится в документе)

## The style editor.

style-editor = Стиль цитирования
style-name = Название стиля
# The name a style of one's own is first given, made from that of the style it is made from.
style-name-changed = { $name }, изменённый
style-depth = Насколько глубоко
style-depth-options = Частые изменения
style-depth-parts = По частям
style-depth-source = Исходный текст
style-scope = Что изменить
style-scope-citations = Ссылки
style-scope-notes = Сноски
style-scope-bibliography = Библиография
style-bundled = Стили, с которыми поставляется Glaukopis, остаются как есть. Ваши изменения сохраняются как собственный стиль.
style-delete = Удалить этот стиль
style-save-own = Сохранить как свой
style-saved = Стиль «{ $name }» сохранён среди ваших собственных
style-read-failed = Не удалось прочитать стиль.
style-save-failed = Не удалось сохранить стиль.
style-delete-failed = Не удалось удалить стиль.
style-delete-title = Удалить стиль «{ $name }»?
style-delete-message = Документы, в которых он используется, перейдут на другой стиль.
style-delete-confirm = Удалить стиль

## Common changes: names.

style-names = Имена
# A sentence with two fields in it, where numbers are written: the least number of
# authors for which "et al." is used, and how many are named before it.
style-et-al = Если авторов { $min } или больше, указывать первых { $first } и «и др.»
style-et-al-min = Начиная со скольких авторов ставится «и др.»
style-et-al-first = Сколько авторов указывается перед «и др.»
style-et-al-empty = Если пусто, указываются все
# As the one before, for a work that has been cited before.
style-et-al-again = При повторной ссылке, если их { $min } или больше, указывать первых { $first }
style-et-al-again-min = Начиная со скольких авторов ставится «и др.» в повторных ссылках
style-et-al-again-first = Сколько авторов указывается в повторных ссылках
style-et-al-again-empty = Если пусто, как в первый раз
style-before-last-name = Перед последним именем
# The word the style prints there, in the language of the document.
style-and-word = и
style-and-nothing = Ничего
style-as-the-style-has-it = Как в стиле
style-comma-before-last = Запятая перед ним
style-comma-contextual = Если имён три или больше: A, B, и C
style-comma-always = Всегда: A, и B
style-comma-never = Никогда: A, B и C
style-comma-after-inverted = После имени, которое начинается с фамилии
style-given-names = Личные имена
style-given-full = Полностью: John Miles
style-given-spaced = Инициалы: J. M.
style-given-close = Инициалы без пробела: J.M.
style-given-bare = Инициалы без точек: JM
style-given-bare-spaced = Инициалы без точек: J M
style-family-first = Сначала фамилия
style-family-first-none = Ни у кого: John Foley
style-family-first-first = У первого автора: Foley, John, и Robert Fowler
style-family-first-all = У всех: Foley, John, и Fowler, Robert
style-sort-separator = Между фамилией и личным именем
style-sort-separator-hint = Когда сначала стоит фамилия

## Common changes: the citation, or the note, and the entries of the bibliography.

style-the-citation = Ссылка
style-the-note = Сноска
style-begins-with = Начинается с
style-ends-with = Кончается на
style-between-works = Между работами в одной ссылке
style-collapse = Работы одного автора в одной ссылке
style-collapse-none = Каждая полностью
style-collapse-year = Имя один раз: Nagy 1979, 1996
style-collapse-year-suffix = И год один раз: Nagy 1979a, b
style-collapse-year-suffix-ranged = С диапазонами: Nagy 1979a–c
style-collapse-citation-number = Номера диапазонами: [1–3]
style-disambiguate = Когда ссылки на две работы выглядели бы одинаково
style-disambiguate-year-suffix = Добавлять букву к году
style-disambiguate-names = Указывать больше авторов
style-disambiguate-given-names = Добавлять личные имена или инициалы
style-near-note = Сноска считается близкой в пределах
style-near-note-hint = Сносок; для стилей, которые сокращают недавно цитированное
style-entries = Записи
style-entry-ends-with = Каждая кончается на
style-author-repeated = Если автор повторяется
style-author-repeated-hint = Вместо имени, в записях после первой
style-hanging-indent = Висячий отступ
style-hanging-indent-hint = Его размер определяет тип документа
style-second-field = Положение номеров
style-second-field-line = В строке
style-second-field-column = В отдельной колонке
style-second-field-margin = На полях
style-second-field-hint = Для стилей, которые нумеруют записи

## Common changes: throughout the style.

style-throughout = Во всём стиле
style-page-ranges = Диапазоны страниц
style-page-ranges-as-entered = Как введено
style-page-ranges-expanded = Полностью: 321–328
style-page-ranges-minimal = Как можно короче: 321–8
style-page-ranges-minimal-two = Не меньше двух цифр: 321–28
style-page-ranges-chicago = Как в Чикагском руководстве
style-particles = «van», «de», «von» перед фамилией
style-particles-never = Остаются при ней, сортировка по v, d
style-particles-sort-only = Остаются при ней, но не учитываются при сортировке
style-particles-display-and-sort = Идут после личного имени: Gogh, Vincent van
style-hyphen = Дефис между инициалами
style-hyphen-hint = J.-P. Sartre, а не J.P. Sartre

## Part by part.

# The scope is citation or bibliography.
style-parts-of = { $scope ->
    [citation] Части ссылки
   *[bibliography] Части библиографии
}
style-parts-none = { $scope ->
    [citation] В этом стиле нет ссылки.
   *[bibliography] В этом стиле нет библиографии.
}
style-parts-hint = Выберите часть слева, чтобы изменить, как она печатается: что стоит до и после неё, её шрифт, её прописные. Части можно раскрыть и увидеть, из чего они состоят.
style-part-unfold = Раскрыть
style-part-fold = Закрыть
style-part-up = Переместить выше
style-part-down = Переместить ниже
style-part-add-after = Добавить после неё
style-part-take-away = Убрать
style-part-add-within = Добавить внутрь неё
# A part of a macro: a part of the style that is used in several places.
style-part-shared = { $count ->
    [one] Это часть «{ $macro }», которая используется в { $count } месте. Изменение здесь видно везде.
    [few] Это часть «{ $macro }», которая используется в { $count } местах. Изменение здесь видно во всех.
    [many] Это часть «{ $macro }», которая используется в { $count } местах. Изменение здесь видно во всех.
   *[other] Это часть «{ $macro }», которая используется в { $count } места. Изменение здесь видно во всех.
}
style-add-words = Свои слова
style-add-words-hint = Например, «в кн.», «дата обращения» или знаки препинания
# Over the fields of a reference that a part can print.
style-add-from-reference = Из источника
style-part-words = Слова
style-part-before = Перед ней
style-part-before-hint = Печатается, только если печатается сама часть
style-part-after = После неё
style-part-between = Между её частями
style-slant = Наклон
style-slant-upright = Прямой
style-slant-italic = Курсив
style-weight = Насыщенность
style-weight-regular = Обычный
style-weight-bold = Полужирный
style-letters = Буквы
style-letters-as-written = Как написано
style-letters-small-caps = Капитель
style-case = Прописные
style-case-as-entered = Как введено
style-case-title = Как в Английских Заголовках
style-case-sentence = Как в предложении
style-case-capitalize-first = Первая буква прописная
style-case-capitalize-all = Каждое Слово С Прописной
style-case-uppercase = ПРОПИСНЫЕ
style-case-lowercase = строчные
style-height = Высота
style-height-baseline = На строке
style-height-raised = Надстрочный
style-height-lowered = Подстрочный
style-quotes = В кавычках
style-strip-periods = Без точек
style-strip-periods-hint = Для сокращений: «ed» вместо «ed.»
style-text-form = Форма
style-text-form-long = Полностью
style-text-form-short = Кратко, если у источника есть краткая форма
style-term-form = Форма слова
style-term-form-long = Полностью: редактор, страница
style-term-form-short = Кратко: ред., с.
style-term-form-verb = Глаголом: отредактировано
style-term-form-verb-short = Глаголом, кратко: отред.
style-term-form-symbol = Знаком: §
style-date-parts = Дата
style-date-parts-year = Только год
style-date-parts-year-month = Год и месяц
style-date-parts-full = Полностью

## The source of the style, and the sample it is tried on.

style-source = Исходный текст стиля
style-source-try = Испробовать
style-source-unread = Не удалось прочитать исходный текст.
style-sample-unusable = В таком виде стиль использовать нельзя
style-sample-failed = Не удалось испробовать стиль.
style-sample-in-text = В тексте
style-sample-in-notes = В сносках
style-sample-in-bibliography = В библиографии
style-sample-cited = Ссылка на работу
style-sample-same-page = На неё же, со страницей
style-sample-another = На другую, со словом перед ней
style-sample-first-again = Снова на первую, с главой
style-sample-together = На две работы вместе
style-sample-in-sentence = С автором в предложении
style-sample-examples = Показано на примерах: источников у вас пока нет.
style-sample-library = Показано на работах из ваших источников.

## The source of a style, where it cannot be read as one.

style-source-not-xml = Исходный текст — неправильный XML.
style-source-not-style = Это не стиль: он не начинается с <style>.
style-source-dependent = В стиле нет <citation>: он только называет другой стиль, и изменить его нельзя.

## The parts of a style, as the style editor tells them in words.

style-part-layout = Всё целиком
style-part-text = Текст
# A part that prints a word of the style's language: the term is its name in CSL.
style-part-term = Слово для «{ $term }»
# A part that prints words written into the style.
style-part-value = Слова «{ $value }»
style-part-name = Как пишутся имена
# The name is family or given, as CSL has them.
style-part-name-part = { $name ->
    [family] Фамилия
    [given] Личное имя
   *[other] Имя: { $name }
}
style-part-et-al = «и др.»
# The variables are one or more of those below: "the pages".
style-part-label = Слово при: { $variables } («с.», «ред.»)
style-part-role = Слово для роли («ред.», «пер.»)
style-part-substitute = Замена
# The name is day, month or year, as CSL has them, or part.
style-part-date-part = { $name ->
    [day] День
    [month] Месяц
    [year] Год
   *[other] Часть: { $name }
}
style-part-group = Вместе
style-part-choose = Одно из этого
# The condition is made of those below.
style-part-if = Если { $condition }
style-part-else-if = А если { $condition }
style-part-else = Иначе
# A name the style has, of a part of it (a macro) or of a variable it does not know.
style-quoted = «{ $text }»

## Words that join others: "the author, or else the editor", "a book or a chapter".
## The first may be a list of several, joined by commas.

style-or = { $first } или { $last }
style-and = { $first } и { $last }
style-or-else = { $first }, а если нет — { $last }

## When a part of a style is printed: "If the work is a book".

style-if-type = работа — { $types }
style-if-has = есть { $variables }
style-if-lacks = нет данных: { $variables }
style-if-numeric = { $variables } — число
style-if-uncertain = { $variables } под вопросом
# The places are pages, chapters, verses and the like; see style-locator.
style-if-locator = место в ссылке — { $locators }
style-if-disambiguate = иначе её можно принять за другую
style-if-always = всегда
style-if-none-holds = ничто из этого не верно: { $conditions }
# A kind of place that a citation points to, as CSL names it: page, chapter, verse,
# sub-verbo, and so on. English leaves the names as they are.
style-locator = { $name ->
    [act] акт
    [appendix] приложение
    [article] статья
    [article-locator] статья
    [book] книга
    [canon] канон
    [chapter] глава
    [column] столбец
    [elocation] место
    [equation] уравнение
    [figure] рисунок
    [folio] лист
    [issue] выпуск
    [line] строка
    [note] примечание
    [opus] опус
    [page] страница
    [paragraph] абзац
    [part] часть
    [rule] правило
    [scene] сцена
    [section] раздел
    [supplement] дополнение
    [table] таблица
    [timestamp] время
    [title] титул
    [title-locator] титул
    [verse] стих
    [volume] том
   *[other] { $name }
}

## When a citation is printed, by where it stands among the others.

style-position-first = ссылка на работу первая
style-position-subsequent = на работу уже ссылались
style-position-ibid = ссылка та же, что предыдущая
style-position-ibid-with-locator = ссылка та же, что предыдущая, но на другое место
style-position-near-note = на работу ссылались в близкой сноске

## How a part is set: "italic, in quotation marks, before “, ”".

style-form-italic = курсив
style-form-bold = полужирный
style-form-small-caps = капитель
style-form-underlined = подчёркнуто
style-form-quoted = в кавычках
# How the letters are set, as CSL names it; the words are that name with spaces for its dashes.
style-form-case = { $case ->
    [lowercase] строчные
    [uppercase] прописные
    [capitalize-first] первая буква прописная
    [capitalize-all] каждое слово с прописной
    [sentence] как в предложении
    [title] как в английских заголовках
   *[other] { $words }
}
style-form-raised = надстрочный
style-form-lowered = подстрочный
# The part comes after these words.
style-form-after = после «{ $text }»
# The part comes before these words.
style-form-before = перед «{ $text }»
style-form-between = между частями «{ $text }»

## The kinds of work a reference is of, as CSL names them.

style-type-book = книга
style-type-chapter = глава
style-type-article-journal = статья в научном журнале
style-type-article-magazine = статья в журнале
style-type-article-newspaper = статья в газете
style-type-article = статья
style-type-thesis = диссертация
style-type-report = отчёт
style-type-webpage = веб-страница
style-type-paper-conference = доклад на конференции
style-type-entry-encyclopedia = статья в энциклопедии
style-type-entry-dictionary = статья в словаре
style-type-entry = статья в справочнике
style-type-review = рецензия
style-type-review-book = рецензия на книгу
style-type-manuscript = рукопись
style-type-personal_communication = письмо или другое личное сообщение
style-type-legal_case = судебное решение
style-type-legislation = законодательный акт
style-type-bill = законопроект
style-type-patent = патент
style-type-dataset = набор данных
style-type-software = программа
style-type-motion_picture = фильм
style-type-broadcast = передача
style-type-song = звукозапись
style-type-speech = лекция
style-type-interview = интервью
style-type-graphic = изображение
style-type-map = карта
style-type-pamphlet = брошюра
style-type-post-weblog = запись в блоге
style-type-post = публикация в сети
style-type-classic = классическое произведение
style-type-collection = сборник
style-type-document = документ
style-type-standard = стандарт
style-type-treaty = договор
style-type-periodical = периодическое издание
style-type-musical_score = ноты
style-type-figure = рисунок
style-type-event = событие
style-type-performance = представление
style-type-regulation = постановление
style-type-hearing = слушание

## What a reference has, as CSL names it: with its article, and without it
## (.bare) as a field of a reference is named.

style-variable-title = название
    .bare = название
style-variable-title-short = краткое название
    .bare = краткое название
style-variable-container-title = название журнала или книги
    .bare = название журнала или книги
style-variable-container-title-short = краткое название журнала
    .bare = краткое название журнала
style-variable-collection-title = серия
    .bare = серия
style-variable-collection-number = номер в серии
    .bare = номер в серии
style-variable-original-title = оригинальное название
    .bare = оригинальное название
style-variable-reviewed-title = название рецензируемой работы
    .bare = название рецензируемой работы
style-variable-author = автор
    .bare = автор
style-variable-editor = редактор
    .bare = редактор
style-variable-translator = переводчик
    .bare = переводчик
style-variable-container-author = автор книги
    .bare = автор книги
style-variable-collection-editor = редактор серии
    .bare = редактор серии
style-variable-editorial-director = главный редактор
    .bare = главный редактор
style-variable-original-author = автор оригинала
    .bare = автор оригинала
style-variable-reviewed-author = автор рецензируемой работы
    .bare = автор рецензируемой работы
style-variable-interviewer = интервьюер
    .bare = интервьюер
style-variable-recipient = получатель
    .bare = получатель
style-variable-director = режиссёр
    .bare = режиссёр
style-variable-composer = композитор
    .bare = композитор
style-variable-illustrator = иллюстратор
    .bare = иллюстратор
style-variable-issued = дата
    .bare = дата
style-variable-accessed = дата обращения
    .bare = дата обращения
style-variable-original-date = оригинальная дата
    .bare = оригинальная дата
style-variable-event-date = дата события
    .bare = дата события
style-variable-submitted = дата подачи
    .bare = дата подачи
style-variable-volume = том
    .bare = том
style-variable-number-of-volumes = число томов
    .bare = число томов
style-variable-issue = выпуск
    .bare = выпуск
style-variable-edition = издание
    .bare = издание
style-variable-page = страницы
    .bare = страницы
style-variable-page-first = первая страница
    .bare = первая страница
style-variable-number-of-pages = число страниц
    .bare = число страниц
style-variable-number = номер
    .bare = номер
style-variable-chapter = глава
    .bare = глава
style-variable-chapter-number = номер главы
    .bare = номер главы
style-variable-publisher = издательство
    .bare = издательство
style-variable-publisher-place = место издания
    .bare = место издания
style-variable-original-publisher = оригинальное издательство
    .bare = оригинальное издательство
style-variable-original-publisher-place = оригинальное место издания
    .bare = оригинальное место издания
style-variable-locator = место в ссылке
    .bare = место в ссылке
style-variable-citation-number = номер ссылки
    .bare = номер ссылки
style-variable-citation-label = метка ссылки
    .bare = метка ссылки
style-variable-year-suffix = буква после года
    .bare = буква после года
style-variable-first-reference-note-number = номер сноски, где на неё сослались впервые
    .bare = номер сноски, где на неё сослались впервые
style-variable-DOI = DOI
    .bare = DOI
style-variable-URL = URL
    .bare = URL
style-variable-ISBN = ISBN
    .bare = ISBN
style-variable-ISSN = ISSN
    .bare = ISSN
style-variable-PMID = PMID
    .bare = PMID
style-variable-genre = жанр работы
    .bare = жанр работы
style-variable-medium = носитель
    .bare = носитель
style-variable-note = примечание
    .bare = примечание
style-variable-annote = замечания
    .bare = замечания
style-variable-abstract = аннотация
    .bare = аннотация
style-variable-archive = архив
    .bare = архив
style-variable-archive_location = место в архиве
    .bare = место в архиве
style-variable-archive-place = где находится архив
    .bare = где находится архив
style-variable-authority = орган власти
    .bare = орган власти
style-variable-call-number = шифр хранения
    .bare = шифр хранения
style-variable-event = событие
    .bare = событие
style-variable-event-place = место события
    .bare = место события
style-variable-event-title = название события
    .bare = название события
style-variable-section = раздел
    .bare = раздел
style-variable-source = откуда взято
    .bare = откуда взято
style-variable-status = состояние публикации
    .bare = состояние публикации
style-variable-version = версия
    .bare = версия
style-variable-language = язык
    .bare = язык
style-variable-dimensions = размеры
    .bare = размеры
style-variable-scale = масштаб
    .bare = масштаб
style-variable-references = связанные материалы
    .bare = связанные материалы
style-variable-keyword = ключевые слова
    .bare = ключевые слова
style-variable-jurisdiction = юрисдикция
    .bare = юрисдикция
