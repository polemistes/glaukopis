# The fields by which the settings of the pages are said, in the panel beside
# them: a colour, a font, a length, which sides a border has. What each setting
# is called is in adjust.ftl. Few words, and those of a typographer.
# See locales/README.md.

## What can be less and more: a small minus and a plus beside it.

# The buttons, told to those who cannot see them; $of is what is made less: "Size, less".
dials-less = { $of }, менше
dials-more = { $of }, більше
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
dials-name-formula = Формули
# The colour that stands out from that of the text.
dials-name-accent = Акцент
# A light colour, for what stands behind words.
dials-name-pale = Блідий
# Nearly black, for the words of a magazine.
dials-name-ink = Темний
# The colour of what is said beside the text, as a caption and a date.
dials-name-soft = Другорядний текст
dials-name-grey = Сірий
dials-name-white = Білий
# The colour of the whole of a cover.
dials-name-ground = Тло
# Colours that are seen through, over an image and behind words: a dark one, and a light.
dials-name-shade = Темна накладка
dials-name-veil = Світла накладка
# The font without serifs, and that of a title.
dials-name-sans = Без засічок
dials-name-title = Назва документа
# A field in which the writer gives a colour, a font or a level of the document a name.
dials-name = Назва
# A small button at the end of a line: what stands on it is taken out of the list.
dials-remove = Вилучити: { $name }

## A colour. The plain ones are named in ui.ftl.

dials-white = Білий
# Before a field with the number of a colour, "#3f7174".
dials-colour-number = Hex
# Opens the chooser of colours of the computer.
dials-colour-other = Інший колір…
# Four small fields, C, M, Y and K: the colour as it is mixed of printing inks, in per cent. Told to those who cannot see them.
dials-inks = Фарби
dials-ink-cyan = Блакитна
dials-ink-magenta = Пурпурна
dials-ink-yellow = Жовта
dials-ink-black = Чорна
# How much the colour covers of what is behind it, in per cent.
dials-shows = Непрозорість
dials-colour-add = Додати колір
# A special ink: an ink of its own that the printer mixes, such as a Pantone colour or gold, written by its name as the printer has it ("PANTONE 185 C"). Elsewhere it is shown as the colour chosen above it.
dials-special = Плашкова фарба
# In the field of the name of a special ink, where the colour is none.
dials-special-none = Немає
# How much of the special ink is laid, in per cent: less looks lighter.
dials-special-amount = Кількість
# How the colour is printed where it meets what is under it. Three to choose from:
dials-printed = Накладання фарб
dials-printed-usual = Як звичайно
# printed on top of what is under it, so that both are seen where they meet;
dials-printed-over = Друк поверх
# or what is under it is left unprinted where it stands.
dials-printed-out = Виворітка
# Told when the pointer rests on "Overprint".
dials-printed-about = Друк поверх: поверх того, що під ним, тож там, де вони сходяться, видно обидва. Виворітка: те, що під ним, на цьому місці не друкується. Звичайно чорне друкується поверх, а для всього іншого діє виворітка.
# Three to choose from: a colour alone, a shading that goes straight from one colour to another,
dials-shade-none = Один колір
dials-shade-linear = Лінійний
# and one that goes from the middle outwards.
dials-shade-round = Радіальний
# A ground may be an image too, which is asked for as this is chosen.
dials-image = Зображення…
# One whose file has no name.
dials-image-unnamed = Зображення
# How it fits what it is behind: it fills that and is cut, or all of it is seen.
dials-image-fit = Припасування
dials-image-fill = Заповнити
dials-image-whole = Усе зображення
# The colours of a shading, in a row.
dials-shade-colours = Кольори градієнта
dials-shade-add = Додати колір до градієнта
dials-shade-remove = Вилучити колір із градієнта
# Which way a shading goes, in degrees.
dials-shade-angle = Напрямок
# Where in a shading one of its colours stands, in per cent of the way.
dials-shade-place = Розташування
# The colours of a shading are as far from each other as each other.
dials-shade-place-none = Рівномірно

## A font.

# A field in which a part of the name of a font is written.
dials-font-find = Знайти шрифт
dials-font-not-found = Такого шрифту немає
dials-font-add = Додати шрифт
dials-font-add-script = Додати шрифт для іншого письма
dials-font-gone = Шрифту немає на цьому компʼютері
# The same, with the font $font that the pages have in its place.
dials-font-instead = Шрифту немає на цьому компʼютері: замість нього використано { $font }
# The headings of the list of fonts: those that come with the program, those whose files the document carries, and the others.
dials-fonts-glaukopis = Glaukopis
dials-fonts-document = Цей документ
dials-fonts-computer = Цей компʼютер

# How heavy the letters of a font are, from the lightest.
dials-weight-100 = Тонкий
dials-weight-200 = Надсвітлий
dials-weight-300 = Світлий
dials-weight-400 = Звичайний
dials-weight-500 = Середній
dials-weight-600 = Напівжирний
dials-weight-700 = Жирний
dials-weight-800 = Наджирний
dials-weight-900 = Чорний

## The other forms that a font has of its letters, each with a box to tick.

dials-forms-none = Цей шрифт не має інших форм
# A set of forms that the font has no name for, by its number.
dials-form-set = Набір { $number }
# Another form of one letter, or of a few, that the font has no name for.
dials-form-letter = Варіант літери { $number }
dials-form-swsh = Розчерки
# Swashes where the letters beside have room for them.
dials-form-cswh = Контекстні розчерки
dials-form-salt = Альтернативні літери
# Capitals drawn for titles in large sizes.
dials-form-titl = Титульні великі літери
# As the long s.
dials-form-hist = Історичні літери
# So that nought is not taken for the letter O.
dials-form-zero = Перекреслений нуль
dials-form-frac = Дроби
# With the line between the numbers level, and not slanted.
dials-form-afrc = Дроби з прямою рискою
# The raised letters of 1st and 2nd.
dials-form-ordn = Порядкові закінчення
dials-form-sups = Верхній індекс
dials-form-subs = Нижній індекс
# The lowered figures of H2O.
dials-form-sinf = Наукові нижні індекси
# Hyphens, brackets and the like that are as high as capitals.
dials-form-case = Розділові знаки для великих літер
dials-form-cpsp = Більша відстань між великими літерами
dials-form-c2sc = Великі літери як капітель
# Smaller than small capitals.
dials-form-pcap = Мала капітель
dials-form-c2pc = Великі літери як мала капітель
# Letters of one height, capitals and small letters mixed.
dials-form-unic = Однорегістрові літери
dials-form-ornm = Орнаменти
# Letters and figures in circles and the like.
dials-form-nalt = Літери й цифри в обрамленні

## Which lines there are.

# The sides of a border. The last two are where a line of text begins and where it ends.
dials-side-top = Угорі
dials-side-bottom = Унизу
dials-side-start = Ліворуч
dials-side-end = Праворуч
# The lines of a table: at its top,
dials-line-top = Угорі
# under the rows at its head,
dials-line-head = Під заголовком
# at its foot,
dials-line-foot = Унизу
# between its rows, and between its columns,
dials-line-rows = Рядки
dials-line-columns = Стовпці
# and at its left and right side.
dials-line-sides = Боки

# What a line looks like.
dials-dash-whole = Суцільна
dials-dash-dashed = Штрихова
dials-dash-dotted = Пунктирна
# A line with strokes and gaps of other lengths than those offered.
dials-dash-own = Власна
# Before a field with how long the strokes of a line are and the gaps between them, in points: "3 2".
dials-dash-lengths = Штрихи й проміжки

## Tabs: places in a line, at a distance from its start, that the tab key goes to.

dials-tab = Табуляція
dials-tab-add = Додати табуляцію
dials-tab-remove = Вилучити табуляцію
# How far from the start of the line a tab is.
dials-tab-at = Розташування
# In place of a length: the tab is where the line ends.
dials-tab-end = Кінець рядка
dials-tab-align = Вирівнювання
# What follows begins at the tab, has its middle there, or ends there.
dials-tab-start = Ліворуч
dials-tab-middle = По центру
dials-tab-align-end = Праворуч
# Before a small field: what fills the way to the tab, as the dots in a table of contents.
dials-tab-fill = Заповнювач
# A box to tick: the tab takes no heed of the indent at the end of the lines, and may stand past it.
dials-tab-past = Не зважати на правий відступ

## A sign before a paragraph, or how something is numbered: "•", "1.", "Chapter I".

# Before a field in which any is written.
dials-sign-own = Власний

## The columns of a page, as parts of each other.

dials-column = Колонка { $number }
dials-widths-alike = Однакова ширина

## What a box or an image is cut to.

dials-shape-square = Прямокутник
dials-shape-round = Еліпс
dials-shape-diamond = Ромб
dials-shape-triangle = Трикутник
dials-shape-slant-start = Скошений ліворуч
dials-shape-slant-end = Скошений праворуч
# It goes through points of its own.
dials-shape-own = Власна форма

## Which designs the pages have, one after another.

dials-page = Сторінка { $number }
# The last in the list, for the page of this number and all that follow.
dials-pages-from = Від сторінки { $number }
# A page that comes after all that repeat, whatever number it gets.
dials-page-after = Після них
dials-page-add = Додати сторінку
