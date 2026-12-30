# Timelines: when elements are, and a document seen along an axis of time.

timeline-title = Шкала часу
timeline-view = Шкала часу
timeline-settings = Шкала часу
timeline-axis = Вісь
timeline-axis-dates = Дати
timeline-axis-units = Власні одиниці
timeline-dates-hint = Роки, з BC, де треба: 431 BC, c. 480 BCE, May 1453, 1453-05-29, 5th century BC. Українські назви місяців і «до н. е.» поки що не читаються.
timeline-unit = Назва одиниці
timeline-units-hint = Час — це число одиниць: Рік 12, День 3 або просто 12. Числа можуть бути відʼємними.
timeline-lanes = Доріжки
timeline-lanes-given = Поки ви не вибрали, доріжкою є кожен дочірній елемент відкритого елемента. Доріжка містить те, що розміщено в її гілці; її власний час, якщо він є, — це протяжність доріжки.
timeline-lanes-chosen = Вибрані вами доріжки, у порядку тексту.
timeline-lanes-reset = Знову кожен дочірній елемент відкритого елемента
timeline-one-lane = Одна доріжка
timeline-each-child = { $count ->
    [1] Його дочірній елемент — доріжка
    [one] Кожен із { $count } дочірнього елемента — доріжка
    [few] Кожен із { $count } дочірніх елементів — доріжка
    [many] Кожен із { $count } дочірніх елементів — доріжка
   *[other] Кожен із { $count } дочірнього елемента — доріжка
}
timeline-no-branches = Відкритий елемент ще нічого під собою не має.
timeline-lanes-by-kind = Доріжки за мітками
timeline-lanes-by-kind-hint = Кожен елемент з однією і тією самою міткою — окрема доріжка: кожен персонаж, кожне місце.
timeline-each-of-kind = Кожен — доріжка
timeline-chronology = Додати хронологію до документа
timeline-chronology-title = Хронологія
timeline-chronology-when = Коли
timeline-chronology-what = Що
timeline-chronology-made = До документа додано хронологію
timeline-elsewhere = Деінде в документі
timeline-elsewhere-chosen = Доріжки вибрано: те, що не належить жодній із них, стоїть тут. Натисніть, щоб вибрати доріжки заново.
timeline-ordered = По порядку, без дат
timeline-unplaced = { $count ->
    [one] { $count } елемент не вдалося розмістити:
    [few] { $count } елементи не вдалося розмістити:
    [many] { $count } елементів не вдалося розмістити:
   *[other] { $count } елемента не вдалося розмістити:
}
timeline-contradiction = не може бути там, де сказано
# Dragging what is placed, and placing what is not.
timeline-moving = Перемістити перетягуванням
timeline-without = Елементи без часу
timeline-waiting-hint = Без позначки часу
timeline-unknown = посилається на те, що не розміщено, або на час, якого не вдалося прочитати

## Saying when an element is
when-clear = Вилучити позначку часу
when-kind = У певну мить чи протягом проміжку
when-point = У певну мить
when-span = Протягом проміжку
when-when = Коли
when-start = Від
when-end = До
when-at = У певний час
when-after = Після елемента
when-before = Перед елементом
when-between = Між двома елементами
when-during = Під час елемента
when-time = Час
when-unread = Це не вдалося прочитати як час.
when-after-what = Після
when-before-what = Перед
when-during-what = Під час
when-choose = Виберіть елемент…
when-approx = Приблизно
# A margin either side of a written time, drawn fading away both ways from it.
when-margin = Плюс-мінус
when-margin-unread = Це не вдалося прочитати як тривалість.
when-hint-dates = Читаються роки, дати, місяці, століття й десятиліття, написані англійською, з BC або BCE, де треба: May 1453, 5th century BC. Рік означає весь рік.
when-hint-units = Час — це число одиниць шкали часу, заданих під її доріжками. «Рік 12» і «12» — те саме.
when-bc = до н. е.
# $month: 1 to 12; $year: as written.
when-month-of = { $year }, місяць { $month }
# How a placement is said beside the element: "after the quarrel, before the embassy";
# $name is the name of the element it is placed by.
when-said-after-name = після: { $name }
when-said-before-name = перед: { $name }
when-said-during-name = під час: { $name }
when-said-to = до
when-said-approx = бл.

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

when-stamp = Позначка часу…
# The title of the dialog that says when an element is.
when-stamp-title = Позначка часу
timeline-empty-stamp = Ще ніщо не має позначки часу. Виберіть «Позначка часу…» у меню елемента.
