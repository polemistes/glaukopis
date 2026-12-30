# The files of the library, images among them: in folders of their own,
# each file belonging to no reference, to one or to several. The view stands
# in the library's place.

files-title = Файли
files-all = Усі файли
files-file = Файл
files-unread = Не вдалося прочитати файли
files-count = { $count ->
    [one] { $count } файл
    [few] { $count } файли
    [many] { $count } файлів
   *[other] { $count } файлу
}
files-shown-of = { $shown } з { $count ->
    [one] { $count } файлу
    [few] { $count } файлів
    [many] { $count } файлів
   *[other] { $count } файлу
}
files-selected-of = Виділено { $selected } з { $count }
files-selected = { $count ->
    [one] Виділено { $count } файл
    [few] Виділено { $count } файли
    [many] Виділено { $count } файлів
   *[other] Виділено { $count } файлу
}

## The types of files (a type, never a kind: kind is a paragraph's and a run of words').

files-kind = Тип файлу
files-kind-pdf = PDF
files-kind-picture = Зображення
files-kind-document = Текстовий файл
files-kind-font = Шрифт
files-kind-other = Інший файл

## Taking in.

files-add = Додати файли…
files-add-title = Додати файли
files-add-folder = Додати теку…
files-add-folder-title = Додати теку
files-more = Інші способи додати
files-taking-in = { $count ->
    [one] Додавання { $count } файлу або теки…
    [few] Додавання { $count } файлів і тек…
    [many] Додавання { $count } файлів і тек…
   *[other] Додавання { $count } файлу…
}
files-taking-in-progress = Додавання { $done } з { $count }: { $name }
files-taken-in = { $count ->
    [one] Додано { $count } файл
    [few] Додано { $count } файли
    [many] Додано { $count } файлів
   *[other] Додано { $count } файлу
}
files-same = { $count } вже тут є
files-folders-made = { $count ->
    [one] створено { $count } теку
    [few] створено { $count } теки
    [many] створено { $count } тек
   *[other] створено { $count } теки
}
files-problems = { $count ->
    [one] { $count } не вдалося прочитати
    [few] { $count } не вдалося прочитати
    [many] { $count } не вдалося прочитати
   *[other] { $count } не вдалося прочитати
}
files-taken-none = Нічого не додано
files-take-in-failed = Не вдалося додати файли

## Empty, searched and filtered.

files-empty = Файлів ще немає
files-empty-text = Додайте файли або теку чи киньте їх сюди. Зберігаються файли будь-якого типу, а тека зберігає теки, які в ній є.
files-folder-empty = У цій теці нічого немає
files-folder-empty-text = Киньте файли сюди або перетягніть їх з іншої теки.
files-search = Шукати серед файлів
files-search-in = Шукати в теці «{ $name }»
files-search-clear = Очистити пошук
files-nothing-found = Нічого не знайдено
files-nothing-found-text = Жоден файл не має цих слів у назві чи у своєму джерелі.
files-nothing-passes = Жоден файл тут не проходить фільтри.
files-filters = Фільтр
files-filters-on = { $count ->
    [one] Фільтр: увімкнено { $count }
    [few] Фільтр: увімкнено { $count }
    [many] Фільтр: увімкнено { $count }
   *[other] Фільтр: увімкнено { $count }
}
files-filter-kind = Тип
files-filter-all = Усі типи
files-filter-pdf = Файли PDF
files-filter-picture = Зображення
files-filter-document = Текстові файли
files-filter-font = Шрифти
files-filter-other = Інші файли
files-filter-unassigned = Лише без джерела
files-filter-search-all = Шукати в усіх теках
# A row of a type over the folders, with no file of it.
files-type-empty = Файлів цього типу немає
files-filter-clear = Скинути фільтри
files-sort = Сортувати
files-sort-name = За назвою
files-sort-reference = За джерелом
files-sort-added = За датою додавання
files-sort-size = За розміром
# Which way the files are sorted, in the menu of Sort under what they are sorted by: the words fit what that is.
files-sort-a-z = Від А до Я
files-sort-z-a = Від Я до А
files-sort-newest = Спершу найновіші
files-sort-oldest = Спершу найдавніші
files-sort-largest = Спершу найбільші
files-sort-smallest = Спершу найменші
files-sort-pdfs-first = Спершу файли PDF
files-sort-others-first = Спершу інші файли

## The list.

files-no-reference = Без джерела
files-missing = відсутній
files-reveal = Показати в менеджері файлів
files-move = Перемістити…
files-move-to = Перемістити до
files-move-failed = Не вдалося перемістити файл
files-at-top = Верхній рівень

## Folders.

files-folders = Теки
files-folders-hint = Теки тримають файли в порядку: кожен файл має одне місце. Додана тека зберігає теки, які в ній є.
files-folder-new = Нова тека
files-folder-new-in = Нова тека в теці «{ $name }»
files-folder-new-inside = Нова тека всередині
files-folder-name = Назва теки
files-folder-name-failed = Не вдалося назвати теку
files-folder-move-to = Перемістити до
files-folder-to-top = На верхній рівень
files-folder-move-failed = Не вдалося перемістити теку
files-folder-expand = Розгорнути
files-folder-collapse = Згорнути
files-folder-delete = Видалити теку
files-folder-delete-title = Видалити теку «{ $name }»?
files-folder-delete-empty = Тека порожня.
files-folder-delete-subfolders = { $count ->
    [1] У теці є { $count } вкладена тека. Що з нею зробити?
    [one] У теці є { $count } вкладена тека. Що з ними зробити?
    [few] У теці є { $count } вкладені теки. Що з ними зробити?
    [many] У теці є { $count } вкладених тек. Що з ними зробити?
   *[other] У теці є { $count } вкладеної теки. Що з ними зробити?
}
files-folder-move-up = Перемістити на рівень вище
files-folder-delete-all-under = Видалити всі теки в цій
files-folder-delete-files = { $count ->
    [1] У теці є { $count } файл. Що з ним зробити?
    [one] У теці є { $count } файл. Що з ними зробити?
    [few] У теці є { $count } файли. Що з ними зробити?
    [many] У теці є { $count } файлів. Що з ними зробити?
   *[other] У теці є { $count } файлу. Що з ними зробити?
}
files-folder-delete-files-under = { $count ->
    [1] У теці та в теках під нею є { $count } файл. Що з ним зробити?
    [one] У теці та в теках під нею є { $count } файл. Що з ними зробити?
    [few] У теці та в теках під нею є { $count } файли. Що з ними зробити?
    [many] У теці та в теках під нею є { $count } файлів. Що з ними зробити?
   *[other] У теці та в теках під нею є { $count } файлу. Що з ними зробити?
}
# Said after the question above, where files to be deleted belong to references.
files-folder-delete-files-assigned = { $count ->
    [1] { $count } з них належить джерелу, яке його втратить.
    [one] { $count } з них належить джерелам, які їх утратять.
    [few] { $count } з них належать джерелам, які їх утратять.
    [many] { $count } з них належать джерелам, які їх утратять.
   *[other] { $count } з них належать джерелам, які їх утратять.
}
files-folder-files-to-parent = Покласти в теку вище
files-folder-files-delete = Видалити
files-folder-delete-failed = Не вдалося видалити теку

## The pane of a file.

files-name = Назва
files-references = Джерела
files-unassigned = Без джерела: файл не належить жодному джерелу.
files-assign = Додати до джерела…
files-assign-title = Додати «{ $name }» до джерела
files-assign-failed = Не вдалося додати файл до джерела
files-unassign = Забрати від джерела «{ $name }»
files-unassign-failed = Не вдалося забрати файл від джерела
files-about = Відомості про файл
files-size = Розмір файлу
files-pages = Сторінки
# $text is one of the three below.
files-pdf-pages = { $count ->
    [one] { $count } сторінка · { $text }
    [few] { $count } сторінки · { $text }
    [many] { $count } сторінок · { $text }
   *[other] { $count } сторінки · { $text }
}
files-pdf-has-text = з текстом
files-pdf-no-text = без тексту
# Shown as the pages of a PDF that could not be looked at; the reason is what the reading said.
files-pdf-unread = не вдалося прочитати: { $reason }
files-pdf-some-text = { $count ->
    [one] { $count } сторінка без тексту
    [few] { $count } сторінки без тексту
    [many] { $count } сторінок без тексту
   *[other] { $count } сторінки без тексту
}
files-added = Додано
files-origin = Звідки
files-searchable = Зробити придатним для пошуку…
files-read-into = Імпортувати його текст…
files-read-text = Прочитати текст…
# A copy of an image without what the file says of itself: where and when a
# photograph was taken, with what, and by whom.
files-without-details = Копія без метаданих
files-without-details-done = Збережено як { $name }
files-without-details-nothing = Метаданих, які можна вилучити, немає
files-without-details-failed = Не вдалося вилучити метадані
files-bring-in = Внести як елементи…
files-rename-failed = Не вдалося перейменувати файл

## Removing.

files-remove = Вилучити
files-remove-title = Вилучити «{ $name }»?
files-remove-message = Файл буде видалено.
files-remove-message-assigned = { $count ->
    [1] Файл належить джерелу { $names }, яке його втратить. Файл буде видалено.
    [one] Файл належить { $count } джерелу, які його втратять: { $names }. Файл буде видалено.
    [few] Файл належить { $count } джерелам, які його втратять: { $names }. Файл буде видалено.
    [many] Файл належить { $count } джерелам, які його втратять: { $names }. Файл буде видалено.
   *[other] Файл належить { $count } джерелам, які його втратять: { $names }. Файл буде видалено.
}
files-remove-many-title = { $count ->
    [one] Вилучити { $count } файл?
    [few] Вилучити { $count } файли?
    [many] Вилучити { $count } файлів?
   *[other] Вилучити { $count } файлу?
}
files-remove-many-message = Файли буде видалено.
files-remove-many-assigned = { $count ->
    [1] { $count } з них належить джерелу, яке його втратить. Файли буде видалено.
    [one] { $count } з них належить джерелам, які їх утратять. Файли буде видалено.
    [few] { $count } з них належать джерелам, які їх утратять. Файли буде видалено.
    [many] { $count } з них належать джерелам, які їх утратять. Файли буде видалено.
   *[other] { $count } з них належать джерелам, які їх утратять. Файли буде видалено.
}
files-remove-failed = Не вдалося вилучити файл
# Said in the question where removing the files leaves folders empty; folders empty before are not counted.
files-remove-folders-left = { $count ->
    [one] Після цього порожньою залишиться { $count } тека.
    [few] Після цього порожніми залишаться { $count } теки.
    [many] Після цього порожніми залишаться { $count } тек.
   *[other] Після цього порожніми залишаться { $count } теки.
}
files-remove-with-folders = Вилучити разом із порожніми теками
files-remove-keep-folders = Вилучити, теки залишити
files-removing = { $count ->
    [one] Вилучення { $count } файлу…
    [few] Вилучення { $count } файлів…
    [many] Вилучення { $count } файлів…
   *[other] Вилучення { $count } файлу…
}
files-removed = { $count ->
    [0] Жодного файлу не вилучено
    [one] Вилучено { $count } файл
    [few] Вилучено { $count } файли
    [many] Вилучено { $count } файлів
   *[other] Вилучено { $count } файлу
}
files-removed-folders = { $count ->
    [one] разом із { $count } порожньою текою
    [few] разом із { $count } порожніми теками
    [many] разом із { $count } порожніми теками
   *[other] разом із { $count } порожньої теки
}
# When references are deleted: their files go too, unless another reference has them.
files-remove-with-files = Видалити разом із файлами

## Choosing a reference.

files-choose-reference = Виберіть джерело
files-choose-search = Шукати за автором, назвою або роком
files-choose-references = Джерела
files-choose-none = Жодне джерело не має цих слів.
files-choose-empty = У вас іще немає джерел.
files-choose-more = …і ще { $count }: шукайте, щоб знайти їх
files-choose-files = Файли
files-choose-files-search = Шукати за назвою або за працею, якій належить файл
files-choose-files-none = Відповідних файлів немає
files-choose-add = { $count ->
    [0] Додати файли
    [one] Додати { $count } файл
    [few] Додати { $count } файли
    [many] Додати { $count } файлів
   *[other] Додати { $count } файлу
}
files-added-to = { $count ->
    [one] До джерела «{ $title }» додано { $count } файл
    [few] До джерела «{ $title }» додано { $count } файли
    [many] До джерела «{ $title }» додано { $count } файлів
   *[other] До джерела «{ $title }» додано { $count } файлу
}
files-choose-new = Нове джерело…
files-choose = Вибрати

## Nothing selected.

files-none-selected = Файл не виділено
files-none-selected-text = Виділіть файл, щоб побачити відомості про нього.
# $name is the folder in view, or “All files”.
files-tally = { $name }: { $count ->
    [one] { $count } файл
    [few] { $count } файли
    [many] { $count } файлів
   *[other] { $count } файлу
}, без джерела — { $unassigned }

## The going-through: files given to their references.

files-go-through-head = Додати файли до джерел…
files-go-through-chosen = { $count ->
    [one] Переглянути { $count } файл…
    [few] Переглянути ці { $count }…
    [many] Переглянути ці { $count }…
   *[other] Переглянути ці { $count }…
}
files-go-through-nothing = Кожен файл тут належить джерелу
files-folder-go-through = Переглянути файли без джерела…
# The bar at the head of the files, while files of the folder in view belong to no reference.
files-unassigned-here = { $count ->
    [one] { $count } файл тут не належить жодному джерелу.
    [few] { $count } файли тут не належать жодному джерелу.
    [many] { $count } файлів тут не належать жодному джерелу.
   *[other] { $count } файлу тут не належить жодному джерелу.
}
files-unassigned-go = Переглянути їх…
files-unassigned-hide = Сховати це
files-going-title = Додати файли до джерел
files-going-subtitle = { $count ->
    [one] { $count } файл
    [few] { $count } файли
    [many] { $count } файлів
   *[other] { $count } файлу
}
files-going-finding = { $count ->
    [one] Зʼясування, що це за { $count } файл…
    [few] Зʼясування, що це за { $count } файли…
    [many] Зʼясування, що це за { $count } файлів…
   *[other] Зʼясування, що це за { $count } файлу…
}
files-going-progress = { $done } з { $count }: { $name }
files-going-finding-hint = У кожному файлі шукаються ідентифікатор і назва, читається його імʼя, а перша сторінка порівнюється з вашими джерелами. Зʼясоване зберігається, поки програму відкрито.
files-going-stop = Зупинити
files-going-failed = Не вдалося зʼясувати, що це за файли
files-going-all-certain = { $count ->
    [one] { $count } знайдений напевно:
    [few] Усі { $count }, знайдені напевно:
    [many] Усі { $count }, знайдені напевно:
   *[other] Усі { $count }, знайдені напевно:
}
files-going-all-probable = { $count ->
    [one] { $count } знайдений імовірно:
    [few] Усі { $count }, знайдені імовірно:
    [many] Усі { $count }, знайдені імовірно:
   *[other] Усі { $count }, знайдені імовірно:
}
files-going-all-new = { $count ->
    [one] { $count } новий, із мережевих служб:
    [few] Усі { $count } нові, із мережевих служб:
    [many] Усі { $count } нових, із мережевих служб:
   *[other] Усі { $count } нові, із мережевих служб:
}
files-going-all-nothing = { $count ->
    [one] { $count }, для якого нічого не знайдено:
    [few] Усі { $count }, для яких нічого не знайдено:
    [many] Усі { $count }, для яких нічого не знайдено:
   *[other] Усі { $count }, для яких нічого не знайдено:
}
files-going-this-new = Нове джерело
files-going-show-all = Показати всі { $count }
files-going-what = Джерело для файлу { $name }
files-going-this = Це
files-going-other = Інше…
files-going-new = Нове джерело…
files-going-later = Пізніше
files-going-certain = напевно
files-going-probable = імовірно
files-going-which = Запропоноване джерело
# $origin is where the description comes from: a service, or the file.
files-going-lookup = Нове джерело · звідки: { $origin }
files-going-nothing = Нічого не знайдено
files-going-chosen = Вибрано
files-going-made-here = Створено тут
files-going-none = Жодного з файлів не вдалося переглянути.
# The files the going-through did not reach, as when it was stopped: they keep no reference, and the bar offers them again.
files-going-not-reached = { $count ->
    [one] { $count } файл не переглянуто. Він залишається як є, на інший раз.
    [few] { $count } файли не переглянуто. Вони залишаються як є, на інший раз.
    [many] { $count } файлів не переглянуто. Вони залишаються як є, на інший раз.
   *[other] { $count } файлу не переглянуто. Вони залишаються як є, на інший раз.
}
files-going-counts = додати до джерел: { $assign }, пізніше: { $later }
files-going-done = { $count ->
    [0] Нема чого додавати
    [1] Додати { $count } файл до його джерела
    [one] Додати { $count } файл до їхніх джерел
    [few] Додати { $count } файли до їхніх джерел
    [many] Додати { $count } файлів до їхніх джерел
   *[other] Додати { $count } файлу до їхніх джерел
}
files-going-applying = Додавання файлів до їхніх джерел…
files-going-source = Файли
files-going-assigned = { $count ->
    [0] Жодного файлу не додано до джерела
    [1] { $count } файл додано до джерела
    [one] { $count } файл додано до джерел
    [few] { $count } файли додано до джерел
    [many] { $count } файлів додано до джерел
   *[other] { $count } файлу додано до джерел
}
files-going-made = { $count ->
    [one] { $count } нове джерело
    [few] { $count } нові джерела
    [many] { $count } нових джерел
   *[other] { $count } нового джерела
}
files-going-later-count = { $count } залишено на потім
files-going-undo = Скасувати дію
files-going-undone = { $count ->
    [0] Жодного файлу не повернуто
    [one] { $count } файл повернуто
    [few] { $count } файли повернуто
    [many] { $count } файлів повернуто
   *[other] { $count } файлу повернуто
}
files-going-undone-made = { $count ->
    [one] { $count } нове джерело вилучено
    [few] { $count } нові джерела вилучено
    [many] { $count } нових джерел вилучено
   *[other] { $count } нового джерела вилучено
}
# In the menu of the head of the files, while the last going-through can be undone.
files-undo-last = { $count ->
    [1] Скасувати дію: { $count } файл додано до джерела
    [one] Скасувати дію: { $count } файл додано до джерел
    [few] Скасувати дію: { $count } файли додано до джерел
    [many] Скасувати дію: { $count } файлів додано до джерел
   *[other] Скасувати дію: { $count } файлу додано до джерел
}

## Exporting.

files-export-folder-title = Виберіть теку, до якої експортувати
files-export-title = { $count ->
    [one] Експортувати { $count } файл
    [few] Експортувати { $count } файли
    [many] Експортувати { $count } файлів
   *[other] Експортувати { $count } файлу
}
files-export-all-what = Кожен файл записується до теки, яку ви виберете далі, під назвою свого джерела, «Автор Рік - Назва», або під власною, якщо джерела немає; ваші теки стають теками в ній.
files-export-folder-what = Файли теки записуються до тієї, яку ви виберете далі, під назвами своїх джерел або під власними, якщо джерел немає; теки під нею стають теками в ній.
files-export-files-what = { $count ->
    [one] { $count } файл записується до теки, яку ви виберете далі, під назвою свого джерела або під власною, якщо джерела немає.
    [few] { $count } файли записуються до теки, яку ви виберете далі, під назвами своїх джерел або під власними, якщо джерел немає.
    [many] { $count } файлів записуються до теки, яку ви виберете далі, під назвами своїх джерел або під власними, якщо джерел немає.
   *[other] { $count } файлу записуються до теки, яку ви виберете далі, під назвами своїх джерел або під власними, якщо джерел немає.
}
files-export-bib = Із файлом references.bib
files-export-bib-hint = Праці, яким належать файли; кожна називає свої файли там, де їх записано, тож Zotero або JabRef прочитає теку цілою.
files-export-go = Вибрати теку…
files-exporting = { $count ->
    [one] Експортування { $count } файлу…
    [few] Експортування { $count } файлів…
    [many] Експортування { $count } файлів…
   *[other] Експортування { $count } файлу…
}
files-exporting-progress = Експортування { $done } з { $count }: { $name }
files-exported = { $count ->
    [0] Жодного файлу не експортовано
    [one] Експортовано { $count } файл
    [few] Експортовано { $count } файли
    [many] Експортовано { $count } файлів
   *[other] Експортовано { $count } файлу
}
files-exported-folders = { $count ->
    [one] { $count } тека
    [few] { $count } теки
    [many] { $count } тек
   *[other] { $count } теки
}
files-exported-bib = із файлом references.bib
files-exported-stopped = зупинено, залишилося { $count }
files-exported-show = Показати
files-export-failed = Не вдалося експортувати файли
files-reveal-failed = Не вдалося показати теку
files-export = Експортувати…
files-export-chosen = { $count ->
    [one] Експортувати { $count } файл…
    [few] Експортувати ці { $count }…
    [many] Експортувати ці { $count }…
   *[other] Експортувати ці { $count }…
}
files-export-all = Експортувати всі файли…

## A file shown in a side of the window (2026-10-26).

files-show = Додати до вкладок документа…
files-open-elsewhere = Відкрити в іншій програмі

## The pane of a file in order (record 0161).

# Shows a PDF or an image on the side of the details.
files-view-file = Переглянути
files-rename = Перейменувати
# The tooltip of the file's name at the head of its pane.
files-rename-hint = Натисніть двічі або F2, щоб перейменувати
# Where a program was chosen for files of the type: "Open in GIMP".
files-open-in = Відкрити у програмі { $program }
files-open-with = Відкрити за допомогою…
# The title of the window in which the program is chosen as a file.
files-open-with-title = Відкрити «{ $name }» за допомогою
# What the window offers to choose, on macOS.
files-open-with-programs = Програми
# Where a program was chosen for the type: another, or the one the system has.
files-open-with-other = Інша програма…
files-open-with-system = Типова в системі

# One place for files: images are files of the library (ADR 0070).
files-add-images = Додати зображення…
# After images were taken in to stand in texts; $name is the first of them.
files-images-taken-in = { $count ->
    [1] «{ $name }» тепер серед файлів
    [one] { $count } зображення тепер серед файлів
    [few] { $count } зображення тепер серед файлів
    [many] { $count } зображень тепер серед файлів
   *[other] { $count } зображення тепер серед файлів
}

# One place for files, the view (ADR 0070).
files-view = Вигляд
files-as-list = Список
files-as-grid = Мініатюри
files-size-small = Малі
files-size-medium = Середні
files-size-large = Великі
files-include-subfolders = Разом із вкладеними теками
files-sort-kind = За типом
# Where a file is used, where it belongs to no reference: as an image in a text.
files-column-used = Де використано
files-used-figure = Зображення в документі «{ $project }»
files-used-figures = { $count ->
    [one] Зображення в { $count } документі
    [few] Зображення у { $count } документах
    [many] Зображення у { $count } документах
   *[other] Зображення у { $count } документа
}
files-used-font = Шрифт у документі «{ $project }»
files-used-fonts = { $count ->
    [one] Шрифт в { $count } документі
    [few] Шрифт у { $count } документах
    [many] Шрифт у { $count } документах
   *[other] Шрифт у { $count } документа
}
# The profile of a printing press, a file a printer sent, carried by documents that are exported for that press.
files-used-profile = Профіль друку в документі «{ $project }»
files-used-profiles = { $count ->
    [one] Профіль друку в { $count } документі
    [few] Профіль друку у { $count } документах
    [many] Профіль друку у { $count } документах
   *[other] Профіль друку у { $count } документа
}
files-used-nowhere = Ще ніде не використано
files-pixels-label = Роздільність
files-pixels = { $width } × { $height }
# Of an image, for those who cannot see it.
files-alt = Опис
files-preview-none = Файл цього типу не можна переглянути
# Before the name of the file a copy was made from, to stand in a text, by editing or to be smaller; the name is a link.
files-made-from = Зроблено з
# Said when a file that is an image in documents is to be removed.
files-remove-used = { $count ->
    [one] Це зображення в { $count } документі, і на його місці там нічого не буде.
    [few] Це зображення у { $count } документах, і на його місці там нічого не буде.
    [many] Це зображення у { $count } документах, і на його місці там нічого не буде.
   *[other] Це зображення у { $count } документа, і на його місці там нічого не буде.
}
# Said when a font that documents are set in is to be removed.
files-remove-used-font = { $count ->
    [one] Ним набрано { $count } документ, який виглядатиме інакше там, де шрифту не встановлено.
    [few] Ним набрано { $count } документи, які виглядатимуть інакше там, де шрифту не встановлено.
    [many] Ним набрано { $count } документів, які виглядатимуть інакше там, де шрифту не встановлено.
   *[other] Ним набрано { $count } документа, які виглядатимуть інакше там, де шрифту не встановлено.
}
# Said when the profile of a press is to be removed, which documents are exported for.
files-remove-used-profile = { $count ->
    [one] Це профіль друку, для якого експортується { $count } документ; без нього цього не зробити.
    [few] Це профіль друку, для якого експортуються { $count } документи; без нього цього не зробити.
    [many] Це профіль друку, для якого експортуються { $count } документів; без нього цього не зробити.
   *[other] Це профіль друку, для якого експортується { $count } документа; без нього цього не зробити.
}

# The same three, said where several files are to be removed.
files-remove-many-used = { $count ->
    [one] Серед них є зображення з { $count } документа, і на їхньому місці там нічого не буде.
    [few] Серед них є зображення з { $count } документів, і на їхньому місці там нічого не буде.
    [many] Серед них є зображення з { $count } документів, і на їхньому місці там нічого не буде.
   *[other] Серед них є зображення з { $count } документа, і на їхньому місці там нічого не буде.
}
files-remove-many-used-font = { $count ->
    [one] Одним зі шрифтів серед них набрано { $count } документ, який виглядатиме інакше там, де шрифту не встановлено.
    [few] Шрифтами серед них набрано { $count } документи, які виглядатимуть інакше там, де шрифтів не встановлено.
    [many] Шрифтами серед них набрано { $count } документів, які виглядатимуть інакше там, де шрифтів не встановлено.
   *[other] Шрифтами серед них набрано { $count } документа, які виглядатимуть інакше там, де шрифтів не встановлено.
}
files-remove-many-used-profile = { $count ->
    [one] Серед них є профіль друку, для якого експортується { $count } документ; без нього цього не зробити.
    [few] Серед них є профілі друку, для яких експортуються { $count } документи; без них цього не зробити.
    [many] Серед них є профілі друку, для яких експортуються { $count } документів; без них цього не зробити.
   *[other] Серед них є профілі друку, для яких експортується { $count } документа; без них цього не зробити.
}

# A simple image editor (docs/plans/a-simple-image-editor.md): the copies made from a file, as links.
files-copies = Копії, зроблені з нього

# Files by their references, named on request, and a menu of documents for the tabs.
files-tabs-no-project = Немає документа, до якого додати
files-added-to-tabs = Додано до вкладок документа «{ $project }»
files-already-in-tabs = Уже серед вкладок документа «{ $project }»
files-show-tabs = Показати
files-name-by-reference = Назвати за джерелом
files-name-by-references = Назвати за джерелами
files-named = { $count ->
    [one] { $count } файл названо за джерелом
    [few] { $count } файли названо за джерелами
    [many] { $count } файлів названо за джерелами
   *[other] { $count } файлу названо за джерелами
}
files-named-kept = { $count ->
    [one] { $count } файл без джерела зберіг свою назву
    [few] { $count } файли без джерела зберегли свої назви
    [many] { $count } файлів без джерела зберегли свої назви
   *[other] { $count } файлу без джерела зберегли свої назви
}
files-named-none = Файли вже були названі за джерелами

## A file of the store taken out of Glaukopis from wherever it is seen (2026-11-26).

# On the clipboard as a file, which a file manager or another program pastes; a picture as a picture too.
files-copy = Копіювати
files-copy-chosen = { $count ->
    [one] Копіювати { $count } файл
    [few] Копіювати ці { $count }
    [many] Копіювати ці { $count }
   *[other] Копіювати ці { $count }
}
# Of image snippets selected, their pictures.
files-copy-images = { $count ->
    [one] Копіювати { $count } зображення
    [few] Копіювати { $count } зображення
    [many] Копіювати { $count } зображень
   *[other] Копіювати { $count } зображення
}
files-copied = { $count ->
    [one] Скопійовано { $count } файл
    [few] Скопійовано { $count } файли
    [many] Скопійовано { $count } файлів
   *[other] Скопійовано { $count } файлу
}
files-copy-failed = Не вдалося скопіювати файл

## A PDF made smaller by its images (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 2).

# In the menu of a PDF; a dialog follows.
files-make-smaller = Зменшити…
files-smaller-title = Зменшити «{ $name }»
# Under the title of the dialog.
files-smaller-beside = Поруч створюється новий файл.
files-smaller-resolution = Роздільність (dpi)
# Of the resolution and of the colour: the images as they are.
files-smaller-as-it-is = Без змін
# How good the JPEG of each image is made.
files-smaller-quality = Якість
files-smaller-high = Висока
files-smaller-medium = Середня
files-smaller-low = Низька
files-smaller-colour = Колір
files-smaller-grey = Сірий
files-smaller-black-white = Чорно-білий
# What it will come to, found on a few of its images: the size now, and the size after.
files-smaller-about = Приблизно { $before } → { $after }
files-smaller-trying = Перевірка…
files-smaller-no-images = У ньому немає зображень.
files-smaller-none = Нічого не стало б меншим.
files-smaller-go = Зменшити
# In the line at the foot of the window, while it is made.
files-smaller-working = Зменшення «{ $name }»…
files-smaller-progress = Зменшення «{ $name }», зображення { $done } з { $count }
# The message when it is made: the size before, and the size after.
files-smaller-made = Зменшено: { $before } → { $after }
files-smaller-left = { $count ->
    [one] { $count } зображення залишено як було
    [few] { $count } зображення залишено як було
    [many] { $count } зображень залишено як було
   *[other] { $count } зображення залишено як було
}
files-smaller-nothing = У «{ $name }» нічого не вдалося зменшити
files-smaller-failed = Не вдалося зменшити «{ $name }»

## The reference of one file, and the services searched by title (record 0156).

files-find = Знайти його джерело…
files-find-title = Джерело для файлу «{ $name }»
files-find-finding = Пошук джерела…
files-find-read = Прочитано у файлі
files-find-read-title = Назва
files-find-read-people = Особи
files-find-read-year = Рік
files-find-read-number = Номер
files-find-read-nothing = У ньому нічого не вдалося прочитати.
files-find-proposals = Пропозиції
files-find-words = Шукати
files-find-search = Пошук
files-find-stop = Зупинити
files-find-this = Це
files-find-other = Інше джерело…
files-find-new = Нове джерело
files-find-given = Додано до джерела { $reference }
files-find-failed = Не вдалося знайти джерело
files-find-give-failed = Не вдалося додати файл до джерела
files-proposed-searched = Нове джерело · { $source }, за назвою
files-proposed-words = Нове джерело · { $source }, за словами пошуку
files-proposed-sent = Шукалося: { $words }
files-going-search-titles = Шукати за назвою, якщо номера не знайдено
files-going-searching = Пошук за назвою…

## A copy of a PDF without what is chosen (record 0157; stage 2 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# In the menu of a PDF, beside Make smaller… (Unclutter file, record 0169); a window follows that lists what the file holds besides its pages.
files-unclutter = Прибрати зайве з файлу…
# The same, for several PDFs at once.
files-unclutter-many = Прибрати зайве з файлів…
files-without-title = Копія «{ $name }» без…
# Under the title of the window.
files-without-beside = Поруч створюється новий файл.
files-without-reading = Читання…
files-without-nothing = У ньому немає нічого, що можна вилучити.
# The kinds of things a PDF holds besides its pages, each with a box.
files-without-kind-comments = Коментарі й позначки
files-without-kind-repeated = Повторювані зображення
files-without-kind-links = Гіперпосилання
files-without-kind-bookmarks = Закладки
files-without-kind-attached = Вкладені файли
files-without-kind-forms = Форми
files-without-kind-scripts = Скрипти
files-without-kind-thumbnails = Мініатюри
files-without-kind-about = Метадані
files-without-kind-programs = Дані програм
files-without-kind-unseen = Прихований текстовий шар
# How many of each kind there are.
files-without-count-comments = { $count ->
    [one] { $count } коментар
    [few] { $count } коментарі
    [many] { $count } коментарів
   *[other] { $count } коментаря
}
files-without-count-links = { $count ->
    [one] { $count } гіперпосилання
    [few] { $count } гіперпосилання
    [many] { $count } гіперпосилань
   *[other] { $count } гіперпосилання
}
files-without-count-bookmarks = { $count ->
    [one] { $count } закладка
    [few] { $count } закладки
    [many] { $count } закладок
   *[other] { $count } закладки
}
files-without-count-attached = { $count ->
    [one] { $count } файл
    [few] { $count } файли
    [many] { $count } файлів
   *[other] { $count } файлу
}
files-without-count-forms = { $count ->
    [one] { $count } поле
    [few] { $count } поля
    [many] { $count } полів
   *[other] { $count } поля
}
files-without-count-scripts = { $count ->
    [one] { $count } скрипт
    [few] { $count } скрипти
    [many] { $count } скриптів
   *[other] { $count } скрипту
}
files-without-count-thumbnails = { $count ->
    [one] на { $count } сторінці
    [few] на { $count } сторінках
    [many] на { $count } сторінках
   *[other] на { $count } сторінки
}
files-without-count-programs = { $count ->
    [one] в { $count } місці
    [few] у { $count } місцях
    [many] у { $count } місцях
   *[other] у { $count } місця
}
files-without-count-unseen = { $count ->
    [one] на { $count } сторінці
    [few] на { $count } сторінках
    [many] на { $count } сторінках
   *[other] на { $count } сторінки
}
# Of a picture repeated: on how many pages it is drawn.
files-without-on-pages = { $count ->
    [one] на { $count } сторінці
    [few] на { $count } сторінках
    [many] на { $count } сторінках
   *[other] на { $count } сторінки
}
# What stands for a picture repeated: its size in pixels.
files-without-picture-alt = Зображення { $width } × { $height }
files-without-signed = PDF підписано; копія без підпису.
files-without-filled = Заповнені значення вилучаються разом із формами.
# What the copy comes to: the size now, and the size after.
files-without-comes-to = Приблизно { $before } → { $after }
files-without-go = Створити копію
# In the line at the foot of the window, while it is made.
files-without-working = Створення копії «{ $name }»…
files-without-progress = Створення копії «{ $name }», сторінка { $done } з { $count }
# The message when it is made: the size before, and the size after.
files-without-made = Копію створено: { $before } → { $after }
files-without-failed = Не вдалося створити копію «{ $name }»

## Many PDFs made smaller or copied together (record 0158; stage 4 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# Under the title of both windows for many.
files-many-beside = Кожен новий файл створюється поруч зі своїм PDF. Жодного не вилучається.
files-many-stop = Зупинити
# Said where the estimates or the reading were stopped before the end.
files-many-stopped = Зупинено після { $done } з { $count }
# A fold of the list: the files that could not be read.
files-many-failed = { $count ->
    [one] { $count } файл не вдалося прочитати
    [few] { $count } файли не вдалося прочитати
    [many] { $count } файлів не вдалося прочитати
   *[other] { $count } файлу не вдалося прочитати
}
# After Undo: the files made of many removed again.
files-many-undone = { $count ->
    [one] Вилучено { $count } створений файл
    [few] Вилучено { $count } створені файли
    [many] Вилучено { $count } створених файлів
   *[other] Вилучено { $count } створеного файлу
}
files-many-undo-failed = Не вдалося вилучити створені файли
files-smaller-many-title = { $count ->
    [one] Зменшити { $count } файл PDF
    [few] Зменшити { $count } файли PDF
    [many] Зменшити { $count } файлів PDF
   *[other] Зменшити { $count } файлу PDF
}
# While what each comes to is found, one file after another.
files-smaller-many-trying = Перевірка { $done } з { $count }: { $name }
# What one file comes to: its size now, and about what it will be.
files-smaller-many-row = { $before } → приблизно { $after }
files-smaller-many-no-images = Без зображень
files-smaller-many-not-tried = Не перевірено
# A fold of the list: the files that would be less than a tenth smaller.
files-smaller-many-little = { $count ->
    [one] { $count } файл, що майже не зменшиться
    [few] { $count } файли, що майже не зменшаться
    [many] { $count } файлів, що майже не зменшаться
   *[other] { $count } файлу, що майже не зменшаться
}
# Under the list: the files ticked, what they are together, and about what they come to.
files-smaller-many-sum = { $count ->
    [one] { $count } файл, { $before } → приблизно { $after }
    [few] { $count } файли, { $before } → приблизно { $after }
    [many] { $count } файлів, { $before } → приблизно { $after }
   *[other] { $count } файлу, { $before } → приблизно { $after }
}
files-smaller-many-go = Зменшити ({ $count })
files-smaller-many-unread = Не вдалося зʼясувати, якими стануть файли
# In the line at the foot of the window, while they are made.
files-smaller-many-working = { $count ->
    [one] Зменшення { $count } файлу PDF…
    [few] Зменшення { $count } файлів PDF…
    [many] Зменшення { $count } файлів PDF…
   *[other] Зменшення { $count } файлу PDF…
}
files-smaller-many-progress = Зменшення, { $done } з { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-smaller-many-made = { $count ->
    [one] Зменшено { $count } файл: { $before } → { $after }
    [few] Зменшено { $count } файли: { $before } → { $after }
    [many] Зменшено { $count } файлів: { $before } → { $after }
   *[other] Зменшено { $count } файлу: { $before } → { $after }
}
files-smaller-many-left = { $count ->
    [one] { $count } не став меншим, і нового файлу для нього немає
    [few] { $count } не стали меншими, і нових файлів для них немає
    [many] { $count } не стали меншими, і нових файлів для них немає
   *[other] { $count } не стали меншими, і нових файлів для них немає
}
files-smaller-many-not-made = { $count ->
    [one] { $count } не вдалося зменшити
    [few] { $count } не вдалося зменшити
    [many] { $count } не вдалося зменшити
   *[other] { $count } не вдалося зменшити
}
files-smaller-many-nothing = Нічого не вдалося зменшити
files-smaller-many-failed = Не вдалося зменшити файли
files-without-many-title = { $count ->
    [one] Копія { $count } файлу PDF без…
    [few] Копії { $count } файлів PDF без…
    [many] Копії { $count } файлів PDF без…
   *[other] Копії { $count } файлу PDF без…
}
# While what each file holds is read, one file after another.
files-without-many-reading = Читання { $done } з { $count }: { $name }
# After how many of a kind there are, over many files: in how many files.
files-without-in-files = { $count ->
    [one] в { $count } файлі
    [few] у { $count } файлах
    [many] у { $count } файлах
   *[other] у { $count } файлу
}
# Under the pictures repeated, where more files have them than are shown.
files-without-many-more = { $count ->
    [one] ще { $count } файл
    [few] ще { $count } файли
    [many] ще { $count } файлів
   *[other] ще { $count } файлу
}
files-without-many-signed = { $count ->
    [one] { $count } файл підписано; його копія без підпису.
    [few] { $count } файли підписано; їхні копії без підпису.
    [many] { $count } файлів підписано; їхні копії без підпису.
   *[other] { $count } файлу підписано; їхні копії без підпису.
}
files-without-many-filled = { $count ->
    [one] Заповнене зникає разом із формою, в { $count } файлі.
    [few] Заповнене зникає разом із формою, у { $count } файлах.
    [many] Заповнене зникає разом із формою, у { $count } файлах.
   *[other] Заповнене зникає разом із формою, у { $count } файлу.
}
# What the copies come to: how many files hold something chosen, their sizes now, and about what they will be.
files-without-many-comes-to = { $count ->
    [one] { $count } файл, { $before } → приблизно { $after }
    [few] { $count } файли, { $before } → приблизно { $after }
    [many] { $count } файлів, { $before } → приблизно { $after }
   *[other] { $count } файлу, { $before } → приблизно { $after }
}
files-without-many-go = Створити копії ({ $count })
files-without-many-unread = Не вдалося прочитати, що містять файли
# In the line at the foot of the window, while they are made.
files-without-many-working = { $count ->
    [one] Створення { $count } копії…
    [few] Створення { $count } копій…
    [many] Створення { $count } копій…
   *[other] Створення { $count } копії…
}
files-without-many-progress = Створення копії, { $done } з { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-without-many-made = { $count ->
    [one] Створено { $count } копію: { $before } → { $after }
    [few] Створено { $count } копії: { $before } → { $after }
    [many] Створено { $count } копій: { $before } → { $after }
   *[other] Створено { $count } копії: { $before } → { $after }
}
files-without-many-not-made = { $count ->
    [one] { $count } копію не вдалося створити
    [few] { $count } копії не вдалося створити
    [many] { $count } копій не вдалося створити
   *[other] { $count } копії не вдалося створити
}
files-without-many-nothing = Жодної копії не вдалося створити
files-without-many-failed = Не вдалося створити копії

# The columns of the list of files (record 0168): the headings, the menu that chooses them, and the sort by folder.
files-column-folder = Тека
files-column-name = Назва файлу
files-column-size = Розмір
files-column-reference = Джерело
files-column-added = Дата додавання
files-column-kind = Тип
files-columns = Стовпці
files-sort-folder = За текою

# Unclutter file (record 0169): a kind unfolded lists what it holds, thing by thing, and a thing on a page shows the page.
files-thing-show = Показати складники
files-thing-hide = Сховати складники
files-thing-show-page = Показати на сторінці
files-thing-page = Сторінка { $page }
files-thing-more = { $count ->
    [one] і ще { $count }
    [few] і ще { $count }
    [many] і ще { $count }
   *[other] і ще { $count }
}
files-thing-none = Нічого з цього не вдалося прочитати.
files-thing-untitled = Без назви
files-thing-empty = Порожньо
# The kinds of comments and markings.
files-thing-note = Нотатка
files-thing-highlight = Підсвічування
files-thing-underline = Підкреслення
files-thing-struckOut = Закреслення
files-thing-text = Текст на сторінці
files-thing-line = Лінія
files-thing-shape = Фігура
files-thing-drawing = Малюнок
files-thing-stamp = Штамп
files-thing-marking = Позначка
# Where a link leads.
files-thing-to-page = До сторінки { $page }
files-thing-to-named = До «{ $name }» у файлі
files-thing-to-file = До файлу { $name }
files-thing-to-nowhere = Невідома ціль
# Where a script runs.
files-thing-runs-opening = Коли файл відкривається
files-thing-runs-name = За назвою «{ $name }»
files-thing-runs-field = Біля поля «{ $name }»
files-thing-runs-page = Коли сторінка { $page } відкривається або закривається
files-thing-runs-marking = Біля позначки на сторінці { $page }
files-thing-runs-document = Коли файл закривають, зберігають або друкують
files-thing-runs-other = Деінде у файлі
