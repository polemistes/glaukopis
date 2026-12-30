# Snippets, which was the notebook: what is collected outside all documents, each thing a snippet (record 0101).

## What is said of it, and of what arrives

notebook-title = スニペット
# Said where what waits to be taken in could not be made documents.
notebook-unreadable = 届いたものを読み込めませんでした
# Said under notebook-unreadable of a text written in the window Quick document, by an earlier version or a later one: no document is made of it, and it is tried again at the next start.
notebook-note-unreadable = クイック文書に、このバージョンのGlaukopisでは読み込めないものが含まれています。クイック文書は残り、中身は何も変わりません。
# Said under notebook-unreadable where a later version of Glaukopis has written in Snippets, in a form of the texts this version does not know.
notebook-later = スニペットは、より新しいバージョンのGlaukopisで書かれています。開くにはGlaukopisを更新してください。
notebook-redo = やり直す
notebook-name = 名前
notebook-write = 書くか、見つけたものを貼り付けてください
# What came from outside has arrived: from the plugin for Firefox, the window a thing is written in by itself, a cut of the screen, a phone.
notebook-arrived = インボックスに追加しました
notebook-arrived-from = インボックスに追加しました：{ $title }
notebook-arrived-many = { $count ->
   *[other] { $count }件をインボックスに追加しました
}

## A snippet and its text

# A file a snippet holds, as it stands in the snippet: opened by two presses.
notebook-file-open-named = { $name }を開く
notebook-file-not-here = このデバイスにファイルがありません

# Files that could not be taken in as snippets, said in one message.
notebook-files-not-taken = 取り込めなかったファイルがあります

# Words selected in a file read in Glaukopis, or a part of a page marked, could not be made a document in the Inbox.
notebook-from-file-not-added = インボックスに追加できませんでした

## Sources

# Where a photograph was taken, in degrees.
notebook-source-north = 北緯{ $degrees }°
notebook-source-south = 南緯{ $degrees }°
notebook-source-east = 東経{ $degrees }°
notebook-source-west = 西経{ $degrees }°

notebook-source-reference = 文献
notebook-source-url = アドレス
notebook-source-page-title = タイトル
notebook-source-place = 参照位置
notebook-source-words = 出どころ
notebook-source-file-name = 名前
notebook-source-file-changed = 最終変更日
# Of a photograph: when it was taken, and where.
notebook-source-file-taken = 撮影日
notebook-source-file-where = 撮影場所
notebook-source-element-project = 文書
notebook-source-element = 要素
notebook-source-copied = コピーした日

# The lists under a snippet: where it came from (its sources), and what else is known of it, each a name and a value.
notebook-from = 出典
notebook-about = 詳細
# Of a web page: the day it was read.
notebook-source-read = 閲覧日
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
notebook-way-window = クイック文書
notebook-way-shared = 電話で共有
notebook-way-camera = 電話のカメラ
notebook-way-screen = 画面から切り取り
notebook-way-read = ファイルで読み取り
notebook-way-import = インポート

## Folders and tags (the folders are the boxes of the code: record 0159)

## The words read in pictures, and what is made of them

# Words read in the images of snippets, kept for finding.
notebook-read-text = テキストを読み取る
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
notebook-make-text = テキストに変換
# The name of a text snippet made of the words read in an image, by the image's name.
notebook-text-of-image = { $name } (テキスト)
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
notebook-pdf-failed = { $name }のPDFを作成できませんでした

# A copy of the image without what the file says of itself (where and when a
# photograph was taken, with what, and by whom), which the snippet then shows.
notebook-without-details = メタデータを取り除く
notebook-without-details-nothing = 取り除くメタデータがありません
notebook-without-details-failed = メタデータを取り除けませんでした

## Notes from other programs

# What is read there are the other programs' notes; what is made of them are documents (notebook-import-done).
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
notebook-import-to-know = 確認事項
notebook-import-unread = これはノートとして読み込めませんでした。
notebook-import-do = インポート
notebook-import-reading = { $count }件中{ $done }件を読み込み中：{ $name }
# While a document is made of each note that was read.
notebook-import-making = 文書を作っています…
notebook-import-stop = 中止
notebook-import-done = { $count ->
   *[other] { $count }件の文書を「{ $folder }」にインポートしました
}
notebook-import-nothing = インポートするものが見つかりませんでした
notebook-import-problems = { $count ->
   *[other] { $count }件を読み込めませんでした：{ $first }
}

## The files of what was taken in, put among the library's

notebook-pane-picture-not-moved = { $name }をファイルに入れられませんでした

## The window in which a thing is written by itself, Quick document (record 0109): what is written goes to the Inbox as a document

# The title of the window.
notebook-note-window-title = クイック文書
notebook-note-window-placeholder = クイック文書を書く
notebook-note-window-send = インボックスへ
notebook-note-window-add-file = ファイルを追加…
# A button in the row of the window: takes away everything written in it, so that it is empty. Undo brings it back.
notebook-note-window-clear = クリア
notebook-note-window-not-sent = インボックスに入れられませんでした
# Said in a window that stays when what was written in it is sent: the field is empty again.
notebook-note-window-sent = インボックスに送りました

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
notebook-pages-to-inbox = ページをインボックスへ…
notebook-pages-title = 「{ $name }」のページをインボックスへ
# Under the title of the dialog.
notebook-pages-beside = ページごとに要素のある文書を作ります。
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
notebook-pages-scans = スキャンのページは、元の画像のまま保たれます。
notebook-pages-go = 文書を作る
# In the line at the foot of the window, while the pictures are made.
notebook-pages-working = 「{ $name }」のページを画像にしています…
notebook-pages-progress = 「{ $name }」のページを画像にしています：{ $count }ページ中{ $done }ページ目
# What a snippet made of a page is called where the PDF gives the page no number in print.
notebook-page-named = { $number }ページ
# The message when the document is made.
notebook-pages-made = { $count ->
   *[other] { $count }ページの文書を作りました
}
notebook-pages-left-out = { $count ->
    [1] 1ページを描けませんでした。
   *[other] { $count }ページを描けませんでした。
}
notebook-pages-failed = 「{ $name }」のページから文書を作れませんでした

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

## Snippets converted into the Inbox, asked at the first start of a version that has no Snippets (`notebook/converting.ts`)

notebook-converting-title = スニペットはインボックスになります
# $count is how many snippets and stacks there are.
notebook-converting-message = { $count ->
    [1] 外から来るものは、これからは「インボックス」フォルダーの文書になります。スニペットにある1件を、そこに文書として作ります。
   *[other] 外から来るものは、これからは「インボックス」フォルダーの文書になります。スニペットにある{ $count }件のスニペットとスタックを、そこに文書として作ります。スニペットは一つの文書に、スタックは中のスニペットを要素とする一つの文書になります。
}
notebook-converting-not-kept = タグ、最初に入るテキスト、スニペットどうしの関連付け、キャンバス上の位置は残りません。テキスト、画像、出どころはすべて残ります。
notebook-converting-looking = スニペットを読み込んでいます
notebook-converting-waiting = 二重に変換しないように、ほかのコンピューターを待っています
notebook-converting-go-on = 待たずに変換
notebook-converting-going = スニペットを変換しています：{ $done } / { $count }
# Said after the converting, over a list of the names of the snippets and stacks that could not be made documents.
notebook-converting-failed-title = { $count ->
   *[other] スニペットのうち{ $count }件を変換できませんでした
}
notebook-converting-failed-message = スニペットは、このコンピューターに元のまま残ります。
