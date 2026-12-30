# Reference styles: their kinds, the search for more, and the style editor,
# with the words it tells the parts of a style by.

## The kinds of reference style, as the styles are grouped by them.

style-kind-note = Примітки
style-kind-author-date = Автор і рік
style-kind-numeric = Номери
style-kind-label = Мітки
style-kind-author = Автор
style-kind-other = Інші

## The search for reference styles of journals and publishers.

style-browser = Стилі цитування
style-browser-subtitle = Понад десять тисяч стилів журналів і видавців, за назвою
style-browser-placeholder = Назва журналу, видавця або стилю
style-browser-search = Шукати стилі
# Beside a style that has been fetched already.
style-browser-here = Додано
style-browser-fetch = Отримати
style-browser-none-found = Жоден стиль не має цих слів у назві.
style-browser-about = Стилі отримуються зі сховища проєкту Citation Style Language і зберігаються разом із вашими. Ті, що у вас є, можна змінити під вимоги видавця в редакторі стилів.
style-browser-import = Імпортувати файл…
style-browser-import-title = Імпортувати стиль цитування
style-browser-fetch-failed = Не вдалося отримати стиль.
style-browser-file-unread = Не вдалося прочитати файл.

## A new style, and a style kept in a document.

style-new = Новий стиль…
style-new-title = Новий стиль
style-new-name = Назва
# What a new style is first made of: a shape (Author and date, Numbers, Notes) or a style there is.
style-new-from = Почати з
style-new-create = Створити
style-new-failed = Не вдалося створити стиль.
# A reference style kept in the document and not on this computer, in the list of styles.
style-held = { $name } (зберігається в документі)

## The style editor.

style-editor = Стиль цитування
style-name = Назва стилю
# The name a style of one's own is first given, made from that of the style it is made from.
style-name-changed = { $name }, змінений
style-depth = Наскільки докладно
style-depth-options = Поширені зміни
style-depth-parts = Частина за частиною
style-depth-source = Код
style-scope = Що змінити
style-scope-citations = Цитування
style-scope-notes = Примітки
style-scope-bibliography = Бібліографія
style-bundled = Стилі, з якими прийшла програма Glaukopis, залишаються як є. Ваші зміни зберігаються як власний стиль.
style-delete = Видалити цей стиль
style-save-own = Зберегти як власний
style-saved = «{ $name }» збережено серед ваших власних стилів
style-read-failed = Не вдалося прочитати стиль.
style-save-failed = Не вдалося зберегти стиль.
style-delete-failed = Не вдалося видалити стиль.
style-delete-title = Видалити стиль «{ $name }»?
style-delete-message = Документи, що його використовують, матимуть натомість інший стиль.
style-delete-confirm = Видалити стиль

## Common changes: names.

style-names = Імена
# A sentence with two fields in it, where numbers are written: the least number of
# authors for which "et al." is used, and how many are named before it.
style-et-al = Якщо авторів { $min } або більше, подавати перших { $first } і «та ін.»
style-et-al-min = Кількість авторів, від якої вживається «та ін.»
style-et-al-first = Кількість авторів перед «та ін.»
style-et-al-empty = Якщо порожньо, названо всіх
# As the one before, for a work that has been cited before.
style-et-al-again = У повторному цитуванні, якщо { $min } або більше, подавати перших { $first }
style-et-al-again-min = Кількість авторів, від якої «та ін.» уживається в наступних цитуваннях
style-et-al-again-first = Кількість авторів у наступних цитуваннях
style-et-al-again-empty = Якщо порожньо, як першого разу
style-before-last-name = Перед останнім іменем
# The word the style prints there, in the language of the document.
style-and-word = і
style-and-nothing = Нічого
style-as-the-style-has-it = Як у стилі
style-comma-before-last = Кома перед ним
style-comma-contextual = Якщо імен три або більше: A, B, і C
style-comma-always = Завжди: A, і B
style-comma-never = Ніколи: A, B і C
style-comma-after-inverted = Після імені, у якому прізвище стоїть першим
style-given-names = Імена (не прізвища)
style-given-full = Повністю: John Miles
style-given-spaced = Ініціали: J. M.
style-given-close = Ініціали без пробілу: J.M.
style-given-bare = Ініціали без крапок: JM
style-given-bare-spaced = Ініціали без крапок: J M
style-family-first = Прізвище першим
style-family-first-none = Ні для кого: John Foley
style-family-first-first = Для першого автора: Foley, John, і Robert Fowler
style-family-first-all = Для всіх: Foley, John, і Fowler, Robert
style-sort-separator = Між прізвищем та іменем
style-sort-separator-hint = Коли прізвище стоїть першим

## Common changes: the citation, or the note, and the entries of the bibliography.

style-the-citation = Цитування
style-the-note = Примітка
style-begins-with = Починається з
style-ends-with = Закінчується на
style-between-works = Між працями, цитованими разом
style-collapse = Праці одного автора, цитовані разом
style-collapse-none = Кожна повністю
style-collapse-year = Імʼя один раз: Nagy 1979, 1996
style-collapse-year-suffix = І рік один раз: Nagy 1979a, b
style-collapse-year-suffix-ranged = З діапазонами: Nagy 1979a–c
style-collapse-citation-number = Номери як діапазони: [1–3]
style-disambiguate = Коли дві праці цитувалися б однаково
style-disambiguate-year-suffix = Додати літеру до року
style-disambiguate-names = Назвати більше авторів
style-disambiguate-given-names = Додати імена або ініціали
style-near-note = Примітка вважається близькою в межах
style-near-note-hint = Приміток; для стилів, що скорочують процитоване неподалік
style-entries = Записи
style-entry-ends-with = Кожен закінчується на
style-author-repeated = Для повторного автора
style-author-repeated-hint = Замість імені, у записах після першого
style-hanging-indent = Висячий відступ
style-hanging-indent-hint = Глибину визначає тип документа
style-second-field = Розташування номерів
style-second-field-line = У рядку
style-second-field-column = В окремій колонці
style-second-field-margin = На полях
style-second-field-hint = Для стилів, що нумерують свої записи

## Common changes: throughout the style.

style-throughout = У всьому стилі
style-page-ranges = Діапазони сторінок
style-page-ranges-as-entered = Як уведено
style-page-ranges-expanded = Повністю: 321–328
style-page-ranges-minimal = Найкоротше: 321–8
style-page-ranges-minimal-two = Щонайменше дві цифри: 321–28
style-page-ranges-chicago = Як у Chicago Manual
style-particles = «van», «de», «von» перед прізвищем
style-particles-never = Лишаються при ньому; сортування за v, d
style-particles-sort-only = Лишаються при ньому, але в сортуванні не враховуються
style-particles-display-and-sort = Ідуть після імені: Gogh, Vincent van
style-hyphen = Дефіс між ініціалами
style-hyphen-hint = J.-P. Sartre, а не J.P. Sartre

## Part by part.

# The scope is citation or bibliography.
style-parts-of = { $scope ->
    [citation] Частини цитування
   *[bibliography] Частини бібліографії
}
style-parts-none = { $scope ->
    [citation] Цей стиль не має цитування.
   *[bibliography] Цей стиль не має бібліографії.
}
style-parts-hint = Виберіть частину ліворуч, щоб змінити, як вона друкується: що стоїть перед нею та після неї, накреслення, великі літери. Частини розгортаються, щоб показати, з чого вони складаються.
style-part-unfold = Розгорнути
style-part-fold = Згорнути
style-part-up = Перемістити вгору
style-part-down = Перемістити вниз
style-part-add-after = Додати після неї
style-part-take-away = Прибрати
style-part-add-within = Додати всередину
# A part of a macro: a part of the style that is used in several places.
style-part-shared = Це належить до «{ $macro }», що використовується в кількох місцях ({ $count }). Зміну тут буде видно в усіх.
style-add-words = Власні слова
style-add-words-hint = Наприклад «у», «дата звернення» або розділові знаки
# Over the fields of a reference that a part can print.
style-add-from-reference = Із джерела
style-part-words = Слова
style-part-before = Перед нею
style-part-before-hint = Друкується, лише коли друкується сама частина
style-part-after = Після неї
style-part-between = Між її частинами
style-slant = Нахил
style-slant-upright = Прямий
style-slant-italic = Курсив
style-weight = Насиченість
style-weight-regular = Звичайний
style-weight-bold = Жирний
style-letters = Літери
style-letters-as-written = Як написано
style-letters-small-caps = Капітель
style-case = Великі літери
style-case-as-entered = Як уведено
style-case-title = Як У Назвах (Title Case)
style-case-sentence = Як у реченні
style-case-capitalize-first = Перша літера велика
style-case-capitalize-all = Кожне Слово З Великої
style-case-uppercase = ВЕЛИКІ ЛІТЕРИ
style-case-lowercase = малі літери
style-height = Висота
style-height-baseline = На рядку
style-height-raised = Піднято
style-height-lowered = Опущено
style-quotes = У лапках
style-strip-periods = Без крапок
style-strip-periods-hint = У скороченнях: «ред» замість «ред.»
style-text-form = Форма
style-text-form-long = Повна
style-text-form-short = Коротка, якщо джерело її має
style-term-form = Форма слова
style-term-form-long = Повна: редактор, сторінка
style-term-form-short = Коротка: ред., с.
style-term-form-verb = Дієсловом: за редакцією
style-term-form-verb-short = Дієсловом, коротко: за ред.
style-term-form-symbol = Знаком: §
style-date-parts = Дата
style-date-parts-year = Лише рік
style-date-parts-year-month = Рік і місяць
style-date-parts-full = Повністю

## The source of the style, and the sample it is tried on.

style-source = Код стилю
style-source-try = Спробувати
style-source-unread = Не вдалося прочитати код.
style-sample-unusable = Стиль не можна використати таким, як він є
style-sample-failed = Не вдалося випробувати стиль.
style-sample-in-text = У тексті
style-sample-in-notes = У примітках
style-sample-in-bibliography = У бібліографії
style-sample-cited = Цитована праця
style-sample-same-page = Та сама, зі сторінкою
style-sample-another = Інша, зі словом перед нею
style-sample-first-again = Знову перша, з розділом
style-sample-together = Дві праці разом
style-sample-in-sentence = З автором у реченні
style-sample-examples = Показано на прикладах: у вас іще немає джерел.
style-sample-library = Показано на працях із ваших джерел.

## The source of a style, where it cannot be read as one.

style-source-not-xml = Код не є правильним XML.
style-source-not-style = Це не стиль: він не починається з <style>.
style-source-dependent = Стиль не має <citation>: він лише називає інший стиль, і змінити його не можна.

## The parts of a style, as the style editor tells them in words.

style-part-layout = Усе
style-part-text = Текст
# A part that prints a word of the style's language: the term is its name in CSL.
style-part-term = Слово: «{ $term }»
# A part that prints words written into the style.
style-part-value = Слова: «{ $value }»
style-part-name = Як пишуться імена
# The name is family or given, as CSL has them.
style-part-name-part = { $name ->
    [family] Прізвище
    [given] Імʼя
   *[other] Частина імені: { $name }
}
style-part-et-al = «та ін.»
# The variables are one or more of those below: "the pages".
style-part-label = Слово перед полем: { $variables } («с.», «ред.»)
style-part-role = Слово для ролі («ред.», «пер.»)
style-part-substitute = Заміна
# The name is day, month or year, as CSL has them, or part.
style-part-date-part = { $name ->
    [day] День
    [month] Місяць
    [year] Рік
   *[other] Частина дати: { $name }
}
style-part-group = Разом
style-part-choose = Одне з цього
# The condition is made of those below.
style-part-if = Якщо { $condition }
style-part-else-if = Або ж, якщо { $condition }
style-part-else = Інакше
# A name the style has, of a part of it (a macro) or of a variable it does not know.
style-quoted = «{ $text }»

## Words that join others: "the author, or else the editor", "a book or a chapter".
## The first may be a list of several, joined by commas.

style-or = { $first } або { $last }
style-and = { $first } і { $last }
style-or-else = { $first }, а якщо немає — { $last }

## When a part of a style is printed: "If the work is a book".

style-if-type = праця — { $types }
style-if-has = у ній зазначено: { $variables }
style-if-lacks = у ній не зазначено: { $variables }
style-if-numeric = { $variables } — це число
style-if-uncertain = { $variables } — непевні дані
# The places are pages, chapters, verses and the like; see style-locator.
style-if-locator = процитоване місце — { $locators }
style-if-disambiguate = інакше її сплутали б з іншою
style-if-always = завжди
style-if-none-holds = нічого з цього не виконується: { $conditions }
# A kind of place that a citation points to, as CSL names it: page, chapter, verse,
# sub-verbo, and so on. English leaves the names as they are.
style-locator = { $name }

## When a citation is printed, by where it stands among the others.

style-position-first = її цитують уперше
style-position-subsequent = її вже цитували раніше
style-position-ibid = вона та сама, що й у попередньому цитуванні
style-position-ibid-with-locator = вона та сама, що й у попередньому цитуванні, але місце інше
style-position-near-note = її процитовано в одній із близьких приміток

## How a part is set: "italic, in quotation marks, before “, ”".

style-form-italic = курсив
style-form-bold = жирний
style-form-small-caps = капітель
style-form-underlined = підкреслений
style-form-quoted = у лапках
# How the letters are set, as CSL names it; the words are that name with spaces for its dashes.
style-form-case = { $case ->
    [lowercase] малі літери
    [uppercase] великі літери
    [capitalize-first] перша літера велика
    [capitalize-all] кожне слово з великої
    [sentence] як у реченні
    [title] як у назвах
   *[other] { $words }
}
style-form-raised = піднято
style-form-lowered = опущено
# The part comes after these words.
style-form-after = після «{ $text }»
# The part comes before these words.
style-form-before = перед «{ $text }»
style-form-between = між частинами «{ $text }»

## The kinds of work a reference is of, as CSL names them.

style-type-book = книжка
style-type-chapter = розділ
style-type-article-journal = стаття в науковому журналі
style-type-article-magazine = стаття в журналі
style-type-article-newspaper = стаття в газеті
style-type-article = стаття
style-type-thesis = дисертація
style-type-report = звіт
style-type-webpage = вебсторінка
style-type-paper-conference = доповідь на конференції
style-type-entry-encyclopedia = стаття в енциклопедії
style-type-entry-dictionary = стаття у словнику
style-type-entry = словникова стаття
style-type-review = рецензія
style-type-review-book = рецензія на книжку
style-type-manuscript = рукопис
style-type-personal_communication = лист або інше особисте повідомлення
style-type-legal_case = судове рішення
style-type-legislation = законодавчий акт
style-type-bill = законопроєкт
style-type-patent = патент
style-type-dataset = набір даних
style-type-software = програмне забезпечення
style-type-motion_picture = фільм
style-type-broadcast = передача
style-type-song = запис
style-type-speech = лекція
style-type-interview = інтервʼю
style-type-graphic = зображення
style-type-map = мапа
style-type-pamphlet = брошура
style-type-post-weblog = допис у блозі
style-type-post = допис
style-type-classic = класичний твір
style-type-collection = зібрання
style-type-document = документ
style-type-standard = стандарт
style-type-treaty = договір
style-type-periodical = періодичне видання
style-type-musical_score = ноти
style-type-figure = рисунок
style-type-event = подія
style-type-performance = вистава
style-type-regulation = нормативний акт
style-type-hearing = слухання

## What a reference has, as CSL names it: with its article, and without it
## (.bare) as a field of a reference is named.

style-variable-title = назва
    .bare = назва
style-variable-title-short = коротка назва
    .bare = коротка назва
style-variable-container-title = назва журналу або книжки
    .bare = назва журналу або книжки
style-variable-container-title-short = коротка назва журналу
    .bare = коротка назва журналу
style-variable-collection-title = серія
    .bare = серія
style-variable-collection-number = номер у серії
    .bare = номер у серії
style-variable-original-title = назва оригіналу
    .bare = назва оригіналу
style-variable-reviewed-title = назва рецензованої праці
    .bare = назва рецензованої праці
style-variable-author = автор
    .bare = автор
style-variable-editor = редактор
    .bare = редактор
style-variable-translator = перекладач
    .bare = перекладач
style-variable-container-author = автор книжки
    .bare = автор книжки
style-variable-collection-editor = редактор серії
    .bare = редактор серії
style-variable-editorial-director = головний редактор
    .bare = головний редактор
style-variable-original-author = автор оригіналу
    .bare = автор оригіналу
style-variable-reviewed-author = автор рецензованої праці
    .bare = автор рецензованої праці
style-variable-interviewer = інтервʼюер
    .bare = інтервʼюер
style-variable-recipient = адресат
    .bare = адресат
style-variable-director = режисер
    .bare = режисер
style-variable-composer = композитор
    .bare = композитор
style-variable-illustrator = ілюстратор
    .bare = ілюстратор
style-variable-issued = дата
    .bare = дата
style-variable-accessed = дата звернення
    .bare = дата звернення
style-variable-original-date = дата оригіналу
    .bare = дата оригіналу
style-variable-event-date = дата події
    .bare = дата події
style-variable-submitted = дата подання
    .bare = дата подання
style-variable-volume = том
    .bare = том
style-variable-number-of-volumes = кількість томів
    .bare = кількість томів
style-variable-issue = випуск
    .bare = випуск
style-variable-edition = видання
    .bare = видання
style-variable-page = сторінки
    .bare = сторінки
style-variable-page-first = перша сторінка
    .bare = перша сторінка
style-variable-number-of-pages = кількість сторінок
    .bare = кількість сторінок
style-variable-number = номер
    .bare = номер
style-variable-chapter = розділ
    .bare = розділ
style-variable-chapter-number = номер розділу
    .bare = номер розділу
style-variable-publisher = видавець
    .bare = видавець
style-variable-publisher-place = місце видання
    .bare = місце видання
style-variable-original-publisher = видавець оригіналу
    .bare = видавець оригіналу
style-variable-original-publisher-place = місце видання оригіналу
    .bare = місце видання оригіналу
style-variable-locator = процитоване місце
    .bare = процитоване місце
style-variable-citation-number = номер цитування
    .bare = номер цитування
style-variable-citation-label = мітка цитування
    .bare = мітка цитування
style-variable-year-suffix = літера після року
    .bare = літера після року
style-variable-first-reference-note-number = номер примітки, де процитовано вперше
    .bare = номер примітки, де процитовано вперше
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
style-variable-genre = вид праці
    .bare = вид праці
style-variable-medium = носій
    .bare = носій
style-variable-note = примітка
    .bare = примітка
style-variable-annote = коментар до джерела
    .bare = коментар до джерела
style-variable-abstract = анотація
    .bare = анотація
style-variable-archive = архів
    .bare = архів
style-variable-archive_location = місце в архіві
    .bare = місце в архіві
style-variable-archive-place = місце розташування архіву
    .bare = місце розташування архіву
style-variable-authority = орган влади
    .bare = орган влади
style-variable-call-number = бібліотечний шифр
    .bare = бібліотечний шифр
style-variable-event = подія
    .bare = подія
style-variable-event-place = місце події
    .bare = місце події
style-variable-event-title = назва події
    .bare = назва події
style-variable-section = підрозділ
    .bare = підрозділ
style-variable-source = джерело
    .bare = джерело
style-variable-status = стан публікації
    .bare = стан публікації
style-variable-version = версія
    .bare = версія
style-variable-language = мова
    .bare = мова
style-variable-dimensions = розміри
    .bare = розміри
style-variable-scale = масштаб
    .bare = масштаб
style-variable-references = посилання на інші праці
    .bare = посилання на інші праці
style-variable-keyword = ключові слова
    .bare = ключові слова
style-variable-jurisdiction = юрисдикція
    .bare = юрисдикція
