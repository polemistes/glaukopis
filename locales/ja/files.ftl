# The files of the library, images among them: in folders of their own,
# each file belonging to no reference, to one or to several. The view stands
# in the library's place.

files-title = ファイル
files-all = すべてのファイル
files-file = ファイル
files-unread = ファイルを読み込めませんでした
files-count = { $count }個のファイル
files-shown-of = { $count }個中{ $shown }個のファイル
files-selected-of = { $count }個中{ $selected }個を選択
files-selected = { $count }個のファイルを選択中

## The types of files (a type, never a kind: kind is a paragraph's and a run of words').

files-kind = ファイルの種別
files-kind-pdf = PDF
files-kind-picture = 画像
files-kind-document = テキストファイル
files-kind-font = フォント
files-kind-other = その他のファイル

## Taking in.

files-add = ファイルを追加…
files-add-title = ファイルを追加
files-add-folder = フォルダーを追加…
files-add-folder-title = フォルダーを追加
files-more = その他の追加方法
files-taking-in = { $count ->
    [1] ファイルを収めています…
   *[other] { $count }個のファイルとフォルダーを収めています…
}
files-taking-in-progress = { $count }個中{ $done }個を収めています：{ $name }
files-taken-in = { $count }個のファイルを収めました
files-same = { $count }個はすでにありました
files-folders-made = { $count }個のフォルダーを作りました
files-problems = { $count }個は読み込めませんでした
files-taken-none = 何も収めませんでした
files-take-in-failed = ファイルを収められませんでした

## Empty, searched and filtered.

files-empty = ファイルはまだありません
files-empty-text = ファイルやフォルダーを追加するか、ここにドロップしてください。どの種別のファイルも保管できます。フォルダーは、中のフォルダーごと追加されます。
files-folder-empty = このフォルダーには何もありません
files-folder-empty-text = ここにファイルをドロップするか、別のフォルダーからドラッグしてください。
files-search = ファイルを検索
files-search-in = { $name }内を検索
files-search-clear = 検索をクリア
files-nothing-found = 見つかりませんでした
files-nothing-found-text = 名前にも、属する文献にも、その語を含むファイルはありません。
files-nothing-passes = ここにはフィルターに合うファイルがありません。
files-filters = フィルター
files-filters-on = フィルター：{ $count }個がオン
files-filter-kind = 種別
files-filter-all = すべての種別
files-filter-pdf = PDF
files-filter-picture = 画像
files-filter-document = テキストファイル
files-filter-font = フォント
files-filter-other = その他のファイル
files-filter-unassigned = 未割り当てのみ
files-filter-search-all = すべてのフォルダーで検索
# A row of a type over the folders, with no file of it.
files-type-empty = この種別のファイルはありません
files-filter-clear = フィルターをクリア
files-sort = 並べ替え
files-sort-name = 名前順
files-sort-reference = 文献順
files-sort-added = 追加日順
files-sort-size = サイズ順
# Which way the files are sorted, in the menu of Sort under what they are sorted by: the words fit what that is.
files-sort-a-z = 昇順
files-sort-z-a = 降順
files-sort-newest = 新しい順
files-sort-oldest = 古い順
files-sort-largest = 大きい順
files-sort-smallest = 小さい順
files-sort-pdfs-first = PDFが先
files-sort-others-first = その他のファイルが先

## The list.

files-no-reference = 文献なし
files-missing = 見つかりません
files-reveal = ファイルマネージャーで表示
files-move = 移動…
files-move-to = 移動先
files-move-failed = ファイルを移動できませんでした
files-at-top = 最上位

## Folders.

files-folders = フォルダー
files-folders-hint = フォルダーはファイルを整理します。どのファイルも置き場所は一つです。追加したフォルダーは、その中のフォルダーを保ちます。
files-folder-new = 新しいフォルダー
files-folder-new-in = { $name }に新しいフォルダー
files-folder-new-inside = 中に新しいフォルダー
files-folder-name = フォルダーの名前
files-folder-name-failed = フォルダーに名前を付けられませんでした
files-folder-move-to = 移動先
files-folder-to-top = 最上位へ
files-folder-move-failed = フォルダーを移動できませんでした
files-folder-expand = 開く
files-folder-collapse = 閉じる
files-folder-delete = フォルダーを削除
files-folder-delete-title = フォルダー「{ $name }」を削除しますか？
files-folder-delete-empty = フォルダーは空です。
files-folder-delete-subfolders = { $count ->
    [1] このフォルダーにはサブフォルダーが1個あります。どうしますか？
   *[other] このフォルダーにはサブフォルダーが{ $count }個あります。どうしますか？
}
files-folder-move-up = 一つ上の階層へ移す
files-folder-delete-all-under = この下のフォルダーをすべて削除
files-folder-delete-files = { $count ->
    [1] このフォルダーにはファイルが1個あります。どうしますか？
   *[other] このフォルダーにはファイルが{ $count }個あります。どうしますか？
}
files-folder-delete-files-under = { $count ->
    [1] このフォルダーとその下のフォルダーにはファイルが1個あります。どうしますか？
   *[other] このフォルダーとその下のフォルダーにはファイルが{ $count }個あります。どうしますか？
}
# Said after the question above, where files to be deleted belong to references.
files-folder-delete-files-assigned = { $count ->
    [1] そのうち1個は文献に属していて、その文献からはなくなります。
   *[other] そのうち{ $count }個は文献に属していて、それらの文献からはなくなります。
}
files-folder-files-to-parent = 親フォルダーに移す
files-folder-files-delete = 削除
files-folder-delete-failed = フォルダーを削除できませんでした

## The pane of a file.

files-name = 名前
files-references = 文献
files-unassigned = 未割り当て：どの文献にも属していません。
files-assign = 文献に割り当てる…
files-assign-title = 「{ $name }」を文献に割り当てる
files-assign-failed = ファイルを割り当てられませんでした
files-unassign = 「{ $name }」から外す
files-unassign-failed = ファイルを文献から外せませんでした
files-about = ファイルの詳細
files-size = ファイルサイズ
files-pages = ページ
# $text is one of the three below.
files-pdf-pages = { $count }ページ · { $text }
files-pdf-has-text = テキストあり
files-pdf-no-text = テキストなし
# Shown as the pages of a PDF that could not be looked at; the reason is what the reading said.
files-pdf-unread = 読み込めませんでした：{ $reason }
files-pdf-some-text = うち{ $count }ページはテキストなし
files-added = 追加日
files-origin = 元の場所
files-searchable = 検索可能にする…
files-read-into = テキストをインポート…
files-read-text = テキストを読み取る…
# A copy of an image without what the file says of itself: where and when a
# photograph was taken, with what, and by whom.
files-without-details = メタデータを除いたコピー
files-without-details-done = { $name }として保存しました
files-without-details-nothing = 取り除くメタデータがありません
files-without-details-failed = メタデータを取り除けませんでした
files-bring-in = 要素として取り込む…
files-rename-failed = ファイルの名前を変更できませんでした

## Removing.

files-remove = 外す
files-remove-title = 「{ $name }」を外しますか？
files-remove-message = ファイルは削除されます。
files-remove-message-assigned = { $count ->
    [1] このファイルは{ $names }に属していて、その文献からはなくなります。ファイルは削除されます。
   *[other] このファイルは{ $count }件の文献（{ $names }）に属していて、それらの文献からはなくなります。ファイルは削除されます。
}
files-remove-many-title = { $count }個のファイルを外しますか？
files-remove-many-message = ファイルは削除されます。
files-remove-many-assigned = { $count ->
    [1] そのうち1個は文献に属していて、その文献からはなくなります。ファイルは削除されます。
   *[other] そのうち{ $count }個は文献に属していて、それらの文献からはなくなります。ファイルは削除されます。
}
files-remove-failed = ファイルを外せませんでした
# Said in the question where removing the files leaves folders empty; folders empty before are not counted.
files-remove-folders-left = これにより、{ $count }個のフォルダーが空になります。
files-remove-with-folders = 外して、空のフォルダーも削除
files-remove-keep-folders = 外して、フォルダーは残す
files-removing = { $count }個のファイルを外しています…
files-removed = { $count ->
    [0] 外したファイルはありません
   *[other] { $count }個のファイルを外しました
}
files-removed-folders = 空のフォルダー{ $count }個も削除しました
# When references are deleted: their files go too, unless another reference has them.
files-remove-with-files = ファイルごと削除

## Choosing a reference.

files-choose-reference = 文献を選ぶ
files-choose-search = 著者、タイトル、年で検索
files-choose-references = 文献
files-choose-none = その語を含む文献はありません。
files-choose-empty = 文献はまだありません。
files-choose-more = …ほか{ $count }件：検索して見つけてください
files-choose-files = ファイル
files-choose-files-search = 名前、またはファイルが属する作品で検索
files-choose-files-none = 該当するファイルはありません
files-choose-add = { $count ->
    [0] ファイルを追加
   *[other] { $count }個のファイルを追加
}
files-added-to = 「{ $title }」に{ $count }個のファイルを追加しました
files-choose-new = 新しい文献…
files-choose = 選択

## Nothing selected.

files-none-selected = ファイルが選択されていません
files-none-selected-text = ファイルを選ぶと、詳細が表示されます。
# $name is the folder in view, or “All files”.
files-tally = { $name }：{ $count }個のファイル、うち{ $unassigned }個は文献なし

## The going-through: files given to their references.

files-go-through-head = ファイルを文献に割り当てる…
files-go-through-chosen = { $count ->
    [1] 順に確認する…
   *[other] この{ $count }個を順に確認する…
}
files-go-through-nothing = ここのファイルはすべて文献に属しています
files-folder-go-through = 未割り当てのファイルを順に確認…
# The bar at the head of the files, while files of the folder in view belong to no reference.
files-unassigned-here = ここにはどの文献にも属さないファイルが{ $count }個あります。
files-unassigned-go = 順に確認する…
files-unassigned-hide = 隠す
files-going-title = ファイルを文献に割り当てる
files-going-subtitle = { $count }個のファイル
files-going-finding = { $count ->
    [1] ファイルを調べています…
   *[other] { $count }個のファイルを調べています…
}
files-going-progress = { $count }個中{ $done }個：{ $name }
files-going-finding-hint = 各ファイルの中の識別子とタイトル、それにファイルの名前を調べ、最初のページを手元の文献と照らし合わせます。わかったことは、アプリケーションを開いているあいだ保持されます。
files-going-stop = 中止
files-going-failed = ファイルを調べられませんでした
files-going-all-certain = 確実に見つかったもの（{ $count }個）：
files-going-all-probable = 推定で見つかったもの（{ $count }個）：
files-going-all-new = サービスから得た新しいもの（{ $count }個）：
files-going-all-nothing = 何も見つからなかったもの（{ $count }個）：
files-going-this-new = 新しい文献
files-going-show-all = { $count }個すべて表示
files-going-what = { $name }の文献
files-going-this = これ
files-going-other = 別の文献…
files-going-new = 新しい文献…
files-going-later = あとで
files-going-certain = 確実
files-going-probable = 推定
files-going-which = 提案された文献
# $origin is where the description comes from: a service, or the file.
files-going-lookup = 新しい文献 · { $origin }から
files-going-nothing = 見つかりませんでした
files-going-chosen = 選択済み
files-going-made-here = ここで作成
files-going-none = どのファイルも順に確認できませんでした。
# The files the going-through did not reach, as when it was stopped: they keep no reference, and the bar offers them again.
files-going-not-reached = { $count ->
    [1] 1個のファイルは確認していません。そのままにして、次の機会に残します。
   *[other] { $count }個のファイルは確認していません。そのままにして、次の機会に残します。
}
files-going-counts = 割り当て{ $assign }個、あとで{ $later }個
files-going-done = { $count ->
    [0] 割り当てるものはありません
   *[other] { $count }個のファイルを文献に割り当てる
}
files-going-applying = ファイルを文献に割り当てています…
files-going-source = ファイル
files-going-assigned = { $count ->
    [0] 割り当てたファイルはありません
   *[other] { $count }個のファイルを割り当てました
}
files-going-made = 新しい文献{ $count }件
files-going-later-count = あとで{ $count }個
files-going-undo = 元に戻す
files-going-undone = { $count ->
    [0] 取り消した割り当てはありません
   *[other] { $count }個のファイルの割り当てを取り消しました
}
files-going-undone-made = 新しい文献{ $count }件を削除しました
# In the menu of the head of the files, while the last going-through can be undone.
files-undo-last = 元に戻す：{ $count }個のファイルの文献への割り当て

## Exporting.

files-export-folder-title = 書き出し先のフォルダーを選ぶ
files-export-title = { $count }個のファイルを書き出す
files-export-all-what = 次に選ぶフォルダーに、すべてのファイルを、その文献の名前（著者 年 - タイトル）で、文献のないものは自身の名前で書き出します。手元のフォルダーは、その中のフォルダーになります。
files-export-folder-what = このフォルダーのファイルを、次に選ぶフォルダーに、それぞれの文献の名前で、文献のないものは自身の名前で書き出します。この下のフォルダーは、その中のフォルダーになります。
files-export-files-what = { $count ->
    [1] ファイルを、次に選ぶフォルダーに、その文献の名前で、文献がなければ自身の名前で書き出します。
   *[other] ファイルを、次に選ぶフォルダーに、それぞれの文献の名前で、文献のないものは自身の名前で書き出します。
}
files-export-bib = references.bibを付ける
files-export-bib-hint = ファイルが属する作品の一覧です。それぞれが書き出したファイルの場所を示すので、ZoteroやJabRefはフォルダーをまるごと読み込めます。
files-export-go = フォルダーを選ぶ…
files-exporting = { $count ->
    [1] ファイルを書き出しています…
   *[other] { $count }個のファイルを書き出しています…
}
files-exporting-progress = { $count }個中{ $done }個を書き出しています：{ $name }
files-exported = { $count ->
    [0] 書き出したファイルはありません
   *[other] { $count }個のファイルを書き出しました
}
files-exported-folders = フォルダー{ $count }個
files-exported-bib = references.bib付き
files-exported-stopped = 中止（残り{ $count }個）
files-exported-show = 表示
files-export-failed = ファイルを書き出せませんでした
files-reveal-failed = フォルダーを表示できませんでした
files-export = 書き出す…
files-export-chosen = この{ $count }個を書き出す…
files-export-all = すべてのファイルを書き出す…

## A file shown in a side of the window (2026-10-26).

files-show = 文書のタブに追加…
files-open-elsewhere = 別のプログラムで開く

## The pane of a file in order (record 0161).

# Shows a PDF or an image on the side of the details.
files-view-file = ファイルを表示
files-rename = 名前を変更
# The tooltip of the file's name at the head of its pane.
files-rename-hint = 2回押すか、F2キーで名前を変更
# Where a program was chosen for files of the type: "Open in GIMP".
files-open-in = { $program }で開く
files-open-with = プログラムを指定して開く…
# The title of the window in which the program is chosen as a file.
files-open-with-title = 「{ $name }」を開くプログラム
# What the window offers to choose, on macOS.
files-open-with-programs = アプリケーション
# Where a program was chosen for the type: another, or the one the system has.
files-open-with-other = 別のプログラム…
files-open-with-system = システムの既定

# One place for files: images are files of the library (ADR 0070).
files-add-images = 画像を追加…
# After images were taken in to stand in texts; $name is the first of them.
files-images-taken-in = { $count ->
    [1] 「{ $name }」を「ファイル」に入れました
   *[other] 画像{ $count }枚を「ファイル」に入れました
}

# One place for files, the view (ADR 0070).
files-view = 表示
files-as-list = 一覧
files-as-grid = サムネイル
files-size-small = 小
files-size-medium = 中
files-size-large = 大
files-include-subfolders = サブフォルダーも含める
files-sort-kind = 種別順
# Where a file is used, where it belongs to no reference: as an image in a text.
files-column-used = 使用先
files-used-figure = { $project }の画像
files-used-figures = { $count }件の文書の画像
files-used-font = { $project }のフォント
files-used-fonts = { $count }件の文書のフォント
# The profile of a printing press, a file a printer sent, carried by documents that are exported for that press.
files-used-profile = { $project }の印刷機プロファイル
files-used-profiles = { $count }件の文書の印刷機プロファイル
files-used-nowhere = まだ使われていません
files-pixels-label = 解像度
files-pixels = { $width } × { $height }
# Of an image, for those who cannot see it.
files-alt = 説明
files-preview-none = この種別のファイルにはプレビューがありません
# Before the name of the file a copy was made from, to stand in a text, by editing or to be smaller; the name is a link.
files-made-from = 作成元
# Said when a file that is an image in documents is to be removed.
files-remove-used = { $count ->
   *[other] このファイルは{ $count }件の文書で画像として使われていて、その場所には何も表示されなくなります。
}
# Said when a font that documents are set in is to be removed.
files-remove-used-font = { $count ->
   *[other] { $count }件の文書がこのフォントで組まれていて、フォントがインストールされていないところでは見た目が変わります。
}
# Said when the profile of a press is to be removed, which documents are exported for.
files-remove-used-profile = { $count ->
   *[other] これは{ $count }件の文書の書き出しに使う印刷機のプロファイルで、これがないと書き出せません。
}

# The same three, said where several files are to be removed.
files-remove-many-used = { $count ->
   *[other] この中には{ $count }件の文書で使われている画像があり、その場所には何も表示されなくなります。
}
files-remove-many-used-font = { $count ->
   *[other] { $count }件の文書がこの中のフォントで組まれていて、フォントがインストールされていないところでは見た目が変わります。
}
files-remove-many-used-profile = { $count ->
   *[other] この中には{ $count }件の文書の書き出しに使う印刷機のプロファイルがあり、これがないと書き出せません。
}

# A simple image editor (docs/plans/a-simple-image-editor.md): the copies made from a file, as links.
files-copies = このファイルから作ったコピー

# Files by their references, named on request, and a menu of documents for the tabs.
files-tabs-no-project = 追加先の文書がありません
files-added-to-tabs = { $project }のタブに追加しました
files-already-in-tabs = すでに{ $project }のタブにあります
files-show-tabs = 表示
files-name-by-reference = 文献に基づいて名前を付ける
files-name-by-references = それぞれの文献に基づいて名前を付ける
files-named = { $count }個のファイルに、文献に基づく名前を付けました
files-named-kept = 文献のない{ $count }個は名前をそのままにしました
files-named-none = 名前はすでに文献に基づいていました

## A file of the store taken out of Glaukopis from wherever it is seen (2026-11-26).

# On the clipboard as a file, which a file manager or another program pastes; a picture as a picture too.
files-copy = コピー
files-copy-chosen = この{ $count }個をコピー
# Of image snippets selected, their pictures.
files-copy-images = { $count ->
    [1] 画像をコピー
   *[other] { $count }枚の画像をコピー
}
files-copied = { $count ->
    [1] コピーしました
   *[other] { $count }個のファイルをコピーしました
}
files-copy-failed = ファイルをコピーできませんでした

## A PDF made smaller by its images (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 2).

# In the menu of a PDF; a dialog follows.
files-make-smaller = 小さくする…
files-smaller-title = 「{ $name }」を小さくする
# Under the title of the dialog.
files-smaller-beside = 新しいファイルをその隣に作ります。
files-smaller-resolution = 解像度（dpi）
# Of the resolution and of the colour: the images as they are.
files-smaller-as-it-is = 変更なし
# How good the JPEG of each image is made.
files-smaller-quality = 品質
files-smaller-high = 高
files-smaller-medium = 中
files-smaller-low = 低
files-smaller-colour = 色
files-smaller-grey = グレースケール
files-smaller-black-white = 白黒
# What it will come to, found on a few of its images: the size now, and the size after.
files-smaller-about = { $before } → 約{ $after }
files-smaller-trying = 試しています…
files-smaller-no-images = 画像がありません。
files-smaller-none = 小さくなるものはありません。
files-smaller-go = 小さくする
# In the line at the foot of the window, while it is made.
files-smaller-working = 「{ $name }」を小さくしています…
files-smaller-progress = 「{ $name }」を小さくしています：画像{ $count }枚中{ $done }枚目
# The message when it is made: the size before, and the size after.
files-smaller-made = 小さくしました：{ $before } → { $after }
files-smaller-left = { $count ->
    [1] 1枚の画像はそのままにしました
   *[other] { $count }枚の画像はそのままにしました
}
files-smaller-nothing = 「{ $name }」には、小さくできるものがありませんでした
files-smaller-failed = 「{ $name }」を小さくできませんでした

## The reference of one file, and the services searched by title (record 0156).

files-find = 文献を探す…
files-find-title = 「{ $name }」の文献
files-find-finding = 文献を探しています…
files-find-read = ファイルから読み取ったもの
files-find-read-title = タイトル
files-find-read-people = 著者等
files-find-read-year = 年
files-find-read-number = 番号
files-find-read-nothing = 何も読み取れませんでした。
files-find-proposals = 提案
files-find-words = 検索する語
files-find-search = 検索
files-find-stop = 中止
files-find-this = これ
files-find-other = 別の文献…
files-find-new = 新しい文献
files-find-given = { $reference }に割り当てました
files-find-failed = 文献を見つけられませんでした
files-find-give-failed = ファイルを文献に割り当てられませんでした
files-proposed-searched = 新しい文献 · { $source }から、タイトルで
files-proposed-words = 新しい文献 · { $source }から、検索した語で
files-proposed-sent = 検索した語：{ $words }
files-going-search-titles = 番号が見つからないものはタイトルで検索
files-going-searching = タイトルで検索しています…

## A copy of a PDF without what is chosen (record 0157; stage 2 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# In the menu of a PDF, beside Make smaller… (Unclutter file, record 0169); a window follows that lists what the file holds besides its pages.
files-unclutter = ファイルを整理…
# The same, for several PDFs at once.
files-unclutter-many = ファイルを整理…
files-without-title = 「{ $name }」から次を除いたコピー
# Under the title of the window.
files-without-beside = 新しいファイルをその隣に作ります。
files-without-reading = 読み取っています…
files-without-nothing = 取り除けるものは含まれていません。
# The kinds of things a PDF holds besides its pages, each with a box.
files-without-kind-comments = コメントと注釈
files-without-kind-repeated = 繰り返される画像
files-without-kind-links = リンク
files-without-kind-bookmarks = ブックマーク
files-without-kind-attached = 添付ファイル
files-without-kind-forms = フォーム
files-without-kind-scripts = スクリプト
files-without-kind-thumbnails = サムネイル
files-without-kind-about = メタデータ
files-without-kind-programs = アプリケーションのデータ
files-without-kind-unseen = 隠れたテキスト層
# How many of each kind there are.
files-without-count-comments = { $count ->
    [1] 1件のコメント
   *[other] { $count }件のコメント
}
files-without-count-links = { $count ->
    [1] 1個のリンク
   *[other] { $count }個のリンク
}
files-without-count-bookmarks = { $count ->
    [1] 1個のブックマーク
   *[other] { $count }個のブックマーク
}
files-without-count-attached = { $count ->
    [1] 1個のファイル
   *[other] { $count }個のファイル
}
files-without-count-forms = { $count ->
    [1] 1個のフィールド
   *[other] { $count }個のフィールド
}
files-without-count-scripts = { $count ->
    [1] 1個のスクリプト
   *[other] { $count }個のスクリプト
}
files-without-count-thumbnails = { $count ->
    [1] 1ページに
   *[other] { $count }ページに
}
files-without-count-programs = { $count ->
    [1] 1か所に
   *[other] { $count }か所に
}
files-without-count-unseen = { $count ->
    [1] 1ページに
   *[other] { $count }ページに
}
# Of a picture repeated: on how many pages it is drawn.
files-without-on-pages = { $count ->
    [1] 1ページに
   *[other] { $count }ページに
}
# What stands for a picture repeated: its size in pixels.
files-without-picture-alt = { $width } × { $height }の画像
files-without-signed = PDFは署名されていますが、コピーは署名されません。
files-without-filled = 入力した内容は、フォームといっしょに取り除かれます。
# What the copy comes to: the size now, and the size after.
files-without-comes-to = { $before } → 約{ $after }
files-without-go = コピーを作る
# In the line at the foot of the window, while it is made.
files-without-working = 「{ $name }」のコピーを作っています…
files-without-progress = 「{ $name }」のコピーを作っています：{ $count }ページ中{ $done }ページ目
# The message when it is made: the size before, and the size after.
files-without-made = コピーを作りました：{ $before } → { $after }
files-without-failed = 「{ $name }」のコピーを作れませんでした

## Many PDFs made smaller or copied together (record 0158; stage 4 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# Under the title of both windows for many.
files-many-beside = それぞれの新しいファイルは、元のPDFの隣に作られます。元のファイルは削除されません。
files-many-stop = 中止
# Said where the estimates or the reading were stopped before the end.
files-many-stopped = { $count }個中{ $done }個で中止しました
# A fold of the list: the files that could not be read.
files-many-failed = { $count ->
    [1] 1個のファイルを読み取れませんでした
   *[other] { $count }個のファイルを読み取れませんでした
}
# After Undo: the files made of many removed again.
files-many-undone = { $count ->
    [1] 作成したファイルを削除しました
   *[other] 作成した{ $count }個のファイルを削除しました
}
files-many-undo-failed = 作成したファイルを削除できませんでした
files-smaller-many-title = { $count }個のPDFを小さくする
# While what each comes to is found, one file after another.
files-smaller-many-trying = { $count }個中{ $done }個を試しています：{ $name }
# What one file comes to: its size now, and about what it will be.
files-smaller-many-row = { $before } → 約{ $after }
files-smaller-many-no-images = 画像なし
files-smaller-many-not-tried = 未試行
# A fold of the list: the files that would be less than a tenth smaller.
files-smaller-many-little = { $count ->
    [1] 効果の小さいファイルが1個
   *[other] 効果の小さいファイルが{ $count }個
}
# Under the list: the files ticked, what they are together, and about what they come to.
files-smaller-many-sum = { $count ->
    [1] 1個のファイル、{ $before } → 約{ $after }
   *[other] { $count }個のファイル、{ $before } → 約{ $after }
}
files-smaller-many-go = 小さくする（{ $count }）
files-smaller-many-unread = ファイルがどれだけ小さくなるか調べられませんでした
# In the line at the foot of the window, while they are made.
files-smaller-many-working = { $count }個のPDFを小さくしています…
files-smaller-many-progress = { $count }個中{ $done }個を小さくしています：{ $name }
# The message when they are made: how many, and their sizes together before and after.
files-smaller-many-made = { $count ->
    [1] 1個のファイルを小さくしました：{ $before } → { $after }
   *[other] { $count }個のファイルを小さくしました：{ $before } → { $after }
}
files-smaller-many-left = { $count ->
    [1] 1個は小さくならなかったため、新しいファイルは作りませんでした
   *[other] { $count }個は小さくならなかったため、新しいファイルは作りませんでした
}
files-smaller-many-not-made = { $count ->
    [1] 1個は小さくできませんでした
   *[other] { $count }個は小さくできませんでした
}
files-smaller-many-nothing = 小さくできるものはありませんでした
files-smaller-many-failed = ファイルを小さくできませんでした
files-without-many-title = { $count }個のPDFから次を除いたコピー
# While what each file holds is read, one file after another.
files-without-many-reading = { $count }個中{ $done }個を読み取っています：{ $name }
# After how many of a kind there are, over many files: in how many files.
files-without-in-files = { $count ->
    [1] 1個のファイルに
   *[other] { $count }個のファイルに
}
# Under the pictures repeated, where more files have them than are shown.
files-without-many-more = { $count ->
    [1] ほか1個のファイル
   *[other] ほか{ $count }個のファイル
}
files-without-many-signed = { $count ->
    [1] 1個のファイルは署名されていますが、そのコピーは署名されません。
   *[other] { $count }個のファイルは署名されていますが、それらのコピーは署名されません。
}
files-without-many-filled = { $count ->
    [1] 1個のファイルで、入力した内容はフォームといっしょになくなります。
   *[other] { $count }個のファイルで、入力した内容はフォームといっしょになくなります。
}
# What the copies come to: how many files hold something chosen, their sizes now, and about what they will be.
files-without-many-comes-to = { $count ->
    [1] 1個のファイル、{ $before } → 約{ $after }
   *[other] { $count }個のファイル、{ $before } → 約{ $after }
}
files-without-many-go = コピーを作る（{ $count }）
files-without-many-unread = ファイルの内容を読み取れませんでした
# In the line at the foot of the window, while they are made.
files-without-many-working = { $count }個のコピーを作っています…
files-without-many-progress = { $count }個中{ $done }個のコピーを作っています：{ $name }
# The message when they are made: how many, and their sizes together before and after.
files-without-many-made = { $count ->
    [1] 1個のコピーを作りました：{ $before } → { $after }
   *[other] { $count }個のコピーを作りました：{ $before } → { $after }
}
files-without-many-not-made = { $count ->
    [1] 1個のコピーを作れませんでした
   *[other] { $count }個のコピーを作れませんでした
}
files-without-many-nothing = 作れたコピーはありません
files-without-many-failed = コピーを作れませんでした

# The columns of the list of files (record 0168): the headings, the menu that chooses them, and the sort by folder.
files-column-folder = フォルダー
files-column-name = ファイル名
files-column-size = サイズ
files-column-reference = 文献
files-column-added = 追加日
files-column-kind = 種別
files-columns = 列
files-sort-folder = フォルダー順

# Unclutter file (record 0169): a kind unfolded lists what it holds, thing by thing, and a thing on a page shows the page.
files-thing-show = 項目を表示
files-thing-hide = 項目を隠す
files-thing-show-page = ページで表示
files-thing-page = { $page }ページ
files-thing-more = { $count ->
    [1] ほか1個
   *[other] ほか{ $count }個
}
files-thing-none = 読み取れるものはありませんでした。
files-thing-untitled = 名前なし
files-thing-empty = 空
# The kinds of comments and markings.
files-thing-note = 付箋
files-thing-highlight = ハイライト
files-thing-underline = 下線
files-thing-struckOut = 取り消し線
files-thing-text = ページ上のテキスト
files-thing-line = 線
files-thing-shape = 図形
files-thing-drawing = 手書き
files-thing-stamp = スタンプ
files-thing-marking = 注釈
# Where a link leads.
files-thing-to-page = { $page }ページへ
files-thing-to-named = ファイル内の「{ $name }」へ
files-thing-to-file = ファイル「{ $name }」へ
files-thing-to-nowhere = 行き先不明
# Where a script runs.
files-thing-runs-opening = ファイルを開いたとき
files-thing-runs-name = 名前「{ $name }」で
files-thing-runs-field = フィールド「{ $name }」で
files-thing-runs-page = { $page }ページを開いたとき、または閉じたとき
files-thing-runs-marking = { $page }ページの注釈で
files-thing-runs-document = ファイルを閉じたとき、保存したとき、印刷したとき
files-thing-runs-other = ファイルのほかの場所で
