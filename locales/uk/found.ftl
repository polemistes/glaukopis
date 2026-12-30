# Citations that were found in a text written elsewhere, and the panel at
# the side in which they are gone through (ADR 0015), in English. See
# locales/README.md.

## The panel.

found-title = Непривʼязані цитування
# On the tab of the panel, beside the other tabs: short.
found-tab = Непривʼязані цитування
found-between = Змінити ширину панелі
found-taken-years = Дужки з роком усередині
found-taken-named = Примітки, що називають одне з ваших джерел
found-taken-notes = Кожну примітку
found-asking = Перегляд ваших джерел…
found-make-certain = { $count ->
    [one] Зробити цитуванням { $count } безсумнівне
    [few] Зробити цитуваннями { $count } безсумнівні
    [many] Зробити цитуваннями { $count } безсумнівних
   *[other] Зробити цитуваннями { $count } безсумнівних
}
found-made = { $count ->
    [one] Зроблено { $count } цитування
    [few] Зроблено { $count } цитування
    [many] Зроблено { $count } цитувань
   *[other] Зроблено { $count } цитування
}
found-made-undo = Ctrl+Z повертає їх назад, одним кроком.
found-library-failed = Не вдалося переглянути ваші джерела.
found-nothing = Нема чого переглядати
found-nothing-looked = У тексті, що зараз видно, не лишилося жодного непривʼязаного цитування, навіть такого, що лише схоже на цитування.
found-nothing-looked-more = У тексті, що зараз видно, не лишилося жодного непривʼязаного цитування, навіть такого, що лише схоже на цитування. Вище можна вказати, що ще вважати цитуваннями.
found-nothing-not-looked = У тексті, що зараз видно, не лишилося ні цитувань, зроблених програмою, ні тегів. Текст, що лише схожий на цитування, шукається, коли ви вкажете вище, що вважати цитуванням: дужки з роком усередині або примітки.
found-list-label = Непривʼязані цитування
found-untitled = Без назви
found-in-a-note = У примітці
# The element of the document a citation stands in.
found-in = В елементі «{ $element }»
found-in-note-of = У примітці до елемента «{ $element }»
# Set small and high after the words a note stands after.
found-note-mark = примітка
found-position = { $index } з { $count }
found-previous = Попереднє
found-next = Наступне
found-list-show = Показати список
found-list-hide = Сховати список
found-later = Пізніше
found-leave = Залишити текстом
found-make = Зробити цитуванням

## How sure the library is of what it proposes.

found-sure-certain = Певний збіг
found-sure-likely = Імовірний збіг
found-sure-possible = Можливий збіг
found-sure-none = Збігу немає

## By what a citation was found.

found-by-zotero = Зроблено Zotero
found-by-mendeley = Mendeley
found-by-key = Ключ цитування
found-by-form = Схоже на цитування

## The citation that is to be made.

found-the-citation = Цитування
found-no-works = Воно не називає жодної праці. Додайте якусь або залиште його текстом, яким воно є.
found-add-work = Додати працю
found-author-in-text = Автор у тексті: Nagy (1979)
found-pick-work = Цитована праця: автор, назва, рік
found-pick-add = Додати працю до цитування
found-too-little = Файл каже про цю працю замало, щоб зробити з неї джерело
found-reference-failed = Не вдалося створити джерело

## A citation that stands in a note.

found-in-note = Воно стоїть у примітці
found-note-becomes = Примітка стає цитуванням
# What the note says besides its works, which becomes the words before them, after them, or both.
found-note-around = Решта сказаного в примітці йде перед її працями й після них{ $has ->
        [before] : «{ $before }» перед
        [after] : «{ $after }» після
       *[both] : «{ $before }» перед, «{ $after }» після
    }. Стиль цитування ставить це в рядок або в примітку.
found-note-style = Стиль цитування ставить це в рядок або в примітку.
found-citation-in-note = Цитування стоїть у примітці
    .hint = Примітка залишається приміткою, з усім іншим, що в ній сказано.
found-for-all = Так само для всіх наступних
found-note-not = Воно не стоїть у примітці.
# What else the note holds, by the name of what it is in the text.
found-note-holds = Примітка містить { $what ->
        [math] формулу
        [crossref] перехресне посилання
        [citation] цитування
        [hard_break] другий рядок
       *[other] щось, що не є текстом
    }, чого слова перед працею й після неї вмістити не можуть.
found-note-another = Примітка містить ще одне непривʼязане цитування, яке загубилося б у словах після цього.

## Why what was asked could not be done.

found-trouble-gone = Його більше немає в тексті.
found-trouble-changed = Текст тут змінився, відколи це запропоновано, і його переглянуто знову.
found-trouble-cannot = Зробити з нього цитування тут не можна.

## One work of a citation, as the text says it is.

# Those who made it: “Nagy and Lord”, “Nagy et al.”
found-people-two = { $first } і { $second }
found-people-more = { $first } та ін.
found-work-a-work = Праця
found-work-looking = { $work } шукається серед ваших джерел…
found-work-no-tag = { $work } — тег, якого не має жодне з ваших джерел.
found-work-not-found = { $work } не знайдено серед ваших джерел.
found-work-chosen = Вибрано вами
# The writer chose this reference for another citation of the same work, and this one followed.
found-work-followed = Як ви вибрали для тієї самої праці
found-work-certain = Напевно
found-work-likely = Імовірно
found-work-possible = Можливо
# What the text says the work is.
found-work-for = для «{ $work }»
found-work-others = Інші збіги
found-work-or = Або
found-work-may-be = Це може бути
found-work-another = Інше…
found-work-find = Знайти…
found-work-add = Додати до ваших джерел

## Fewer words, stage 2 (agent "chrome")

# Over the switches of what is taken for citations in plain text.
found-plain-text = Цитування в простому тексті
