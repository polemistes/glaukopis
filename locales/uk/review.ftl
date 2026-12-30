# Reviewing changes afterwards (ADR 0022): the panel of changes beside the
# text, in English. See locales/README.md.

review-title = Зміни
review-since-last = Від вашого останнього перегляду
review-since-beginning = Від початку історії
review-since-session = Від початку роботи: { $who }, { $when }
review-since-named = Від миті «{ $name }»
# When the moment compared with was, under what it is.
review-since-when = Від { $when }
# Mends a review that has gone wrong: what was accepted since the moment
# reviewed from is forgotten, and those changes are shown again.
review-forget-accepted = Забути прийняте вами
review-own = І ваші власні зміни
review-show-org = Показати як Org
review-unit = Переглядати за
review-by-sentence = Реченнями
review-by-paragraph = Абзацами
review-left = { $count ->
    [one] Залишилася { $count } зміна
    [few] Залишилося { $count } зміни
    [many] Залишилося { $count } змін
   *[other] Залишилося { $count } зміни
}
review-position = { $index } з { $count }
review-working = Зʼясування змін…
review-failed = Не вдалося зʼясувати зміни.
review-nothing = Нема чого переглядати
review-nothing-text = Усі зміни, які відтоді зробили інші, прийнято.
review-list = Зміни

## What a change is.

review-kind-changed = Змінено
review-kind-added = Новий текст
review-kind-removed = Видалений текст
review-kind-moved = Переміщено
review-kind-divided = Поділено
review-kind-joined = Зʼєднано
review-kind-object = { $what ->
    [figure] Зображення
    [table] Таблиця
    [equation] Рівняння
    [citation] Цитування
    [math] Формула
    [footnote] Примітка
    [crossref] Перехресне посилання
    [place] Номер
   *[other] Щось, що не є текстом
}
review-kind-put-in = Вставлено: { $what }
review-kind-taken-out = Вилучено: { $what }
review-kind-altered = Змінено: { $what }
review-element-added = Елемент додано
review-element-removed = Елемент видалено
review-element-moved = Елемент переміщено
review-element-heading = Друкується як заголовок
review-element-no-heading = Більше не друкується як заголовок
review-element-printed-usual = Назва друкується, як визначає документ
review-element-excluded = Більше не друкується
review-element-included = Знову друкується
review-element-only-in-boxes = Відтепер лише в блоках
review-element-not-only-in-boxes = Більше не лише в блоках
review-element-other = Елемент змінено
# One of the numberings of an element, by its name: Numbering “Verse” added.
review-numbering-added = Нумерацію «{ $name }» додано
review-numbering-removed = Нумерацію «{ $name }» видалено
review-numbering-changed = Нумерацію «{ $name }» змінено
# For an element and what is under it.
review-numbering-off = Нумерацію «{ $name }» вимкнено
review-numbering-on = Нумерацію «{ $name }» увімкнено
review-numbering-turned = Нумерацію «{ $name }» розпочато або припинено в тексті
review-numbering-ordered = Нумерації в іншому порядку
# Where a change is: the name of the element.
review-in = В елементі «{ $element }»
review-moved-from = З елемента «{ $element }»
review-untitled = Без назви
review-gone-element = Елемент, якого вже немає
review-was = Як було
review-is = Як є
review-nothing-there = Нічого
review-someone = Хтось
review-now-under = Тепер під елементом «{ $element }»
review-was-under = Було під елементом «{ $element }»

## What is done with a change.

review-accept = Прийняти
review-reject = Відхилити
review-later = Пізніше
review-previous = Попередня зміна
review-rejected-elsewhere = Видалений елемент повертається з історії, а клітинка — разом зі своєю таблицею.
review-versions = Її історія
review-versions-count = { $count ->
    [one] { $count } версія
    [few] { $count } версії
    [many] { $count } версій
   *[other] { $count } версії
}
review-versions-reading = Читання її історії…
review-versions-none = Між початком і кінцем нічого не відбулося.
review-versions-failed = Не вдалося прочитати її історію.
review-version-by = { $who }, { $when }
review-accept-up-to = Прийняти до цього місця
review-use-version = Узяти цю версію

## Without the history.

review-no-history = Історія цього документа не ведеться
review-no-history-text = Зміни переглядаються з історії документа, яка каже, хто що й коли змінив. Вона ведеться від миті, коли її ввімкнено.
review-turn-on = Вести історію
review-turn-on-elsewhere = Її вмикають разом з історією документа.
