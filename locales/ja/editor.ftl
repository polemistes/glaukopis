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
editor-page-break = 改ページ
editor-column-break = 段区切り
editor-paragraph-kind = 段落の種類
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = 段落の種類：{ $kind }

## The menus of the kinds of paragraph and of words: those of the document, and under them those
## of the other document types, by type. And a kind of the writer's own, in its dialog.
editor-kinds-mixed = 混在
editor-kinds-make = 種類を作る…
editor-kinds-change-own = 独自の種類を変更…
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
editor-own-kind-look = 違うところ
editor-own-kind-create = 作成
editor-own-kind-delete-title = 種類「{ $name }」を削除しますか？
editor-own-kind-delete-message = { $count ->
    [0] この種類のテキストはありません。
   *[other] { $count }個の要素にあるこの種類の部分はそのまま残り、文書では本文として組まれます。
}

## Citing, notes, and what is put into the text.

editor-note = 注
editor-insert = 挿入
editor-spelling-checked = スペルチェック · 入力しながらチェック
editor-spelling-unchecked = スペルチェック · チェックしない
editor-equation = 別行立ての数式
editor-table = 表…
editor-table-file = ファイルから表…
editor-formula = 数式
editor-pointer = 相互参照…
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = 画像

## Choosing a work to cite.

editor-picker = 文献を選ぶ
editor-picker-placeholder = 引用：著者、タイトル、年
editor-picker-search = 文献を検索
editor-picker-results = 文献
editor-picker-in-project = このプロジェクト内
editor-picker-recent = 最近追加したもの
editor-picker-empty = ライブラリは空です。
editor-picker-no-match = ライブラリにこの語を含むものはありません。
editor-picker-type = 入力してライブラリを検索します。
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
editor-citation-split = 語句を引用から切り離す
editor-citation-split-hint = 前後の語句は行のテキストになり、各作品はページだけを持つ独立した引用になります
editor-citation-not-in-library = この文献はライブラリにありません。
editor-citation-edit-reference = 文献を編集
editor-citation-before = 前置き
editor-citation-after = 後置き
editor-citation-locator-kind = 参照位置の種類
editor-citation-suppress-author = 著者名は文中に書いてある：年だけを示す
editor-citation-remove-work = この作品を外す
# A reference was dropped where a citation cannot stand, and the cursor is in no such place either.
editor-citation-no-place = そこには引用を置けません
# The document keeps a copy of every reference it cites; this one could not be read from the library.
editor-reference-not-kept = 文献をプロジェクトに保存できませんでした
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

## The words beside a line, in the margin across from the numbers

## Where a line begins, and the step (stage 4 of the contributors and the lines)
# In the right-click menu of the text, with a check while the line the cursor is in does so.
editor-line-continues = 前の行の終わりから始める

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
