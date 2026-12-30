# The few choices a document type names for itself, offered beside its page
# where a type is chosen on the pages (the plan of the typesetting, step 22):
# type-choice-<choice> is what is chosen, type-choice-<choice>-<option> each
# thing it can be. Which a type has is in its file, resources/templates/.

# What a new choice and a new option are called until the writer calls them something.
choice-unnamed = 選択項目{ $number }
choice-option-unnamed = 選択肢{ $number }

## The choices of a document, in the panel beside the pages.

choice-new = 新しい選択項目
choice-option-new = 新しい選択肢
choice-delete = 選択項目を削除
choice-name = 名前
# The pencil at a choice, and at an option of one, which begins to change it.
choice-edit = { $name }を編集
choice-remove = { $name }を削除
# Over the pages while an option is changed, beside Done.
choice-changed = { $choice }：{ $option }

## The choices of the types that come with Glaukopis.

type-choice-page = ページサイズ
type-choice-page-125x195mm = 125 × 195 mm
type-choice-page-129x198mm = 129 × 198 mm
# Inches.
type-choice-page-5x8in = 5 × 8インチ
type-choice-page-6x9in = 6 × 9インチ
type-choice-page-180x240mm = 180 × 240 mm
type-choice-page-a4 = A4
type-choice-page-letter = USレター

type-choice-font = フォント
# The names of fonts, which are not translated.
type-choice-font-libertinus-serif = Libertinus Serif
type-choice-font-literata = Literata
type-choice-font-liberation-serif = Liberation Serif
type-choice-font-liberation-sans = Liberation Sans
type-choice-font-courier-prime = Courier Prime
type-choice-font-inter = Inter

# Where a chapter begins: right after the one before it, on the next page, or
# on the next page at the right of the spine, which can leave one empty.
type-choice-begins = 章の開始位置
type-choice-begins-same = 同じページから
type-choice-begins-next = 新しいページから
type-choice-begins-right = 右ページから

type-choice-numbers = ページ番号
type-choice-numbers-foot = 下
type-choice-numbers-top = 上
type-choice-numbers-none = なし

# What stands at the top of every page but the first of a chapter.
type-choice-head = ヘッダー
type-choice-head-none = なし
type-choice-head-title = タイトル
type-choice-head-chapter = 章の名前
# The chapter on pages at the left, and the section on those at the right.
type-choice-head-chapter-section = 章と節

# The choices of the types of poems, plays and screenplays (step 23).
type-choice-page-138x216mm = 138 × 216 mm
# Where each poem of a collection begins: at the top of a page of its own, or
# right after the one before it.
type-choice-poems-begin = 詩の開始位置
type-choice-poems-begin-next = 新しいページから
type-choice-poems-begin-same = 同じページから
# Where the name of who speaks stands in a play: on the line where the speech
# begins, or on a line of its own over it.
type-choice-speakers = 話者の名前
type-choice-speakers-before = 台詞の前
type-choice-speakers-over = 台詞の上
# How the headings of the scenes of a screenplay are set: INT. KITCHEN - NIGHT.
type-choice-scenes = シーン見出し
type-choice-scenes-plain = 標準
type-choice-scenes-bold = 太字

# Handed in or sent: the paper, the thesis, the report and the letter.
# Whether the headings of a paper have numbers, 1, 1.1, or not.
type-choice-headings = 見出し
type-choice-headings-plain = 番号なし
type-choice-headings-numbered = 番号付き
# Whether a thesis is printed on one side of each sheet, or on both, with
# pages that face each other.
type-choice-sides = 印刷面
type-choice-sides-one = 片面
type-choice-sides-two = 両面
# Where the sections of a report, of a manuscript or of a short story begin.
type-choice-sections = 節の開始位置
type-choice-sections-same = 同じページから
type-choice-sections-next = 新しいページから
# The colour of the headings of a report.
type-choice-colour = 見出しの色
type-choice-colour-blue = 青
type-choice-colour-green = 緑
type-choice-colour-red = 赤
type-choice-colour-black = 黒
# Families of fonts, a serif for the text and a sans serif for the headings: not translated.
type-choice-font-libertinus = Libertinus
type-choice-font-liberation = Liberation

## Books: Non-fiction and Academic book.

type-choice-page-156x234mm = 156 × 234 mm
type-choice-page-135x215mm = 135 × 215 mm
type-choice-page-170x240mm = 170 × 240 mm
# The title of the book on pages at the left, and the name of the chapter on those at the right.
type-choice-head-title-chapter = タイトルと章

## Laid page by page: the presentation and the book cover.

# The shape of the pages of a presentation, as wide as they are high: that of most screens, and an older one.
type-choice-page-16x9 = 16 : 9
type-choice-page-4x3 = 4 : 3
type-choice-font-libertinus-sans = Libertinus Sans
# The colour of the pages, behind all that is on them.
type-choice-ground = 背景
type-choice-ground-light = 明るい色
type-choice-ground-dark = 暗い色
type-choice-ground-blue = 青
type-choice-ground-green = 緑
type-choice-ground-red = 赤
type-choice-ground-black = 黒
type-choice-ground-white = 白
# Which way the title and the author on the spine of a book are read: from the
# top down, or from the foot up.
type-choice-spine = 背文字の向き
type-choice-spine-top = 上から下へ
type-choice-spine-foot = 下から上へ
# How large the picture on the front of a cover is: within the margins, or to
# the edges and past them.
type-choice-picture = 表紙の画像
type-choice-picture-framed = 余白の内側
type-choice-picture-whole = 端まで

## Sheets: the poster and the leaflet (step 24).

type-choice-page-a3 = A3
type-choice-page-a2 = A2
# 11 × 17 inches.
type-choice-page-tabloid = タブロイド
# Whether a poster stands upright or lies on its side.
type-choice-lies = 向き
type-choice-lies-upright = 縦向き
type-choice-lies-lying = 横向き
# How a leaflet is folded: in three panels, the one at the edge folding in;
# in three as a zigzag; or once, in two.
type-choice-folds = 折り方
type-choice-folds-three = 三つ折り
type-choice-folds-zigzag = ジグザグ折り
type-choice-folds-two = 二つ折り
# The colour a poster or a leaflet is printed in, beside black.
type-choice-colours = 色
type-choice-colours-blue = 青
type-choice-colours-red = 赤
type-choice-colours-green = 緑
type-choice-colours-black = 黒

## Laid page by page: Picture book and Magazine.

# The shape of a picture book's pages.
type-choice-page-square = 正方形、216 × 216 mm
type-choice-page-landscape = 横向き、280 × 216 mm
type-choice-page-portrait = 縦向き、216 × 280 mm
# How each picture of a picture book stands with its words: across the two
# pages that face each other with the words over it, on the page at the left
# with the words on the page facing it, or on a page of its own with the
# words over it.
type-choice-spread = 画像の置き方
type-choice-spread-across = 見開きいっぱい
type-choice-spread-facing = 文字と向かい合わせ
type-choice-spread-over = 1ページずつ、文字を重ねて
# How large the words of a picture book are.
type-choice-size = 文字サイズ
type-choice-size-large = 大
type-choice-size-larger = 特大
type-choice-page-210x280mm = 210 × 280 mm
type-choice-page-230x300mm = 230 × 300 mm
# The colour that a magazine marks things with: the first letter of an
# article, its crossheads, its pull quotes and who wrote it.
type-choice-accent = 色
type-choice-accent-red = 赤
type-choice-accent-blue = 青
type-choice-accent-green = 緑
type-choice-accent-black = 黒
