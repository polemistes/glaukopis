# A document: its view, the bar over it, what is done to elements, and
# the panels at the side with the references and the pictures.

project-list-unreadable = 文書を読み込めませんでした

## The view of a document

project-open-failed = 文書を開けませんでした
# Shown under the words above when nothing more is known of why.
project-open-failed-detail = 文書を開けませんでした。
# Said in the place of a document that is not opened because a later version of Glaukopis has written in it, in a form of the texts this version does not know.
project-later = この文書は、より新しいバージョンのGlaukopisで書かれています。開くにはGlaukopisを更新してください。
# Said where a document has images or tables with captions as an earlier version wrote them.
project-earlier = この文書は以前のバージョンのGlaukopisで書かれたままで、変換されていないため、開けません。中身は何も変わっていません。
# The same on a phone, which converts nothing.
project-earlier-phone = この文書は、以前のバージョンのGlaukopisで書かれています。先にコンピューターで開いてください。
# Asked at the start, before anything else is shown, where documents made by an earlier version of Glaukopis are on the computer: they are converted to this version, or the program is left with nothing changed. "Convert" and "Quit" are the two buttons of the question.
project-shaping-title = 以前のバージョンの文書
project-shaping-message = { $count ->
    [1] 以前のバージョンのGlaukopisで作られた文書が1件あります。これからこのバージョン用に変換します。変換前のものは、その文書の「以前のバージョン」に残ります。
   *[other] 以前のバージョンのGlaukopisで作られた文書が{ $count }件あります。これからこのバージョン用に変換します。変換前のものは、それぞれの「以前のバージョン」に残ります。
}
project-shaping-convert = 変換
project-shaping-quit = 終了
# Said in the otherwise empty window at the start, while the documents are read to see whether any was made by an earlier version.
project-shaping-looking = 文書を確認しています
# Said in the otherwise empty window while the documents are converted: how many are done, of how many.
project-shaping-converting = 文書を変換しています：{ $done } / { $count }
# Said in the otherwise empty window before the documents are converted, where the writer has more computers that are synchronized: what they have sent is fetched first. Beside it stands "Convert without waiting".
project-shaping-waiting = ほかのコンピューターから送られたものが漏れないように、届くのを待っています
# Said after the converting, over a list of the names of the documents that could not be converted. "Try again" and "Go on" are the two buttons.
project-shaping-failed-title = { $count ->
   *[other] { $count }件の文書を変換できませんでした
}
project-shaping-failed-message = { $count ->
   *[other] 変換前のまま残り、開くときにもう一度変換を試みます。
}
project-shaping-go-on = 続ける
project-fetching = 文書を取得しています
project-fetching-on-the-way = サーバーから取得しています。
project-not-saved = 未保存
# Said where a document that is shown no longer cannot be written to the disk.
project-kept-open = 「{ $name }」の最後の変更を保存できませんでした。保存できるまで開いたままになります。
project-redo = やり直す
project-view-this = この文書の表示
project-diagram = ダイアグラム
project-text = テキスト
project-one-at-a-time = 一つだけ表示
project-side-by-side = 分割表示
# The menu of the Split view button: what the second side shows.
project-beside-this = この要素を、ダイアグラムとテキストで
project-beside-element = 別の要素…
project-beside-project = 別の文書…
project-beside-element-title = 隣に表示：要素を選択
project-beside-show = 隣に表示
project-beside-title = 隣に表示：文書を選択
project-close-side = 表示を閉じる
project-references = 文献
project-pictures = 画像
project-side-tabs = 文書ペインに表示するもの
project-between-maps = 二つの側の境
project-between-pictures = 側と画像の境
project-between-references = 側と文書ペインの境

## When the sharing ends from the other side

project-unshared = 文書はもう共有されていません
project-unshared-this = この文書はもう共有されていません
project-left-out = 共同作業者から外れました
project-unshared-unfetched = まだ取得していなかったので、このコンピューターにはその内容が何もありません。
project-unshared-not-removed = 文書はまだ取得されていなかったため、文書の一覧から外せませんでした
project-unshared-kept = 共有した人がサーバーから削除しました。文書は今のまま手元に残り、一人で作業を続けられます。
project-left-out-kept = 文書は今のまま手元に残り、一人で作業を続けられます。これ以降にほかの人が書いたものは届きません。
project-understood = 了解

## Files dropped on the document

project-drop-picture = 画像は、それが属する要素の上にドロップしてください
project-cited-in = { $count ->
    [1] 文献を「{ $name }」で引用しました
   *[other] 文献{ $count }件を「{ $name }」で引用しました
}
# As above, where the element has no name.
project-cited-in-element = { $count ->
    [1] 文献を「要素」で引用しました
   *[other] 文献{ $count }件を「要素」で引用しました
}

## The bar over a document: where one is, and what is done with the element in view

# The name of an element that has none.
project-untitled = 無題
project-where = 現在の位置
# The tooltip of the crumb of the parent of the element in view, in the path over a side.
project-up-hint = 「{ $name }」へ上がる · Alt+Shift+↑
# Up to the element over the one in view: the arrow before the path over a side, the item in the menu of the element in view, and the small round button by it in the diagram.
project-leave-map = 「{ $name }」へ上がる
# The owl before the name of the document itself, in the first pane: up to all the documents.
# The sign of a document, read aloud, where it is shared.
project-badge-shared = { $name }、自分が共有
project-badge-joined = { $name }、参加中
# Said over the other pane while elements of one document are dragged over it.
project-copy-to-project = 「{ $name }」にコピー
project-move-to-project = 「{ $name }」に移動
project-document-into = ここにファイルを取り込む…
# Where an element came from: its sources and what is known of it, from its menu (record 0142).
project-from = 出どころ…
project-from-title = 「{ $name }」の出どころ
project-copied-to = 「{ $name }」にコピーしました
project-moved-to = 「{ $name }」に移動しました
project-other-projects = ほかの文書
project-send-failed = 「{ $project }」に書き込めませんでした。こちらでは何も変更していません。
project-send-no-element = その要素はもうその文書にありません。

## What is done to elements, in the diagram and in the text

project-write-text = テキストを書く
project-associate = 関連付ける…
project-leave-out = 印刷しない
# Of an element that is in no running text, and is printed where a box on the pages shows it: in its menu, and where it stands.
project-only-in-boxes = ボックス内のみ
# Whether the element's name is printed as a heading: as the document says (by the level in Look), or said of the element.
project-printed = 見出しとしての名前
project-printed-usual = 文書のとおり
project-printed-yes = 表示する
project-printed-no = 表示しない
# What an element is set as in its document, in place of what it is by where it stands: a level (Part, Chapter) or an other part (Preface).
project-set-as = 部分として設定
# Of the top of a project: a part is put in under it.
project-insert-part = 部分
project-set-as-stands = 位置のとおり
project-set-as-levels = レベル
project-set-as-others = その他の部分
project-set-as-more = その他…
project-set-as-own = 独自の部分…
project-set-as-own-title = 独自の部分
project-set-as-own-called = 名前
project-set-as-own-create = 作成
# Whether the name of an element has a number before it, as 2.1: as the document has it (by its type), or said of the element.
project-number = 番号
project-number-usual = 文書のとおり
project-number-yes = 番号あり
project-number-no = 番号なし
# Copying or moving elements to the document itself, to one of its trees, or to another document.
project-copy-to = コピー先
project-cut = 切り取り
project-join = 結合
project-joined = { $count }個の要素を結合しました
project-cut-not-removed = 切り取ったものを貼り付けましたが、元の文書から取り除けませんでした
project-copy = コピー
# Pasting what was copied under the element the menu is of.
project-paste-under = この下に貼り付け
project-move-to = 移動先
# Opening a dialog with the tree of the document, to choose where the elements go: first in Copy to and Move to.
project-choose-where = 場所を選択…
# The title of the dialog that chooses where elements are copied to: the name of the one copied, or how many.
project-pick-copy-title = { $count ->
    [1] 「{ $name }」のコピー先
   *[other] 要素{ $count }個のコピー先
}
project-pick-move-title = { $count ->
    [1] 「{ $name }」の移動先
   *[other] 要素{ $count }個の移動先
}
# The buttons of the dialog, saying what will be done with the element chosen.
project-pick-copy = ここにコピー
project-pick-move = ここに移動
project-pick-find = 名前で要素を探す
project-pick-none = その名前の要素はありません
# Why an element cannot be chosen, when it is hovered.
project-pick-itself = 要素を、それ自身やその下にあるものの中には入れられません
project-tidy-branch = この枝を整理
project-place-automatically = 自動で配置
project-itself-stays = 文書自体は残ります
project-itself-stays-detail = 文書は一覧から削除します。
# One element was deleted, with the elements that were under it.
project-deleted = { $under ->
    [0] 「{ $name }」を削除しました
   *[other] 「{ $name }」を、その下の要素{ $under }個とともに削除しました
}
project-deleted-many = 要素{ $count }個を削除しました

project-delete-busy-title = ここで書いている人がいます
# $names: those who are at what would be deleted, as a list.
project-delete-busy-message = { $count ->
    [1] { $names }が
   *[other] { $names }の{ $count }人が
}、削除されるところで作業しています。今そこで書かれているものは一緒に失われ、元に戻せません。
project-delete-busy-confirm = それでも削除

## An element, open for writing, and as it is shown when the pointer rests on it

project-element = 要素
project-name-placeholder = 名前
project-write-here = ここに書きます。@と入力すると引用できます。
project-words = { $count }語
project-read-on = ダブルクリックで続きを読む
project-left-out-of-document = 印刷しない

## The panels at the side: the references and the pictures

# The two choices of the references: those the document cites anywhere in it, or every one of the library.
project-references-cited = 引用済み
# The two choices of the images: those the texts of the document show, or every one of the library.
project-pictures-used = 使用中
# The second choice of both lists.
project-all = すべて
project-nothing-found = 見つかりません
project-edit-reference = 文献を編集…
# The label of the plus that opens the menu of adding references: a new one, or from files and text.
project-add-references = 文献を追加
project-which-references = 表示する文献
project-search-references = 文献を検索
project-library-empty = 文献はまだありません
project-library-empty-hint = 文献を追加するか、手元の文献をインポートしてください。
project-no-references = まだ文献はありません
project-no-references-hint = 書きながら引用した文献がここに一覧されます。引用するには、テキストの上の「引用する」を選ぶか、@と入力します。
project-cited-in-heading = 引用箇所
project-not-cited = この文書では引用されていません。
project-references-drag = 文献をテキストの中にドラッグするとそこで引用し、要素の上にドラッグするとそのテキストの末尾で引用します。
# The count is of the references the document cites that the library lacks.
project-references-foreign = { $count ->
   *[other] この文書の{ $count }件は手元の文献にありません。
}
project-open-picture = 開く…
project-put-into-text = テキストに入れる
project-add-pictures = ファイルから画像を追加
project-which-pictures = 表示する画像
project-search-pictures = 画像を検索
project-a-picture = 画像
project-not-on-computer = このコンピューターにはありません
# An image whose file has no Description (files.ftl): its caption, which stands in the text, is another thing.
project-nothing-said = 説明なし
project-no-pictures = まだ画像はありません
project-no-pictures-hint = 文書のテキストに使われている画像がここに一覧されます。「ファイル」にある画像は、どれも「すべて」で見られます。
project-pictures-drag = 画像をテキストの中にドラッグするとそこに入り、要素の上にドラッグするとそのテキストの末尾に入ります。
# The count is of the images that are used and are not among the files of this computer.
project-pictures-absent-project = { $count ->
   *[other] この文書の{ $count }枚はこのコンピューターにありません。
}

## Shared by the diagram and the text

# A count of elements that stands alone, as a label of what is dragged.
project-elements = 要素{ $count }個
# One of the others who work on a shared document is at an element.
project-other-here = { $name }がここにいます
project-link-placeholder = 語句
project-link-label = 関連付けの語句
# The menu of an association, in the diagram and in the margin of the text.
project-link-arrow = 矢印
project-link-arrow-none = 矢印なし
# An arrow that points at the element named.
project-link-arrow-to = 「{ $name }」へ
project-link-arrow-both = 両方向
project-link-colour = 色
project-link-colour-none = 色なし

## A copy and its original.
copy-title = コピーとその原本
copy-from = 「{ $name }」からコピー
copy-original-changed = コピーしてから、または前回確認してから、原本が変わっています。
copy-original-same = 原本はコピーしたときのままです。
copy-original-unknown = コピーしてから原本が変わったかどうかはわかりません。それを記録するようになる前に作られたコピーです。
copy-original-gone = 原本はもうありません。
copy-how-shown = 下では、原本にだけあるものを取り消し線で、このコピーにだけあるものを印を付けて示します。
copy-alike = 名前とテキストは同じです。語以外のもの（引用、画像、文字飾り）は違うかもしれません。
copy-only-original = 原本にだけある
copy-only-copy = このコピーにだけある
copy-go = 原本へ移動
copy-seen = このコピーをこのままにする
copy-take = 原本の名前とテキストを取り入れる
copy-changed-mark = コピーしてから原本が変わっています
copy-compare = 原本と比較…
copy-copied-from = 「{ $name }」からコピー
copy-copied-from-changed = 「{ $name }」からコピー（その後に変更あり）

## How far the writing of an element has come, as its writer says.
status = 状態
status-idea = アイデア
status-draft = 下書き
status-done = 完了
status-none = 状態なし
# Of an element, where its status is shown: "Draft · 340 words".
status-of = { $status } · { $count }語
status-count-idea = アイデア{ $count }個
status-count-draft = 下書き{ $count }個
status-count-done = 完了{ $count }個
# The words of the drafts and of what is done, in a document.
status-words-written = 執筆済み{ $count }語
status-progress = 進み具合

## The path over each side, and the sides (stage 4 of the list, the path and the window as it was left)
# The chevron at the start of a path, which opens the menu of all documents.
# The crumb … in a path too long for its cell, whose menu has the crumbs hidden behind it.
project-path-hidden = パスの続き
project-switch-sides = 左右を入れ替える

## Stage 3 of the sides, the panes and the bars (agent "bars")
project-bar-document = 文書
project-badge-offline = サーバーに接続できません
project-badge-refused = サーバーが最新の変更を受け付けません

## Export and print from the bar of a side (record 0091)
# The buttons in the bar of a side that print and export its document, whether the typesetting pane is open or not.
project-bar-print = 印刷…
project-bar-export = 書き出す…
# Beside Print… in More: the document printed as a booklet, the pages two to a sheet, folded and stapled.
project-bar-print-booklet = 小冊子として印刷…
# Told at once when a document is printed with the typesetting pane closed, while the pages are set.
project-print-setting = ページを組版しています…

## Fewer words, stage 2 (agent "chrome")

project-add-child = 子要素を追加
project-add-sibling = 同じ階層に要素を追加
project-delete-promote = 削除して下位要素を一段上げる
# An element deleted, and what is under its name kept: the text at the end of what stands before it,
# the sub-elements one level up.
project-delete-keep-text = 削除してテキストは残す
project-delete-keep-all = 削除してテキストと下位要素は残す
project-delete-with = 下位要素ごと削除

## A file shown in a side of the window (2026-10-26).

project-show-file = ファイルを表示
# Where a work has several files: one item for each, by its name.
project-show-file-named = 「{ $name }」を表示
# Over the document pane while the side that has the focus shows a file: the document is that of the other side.
project-document-of-other = もう一方の側の文書

# One place for files (ADR 0070): what the list of all the images says where there are none.
project-library-no-images = 「ファイル」に画像はありません
project-library-no-images-hint = ファイルから画像を追加するか、テキストにドロップしてください。

# The tabs opened (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
project-beside-tabs = 文書のタブ
project-beside-surface = キャンバス

# An element that is typeset by itself, with pages of its own.
# In the menu of an element; checked on one that is, where choosing it turns it off, and grey at the top, which always is.
project-make-document = ここから組版
# In the same menu: what is written in a new box on the pages goes in this element. Checked where it does.
project-new-texts-here = 新しいテキストをここに
# The sign of such an element, in the path, the list and the diagram.
project-the-document = ここから組版
