# The few choices a document type names for itself, offered beside its page
# where a type is chosen on the pages (the plan of the typesetting, step 22):
# type-choice-<choice> is what is chosen, type-choice-<choice>-<option> each
# thing it can be. Which a type has is in its file, resources/templates/.

# What a new choice and a new option are called until the writer calls them something.
choice-unnamed = Вибір { $number }
choice-option-unnamed = Варіант { $number }

## The choices of a document, in the panel beside the pages.

choice-new = Новий вибір
choice-option-new = Новий варіант
choice-delete = Видалити вибір
choice-name = Назва
# The pencil at a choice, and at an option of one, which begins to change it.
choice-edit = Змінити: { $name }
choice-remove = Видалити: { $name }
# Over the pages while an option is changed, beside Done.
choice-changed = { $choice }: { $option }

## The choices of the types that come with Glaukopis.

type-choice-page = Розмір сторінки
type-choice-page-125x195mm = 125 × 195 мм
type-choice-page-129x198mm = 129 × 198 мм
# Inches.
type-choice-page-5x8in = 5 × 8 дюймів
type-choice-page-6x9in = 6 × 9 дюймів
type-choice-page-180x240mm = 180 × 240 мм
type-choice-page-a4 = A4
type-choice-page-letter = Letter (США)

type-choice-font = Шрифт
# The names of fonts, which are not translated.
type-choice-font-libertinus-serif = Libertinus Serif
type-choice-font-literata = Literata
type-choice-font-liberation-serif = Liberation Serif
type-choice-font-liberation-sans = Liberation Sans
type-choice-font-courier-prime = Courier Prime
type-choice-font-inter = Inter

# Where a chapter begins: right after the one before it, on the next page, or
# on the next page at the right of the spine, which can leave one empty.
type-choice-begins = Розділи починаються
type-choice-begins-same = На тій самій сторінці
type-choice-begins-next = З нової сторінки
type-choice-begins-right = З правої сторінки

type-choice-numbers = Номери сторінок
type-choice-numbers-foot = Унизу
type-choice-numbers-top = Угорі
type-choice-numbers-none = Немає

# What stands at the top of every page but the first of a chapter.
type-choice-head = Верхній колонтитул
type-choice-head-none = Немає
type-choice-head-title = Назва документа
type-choice-head-chapter = Назва розділу
# The chapter on pages at the left, and the section on those at the right.
type-choice-head-chapter-section = Розділ і підрозділ

# The choices of the types of poems, plays and screenplays (step 23).
type-choice-page-138x216mm = 138 × 216 мм
# Where each poem of a collection begins: at the top of a page of its own, or
# right after the one before it.
type-choice-poems-begin = Вірші починаються
type-choice-poems-begin-next = З нової сторінки
type-choice-poems-begin-same = На тій самій сторінці
# Where the name of who speaks stands in a play: on the line where the speech
# begins, or on a line of its own over it.
type-choice-speakers = Імена мовців
type-choice-speakers-before = Перед реплікою
type-choice-speakers-over = Над реплікою
# How the headings of the scenes of a screenplay are set: INT. KITCHEN - NIGHT.
type-choice-scenes = Заголовки сцен
type-choice-scenes-plain = Звичайні
type-choice-scenes-bold = Жирні

# Handed in or sent: the paper, the thesis, the report and the letter.
# Whether the headings of a paper have numbers, 1, 1.1, or not.
type-choice-headings = Заголовки
type-choice-headings-plain = Без номерів
type-choice-headings-numbered = З номерами
# Whether a thesis is printed on one side of each sheet, or on both, with
# pages that face each other.
type-choice-sides = Друк
type-choice-sides-one = З одного боку
type-choice-sides-two = З обох боків
# Where the sections of a report, of a manuscript or of a short story begin.
type-choice-sections = Підрозділи починаються
type-choice-sections-same = На тій самій сторінці
type-choice-sections-next = З нової сторінки
# The colour of the headings of a report.
type-choice-colour = Колір заголовків
type-choice-colour-blue = Синій
type-choice-colour-green = Зелений
type-choice-colour-red = Червоний
type-choice-colour-black = Чорний
# Families of fonts, a serif for the text and a sans serif for the headings: not translated.
type-choice-font-libertinus = Libertinus
type-choice-font-liberation = Liberation

## Books: Non-fiction and Academic book.

type-choice-page-156x234mm = 156 × 234 мм
type-choice-page-135x215mm = 135 × 215 мм
type-choice-page-170x240mm = 170 × 240 мм
# The title of the book on pages at the left, and the name of the chapter on those at the right.
type-choice-head-title-chapter = Назва книжки й розділ

## Laid page by page: the presentation and the book cover.

# The shape of the pages of a presentation, as wide as they are high: that of most screens, and an older one.
type-choice-page-16x9 = 16 : 9
type-choice-page-4x3 = 4 : 3
type-choice-font-libertinus-sans = Libertinus Sans
# The colour of the pages, behind all that is on them.
type-choice-ground = Тло
type-choice-ground-light = Світле
type-choice-ground-dark = Темне
type-choice-ground-blue = Синє
type-choice-ground-green = Зелене
type-choice-ground-red = Червоне
type-choice-ground-black = Чорне
type-choice-ground-white = Біле
# Which way the title and the author on the spine of a book are read: from the
# top down, or from the foot up.
type-choice-spine = Корінець читається
type-choice-spine-top = Згори вниз
type-choice-spine-foot = Знизу вгору
# How large the picture on the front of a cover is: within the margins, or to
# the edges and past them.
type-choice-picture = Зображення на лицьовому боці
type-choice-picture-framed = У межах полів
type-choice-picture-whole = До країв

## Sheets: the poster and the leaflet (step 24).

type-choice-page-a3 = A3
type-choice-page-a2 = A2
# 11 × 17 inches.
type-choice-page-tabloid = Таблоїд
# Whether a poster stands upright or lies on its side.
type-choice-lies = Орієнтація
type-choice-lies-upright = Книжкова
type-choice-lies-lying = Альбомна
# How a leaflet is folded: in three panels, the one at the edge folding in;
# in three as a zigzag; or once, in two.
type-choice-folds = Складається
type-choice-folds-three = Утроє
type-choice-folds-zigzag = Зиґзаґом
type-choice-folds-two = Удвоє
# The colour a poster or a leaflet is printed in, beside black.
type-choice-colours = Колір
type-choice-colours-blue = Синій
type-choice-colours-red = Червоний
type-choice-colours-green = Зелений
type-choice-colours-black = Чорний

## Laid page by page: Picture book and Magazine.

# The shape of a picture book's pages.
type-choice-page-square = Квадратна, 216 × 216 мм
type-choice-page-landscape = Альбомна, 280 × 216 мм
type-choice-page-portrait = Книжкова, 216 × 280 мм
# How each picture of a picture book stands with its words: across the two
# pages that face each other with the words over it, on the page at the left
# with the words on the page facing it, or on a page of its own with the
# words over it.
type-choice-spread = Кожне зображення
type-choice-spread-across = На весь розворот
type-choice-spread-facing = Зі словами на суміжній сторінці
type-choice-spread-over = На окремій сторінці, слова над ним
# How large the words of a picture book are.
type-choice-size = Розмір тексту
type-choice-size-large = Великий
type-choice-size-larger = Ще більший
type-choice-page-210x280mm = 210 × 280 мм
type-choice-page-230x300mm = 230 × 300 мм
# The colour that a magazine marks things with: the first letter of an
# article, its crossheads, its pull quotes and who wrote it.
type-choice-accent = Колір
type-choice-accent-red = Червоний
type-choice-accent-blue = Синій
type-choice-accent-green = Зелений
type-choice-accent-black = Чорний
