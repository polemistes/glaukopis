# A file of the library shown in a side of the window: its pages, its bar, and what can go wrong.

viewer-file = ファイル
# The page in view, of how many: "Page 3 of 271".
viewer-page-of = { $count }ページ中{ $page }ページ目
# The number the page has in print, where it differs from its count: shown after the count, small.
viewer-printed = （{ $label }）
viewer-go-to-page = ページへ移動
viewer-fit-width = 幅に合わせる
viewer-zoom-percent = { $percent }%
viewer-not-drawn = このページを描けませんでした：{ $why }
viewer-not-found = このファイルは、もう「ファイル」にありません。
viewer-locked = ファイルはパスワードを求めるため、表示できません。
viewer-not-shown = この種別のファイルはここでは表示できません。別のプログラムで開いてください。
viewer-loading = ファイルを開いています…
# The zoom of an image, fitted: all of it seen, however small that makes it.
viewer-fit-image = 全体を表示
# The field in which a zoom is written, in percent.
viewer-zoom-field = ズーム（%）
viewer-zoom-choose = ズームを選ぶ
viewer-files-menu = ファイル
viewer-files-search = ファイルを探す
viewer-tree-empty = まだ何もありません

# A simple image editor (docs/plans/a-simple-image-editor.md): the button in the bar, the row under it, and what it says.
viewer-edit = 編集
viewer-edit-turn-left = 左に回転
viewer-edit-turn-right = 右に回転
viewer-edit-flip-sideways = 左右反転
viewer-edit-flip-over = 上下反転
viewer-edit-crop = 切り抜き
viewer-edit-brightness = 明るさ
viewer-edit-contrast = コントラスト
viewer-edit-saturation = 彩度
# How much of a colour the image has, 100 being as it is.
viewer-edit-percent = { $percent }%
# Puts one slider back at 100 %.
viewer-edit-as-it-was = リセット
viewer-edit-start-again = 最初からやり直す
viewer-edit-keep = 新しいファイルとして保存
# Where the image edited is the picture of an element, which the edited image takes the place of.
viewer-edit-keep-in-place = 保存
# The size the crop cuts to, of the size of the whole: "Cut to 800 × 600 of 1600 × 1200".
viewer-edit-cut-to = { $fullWidth } × { $fullHeight }のうち{ $width } × { $height }に切り抜く
viewer-edit-leave-title = 保存せずに終了しますか？
viewer-edit-leave = 保存せずに終了
viewer-edit-kept = { $name }として保存しました
viewer-edit-not-kept = 編集した画像を保存できませんでした
viewer-edit-not-opened = 画像を編集のために開けませんでした
viewer-edit-too-large-title = 大きすぎて編集できません
viewer-edit-too-large-message = 画像が{ $most } MBを超えています。画像の大きさは{ $most } MBまでです。代わりに縮小したコピーを作って編集できます。
viewer-edit-make-smaller = 縮小したコピーを作る

# Sources in tabs, bookmarks in a file (docs/plans/sources-in-tabs-bookmarks-and-the-scrolling-of-pages.md).
viewer-tabs = タブ
viewer-tab-add = ファイルを追加…
viewer-tab-add-title = タブにファイルを追加
viewer-tab-menu = タブのメニュー
viewer-tab-close = タブを閉じる
viewer-tab-close-others = ほかのタブを閉じる
viewer-tab-again = 新しいタブでもう一度開く
viewer-tab-in-library = 「ファイル」で表示
viewer-tab-gone = もう「ファイル」にありません
viewer-tabs-none = ファイルはまだありません
# The tooltip of the document's name in the cell of a file side.
viewer-sources-of = { $name }のタブ
viewer-places = ブックマークと目次
viewer-bookmark-here = ブックマークを追加
viewer-bookmarks = ブックマーク
viewer-bookmarks-none = ブックマークはまだありません
# The default name of a bookmark, and the small page said beside one.
viewer-bookmark-page = { $label }ページ
viewer-bookmark-name = ブックマークの名前
viewer-bookmark-rename = 名前を変更
viewer-bookmark-remove = 削除
viewer-bookmark-not-kept = ブックマークを保存できませんでした
viewer-contents = 目次
viewer-contents-none = 目次なし

# The tabs opened, files by their references, a file read in the library (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
viewer-back = 戻る

# Printing (docs/plans/printing.md, record 0075).
# The button in the bar of a file, and in the dialog of its pages, that prints.
viewer-print = 印刷…
# The dialog that asks which pages of a PDF to print, before they are drawn.
viewer-print-pages = 印刷するページ
viewer-print-all = { $count ->
    [1] この1ページ
   *[other] 全{ $count }ページ
}
# "From [3] to [10]": the words around two fields of page numbers.
viewer-print-from = ページ
viewer-print-to = ～
# Told while the pages are drawn for printing, before the system's dialog opens.
viewer-print-drawing = 印刷のために{ $count }ページを描いています…
viewer-print-stop = 中止
viewer-print-failed = 印刷のためにページを描けませんでした

# The button in the bar: words selected are a new document in the Inbox; with none, a part of the page is marked with the pointer.
viewer-to-notebook = インボックスへ
# The pages while a part of one is being marked.
viewer-mark-part = ページの一部を選ぶ
# The menu at the button, where the file belongs to more than one reference.
viewer-to-notebook-which = どの文献ですか？

# An image split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
viewer-edit-split = 分割
viewer-edit-split-line = 分割線
viewer-edit-split-order = ページの順序
viewer-edit-split-left-first = 左のページが先
viewer-edit-split-right-first = 右のページが先
viewer-edit-cut-away = 切り落とし
viewer-edit-cut-none = なし
viewer-edit-cut-little = 少し
viewer-edit-cut-more = 多め
viewer-edit-keep-split = 2つのファイルとして保存
# Where the image split is the picture of an element, which the two take the place of, each an element.
viewer-edit-keep-split-in-place = 2枚の画像として保存
viewer-edit-split-kept = 画像を2つのファイルに分割しました

# Straightening a crooked scan (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
viewer-edit-straighten = 傾きを補正
viewer-edit-angle = { $degrees }°
viewer-edit-straighten-find = 検出
viewer-edit-no-lines = テキストの行が見つかりませんでした

# One edit kept for all the pictures that stand under one element (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8): said where the element is not named (pictures-keep-all-under names it).
viewer-edit-keep-all = すべてに保存
