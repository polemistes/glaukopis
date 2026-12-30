# The fields by which the settings of the pages are said, in the panel beside
# them: a colour, a font, a length, which sides a border has. What each setting
# is called is in adjust.ftl. Few words, and those of a typographer.
# See locales/README.md.

## What can be less and more: a small minus and a plus beside it.

# The buttons, told to those who cannot see them; $of is what is made less: "Size, less".
dials-less = { $of }, меньше
dials-more = { $of }, больше
dials-percent = { $percent } %
# The direction of a shading.
dials-degrees = { $degrees }°

## The names by which a document has its colours and its fonts. They stand where
## one is chosen, and before what each of them is.

# The colour or the font of the running text.
dials-name-text = Текст
dials-name-heading = Заголовки
# The font of what is written by programmers.
dials-name-code = Код
dials-name-formula = Формулы
# The colour that stands out from that of the text.
dials-name-accent = Акцент
# A light colour, for what stands behind words.
dials-name-pale = Бледный
# Nearly black, for the words of a magazine.
dials-name-ink = Тёмный
# The colour of what is said beside the text, as a caption and a date.
dials-name-soft = Второстепенный текст
dials-name-grey = Серый
dials-name-white = Белый
# The colour of the whole of a cover.
dials-name-ground = Фон
# Colours that are seen through, over an image and behind words: a dark one, and a light.
dials-name-shade = Тёмная вуаль
dials-name-veil = Светлая вуаль
# The font without serifs, and that of a title.
dials-name-sans = Без засечек
dials-name-title = Название
# A field in which the writer gives a colour, a font or a level of the document a name.
dials-name = Название
# A small button at the end of a line: what stands on it is taken out of the list.
dials-remove = Убрать «{ $name }»

## A colour. The plain ones are named in ui.ftl.

dials-white = Белый
# Before a field with the number of a colour, "#3f7174".
dials-colour-number = Hex
# Opens the chooser of colours of the computer.
dials-colour-other = Другой цвет…
# Four small fields, C, M, Y and K: the colour as it is mixed of printing inks, in per cent. Told to those who cannot see them.
dials-inks = Краски
dials-ink-cyan = Голубая
dials-ink-magenta = Пурпурная
dials-ink-yellow = Жёлтая
dials-ink-black = Чёрная
# How much the colour covers of what is behind it, in per cent.
dials-shows = Непрозрачность
dials-colour-add = Добавить цвет
# A special ink: an ink of its own that the printer mixes, such as a Pantone colour or gold, written by its name as the printer has it ("PANTONE 185 C"). Elsewhere it is shown as the colour chosen above it.
dials-special = Плашечный цвет
# In the field of the name of a special ink, where the colour is none.
dials-special-none = Нет
# How much of the special ink is laid, in per cent: less looks lighter.
dials-special-amount = Количество
# How the colour is printed where it meets what is under it. Three to choose from:
dials-printed = Наложение
dials-printed-usual = Как обычно
# printed on top of what is under it, so that both are seen where they meet;
dials-printed-over = Наложением
# or what is under it is left unprinted where it stands.
dials-printed-out = Вывороткой
# Told when the pointer rests on "Overprint".
dials-printed-about = Наложением: поверх того, что под ним, так что там, где они встречаются, видно и то и другое. Вывороткой: то, что под ним, в этом месте не печатается. Как обычно: чёрное печатается наложением, а всё остальное — вывороткой.
# Three to choose from: a colour alone, a shading that goes straight from one colour to another,
dials-shade-none = Один цвет
dials-shade-linear = Линейный
# and one that goes from the middle outwards.
dials-shade-round = Радиальный
# A ground may be an image too, which is asked for as this is chosen.
dials-image = Изображение…
# One whose file has no name.
dials-image-unnamed = Изображение
# How it fits what it is behind: it fills that and is cut, or all of it is seen.
dials-image-fit = Подгонка
dials-image-fill = Заполнить
dials-image-whole = Изображение целиком
# The colours of a shading, in a row.
dials-shade-colours = Цвета градиента
dials-shade-add = Добавить цвет в градиент
dials-shade-remove = Убрать цвет из градиента
# Which way a shading goes, in degrees.
dials-shade-angle = Направление
# Where in a shading one of its colours stands, in per cent of the way.
dials-shade-place = Положение
# The colours of a shading are as far from each other as each other.
dials-shade-place-none = Равномерно

## A font.

# A field in which a part of the name of a font is written.
dials-font-find = Найти шрифт
dials-font-not-found = Такого шрифта нет
dials-font-add = Добавить шрифт
dials-font-add-script = Добавить шрифт для письменности
dials-font-gone = Этого шрифта нет на этом компьютере
# The same, with the font $font that the pages have in its place.
dials-font-instead = Этого шрифта нет на этом компьютере: вместо него { $font }
# The headings of the list of fonts: those that come with the program, those whose files the document carries, and the others.
dials-fonts-glaukopis = Glaukopis
dials-fonts-document = Этот документ
dials-fonts-computer = Этот компьютер

# How heavy the letters of a font are, from the lightest.
dials-weight-100 = Тонкий
dials-weight-200 = Сверхсветлый
dials-weight-300 = Светлый
dials-weight-400 = Обычный
dials-weight-500 = Средний
dials-weight-600 = Полужирный
dials-weight-700 = Жирный
dials-weight-800 = Сверхжирный
dials-weight-900 = Чёрный

## The other forms that a font has of its letters, each with a box to tick.

dials-forms-none = В этом шрифте нет других форм
# A set of forms that the font has no name for, by its number.
dials-form-set = Набор { $number }
# Another form of one letter, or of a few, that the font has no name for.
dials-form-letter = Вариант буквы { $number }
dials-form-swsh = Росчерки
# Swashes where the letters beside have room for them.
dials-form-cswh = Контекстные росчерки
dials-form-salt = Альтернативные буквы
# Capitals drawn for titles in large sizes.
dials-form-titl = Титульные прописные
# As the long s.
dials-form-hist = Исторические буквы
# So that nought is not taken for the letter O.
dials-form-zero = Перечёркнутый нуль
dials-form-frac = Дроби
# With the line between the numbers level, and not slanted.
dials-form-afrc = Дроби с горизонтальной чертой
# The raised letters of 1st and 2nd.
dials-form-ordn = Порядковые числительные
dials-form-sups = Надстрочные
dials-form-subs = Подстрочные
# The lowered figures of H2O.
dials-form-sinf = Научные индексы
# Hyphens, brackets and the like that are as high as capitals.
dials-form-case = Знаки по высоте прописных
dials-form-cpsp = Больше места между прописными
dials-form-c2sc = Прописные капителью
# Smaller than small capitals.
dials-form-pcap = Малая капитель
dials-form-c2pc = Прописные малой капителью
# Letters of one height, capitals and small letters mixed.
dials-form-unic = Единый рост букв
dials-form-ornm = Орнаменты
# Letters and figures in circles and the like.
dials-form-nalt = Буквы и цифры в кругах

## Which lines there are.

# The sides of a border. The last two are where a line of text begins and where it ends.
dials-side-top = Сверху
dials-side-bottom = Снизу
dials-side-start = Слева
dials-side-end = Справа
# The lines of a table: at its top,
dials-line-top = Сверху
# under the rows at its head,
dials-line-head = Под заголовком
# at its foot,
dials-line-foot = Снизу
# between its rows, and between its columns,
dials-line-rows = Строки
dials-line-columns = Столбцы
# and at its left and right side.
dials-line-sides = По бокам

# What a line looks like.
dials-dash-whole = Сплошная
dials-dash-dashed = Штриховая
dials-dash-dotted = Точечная
# A line with strokes and gaps of other lengths than those offered.
dials-dash-own = Своя
# Before a field with how long the strokes of a line are and the gaps between them, in points: "3 2".
dials-dash-lengths = Рисунок штрихов

## Tabs: places in a line, at a distance from its start, that the tab key goes to.

dials-tab = Табуляция
dials-tab-add = Добавить позицию табуляции
dials-tab-remove = Убрать позицию табуляции
# How far from the start of the line a tab is.
dials-tab-at = Положение
# In place of a length: the tab is where the line ends.
dials-tab-end = Конец строки
dials-tab-align = Выравнивание
# What follows begins at the tab, has its middle there, or ends there.
dials-tab-start = Слева
dials-tab-middle = По центру
dials-tab-align-end = Справа
# Before a small field: what fills the way to the tab, as the dots in a table of contents.
dials-tab-fill = Заполнитель
# A box to tick: the tab takes no heed of the indent at the end of the lines, and may stand past it.
dials-tab-past = Не учитывать отступ справа

## A sign before a paragraph, or how something is numbered: "•", "1.", "Chapter I".

# Before a field in which any is written.
dials-sign-own = Свой

## The columns of a page, as parts of each other.

dials-column = Колонка { $number }
dials-widths-alike = Одинаковая ширина

## What a box or an image is cut to.

dials-shape-square = Прямоугольник
dials-shape-round = Эллипс
dials-shape-diamond = Ромб
dials-shape-triangle = Треугольник
dials-shape-slant-start = Скошенный слева
dials-shape-slant-end = Скошенный справа
# It goes through points of its own.
dials-shape-own = Своя форма

## Which designs the pages have, one after another.

dials-page = Страница { $number }
# The last in the list, for the page of this number and all that follow.
dials-pages-from = Со страницы { $number }
# A page that comes after all that repeat, whatever number it gets.
dials-page-after = После них
dials-page-add = Добавить страницу
