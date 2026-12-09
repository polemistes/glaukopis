# Snippets, which was the notebook: what is collected outside all projects, each thing a snippet (record 0101).

## The place in the row, and the page

notebook-title = スニペット
notebook-notes = スニペット
notebook-note = スニペット
notebook-search = スニペットを検索
notebook-search-clear = 検索をクリア
notebook-new-note = 新しいスニペット
notebook-add-files = ファイルを追加…
notebook-add-files-title = スニペットにファイルを追加
notebook-empty = スニペットはまだありません
    .text = プロジェクトの外で出会ったものを、何でもここに集めます：言葉、画像、ファイル。それぞれが、出どころを覚えているスニペットになります。
notebook-unreadable = スニペットを読み込めませんでした
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = スニペットは、より新しいバージョンのGlaukopisで書かれています。開くにはGlaukopisを更新してください。
# Shown in place of the snippets the first time they are opened in this version, while a round of the synchronization is waited for, so that they are made into elements from what the other computers wrote.
notebook-waiting = ほかのコンピューターを待っています
notebook-waiting-open = 待たずに開く
notebook-nothing-found = スニペットが見つかりません
notebook-empty-note = 空のスニペット
# What a stack is called that has no name.
notebook-stack = スタック
notebook-resize-list = スニペット一覧の幅
notebook-choose = スニペットを選ぶか、新しく作ってください
notebook-selected = { $count }件のスニペットを選択中
notebook-deleted = { $count ->
    [1] スニペットを削除しました
   *[other] { $count }件のスニペットを削除しました
}
notebook-redo = やり直す
notebook-name = 名前
notebook-write = 書くか、見つけたものを貼り付けてください
notebook-went-text = テキスト
notebook-went-quotation = 引用文
notebook-went-figure = 画像
notebook-went-reference = 文献
notebook-went-file = ファイル
notebook-went-element = 要素
# How a folder is shown: as its surface, or as a list.
notebook-shown-as = 表示形式
notebook-surface = キャンバス
notebook-list = リスト
notebook-close-note = スニペットを閉じる
notebook-resize-note = スニペットの幅
notebook-box-empty = このフォルダーにはスニペットがありません
# What the plugin for Firefox handed over has arrived.
notebook-arrived = スニペットに追加しました
notebook-arrived-from = スニペットに追加しました：{ $title }
notebook-arrived-many = { $count ->
   *[other] スニペットに{ $count }件追加しました
}

## A snippet and its text

# The first folder of Snippets, named so in the copy of Snippets written as Org until it is given a name.
notebook-org-first-box = 未整理

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = { $name }を開く
notebook-file-not-here = このデバイスにファイルがありません

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = 取り込めなかったファイルがあります

# Words selected in a file read in Glaukopis, or a part of a page marked, sent to Snippets as a new snippet.
notebook-from-file-added = スニペットに追加しました
notebook-from-file-not-added = スニペットに追加できませんでした

# A picture pasted or dropped into the text of a snippet, which holds text only, made a snippet of its own beside it.
notebook-picture-beside = 画像を別のスニペットにしました

## Sources

notebook-source-none = 出典なし
# Where a photograph was taken, in degrees.
notebook-source-north = 北緯{ $degrees }°
notebook-source-south = 南緯{ $degrees }°
notebook-source-east = 東経{ $degrees }°
notebook-source-west = 西経{ $degrees }°

notebook-sources = 出典
notebook-source = 出典
notebook-source-sort = 種別
notebook-source-web = ウェブページ
notebook-source-reference = 文献
notebook-source-other = その他
notebook-source-url = アドレス
notebook-source-page-title = タイトル
notebook-source-choose-reference = 文献を選択…
notebook-source-place = 参照位置
notebook-source-words = 出どころ
notebook-source-file-name = 名前
notebook-source-file-changed = 最終変更日
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = 撮影日
notebook-source-file-where = 撮影場所
notebook-source-make-reference = 文献を作る
notebook-source-in-library = ライブラリ内：
notebook-source-passages = ここから取り込んだもの
notebook-source-changed = 取り込んだ後に変更されています。もとの内容：
notebook-source-bring-back = 復元
notebook-source-own-words = 自分の言葉にする
# A source that is an element of another project, which this was copied from (record 0142).
notebook-source-element-line = { $project }内の{ $name }
notebook-source-element-project = プロジェクト
notebook-source-element = 要素
notebook-source-copied = コピーした日

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = 出典
notebook-about = 詳細
notebook-source-add = 出典を追加
# Of a web page: the day it was read.
notebook-source-read = 閲覧日
notebook-about-made = 集めた日時
# The way a snippet came: one of notebook-way-….
notebook-about-way = 集め方
# Of a snippet imported from another program: the program.
notebook-about-program = プログラム
notebook-about-device = デバイス
notebook-about-writer = 集めた人
# Of a thing shared on a phone: the app it came from.
notebook-about-app = アプリ
# Of a part of the screen cut: a window that showed in it, the one in front first, each a line.
notebook-about-window = ウィンドウ
# The title of such a window, and the program it is a window of, in brackets.
notebook-about-window-of = { $title }（{ $program }）
notebook-about-camera = カメラ
# Of an image: its width and height in pixels.
notebook-about-pixels = サイズ
# Of a photograph: which way the camera was held.
notebook-about-turned = 向き
notebook-about-caption = キャプション
notebook-way-written = ここで書いた
notebook-way-pasted = 貼り付けた
notebook-way-file = ファイル
notebook-way-selection = Firefoxの選択部分
notebook-way-area = Firefoxのページの一部
notebook-way-image = Firefoxの画像
notebook-way-page = Firefoxのページ
notebook-way-window = スニペットのウィンドウ
notebook-way-shared = 電話で共有
notebook-way-camera = 電話のカメラ
notebook-way-screen = 画面から切り取り
notebook-way-read = ファイルで読み取り
notebook-way-import = インポート

## Folders and tags (the folders are the boxes of the code: record 0159)

notebook-all-notes = すべてのスニペット
notebook-boxes = フォルダー
# The first folder, where everything lands, until it is given a name.
notebook-box-unsorted = 未整理
notebook-box-new = 新しいフォルダー
notebook-box-name = フォルダーの名前
notebook-box-receives = ここでスニペットを受け取る
# On the row of the folder that receives what comes from outside (a snippet from the plugin, a cut of the screen, what a phone shares): one word beside its name, which marks it as that folder.
notebook-box-receiving = 受け取り
notebook-box-delete-title = 「{ $name }」を削除しますか？
notebook-box-delete-message = { $count ->
    [1] 中のスニペットは「{ $first }」に移ります。
   *[other] 中の{ $count }件のスニペットは「{ $first }」に移ります。
}
notebook-move-to = 移動先
notebook-tags = タグ
notebook-tag-name = タグの名前
notebook-tag-remove = すべてのスニペットから外す
notebook-tag-remove-title = すべてのスニペットから「{ $tag }」を外しますか？
notebook-tag-remove-message = { $count ->
   *[other] { $count }件のスニペットに付いています。
}
notebook-tag-merge-title = 「{ $from }」の名前を「{ $to }」に変更しますか？
notebook-tag-merge-message = 「{ $from }」と「{ $to }」は一つのタグになります。
notebook-tags-off = タグに関係なくすべて表示
# The field under the name of a snippet, where a tag is added.
notebook-tag-add = タグを追加
notebook-tag-take-away = 「{ $tag }」を外す
# The button beside a tag in the filter, which opens its menu.
notebook-tag-menu = 「{ $tag }」のその他の操作
notebook-tags-offered = タグ
notebook-join = 結合
notebook-joined = { $count }件のスニペットを結合しました

## The surface

notebook-surface-new-note-here = ここに新しいスニペット

## Stacks (docs/plans/snippets-and-stacks.md, stage 2)

# The command that makes one stack of the snippets and stacks selected; notebook-stack is the name of a stack that has none.
notebook-make-stack = スタックにまとめる
notebook-take-apart = スタックを解除
notebook-take-out = スタックから取り出す
notebook-stack-fold = 折りたたむ
notebook-stack-unfold = 展開する
notebook-stack-menu = メニュー
notebook-stack-count = { $count ->
   *[other] { $count }件のスニペット
}
notebook-stack-deleted = { $count ->
    [1] スタックを削除しました
   *[other] { $count }件のスタックを削除しました
}
# Snippets and stacks deleted together.
notebook-deleted-together = { $count }件のスニペットとスタックを削除しました
# A snippet in a list that is searched or filtered, which lies in a stack.
notebook-in-stack = { $name }内
notebook-stack-path = スタックの場所
notebook-stack-name = スタックの名前
notebook-stack-empty = このスタックには何もありません

## Finding, and starting texts

# How the list of snippets is sorted, in a menu at a button beside the filters: what it is sorted by, then which way.
notebook-sort = 並べ替え
notebook-sort-made = 集めた日順
notebook-sort-name = 名前順
notebook-sort-newest = 新しい順
notebook-sort-oldest = 古い順
notebook-sort-a-z = 昇順
notebook-sort-z-a = 降順

# The filters of the list, in a window at a button beside the field that finds.
notebook-filters = 絞り込み
notebook-filters-on = { $count ->
   *[other] 絞り込み（{ $count }）
}
notebook-filter-kind = 種別
notebook-filter-kind-all = すべて
notebook-filter-text = テキスト
notebook-filter-image = 画像
notebook-filter-link = ほかのスニペットへのリンク
notebook-filter-collected = 集めた日
notebook-filter-from = 開始
notebook-filter-to = 終了
notebook-filter-came = 出典
notebook-filter-web = ウェブページ
notebook-filter-reference = 文献
notebook-filter-file-source = ファイル
notebook-filter-other = その他
notebook-filter-no-source = 出典なし
notebook-filter-unseen = 未読
notebook-filter-clear = 絞り込みを解除
notebook-nothing-passes = 表示中のスニペットに、絞り込みの条件に合うものはありません。
# A snippet taken in that has not been looked at: the dot before its name.
notebook-unseen = 未読
# Words read in the images of snippets, kept for finding.
notebook-read-text = テキストを読み取る
notebook-read-again = もう一度読み取る
notebook-text-read = 読み取ったテキスト
notebook-reading = { $count ->
    [1] { $name }を読み取っています…
   *[other] { $name }を読み取っています（{ $count }件中{ $done }件）…
}
notebook-reading-stop = 中止
notebook-read-done = { $count ->
    [1] 画像のテキストを読み取りました
   *[other] { $count }枚の画像のテキストを読み取りました
}
notebook-read-failed = { $name }のテキストを読み取れませんでした
# A book from a stack: the words read in images made text snippets, and a PDF made of a stack's images.
notebook-make-text = 読み取った語をテキストにする
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (テキスト)
notebook-made-text = { $count ->
    [1] テキストスニペットを作りました
   *[other] { $count }件のテキストスニペットを作りました
}
notebook-made-text-none = これらの画像には、読み取れた語がありませんでした
notebook-make-pdf = PDFを作成
notebook-making-pdf = { $count ->
    [1] { $name }のPDFを作成しています…
   *[other] { $name }のPDFを作成しています（{ $count }件中{ $done }件）…
}
notebook-pdf-made = { $count ->
   *[other] { $count }ページのPDFを作成しました
}
notebook-pdf-without-words = ページの下に語がありません：語を読み取るTesseractがインストールされていません。
notebook-pdf-failed-pages = { $count ->
   *[other] { $count }ページの語を読み取れませんでした。
}
notebook-pdf-left-out = { $count ->
    [1] 1件のスニペットをページにできませんでした。
   *[other] { $count }件のスニペットをページにできませんでした。
}
notebook-pdf-failed = { $name }のPDFを作成できませんでした

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = 情報を除いたコピー
notebook-without-details-done = スニペットに{ $name }を表示しています
notebook-without-details-nothing = ファイルに、取り除く情報がありません
notebook-without-details-failed = 情報を除いたコピーを作れませんでした
# Starting texts: a new snippet that begins with lines given.
notebook-new-note-from = 開始テキストから新しいスニペット
notebook-starts = 開始テキスト…
notebook-starts-title = 開始テキスト
notebook-start-new = 新規
notebook-start-unnamed = 名前なし
notebook-start-name = 名前
notebook-start-lines = 行
notebook-start-kind = 行の種類
notebook-start-up = 上へ移動
notebook-start-down = 下へ移動
notebook-start-none = 開始テキストはまだありません。
notebook-start-delete-title = 「{ $name }」を削除しますか？
notebook-start-delete-message = これから作ったスニペットは、そのまま残ります。

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are snippets (notebook-import-done).
notebook-import = ノートをインポート…
notebook-import-title = ノートをインポート
notebook-import-folder = フォルダー…
notebook-import-file = ファイル…
notebook-import-programs = Obsidian、Joplin、Notion、Bear、Google Keep、OneNoteのフォルダー、またはMarkdownやテキストのフォルダー。Evernote（.enex）やOneNote（.one）のファイル、またはMarkdownファイル1つ。
notebook-import-choose-folder = ノートのフォルダーを選択
notebook-import-choose-file = ノートのファイルを選択
notebook-import-filter = ノート
notebook-import-kind = { $kind ->
    [obsidian] Obsidianのノート
    [joplin] Joplinのノート
    [notion] Notionのノート
    [bear] Bearのノート
    [evernote] Evernoteのノート
    [keep] Google Keepのノート
    [onenote] OneNoteのノート
   *[markdown] Markdownとテキストのファイル
}
notebook-import-count = { $count ->
   *[other] { $count }件のノート
}
notebook-import-files = { $count ->
    [0] 画像・ファイルなし
   *[other] 画像・ファイル{ $count }件
}
notebook-import-none = ここにはノートが見つかりませんでした。
notebook-import-to-know = 知っておくこと
notebook-import-unread = これはノートとして読み込めませんでした。
notebook-import-do = インポート
notebook-import-reading = { $count }件中{ $done }件を読み込み中：{ $name }
notebook-import-stop = 中止
notebook-import-done = { $count ->
   *[other] { $count }件のスニペットを「{ $box }」にインポートしました
}
notebook-import-nothing = インポートするものが見つかりませんでした
notebook-import-problems = { $count ->
   *[other] { $count }件を読み込めませんでした：{ $first }
}

## The list in the document pane, and what goes into a text

notebook-between = 側とスニペットの境
notebook-pane-find = スニペットを探す
notebook-pane-open = スニペットを開く
notebook-pane-unread = スニペットを読み込めませんでした
notebook-pane-empty = スニペットはまだありません
notebook-pane-nothing-found = この言葉を含むスニペットはありません
notebook-pane-drag = スニペットやスタックを、要素のあいだか、テキストの中にドラッグしてください。
notebook-pane-put-into-text = テキストに入れる
# A text snippet put into the text as paragraphs of the kind Quotation, with the citation of its sources.
notebook-pane-put-quotation = 引用として入れる
notebook-pane-open-note = スニペットで開く
notebook-pane-a-picture = 画像
# A source made a reference of the library, as what was taken from it went into a text.
notebook-pane-reference-made = ライブラリに追加しました：{ $title }
notebook-pane-reference-not-made = { $source }をライブラリに追加できませんでした
notebook-pane-picture-not-moved = { $name }をライブラリのファイルに入れられませんでした
notebook-pane-file-not-into-text = ファイルはテキストに入れられません
notebook-pane-not-into-text = スニペットをテキストに入れられませんでした
notebook-pane-not-into-map = スニペットをマップに入れられませんでした
notebook-into-snippets-failed = 要素をスニペットに入れられませんでした

## The window of a snippet of its own (record 0109)

notebook-note-window-placeholder = スニペットを書く
notebook-note-window-send = スニペットへ
notebook-note-window-add-file = ファイルを追加…
# A button in the row of the window of a snippet: takes away everything written in the snippet, so that it is empty. Undo brings it back.
notebook-note-window-clear = スニペットをクリア
notebook-note-window-not-sent = スニペットを追加できませんでした
# Said in a window of a snippet that stays when its snippet is sent, as on a phone, whose one window cannot go: the field is empty again.
notebook-note-window-sent = スニペットを送りました

## Ways in

# Said when a file that is neither text nor image, which came into Snippets, was put among the files of the library instead (Files, beside Snippets). The button Show beside it opens Files at the file.
notebook-ways-in-put = { $count ->
    [1] 「ファイル」に入れました
   *[other] { $count }件のファイルを「ファイル」に入れました
}
# Said when a file that came into Snippets and is neither text nor image could not be put in Files.
notebook-ways-in-not-put = { $name }を「ファイル」に入れられませんでした

## The plugin

# What a page of the web said of itself, in the list About under a snippet taken from it by the plugin for Firefox: who wrote it.
notebook-about-author = 著者
# When the page was published, as the page wrote it.
notebook-about-published = 公開日
# The name of the website.
notebook-about-site = サイト
notebook-about-language = 言語
notebook-about-doi = DOI
# Of words selected in Firefox: the address that leads back to the very words on the page.
notebook-about-back = 語句のアドレス
# Of an image taken from a page in Firefox: the image's own address.
notebook-about-image = 画像のアドレス

## The pages of a PDF made a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of a PDF; a dialog follows.
notebook-pages-to-snippets = ページをスニペットに…
notebook-pages-title = 「{ $name }」のページをスニペットに
# Under the title of the dialog.
notebook-pages-beside = スタックを作り、ページごとにスニペットを1つ入れます。
notebook-pages-range = ページ
notebook-pages-counting = ページを数えています…
# The choice of every page of the PDF, with how many it has.
notebook-pages-all = { $count ->
    [1] すべて（1ページ）
   *[other] すべて（{ $count }ページ）
}
# Before the first page of a range, and before the last: from 4 to 9.
notebook-pages-from = ページ
notebook-pages-to = ～
notebook-pages-resolution = 解像度（dpi）
# Under the resolution.
notebook-pages-scans = スキャンのページは、その画像のまま保たれます。
notebook-pages-go = スタックを作る
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = 「{ $name }」のページを画像にしています…
notebook-pages-progress = 「{ $name }」のページを画像にしています：{ $count }ページ中{ $done }ページ目
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = { $number }ページ
# The message when the stack is made.
notebook-pages-made = { $count ->
    [1] 1ページのスタックを作りました
   *[other] { $count }ページのスタックを作りました
}
notebook-pages-left-out = { $count ->
    [1] 1ページを描けませんでした。
   *[other] { $count }ページを描けませんでした。
}
notebook-pages-failed = 「{ $name }」のページをスタックにできませんでした

## The image of a snippet edited (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 3)

# In the menu of an image snippet and above its image: opens the image in the editor of images.
notebook-edit-image = 編集
# The message when the edited image has taken the place of the snippet's image, with Undo.
notebook-image-edited = 画像を編集しました

# An image snippet split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
notebook-image-split = 画像を二つに分割しました

# The images of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 5).
# In the menu of a stack and of image snippets selected.
notebook-split-pages = ページを分割…
notebook-split-pages-title = 「{ $name }」のページを分割
notebook-split-pages-title-selected = 選択した画像のページを分割
# What the pages are of, where the images were selected and are in no one stack.
notebook-split-selected = 選択した画像
# How many of the images are to be split: "312 of 320 to be split".
notebook-split-pages-to-split = { $count }枚中{ $split }枚を分割
# The button that goes to the next image whose fold was not sure.
notebook-split-pages-unsure = { $count ->
    [1] 不確かなもの1枚
   *[other] 不確かなもの{ $count }枚
}
notebook-split-pages-not-sure = 折り目の位置が不確かです
notebook-split-pages-alike = すべて同じ位置
notebook-split-pages-order = ページの順序
notebook-split-pages-left-first = 左のページが先
notebook-split-pages-right-first = 右のページが先
notebook-split-pages-cut-away = 切り落とし
notebook-split-pages-cut-none = なし
notebook-split-pages-cut-little = 少し
notebook-split-pages-cut-more = 多め
notebook-split-pages-go = 分割
# The mark in the corner of an image: pressed, it is to be split.
notebook-split-pages-mark = この画像を分割
notebook-split-pages-large = 大きく表示
notebook-split-pages-back = すべての画像に戻る
notebook-split-pages-previous = 前の画像
notebook-split-pages-next = 次の画像
notebook-split-pages-images = 画像
# The line at the foot of the window while the folds are looked for, and while the images are split.
notebook-split-looking = 「{ $name }」の折り目を探しています：画像{ $count }枚中{ $done }枚目
notebook-split-working = 「{ $name }」のページを分割しています：画像{ $count }枚中{ $done }枚目
notebook-split-failed = 「{ $name }」のページを分割できませんでした
# What the new stack is called: the old one's name with (pages) after it; for images selected, no stack.
notebook-split-pages-stack-named = { $name }（ページ）
notebook-split-pages-stack = ページ
notebook-split-made = { $count ->
    [1] 1ページのスタックを作りました
   *[other] { $count }ページのスタックを作りました
}
notebook-split-left-whole = { $count ->
    [1] 1枚の画像は分割できず、そのままスタックに入っています。
   *[other] { $count }枚の画像は分割できず、そのままスタックに入っています。
}

# Straightening each page of a stack split together (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 7).
notebook-split-pages-straighten = 各ページの傾きを補正

# One edit to all the images of a stack (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, later stage 8).
# The line at the foot of the window while the images are edited.
notebook-edit-all-working = 「{ $name }」の画像を編集しています：画像{ $count }枚中{ $done }枚目
notebook-edit-all-failed = 「{ $name }」の画像を編集できませんでした
notebook-edit-all-done = { $count ->
    [1] 1枚の画像を編集しました
   *[other] { $count }枚の画像を編集しました
}
notebook-edit-all-left = { $count ->
    [1] 1枚の画像は編集できず、そのままです。
   *[other] { $count }枚の画像は編集できず、そのままです。
}
# In the menu of what is chosen on the surface of Snippets: it lies there no more, and is kept where it was.
notebook-remove-from-surface = キャンバスから外す
# In the middle of the surface of Snippets where nothing lies on it.
notebook-surface-empty = ここに、一覧からスニペットとスタックをドラッグしてください。
# A stack shown at the right of the page, as a stack, as text or as a diagram.
notebook-stack-as-stack = スタック
notebook-stack-as-text = テキスト
notebook-stack-as-diagram = ダイアグラム
