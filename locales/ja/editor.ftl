# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = 執筆
editor-italic = 斜体
editor-bold = 太字
editor-small-capitals = スモールキャピタル
editor-superscript = 上付き
editor-subscript = 下付き
editor-struck = 取り消し線
editor-quotation = 引用文
editor-list = リスト
editor-text = 本文
editor-numbered-list = 番号付きリスト
editor-todo = ToDo
editor-caption = キャプション
editor-table-caption = 表のキャプション
editor-verse = 韻文
editor-speaker = 話者
editor-direction = ト書き

## The name of the kind at the left of paragraphs of one kind standing together (a
## run); its menu says what is said of them.
editor-run-select = これらの段落を選択
editor-run-to-text = 本文にする
editor-attribution = 出典表示
editor-epigraph = エピグラフ
editor-headword = 見出し語
editor-gloss = 語釈
editor-code = コード
editor-break = 区切り
editor-draft = 下書きメモ
editor-foreign = 外国語
editor-title-of-work = 作品名
editor-term = 用語
editor-mention = 言及
editor-caption-number = キャプションの番号
editor-highlight = ハイライト
editor-underline = 下線
editor-code-words = 行内コード
editor-scene = シーン見出し
editor-action = ト書き（アクション）
editor-character = 役名
editor-dialogue = 台詞
editor-parenthetical = 演技指示
editor-transition = 場面転換
editor-comment = コメント
editor-parallel = 二つのテキストを並べる
# It was pasted in a cell of a table, or in one of two texts side by side. Of an image, a table or an equation it is said by name: figures-cannot-stand.
editor-copied-cannot-stand = コピーしたものはここに置けません
# The same of what was dragged there.
editor-dragged-cannot-stand = ドラッグしたものはここに置けません
editor-tab = タブ
editor-page-break = 改ページ
editor-column-break = 段区切り
editor-paragraph-kind = 段落の種類
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = 段落の種類：{ $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.

# A submenu with the document types that have kinds which the document lacks, each with those.
editor-kinds-of-types = ほかの文書種別
editor-kinds-mixed = 混在
editor-kinds-make = 種類を作る…
editor-kinds-change-own = 独自の種類を変更…
# A submenu of the kinds: each opens everything that can be said of how that kind looks, on the pages.
editor-kinds-look = 見た目
editor-words-make = 語句の種類を作る…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = 普通の語句
# The language of a passage, from a word to many paragraphs: it has no look of its own.
editor-language = 言語
editor-language-of-text = テキスト自体の言語
editor-language-other = その他の言語…
editor-language-other-title = この箇所の言語
editor-language-tag = 言語タグ
editor-language-no-tag = それは言語タグではありません。タグは「grc」「la」「de-CH」のようなものです。
editor-language-unnamed = システムに名前のない言語です。タグは書かれたとおりに保たれます。
editor-language-suggested = よく引用される言語
editor-own-kind-new = 独自の種類
editor-own-kind-change = 種類を変更
editor-own-kind-name = 名前
editor-own-kind-name-taken = その名前の種類はすでにあります。
editor-own-kind-based-on = 基にする種類
editor-own-kind-look = 見た目
# Of a kind: the words that a paragraph which is given it gets at its start ("Theorem 3."); its key, Ctrl+Alt and a digit; whether it is printed, or a note to oneself; whether every space and sign of it stays as it is typed; and whether it stands in the menu Paragraph kind, and in the menu Words kind.
editor-kind-begins = 始まりの語句
    .also = ラベル, 番号, 接頭辞, 通し番号
editor-kind-key = キー
    .also = ショートカット, キーボード
editor-kind-printed = 印刷する
    .also = メモ, 下書き, 非表示
editor-kind-as-written = 書かれたとおりに保つ
    .also = コード, 逐語, 空白
editor-kind-menu = 段落の種類のメニュー
editor-kind-words-menu = 語句の種類のメニュー
editor-own-kind-create = 作成
editor-own-kind-delete-title = 種類「{ $name }」を削除しますか？
editor-own-kind-delete-message = { $count ->
    [0] この種類のテキストはありません。
   *[other] { $count }個の要素にあるこの種類の部分はそのまま残り、文書では本文として組まれます。
}

## Citing, notes, and what is put into the text.

editor-note = 注
editor-insert = 挿入
editor-insert-part = 部分
editor-spelling-checked = スペルチェック · 入力しながらチェック
editor-spelling-unchecked = スペルチェック · チェックしない
editor-equation = 別行立ての数式
editor-table = 表…
editor-table-file = ファイルから表…
editor-formula = 数式
editor-pointer = 相互参照…
editor-target = 相互参照の参照先
# Puts the next number of a numbering at the cursor: one of the places in the text that a numbering numbers.
editor-number = 番号
# Turned on, each press in the text puts the next number there.
editor-place-numbers = 番号を置く
# Where a number that was typed in the text is selected: finds all that are typed like it, and makes numbers of a numbering of them.
editor-numbers-like-this = 同じ形のものをすべて番号にする…
# The window of that: which numbering they become numbers of, one that is there or a new one, and of a new one to which element it belongs.
editor-like-title = 同じ形のものをすべて番号にする
editor-like-numbering = 番号付け
editor-like-new = 新規
editor-like-belongs = 属する要素
editor-like-found = { $count ->
   *[other] { $count }個見つかりました
}
# Ticks all that were found, or none of them.
editor-like-all = すべて
editor-like-none = なし
# Beside a number that does not come after those before it, as a year among the numbers of verses.
editor-like-not-in-order = 順番どおりでない
editor-like-make = { $count ->
   *[other] { $count }個を番号にする
}
# Seen while Place numbers is on: the name of the numbering, and the number that the next press puts.
editor-placing = { $name }：{ $number }
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = 画像

## Choosing a work to cite.

editor-picker = 文献を選ぶ
editor-picker-placeholder = 引用：著者、タイトル、年
editor-picker-search = 文献を検索
editor-picker-results = 文献
editor-picker-in-project = この文書内
editor-picker-recent = 最近追加したもの
editor-picker-empty = 文献はまだありません。
editor-picker-no-match = この語を含む文献はありません。
editor-picker-type = 入力して文献を検索します。
editor-picker-new = 新しい文献…
editor-picker-import = インポート…

## A citation, and each work in it.

editor-citation = 引用
editor-citation-add = 作品を追加
editor-citation-add-purpose = 引用に作品を追加
editor-citation-in-text = 本文中に著者名：Nagy (1979)
editor-citation-remove = 引用を外す
# Copying the citation as the reference style of its document writes it.
editor-citation-copy = 引用をコピー
editor-citation-split = 引用を分割
editor-citation-split-hint = 前後の語句は行のテキストになり、各作品はページだけを持つ独立した引用になります
editor-citation-not-in-library = この文献は手元にありません。
editor-citation-edit-reference = 文献を編集
editor-citation-before = 前置き
editor-citation-after = 後置き
editor-citation-locator-kind = 参照位置
editor-citation-suppress-author = 著者名を省く
editor-citation-remove-work = この作品を外す
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = そこには引用を置けません
# The document keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = 文献を文書に保存できませんでした
# Stands in the text in place of a citation of a work that is in neither the library nor the document.
editor-citation-missing = ［文献が見つかりません］
# Stands in the text in place of a citation of no work.
editor-citation-empty = （引用）

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = ページ
editor-locator-chapter = 章
editor-locator-section = 節
editor-locator-paragraph = 段落
editor-locator-line = 行
editor-locator-verse = 詩行
editor-locator-book = 巻（書）
editor-locator-volume = 巻
editor-locator-part = 部
editor-locator-column = 段
editor-locator-folio = 葉
editor-locator-figure = 図
editor-locator-note = 注
editor-locator-number = 番号
editor-locator-sub-verbo = 項目（s.v.）

## A note, in the panel it is written in.

# The number is that of the note, or a letter for a note that stands in a place of its own.
editor-note-numbered = 注{ $number }
editor-note-place = 注の位置
editor-note-place-format = 文書種別のとおり
editor-note-place-foot = ページの下
editor-note-place-end = テキストの末尾
editor-note-placeholder = 注の本文

## Stage 3 of the sides, the panes and the bars (agent "bars")
editor-words-kind = 語句の種類
editor-words-kind-now = 語句の種類：{ $kind }
editor-marks = 文字飾り
# The button of the row of tools over a phone's keyboard that holds, as submenus, the menus the row has no room for: Words kind, Marks, Highlight colour, Insert.
editor-more = その他
editor-marks-shown = 編集記号
editor-breaks = 改行と空白
# The heading over the two choices of what the Enter key makes in a text: a break between paragraphs, or a break of the line within the paragraph.
editor-enter-key = Enterキー
editor-enter-paragraph = 段落区切り
editor-enter-line = 段落内改行
editor-image = 画像
# A name or a number that follows what it says: a menu of those there are.
editor-field = フィールド

## The words beside a line, in the margin across from the numbers

editor-annotation = 注記
# In the right-click menu of the text.
editor-annotation-item = 注記…
# Its field, named by the margin that it stands in.
editor-annotation-right = 右の余白
editor-annotation-left = 左の余白

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = 前の行の終わりから始める

# In the right-click menu of the text, in a point of a numbered list, with a check where the list is counted from 1 there.
editor-list-begin-again = ここから振り直す

# Read aloud of what is seen in the margin where a numbering is started and stopped, with the formatting marks. { $name } is the name of the numbering.
editor-numbering-start = 「{ $name }」の開始
editor-numbering-stop = 「{ $name }」の終了

## The ground of words, a highlight with a choice of colours (record 0116): a tool in the bar of a text, and under Marks. The name of it is editor-highlight, above. It goes into every document.

# In the menu of colours for a highlight: takes the highlight away.
editor-highlight-none = なし
# The colours of that menu, those of marker pens, by their plain names.
editor-highlight-yellow = 黄色
editor-highlight-green = 緑
editor-highlight-blue = 青
editor-highlight-pink = ピンク
editor-highlight-orange = オレンジ
editor-highlight-purple = 紫
editor-highlight-grey = グレー
# The last entry of that menu: opens the system's own window for choosing any colour.
editor-highlight-other = その他の色…
# The button in the bar of a text that opens that menu of colours.
editor-highlight-colour = ハイライトの色

## The menu of spelling in the row of writing tools (record 0170), and the dialog of the document's language.
editor-language-document-title = 文書の言語
