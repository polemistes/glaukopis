# The documents: the list of them, and what is done with them.

home-join = 共有の文書に参加
home-from-document = 文書をインポート…
home-new = 新しい文書

## The three forms of the page: the last used documents as cards, all of them as a list, all of them as a map around the owl

# Under the cards, when there are more documents than they show.
# The button that opens the menu of the page.
home-page-menu = その他
home-search = 文書を探す
# The field of the list searches what is written, in all documents or the last; its glass has a menu of what is searched.
home-search-what = 検索の対象
home-search-last = 最後に開いた文書を検索
home-search-none = その名前の文書はありません。
home-list-none = 文書はありません。

## Folders of documents

home-new-folder = 新しいフォルダー
home-folder-rename-title = フォルダーの名前を変更
home-folder-name-placeholder = フォルダーの名前
home-folder-name-missing = フォルダーに名前を付けてください。
home-menu-move = フォルダーに移動
home-menu-out = フォルダーから出す
home-folder-open-at-start = 起動時に展開
home-folder-delete-title = フォルダー「{ $name }」を削除しますか？
home-folder-delete-message = 中のフォルダーと文書は残り、フォルダーがあった場所に移ります。
home-folder-delete-confirm = フォルダーを削除
home-folder-failed = フォルダーでその操作ができませんでした
home-moved-to = 「{ $name }」を「{ $folder }」に移動しました
home-moved-out = 「{ $name }」はどのフォルダーにも入っていません
home-move-failed = 文書を移動できませんでした

## The pane at the left, which shows one of three lists

home-lists = 文書、文献、ファイル
home-list-documents = 文書
home-list-references = 文献
home-list-files = ファイル
home-pane = 文書の一覧
# On the button that shows the pane at the left, or hides it.
home-pane-toggle = 一覧
home-pane-between = 一覧と表示の境
# On the chevron before an element of the open document, in the pane: what is under it is shown, or hidden.
# Why the document that is open cannot be renamed or deleted from its menu.
home-open-now = 現在開いています
# On the menu of a document, or of an element of one, in the pane: shows it in a second pane, beside the document that is open.
home-open-beside = 隣に開く
home-enter-beside = 隣で中に入る
home-enter = 中に入る
home-open = 開く
home-close = 閉じる
home-new-menu = 新しい文書やフォルダーを作る、参加する、開く
home-start-recent = 最近開いたもの
home-fold = 折りたたむ
home-unfold = 展開する
# Under a document that is not open, in the pane, when what it holds could not be read.
home-tree-unreadable = 読み込めませんでした
# Under a document that is not open, in the pane, when it holds no elements yet.
home-tree-empty = まだ何もありません

## The owl map: the documents drawn around the owl, the folders as plain labels

# The button that shows all of the map at once.
# On a folder of the map: its documents are hidden, or shown.
# The map itself, as a list read aloud.
# The corner of a card that opens the document, and of a folder that shows it at the centre of the map.
# The corner of the folder at the centre: up to what holds it.
# The menus of the map and of a folder on it: a new one made here, its name written in place.
home-owl-new-project = ここに新しい文書
home-owl-new-folder = ここに新しいフォルダー

# The bar over the map, at a folder: what holds it.

## A map of the documents

home-map-menu = すべての文書から文書を作る…
home-map-title = すべての文書からなる文書
home-map-about = 新しい文書：フォルダーを要素とし、各フォルダーの下にその中の文書を置きます。
home-map-name-default = 文書
home-map-what = 文書に入れるもの
home-map-names = 名前だけ
home-map-names-hint = 文書ごとに要素を一つ作り、その説明をテキストにします。
home-map-everything = 中身もすべて
home-map-everything-hint = 各文書の下に、そのすべての要素を名前とテキストとともに置きます。
home-map-note = 引用と文献の結び付きは保たれます。画像、表、部分への相互参照は、新しい文書では参照先がなくなります。コメントは引き継がれません。
home-map-reading = 「{ $name }」を読み込んでいます…
home-map-working = 文書を作っています…
home-map-make = 文書を作る
home-map-failed = 文書を作れませんでした

## When there are none yet

home-welcome = Glaukopisへようこそ
home-welcome-text = アイデアを軸に書くためのプログラム
home-begin = 文書を始める

## A document in the list

# "ago" is how long ago it was: "3 hours ago", "yesterday", "12 March".
# The button that opens the menu of a document.
home-more-for = { $name }のその他の操作
home-deleted-projects = { $count ->
   *[other] 削除した文書{ $count }件
}

## The menu of a document

home-menu-rename = 名前を変更…
home-menu-duplicate = 複製…
home-menu-history = 以前のバージョン…
home-menu-save-file = ファイルとして書き出す…
home-menu-save-org = Orgとして書き出す…

## Naming a document

home-rename-title = 文書の名前を変更
home-duplicate-title = 文書を複製
home-name = 名前
home-name-placeholder = 名前
home-name-missing = 文書に名前を付けてください。
home-create = 作成
home-duplicate = 複製
# The name a copy of a document is given, until it is given another.
home-copy-name = { $name }のコピー
home-failed = うまくいきませんでした。

## Deleting a document

home-delete-title = 「{ $name }」を削除しますか？
home-delete-message = 文書はGlaukopisのごみ箱に移され、そこから復元できます。文献には影響しません。
# On the phone, which keeps no trash of its own: the trash is on the computers.
home-delete-message-phone = 文書はコンピューターのGlaukopisのごみ箱に移され、そこから復元できます。
home-delete-owner = 文書はGlaukopisのごみ箱に移され、そこから復元できます。サーバーと共有相手のもとには残ります。サーバーから削除するには、先に文書を開いて共有をやめてください。
home-delete-member = 文書はGlaukopisのごみ箱に移され、そこから復元できます。ほかの人のものはそのまま残ります。
home-delete-confirm = 文書を削除
home-deleted = 「{ $name }」をごみ箱に移しました
home-delete-failed = 文書を削除できませんでした

## The trash

home-trash-title = 削除した文書
home-trash-none = ありません。
home-deleted-ago = 削除：{ $ago }
home-restore = 復元
home-restored = 「{ $name }」を文書に戻しました
home-restore-failed = 文書を復元できませんでした
home-purge = 完全に削除
home-purge-title = 「{ $name }」を完全に削除しますか？
home-purge-message = 削除すると、文書の中身は二度と復元できません。文献には影響しません。
home-purge-failed = 文書を削除できませんでした

## Earlier versions of a document

home-history-title = 以前のバージョン
home-history-about = 「{ $name }」の以前のバージョンです。バージョンは独立した文書として開き、この文書はそのまま残ります。
home-history-none = まだ保存されたバージョンはありません。作業中にときどきバージョンが保存されます。最近のものは細かく、古いものはまばらに残ります。
home-history-open = コピーを開く
# The name of the document an earlier version is opened as; "day" is the day it was kept.
home-history-copy-name = { $name }（{ $day }時点）
home-history-unread = 以前のバージョンを読み込めませんでした
home-history-open-failed = そのバージョンを開けませんでした

## A document as one file

home-file-open = Glaukopisファイルをインポート…
home-file-open-title = Glaukopisファイルをインポート
# The kind of file, in the dialog that asks for one.
home-file-filter = Glaukopis文書
home-file-save-title = 文書をファイルとして書き出す
home-file-saved = 「{ $name }」をファイルとして書き出しました
# Asked before a document is exported as a file or as Org, where it has sources, what is known of its elements, or pictures (record 0148).
home-whence-title = 「{ $name }」を書き出す
home-whence = 出どころとメタデータを含める
home-whence-export = 書き出す
home-file-save-failed = 文書をファイルとして書き出せませんでした
home-file-open-failed = 文書ファイルをインポートできませんでした
home-file-opened = ファイルから「{ $name }」を作りました
home-file-opened-added = ファイルから「{ $name }」を作りました。{ $count ->
   *[other] 文献を{ $count }件追加しました。
}
home-file-problems = { $count ->
   *[other] 文献{ $count }件を取り込めませんでした。ファイルにあったとおりに引用されています。
}
# The dialog that asks what is to be done with the works a document file cites.
home-file-references-title = 引用されている文献
home-file-references-about = 「{ $name }」を作る前に：これらの文献は手元にもありますが、ファイルのものとは内容が異なります。
home-file-in-file = ファイルでは
home-file-same-id = 手元の文献と異なる
home-file-merged = 手元では、この文献に統合されている
home-file-what-to-do = 操作
home-file-keep-library = 手元のものを保つ
home-file-take-file = ファイルのものを取り入れる
home-file-keep-both = 両方を保つ
home-file-cite-library = 手元のものを引用する
home-file-add-another = ファイルのものを別の文献として追加
home-file-same = { $count ->
   *[other] 文献{ $count }件は、手元にファイルと同じものがあります。
}
home-file-added = { $count ->
   *[other] 文献{ $count }件は手元になく、追加されます。
}
home-file-make = 文書を作る

## A document as Org: its readable copy in a folder, and a new document made of an Org file

home-org-open = Orgファイルをインポート…
home-org-open-title = Orgファイルをインポート
# The kind of file, in the dialog that asks for one.
home-org-filter = Orgファイル
home-org-open-failed = Orgファイルをインポートできませんでした
# Said after an Org file was imported that cites works by keys that none of the references has.
home-org-loose = { $count ->
   *[other] 未照合の引用が{ $count }件あります。
}
home-org-save-title = 文書をOrgとして書き出すフォルダーを選択
# Asked where the folder has files of the same names; $files: project.org, references.bib.
home-org-replace-title = { $files }を置き換えますか？
home-org-replace-message = フォルダーにすでにあり、今の内容は失われます。
home-org-replace = 置き換える
home-org-saved = 「{ $name }」をOrgとして書き出しました
home-org-save-failed = 文書をOrgとして書き出せませんでした

## Changes of the home undone and done again
home-redo = やり直す
# What was undone, as the message of the change said it.
home-undone = 元に戻しました：{ $what }
home-undo-failed = 元に戻せませんでした

## What a change of the home says, with a way back
home-renamed = 「{ $old }」は「{ $name }」という名前になりました
home-project-made = 「{ $name }」を作りました
home-folder-made = フォルダー「{ $name }」を作りました
home-moved-many-to = 項目{ $count }個を「{ $folder }」に移動しました
home-moved-many-out = 項目{ $count }個はどのフォルダーにも入っていません
home-folder-deleted = フォルダー「{ $name }」を削除しました。中にあったものは一段上に移りました
home-deleted-many = 項目{ $count }個を削除しました
home-not-in-trash = 文書はもうごみ箱にありません。
home-folders-delete-title = フォルダー{ $count }個を削除しますか？
home-folders-delete-message = 中のフォルダーと文書は残り、フォルダーがあった場所に移ります。
home-folders-delete-confirm = フォルダーを削除
home-delete-many-title = { $count ->
   *[other] 文書{ $count }件を削除しますか？
}
home-delete-many-message = 文書はGlaukopisのごみ箱に移され、そこから復元できます。文献には影響しません。
home-delete-many-message-phone = 文書はコンピューターのGlaukopisのごみ箱に移され、そこから復元できます。
home-delete-many-shared = 文書はGlaukopisのごみ箱に移され、そこから復元できます。共有しているものは、サーバーとほかの人のもとに残ります。
home-delete-many-confirm = 文書を削除

## The path over a side (stage 4 of the list, the path and the window as it was left)

# In the menu of all documents, under a folder with nothing in it.

## Stage 3 of the sides, the panes and the bars (agent "bars")
home-share = 共有…

## Mind maps of other programs: Freeplane, FreeMind and XMind opened as documents, and documents saved as them and as OPML (agent "mindmaps")
home-mindmap-open = マインドマップをインポート…
home-mindmap-open-title = マインドマップをインポート
home-mindmap-filter = マインドマップ（Freeplane、FreeMind、XMind）
home-mindmap-open-failed = マインドマップをインポートできませんでした
home-menu-save-mindmap = マインドマップとして書き出す…
home-mindmap-save-title = 文書をマインドマップとして書き出す
home-mindmap-filter-freeplane = FreeplaneとFreeMind
home-mindmap-filter-xmind = XMind
home-mindmap-filter-opml = OPML
home-mindmap-saved = 「{ $name }」をマインドマップとして書き出しました
home-mindmap-save-failed = 文書をマインドマップとして書き出せませんでした
home-mindmap-not-a-map = 「{ $name }」はFreeplane、FreeMind、XMindのマインドマップではありません。
# Said over the lines below, after a mind map was opened.
home-mindmap-left-out = マインドマップの中身のうち、文書に置き場所のないものは除外しました：
# Said over the lines below, after a document was saved as a mind map.
home-mindmap-left-out-saving = 文書の中身のうち、マインドマップに置き場所のないものは除外しました：
home-mindmap-left-out-images = 画像{ $count }枚
home-mindmap-left-out-pictures = { $count ->
   *[other] テキスト内の画像{ $count }枚（キャプションは残しました）
}
home-mindmap-left-out-clouds = クラウド{ $count }個
home-mindmap-left-out-summaries = サマリー{ $count }個
home-mindmap-left-out-boundaries = 囲み{ $count }個
home-mindmap-left-out-hyperlinks = ウェブページやファイルへのリンク{ $count }個
home-mindmap-left-out-icons = Glaukopisの知らないアイコンやマーカー{ $count }個
# "Kind", "Time" and "Left out" are the names of the attributes Glaukopis reads and writes, in every language.
home-mindmap-left-out-attributes = Kind、Time、Left out以外の属性{ $count }個
home-mindmap-left-out-labels = { $count ->
   *[other] 2つ目以降のラベル{ $count }個（最初のラベルは部分になりました）
}
home-mindmap-left-out-times = 読み取れなかった時期{ $count }件
home-mindmap-left-out-associations = そこにないトピックへの関連付け{ $count }件
home-mindmap-left-out-references = { $count ->
   *[other] 画像、表、部分への相互参照{ $count }件（そこには指すものがありません）
}

## Favourite documents (plan: the data folder, more than one window, favourites and the copied space)

home-favourites = お気に入り
# How the documents of the list are sorted, in a menu at a button at its head: what they are sorted by, then which way.
home-sort = 並べ替え
home-sort-name = 名前順
home-sort-changed = 変更日順
home-sort-a-z = 昇順
home-sort-z-a = 降順
home-sort-newest = 新しい順
home-sort-oldest = 古い順
home-favourite-add = お気に入りに追加
home-favourite-remove = お気に入りから外す

## More than one window (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

home-new-window = 新しいウィンドウ
home-open-window = 新しいウィンドウで開く

## A document, or elements of one, dropped on the row of another document or of one of its elements

# Asked before a whole document is moved into another. $name is the document dragged, $into the document it was dropped in.
home-into-title = 「{ $name }」を「{ $into }」の中に移動しますか？
home-into-message = 下にあるものすべてと一緒にそこの要素になり、独立した文書ではなくなります。文書はごみ箱に移され、そこから復元できます。
home-into-confirm = 移動
# Said where a shared document was dragged into another: it is not moved.
home-into-shared-title = 「{ $name }」は別の文書の中に移動できません
home-into-shared-message = 共有されていて、ほかの人も書き込んでいます。コピーするには、Ctrlを押しながらドラッグしてください。
# Said after it was done, with Undo. $name is a document or an element, $into a document.
home-moved-into = 「{ $name }」を「{ $into }」の中に移動しました
home-copied-into = 「{ $name }」を「{ $into }」の中にコピーしました
home-moved-many-into = { $count }個の要素を「{ $into }」の中に移動しました
home-copied-many-into = { $count }個の要素を「{ $into }」の中にコピーしました

## The Inbox: the folder that is always there, in which what comes from outside is put as documents

home-inbox = インボックス
# In the menu of the Inbox and of each folder in it, ticked on the one that receives what comes from outside.
home-receive-here = ここで受け取る
# On the row of the folder that receives.
home-receives = 受け取り先
# Said after elements were dropped on a folder, with Undo: each is a document of its own there.
home-document-of = 「{ $name }」は「{ $folder }」の文書になりました
home-documents-of = 「{ $folder }」に文書{ $count }件を作りました
# In the menu of a folder: files of this computer are made documents in it, text and images; any other file goes to Files.
home-add-files = ファイルを追加…
# The title of the system's dialog in which the files are chosen.
home-add-files-title = ファイルを追加
# In the menu of the Inbox: the notes of another program, each made a document.
home-import-notes = ノートをインポート…
