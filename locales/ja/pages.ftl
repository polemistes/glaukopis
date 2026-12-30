# The view Pages: a document as it is printed, read beside its diagram and its
# text. Its bar, what there is to know of its pages, and what is said where they
# cannot be made.
# See locales/README.md.

# The third view of a document, after Diagram and Text: the document divided into pages.
pages-title = ページ
# A page, as it is told to those who cannot see it.
pages-page = { $number }ページ
# After the field with the number of the page in view: "12 of 340".
pages-of = / { $count }
# The field with the number of the page in view, in which another can be written.
pages-go-to = ページへ移動
pages-not-made = ページを作れませんでした

## How the pages are shown.

pages-zoom = ズーム
# The size of the pages against their size on paper.
pages-percent = { $percent }%
pages-larger = 拡大
pages-smaller = 縮小
pages-fit-width = 幅に合わせる
# As large as a page can be with all of it seen.
pages-whole = ページ全体
# One page under another, against two beside each other as in an open book.
pages-one = 1ページ
pages-two = 2ページ
# A switch over the pages: a thin line is shown round every box on them, also round one with nothing in it. On the screen alone; nothing of it is printed.
pages-borders = すべてのボックスの枠を表示

## The pages in a window of their own, on a second screen say. It belongs to the
## window it was opened from, and shows the document that stands there.

# A button over the pages: they are shown in a window of their own, and no longer here.
pages-window = 新しいウィンドウで開く
# A button in that window: it closes, and the pages are again where they were taken out, in the window it belongs to.
pages-window-back = メインウィンドウに戻す
# The title of that window, $name the name of the document.
pages-window-title = ページ · { $name }
pages-window-failed = ページを別のウィンドウに表示できませんでした

## What there is to know of the pages: a sign in the bar, with a list.

pages-trouble = { $count ->
   *[other] 指摘{ $count }件
}
# The file of a picture is not there; its place on the page is left grey. Pressed, it goes to the page.
pages-picture-gone = { $page }ページ：画像「{ $name }」がありません
# The same, of a picture that has no name.
pages-picture-gone-nameless = { $page }ページ：画像のファイルがありません
# A box on a page has more text than it has room for. The box is called by what it contains, or else by its name in the design of the page.
pages-too-much = { $page }ページ：「{ $box }」に収まりきりません
# The same, of a box that has no name.
pages-too-much-nameless = { $page }ページ：ボックスに収まりきりません
# Before the pages are printed: from this page on the running text has no box on any page, and is not printed.
pages-no-box = { $page }ページ：ここから先には本文のボックスがなく、残りは印刷されません
# A font that the document is set in is neither on the computer nor in the document; $instead is the font the pages have in its place.
pages-font-gone = フォント「{ $font }」がありません：代わりに{ $instead }を使います
# A font lacks some of the letters in the text. $letters are those letters, with spaces between them, $others the fonts they are printed in.
pages-font-letters = 「{ $font }」に{ $letters }がありません：{ $others }で組みます
# A button that opens a menu of fonts: all letters of the script, “Greek”, are to be set in the one that is chosen.
pages-font-for-script = { $script }用のフォント
# Who made the font has said in it that it must not be handed on. Its file is put in the document, as that of other fonts is, only where the writer says so: asked in a message, and at this line.
pages-font-restricted = 「{ $font }」の作者は、このフォントを配布不可としています。この文書に保存すると、文書を受け取る人全員にフォントのファイルが渡ります。配布の許可を得ている場合もあります。
# The same, where the writer said that the document is to keep it all the same.
pages-font-restricted-kept = 「{ $font }」の作者は、このフォントを配布不可としています：指示のとおり、この文書に保存しています
# The writer said that the file of a font is not to be put in the document. On a computer where the font is not installed, the pages are set in another.
pages-font-left-out = 「{ $font }」はこの文書に保存しません：インストールされていないところでは別のフォントを使います
# The file of a font is larger than 50 MB; it is put in the document all the same, until the writer leaves it out. $size is in megabytes.
pages-font-large = 「{ $font }」は{ $size } MBです：この文書に保存すると、文書がその分大きくなります
# The document is shared through a server ($host) that takes no file larger than $most megabytes, and the file of the font is larger: the others the document is shared with do not get it.
pages-font-server = 「{ $font }」は{ $size } MBですが、{ $host }は{ $most } MBを超えるファイルを受け付けません：ほかの人には届きません
# Buttons: the file of the font is to be put in the document, or not.
pages-font-keep = 保存する
pages-font-leave-out = 保存しない
pages-works-gone = { $count ->
   *[other] 引用されている{ $count }件の作品が、ライブラリの文献にも文書にも見つかりませんでした。
}

## What is taken of a page by clicking it. The panel beside the pages has the way in
## to it, "Page 3 > Text box > Paragraph > Line", and its name, and under that what it
## is like: "Size 10.5 pt". One word each, or two.

# The margins at the sides of a page, where no two pages face each other; else they are the inner and the outer.
pages-margin-left = 左の余白
pages-margin-right = 右の余白
# The part of a page that the running text stands in.
pages-box-text = テキストボックス
pages-box-image = 画像ボックス
# One that waits for an element of the document.
pages-box-element = 要素ボックス
# One with nothing in it.
pages-box = ボックス
# Two places in two texts that are to stand on the same page, or on two that face each other.
pages-tie = 結び付け
# Over the pages, after Tie is pressed for a word: the next word pressed in another text is tied to it.
pages-tie-press = 別のテキストの語を押してください
# Gives up tying the word, after Tie was pressed.
pages-tie-give-up = 結び付けない
# In the panel of a tie: where its two words are to stand.
pages-tie-holds = 条件
pages-tie-same = 同じページに置く
pages-tie-facing = 見開きの両ページに置く
# Said of a tie whose two words do not stand where it says, in its panel and in the list of what was adjusted: the other text has no box on the pages where one word stands, or another tie asks for what cannot be at the same time.
pages-tie-unheld = 条件を満たしていません
pages-tie-unheld-box = これらのページには、もう一方のテキストのボックスがありません。
pages-tie-unheld-ties = 別の結び付けの条件と両立しません。
# The two pages that a tie's words stand on, in its panel.
pages-pages-two = { $first }ページと{ $second }ページ
# What can be done with a line: the page ends after this line, and the text goes on on the next.
pages-page-ends = ここで改ページ
    .also = 改ページ, 新しいページ, 次のページ
# The first row of the panel for a paragraph: which kind it is of, as the menu over the text has them.
pages-kind = 種類
    .also = スタイル, 引用文, 韻文, リスト
pages-thing-paragraph = 段落
pages-thing-heading = 見出し
pages-thing-note = 注
pages-thing-picture = 画像
pages-thing-formula = 別行立ての数式
pages-thing-table = 表
# One of the fields of a table, with what is in it.
pages-cell = セル
# How the number, the name, and the first paragraph after the name of every element of a level look, as the path calls them: $level is what the level is called, as Chapter.
pages-level-number = { $level }、番号
pages-level-name = { $level }、名前
pages-level-after = { $level }、最初の段落
pages-level-text = { $level }、本文
# The style that every name is based on, taken under All names in the panel Levels.
pages-all-names = すべての名前
pages-level-entry = { $level }、目次の項目
# A few words of the writer's that stand in the margin beside a line.
pages-thing-margin = 余白の注記
# What the program makes, as it is called on the path: a line of the table of contents, with a name and the number of its page;
pages-made-contents = 目次の項目
# one of the list of figures, and of that of tables;
pages-made-figure = 一覧の図
pages-made-table = 一覧の表
# a book or an article as it stands in the bibliography;
pages-made-work = 参考文献の作品
# and the lines of the title page, and what else is made of the details of the document.
pages-made-title = タイトル
pages-made-subtitle = サブタイトル
pages-made-authors = 著者
pages-made-affiliation = 所属
pages-made-roles = 編者と訳者
pages-made-date = 日付
pages-made-half-title = 前扉
pages-made-keywords = キーワード
# A line of a paragraph.
pages-line = 行
pages-word = 語
# The space between two words.
pages-space = 空白

# The family of the letters, before its name: "Font Libertinus Serif".
pages-font = フォント
# How large the letters, a page, a box or an image is.
pages-size = サイズ
pages-line-spacing = 行間
# Beside the size of a text that was made smaller to have room in its box: "Shrunk to 62 %".
pages-shrunk = 縮小率
# How an element is numbered, at its name: after it stands an example, as "1.1" or "Chapter I".
pages-number = 番号
# It has no number.
pages-number-none = なし
# Over the number of a name on the pages, which can be dragged off it to stand in a box by itself.
pages-number-off = 番号を名前からドラッグして外す
# What can be done with the number of an element that stands in a box by itself: it stands with its name again.
pages-back-to-name = 名前の横に戻す
    .also = 番号, まとめる
# Of a page, a box, an image, a table, and of the space between two words.
pages-width = 幅
# The spaces between the words of a line, against what is best: one of the three after it.
pages-spaces = 語間
pages-tight = 詰まり気味
pages-normal = 標準
pages-open = 空き気味
# Before what a box has in it: "Contains Notes". An element stands there by its name.
pages-carries = 内容
pages-carries-text = テキスト
pages-carries-notes = 注
# The name of the element whose pages these are, as at the top of its first page.
pages-carries-name = 名前
pages-carries-number = ページ番号
pages-carries-nothing = なし

## What a box contains, chosen in its panel: "Contains [The aurora]", from a
## list of the elements of the document; whether its name is printed as a
## heading; the style of its text.

# Of a box, in the list of what it can contain: the text that is not in a box of its own, which then goes on in this one.
pages-contains-text = 本文
# In the same list, first in it: an element is made for the box, and one goes to it to write.
pages-contains-new-text = 新しいテキスト
# The same with an image, which is asked for.
pages-contains-new-image = 新しい画像…
pages-contains-find = 要素を探す
pages-contains-none-found = 該当する要素はありません
# Beside the name of an element, the page where it has a box: "p. 4", in the list of documents and in that of a box. $page: the number as the page has it.
pages-contains-on = { $page }ページ
# The same where it goes on through boxes on several pages.
pages-contains-from-to = { $first }–{ $last }ページ
# At a box with a text: whether the program adds pages like its own, with all that is on it, for as long as that has more to come: it does not, one after this page, or together with the page that faces it.
pages-add-pages = ページを追加
    .also = 繰り返し, 毎回, 続きのページ, 本文ページ
pages-add-pages-off = オフ
pages-add-pages-one = このページ
pages-add-pages-two = 両ページ
# Where a page of the writer's own stands, or a box that one page alone has: with a place in the text, so that it moves on as more is written before it, or always as that page of the document.
pages-page-is = ページ
    .also = 追従, 固定, 移動, 本文
pages-page-follows = 本文に合わせて動く
pages-page-stays = 常にこのページ
# A switch, after the name of an element, as a chapter: the pages it stands on are its own, and not those of every element like it.
pages-own-pages = 独自のページ
    .also = 冒頭, 最初, 章, 節
# The design of the first of them, by the name of the element.
pages-own-first = { $name }、最初のページ
# Among what is said of the whole document: the element that what is written in a new box goes in, chosen from a list.
pages-new-texts-in = 新しいテキストの入れ先
    .also = 場所, 要素, ツリー, 下, ボックス
# In its place where none is chosen yet: it is asked the first time that something is made for a box.
pages-new-texts-unsaid = 未選択
# In the window that asks for it: an element that is made for them, whose name can be written over. The name that it has from the start is after that.
pages-new-texts-new = 新しい要素
pages-new-texts-name = 新しい要素の名前
pages-loose-elements = ばらの要素
# To put a box in the middle of its page.
pages-centre = ページの中央に置く
    .also = 中央, 横, 縦, 揃え
pages-centre-across = 左右の中央
pages-centre-down = 上下の中央
# In a box on the pages that waits for something to be dragged into it, which is not printed.
pages-waits-image = ここに画像をドラッグ
pages-waits-element = ここに要素をドラッグ
pages-style-new = 新しいスタイル…
# Over the list of all styles: which kind of paragraph a paragraph is of where nothing else is said.
pages-ordinary = 通常の段落
    .also = 既定, 標準, 本文
pages-style-new-name = 新しいスタイルの名前
pages-style-of-type = 文書種別のスタイル
# In the list of all styles of a document: the number or the sign before something ("Note, number", "List, bullet"), a paragraph that
# stands right after another ("Verse after Speaker"), and something so deep ("List, level 2"); and what words are set in.
pages-style-sign = { $style }、番号
pages-style-bullet = { $style }、行頭文字
pages-style-after = { $after }の後の{ $style }
pages-style-depth = { $style }、レベル{ $depth }
pages-style-lead = 最初の語句
pages-style-endnote = 後注
pages-style-notes-title = 注の上の見出し
pages-style-notes-name = 注の中の見出し
pages-style-running = ヘッダーとフッター
# The line that a box prints itself where its text goes on on another page, or comes from one: "Continued on page 5".
pages-style-continued = 続きの案内
pages-style-note-call = 本文中の注番号
pages-style-todo-done = ToDo、完了
# How the numbers of numberings look, in a margin and above, and in the text.
pages-style-number-margin = 余白の番号
pages-style-number-text = テキストの中の番号
# The authors of an element as they stand in its entry in a contents.
pages-style-entry-authors = 目次の著者

# $length: a number as the language writes it.
pages-mm = { $length } mm
pages-pt = { $length } pt
pages-mm-both = { $width } × { $height } mm

## Adjusting what is taken. After what is adjusted and how it is now stand two
## buttons, a minus and a plus with a word each, that ask for a little less or
## a little more: "Size 10.5 pt  - Smaller  + Larger".

# Of letters, of an image, and of the space between two words.
pages-smaller-it = 小さく
pages-larger-it = 大きく
# Of the spaces between the words of a line, and of how far apart the lines are.
pages-tighter = 詰める
pages-looser = 広げる

# A button with a pin: what is adjusted is kept as it is, whatever else is
# changed about it. Pressed, it says that it is so, and pressed again it is not.
pages-fix = 固定
pages-fixed = 固定中
# A small button with an arrow back: takes away what was said here by hand, so
# that it is again as the document has it.
pages-let-go = リセット

## A button at words that lead somewhere, as "Figure 2" or a line of the
## contents. Where they lead to an address of the web, the button says that.

pages-go-to-page = { $number }ページへ移動
# The same, where it is on the page one is at.
pages-go-there = そこへ移動

## What is taken of a page, dragged: a box to another place or size, a picture
## out of its text to a place of its own, and how near text may come.

# Beside a box while it is dragged to another place: how far its left side is
# from the left margin, and its top from the top margin. $across and $down are
# lengths, as "12 mm".
pages-moving-place = 左から{ $across }、上から{ $down }
# Where an image, a table or an equation of a text stands: in line, where it was written, or on the page at the top of the text, at the bottom, or wherever it was let go.
pages-position = 位置
    .also = 移動, 配置, アンカー, 固定, 下
pages-position-line = 行の中
pages-position-top = 上
pages-position-foot = 下
pages-position-free = 自由
# Of one that is not in line, on which page it is: "On the page of [Text before]", the page that has the text before it, or the first of the text after it.
pages-page-of = 置くページ
pages-text-before = 前のテキストのページ
pages-text-after = 後のテキストのページ
# The text goes round it; where it has a shape of its own, round that or round a square.
pages-text-round = 回り込む
# Of a box: the text of another box is printed over it, or it hides that text.
pages-text-over = 上に重ねて印刷
pages-text-under = 下に隠れる

## Where an adjustment holds: a menu after a line, shown by the name of what is chosen.

# At this paragraph, line, word, space, image, table or column and no other.
pages-only-here = ここだけ
pages-only-this-page = このページ
# Of a box: on this page and on all like it that come after.
pages-from-here-on = ここから先
# In an element and all that stands in it, $name: In “The tides”.
pages-in = 「{ $name }」内
# All of the same kind in the document. $style is what the kind is called in the lists of kinds: Every Byline.
pages-every = すべての{ $style }
# The same of the kind that is called Text: all others have what they say nothing of from it.
pages-every-text = すべての本文
# The same of a kind that is called as several already: All Foreign words.
pages-every-several = すべての{ $style }
# The same of words that are given a mark, by the name of that: All words in Italic.
pages-every-word = すべての{ $style }の語句
# The names of all elements of a level, their numbers, and their entries in the contents: Every Chapter heading.
pages-every-heading = すべての{ $level }の見出し
pages-every-number = すべての{ $level }の番号
pages-every-entry = すべての{ $level }の目次の項目
# The same where the document has no levels: of every name, or of every one that is so deep, 1 being the first.
pages-every-any-heading = すべての見出し
pages-every-any-heading-depth = すべてのレベル{ $depth }の見出し
pages-every-heading-number = すべての見出しの番号
pages-every-heading-number-depth = すべてのレベル{ $depth }の見出しの番号
# Of a paragraph: all of its kind that stand right after such as it stands after; $style is what those are called: After Quotation.
pages-after = { $style }の後
# The same after the heading of an element: of a level, After Chapter heading, or of any.
pages-after-heading = { $level }の見出しの後
pages-after-any-heading = 見出しの後
# Of an image, a table and a formula: all of them in the document.
pages-all-images = すべての画像
pages-all-tables = すべての表
pages-all-formulas = すべての数式
pages-all-pages = すべてのページ
# Where the document has pages of several designs: all of the same design as this one, by what that is called; and where it has no name.
pages-every-page-of = 「{ $design }」のすべてのページ
pages-every-page = これと同じすべてのページ
# Of a cell of a table: for its row, or its column.
pages-row-of-it = この行
pages-column-of-it = この列
# What is said of the document itself.
pages-whole-document = 文書全体
# The button of the menu, told to those who cannot see it; $place is one of those above.
pages-holds = 適用範囲：{ $place }

## Another document type is chosen, and what was adjusted for the whole
## document goes. The writer is asked first, and told what it was.

pages-type-title = 「{ $name }」を選びますか？
# Before a list of what was adjusted, a line for each thing, as in pages-changed.
pages-type-goes = 文書全体について調整した次のものは、今の文書種別と一緒になくなります：
# In that list, a line for each choice of the writer's own in the document (Page size, with A5 and A4).
pages-type-goes-choice = 選択項目「{ $name }」
# After the list. Undo is Ctrl+Z.
pages-type-stays = 個々の要素や箇所で調整したものは残ります。
# Before a list, a line for each element, of what does nothing once another type is chosen: it was adjusted of something that only the old type has.
pages-type-idle = 次の要素で調整したものは要素に残りますが、選ぶ文書種別では効果がありません：
# An element and what was adjusted in it: "The tides: Heading: Size".
pages-type-idle-in = { $name }：{ $what }
# What an element is set as, which the other type has not. $part: what it is called, Interlude.
pages-type-idle-set-as = 「{ $part }」として設定
pages-type-rest-stays = 個々の要素や箇所で調整したそのほかのものは残ります。
pages-type-choose = 選択
# Over a list of what the writer has changed or added among what the type that is left brought, each with a tick.
pages-type-keep = 残す
# A thing and what was adjusted of it, $what a list: "Paragraph: Size, Line spacing".
pages-changed = { $of }：{ $what }
# Last in such a list.
pages-changed-others = そのほかの変更

## Add, at the end of the bar of the pages: a menu of what can be drawn on a page.

pages-add = 追加
pages-add-box = テキストボックス
pages-add-picture = 画像
# A line drawn on a page, whichever way.
pages-add-line = 線
# A box with a ground, square at first, which can be made round or cut to another shape.
pages-add-shape = 図形
# A shape or a curved line of the writer's own, drawn point by point.
pages-add-freeform = フリーフォーム
# A box that waits for an image, or for an element, to be dragged into it; it prints nothing until then.
pages-add-image-frame = 画像ボックス
pages-add-element-frame = 要素ボックス
# The last entry of that menu: a page. Where it can be put in more places than one, these stand under it.
pages-add-page = ページ
# The title of the dialog in which the picture to be drawn on a page is chosen.
pages-add-picture-choose = 画像を選ぶ

# A picture was drawn on a page that has no text of the document on it to put it into.

## The boxes that a text runs through.

# Of the boxes that the text of an element runs through, the one that is chosen: "Box 2 of 3".
pages-box-of = { $count }個中{ $number }番目のボックス
# On the button beside that: the boxes are pressed in the order the text is to run through them.
pages-order = 順序
# Beside "Box 2 of 3": takes the box before it in the order the text runs, or the one after.
pages-box-previous = 前へ
pages-box-next = 次へ
# A switch: a line is shown over the pages from each of these boxes to the next.
pages-between = ボックスの間の線
# Over the pages, after Go on in another box is pressed: the box is waited for.
pages-go-on-press = ボックスを押すか、新しく描いてください
# Over the pages, while the colour is waited for that is to be transparent in an image.
pages-pick-press = 画像の中の色を押してください

## On which of its pages a box is that comes on many.

# Switches: no page before this one has the box; and no page after it.
pages-begins-here = ここから始める
    .also = 最初, 開始, このページから
pages-ends-here = ここで終える
    .also = 最後, 終了, このページまで
# How each is told of among what was adjusted on a page by hand. The box is not on that page and those after it, or not on that page alone.
pages-told-stops-here = ここから先にはなし
pages-told-out-here = このページにはなし
# Of a box that was taken out of a page, in the list of what lies on it: has it there again.
pages-put-back = 元に戻す
# Where an adjustment of a box holds: in every box that contains the element $name.
pages-all-boxes-of = 「{ $name }」のすべてのボックス
# While the order of the boxes is said anew: what to do, pressing them one after another.
pages-order-press = ボックスを順に押してください
# Takes away the order said by hand: the text runs through the pages in their order, and on a page through its boxes as they stand.
pages-order-pages = ページの順序

## Two texts kept in step all through: chosen in the panel of a box of either, by three ways, each of which says first what it found.

# Before what the text of a box is in step with: "In step with [The speech]", or None; and over the list of the texts it can be in step with.
pages-in-step = 並行するテキスト
    .also = 対訳, 並列, 見開き対照
# The same, where its text is in step with another: $name is that one. Also how this is told of a page among what was adjusted.
pages-in-step-with = 「{ $name }」と並行
# Over the ways two texts are kept in step: "The speech and The translation".
pages-in-step-pair = 「{ $one }」と「{ $other }」
# Leads back from the ways of two texts to the list of the texts.
pages-in-step-back = ほかのテキスト
# There is no other text in the document that this one can be kept in step with.
pages-in-step-none = ボックスのあるほかのテキストはありません。
# The first way: the two texts stand on the same pages where they have the same number at a place in the text.
pages-in-step-numbers = 両方に同じ番号があるところで
# The second way: the first paragraph of one with the first of the other, and so on.
pages-in-step-paragraphs = 段落ごとに
# The third way: between the ties there are, each text comes as great a part of its way as the other.
pages-in-step-evenly = 結び付けの間を均等に
# What the first way found: how many numbers both texts have.
pages-in-step-found-numbers = { $count ->
    [0] 両方にある番号なし
   *[other] 両方にある番号{ $count }個
  }
# What the second way found: how many paragraphs the text of the box has, and how many the other: "73 paragraphs and 39".
pages-in-step-found-paragraphs = { $one ->
   *[other] { $one }段落
  }と{ $other }段落
# What the third way found: how many ties were made by hand between the two texts.
pages-in-step-found-by-hand = { $count ->
    [0] 手で付けた結び付けなし
   *[other] 手で付けた結び付け{ $count }個
  }
# The ways in a few words, where it is told how two texts are in step: "same numbers, paragraph by paragraph".
pages-in-step-short-numbers = 同じ番号
pages-in-step-short-paragraphs = 段落ごと
pages-in-step-short-evenly = 結び付けの間を均等に
# Told of a page among what was adjusted: the text whose box comes first there, and the ways it is in step by.
pages-in-step-told = { $name }：{ $ways }

## All pages of a document, small, chosen where the zoom is chosen: found, added, taken away and moved.

# In the menu of the zoom, and on its button while they are shown.
pages-all = すべてのページ
# The field over the list of the pages: what is written is the number of a page, or words of the text it is on.
pages-all-find = ページまたはテキスト
# Where words were found, the one gone to among them: "2 of 9".
pages-all-found = { $at }/{ $count }
pages-all-not-found = 見つかりません
# Over the pages of the document that were laid out by hand, one by one.
pages-all-laid = 手で割り付けたページ
# Over the pages after those laid by hand, on which what has no box yet stands as ordinary text.
pages-all-rest = まだ割り付けていないもの
# Beside "Laid by hand": which pages they are.
pages-all-page = { $page }ページ
pages-all-from-to = { $first }～{ $last }ページ
# Over the pages: all of them, only those on which something was adjusted by hand, or those with something to look at, as what no longer fits.
pages-all-all = すべて
pages-all-adjusted = 手で調整
pages-all-look = 要確認
pages-all-none-adjusted = 手で調整したページはありません。
pages-all-none-look = 確認するものはありません。
# The three dots at a page, which open its menu.
pages-all-menu = その他
# The page is shown with what is said of its design, and other designs for it.
pages-all-design = デザイン…

## The design of a page that is taken, in its panel: pressed, the designs of the document are shown as small pages to choose among.

# What a page is made by: its boxes, their places and how they look.
pages-design = デザイン
# A page whose design is its own alone, laid by hand, and not one of those the document has.
pages-design-own = カスタム
# The last of the small pages: a design of the document made of the page as it is.
pages-design-new = 新しいデザイン
# The small pages, told to those who cannot see them.
pages-design-all = デザイン
# Where the design chosen holds, told to those who cannot see it.
pages-design-holds = 適用範囲
# Where the design chosen holds: for the first page of every element of a level or an other part, $division by what the document calls it, "chapter".
pages-design-first-of-every = すべての{ $division }の最初のページ
# Over the field in which the writer names a design made of the page.
pages-design-of-page = デザインの名前
pages-design-make = デザインを作る
# In a box on a page that waits to be told what it contains; pressed, it is chosen.
pages-design-choose-element = 要素を選ぶ

## What is told of a page: what was adjusted on it by hand, a box that is full, and what no longer fits.

# What an adjustment was made at, where it was said of a whole page.
pages-told-page = ページ
# An adjustment in the list of those of a page: what it was made at, and the words that stand there. "Line: “likely that he may fall in love…”"
pages-told-of = { $what }：「{ $words }」
# Of a box in the list: it was drawn on this page by hand.
pages-told-drawn = このページに描いたもの
# Of a picture placed on a page by hand, in the list of what was adjusted on it.
pages-told-placed = このページに置いたもの
# What was said of an adjustment: a setting was asked to be more, or less, than the design has it.
pages-told-more = { $setting }：増
pages-told-less = { $setting }：減
# What was said of a space: its width was fixed. $value is a length, "1.9 pt".
pages-told-fixed = { $value }に固定
# What was said of an adjustment: a setting and what it was set to.
pages-told-set = { $setting }：{ $value }
# The heading of the list of what was adjusted by hand on a page, or in the whole document.
pages-told-adjusted = 手で調整
# The heading of those adjustments of the elements on a page that do nothing now, as the line or the paragraph they were asked of has other words, or the line another width.
pages-told-asleep = 現在は無効
# Why one does nothing now.
pages-told-asleep-words = その後、語句が変わりました。
pages-told-asleep-font = その後、フォントが変わりました。
pages-told-asleep-size = その後、文字サイズが変わりました。
pages-told-asleep-width = 今は行の幅が違います。
# Under the list of a page: how many adjustments by hand act on the pages of the whole document, and on how many pages. Pressed, they are all listed, by page.
pages-told-whole = 文書全体：{ $pages ->
   *[other] { $pages }ページに
}{ $count }件
# Back from the whole document to the list of the page that is taken.
pages-told-this-page = このページ
# Beside a box that has more to carry than it has room for. $name is the element it contains.
pages-told-full-lines = このボックスはいっぱいです。{ $count ->
   *[other] 「{ $name }」の{ $count }行があふれ、印刷されません。
}
pages-told-full-lines-plain = このボックスはいっぱいです。{ $count ->
   *[other] { $count }行があふれ、印刷されません。
}
pages-told-full-others = このボックスはいっぱいです：{ $count ->
   *[other] 中の画像や表{ $count }個が収まらず、印刷されません。
}
pages-told-full-wide = このボックスはいっぱいです：行の幅を超える語があります。
pages-told-full = このボックスはいっぱいです。
# Beside where the running text would go on, where no page from here has a box for it.
pages-told-no-box = ここから先には本文のボックスがありません。残りは印刷されません。
# Of the box that is chosen, how much of its text has no room and is not printed.
pages-left-over = { $count ->
   *[other] { $count }行があふれています
}
pages-left-over-others = { $count ->
   *[other] 画像や表{ $count }個があふれています
}
# The ways to mend a box that is full, where what is in it cannot go on in another.
pages-told-larger = ボックスを大きくする
pages-told-smaller-text = テキストを小さくする
# Leaves what is told as it is: the words go, and the mark stays.
pages-told-leave = 閉じる
# Beside a heading that something adjusted by hand has left alone at the foot of a page.
pages-told-heading = 見出し「{ $name }」が取り残され、そのテキストは次のページにあります。
# The same, of a paragraph that is to stand with the next and is no heading.
pages-told-with-next = これは次に続くものと分離しない指定ですが、続くものが次のページにあり、取り残されています。
pages-told-foot = この段落は、ページの末尾に残る行が少なすぎます。残りは次のページにあります。
pages-told-head = この段落は、ページの先頭に来る行が少なすぎます。残りは前のページにあります。
pages-told-divided = この段落は分割しない指定ですが、2ページに分かれています。
pages-told-later = ここに書かれた画像または表は収まらず、後のページにあります。
# Of a page that ends before what begins a new page, with fewer lines than may stand alone there.
pages-told-end = 改ページの前の最後のページですが、行が少なすぎます。
# Of something of the running text that has no room on any page and stands past its foot all the same; $what: table, picture, formula or text.
pages-told-past = { $what ->
    [table] この表は
    [picture] この画像は
    [formula] この数式は
   *[text] このテキストは
}どのページにも収まらず、ページの下端からはみ出しています。
# Of a table turned on its side whose head and first row are higher than the page is wide.
pages-told-past-turned = 横向きにしたこの表は、見出し行と最初の行の高さがページの幅を超え、ページの横からはみ出しています。
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
pages-told-past-wide = この数式はボックスより幅が広く、横からはみ出しています。
# Of the text of one part that an image of another part, on the page that faces it, reaches over the fold; $page is that of the image.
pages-told-covered = { $page }ページの画像が、折り目を越えてこのテキストに重なっています。
# The ways to mend what no longer fits.
pages-told-heading-too = 見出しも移す
pages-told-line-too = 行も移す
pages-told-all-next = すべて次のページへ移す
pages-told-picture-lower = 画像の高さを減らす
pages-told-picture-smaller = 画像を小さくする

## Keep the pages, a switch at the end of the bar of the pages: where each page
## begins is kept as it is, and what is changed later is made up for nearby, by
## setting a paragraph a line shorter or longer where that does not make it look
## worse. Where it cannot, the pages after it move. While the pages are kept, a
## list beside them says what was done.

pages-keep = 改ページ位置を保つ
# The title of that list.
pages-kept-since = 改ページ位置を保ってからの変化
# The words of a paragraph on a page were set a little closer together, so that it has one line less and the page ends where it did.
pages-kept-closer = { $page }ページ：段落をごくわずかに詰めて、1行減らしました
# The same, a little further apart, so that it has one line more.
pages-kept-wider = { $page }ページ：段落をごくわずかに広げて、1行増やしました
# The same two, done so that a line or two at the end of a chapter, or of what else ends before a new page, are not left alone at the top of the next page.
pages-kept-closer-end = { $page }ページ：最後のページの行が少なくなりすぎないように、段落をごくわずかに詰めて、1行減らしました
pages-kept-wider-end = { $page }ページ：最後のページの行が少なくなりすぎないように、段落をごくわずかに広げて、1行増やしました
# The same two, done so that the text of two pages that face each other ends at one height.
pages-kept-closer-even = { $page }ページ：見開きの両ページの下端が揃うように、段落をごくわずかに詰めて、1行減らしました
pages-kept-wider-even = { $page }ページ：見開きの両ページの下端が揃うように、段落をごくわずかに広げて、1行増やしました
# The pages could not be held where they were: they now begin elsewhere in the text.
pages-kept-moved = { $first }～{ $last }ページが動きました
pages-kept-moved-one = { $page }ページが動きました
pages-kept-still = 動いたページはありません

## The numbers of pages, said at the number of a page and from an element (sketches 32 and 32a).
pages-numbers = ページ番号
# In the menu of an element.
pages-numbers-of = ページ番号…
# Over what is said from an element.
pages-numbers-from-element = 「{ $name }」からのページ番号
pages-numbers-shown = 表示する
pages-numbers-counted = 数に入れる
# The number of the page that is taken.
pages-numbers-this-page = このページの番号
# Of an element.
pages-numbers-first-page = 最初のページの番号
# The number that the first page has, among what goes with a document type.
pages-numbers-first = 開始番号
# How the numbers are written: 1, 2, 3 or i, ii, iii, or an example of one's own.
pages-numbers-written = 形式
pages-numbers-own = 独自の形式…
pages-numbers-holds = 適用範囲
pages-numbers-hold-page = このページ
pages-numbers-hold-on = ここから先
pages-numbers-hold-in = 「{ $name }」内
# Every element of a level or an other part, by what the writer calls it.
pages-numbers-hold-every = すべての{ $part }
pages-numbers-hold-levels = レベルが始まるところから
pages-numbers-hold-all = すべてのページ
pages-numbers-in-document = この文書内
# A place in the list of what is said: a page by its number.
pages-numbers-page = { $page }ページ
pages-numbers-not-shown = 表示しない
pages-numbers-not-counted = 数に入れない
pages-numbers-from = { $from }から
# The numbers that a place gives, and from which: “1, 2, 3, from 1”.
pages-numbers-shows-from = { $shows }、{ $from }から
