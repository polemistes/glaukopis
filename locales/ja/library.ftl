# The library: the references, the form they are written in, and what
# brings them in, in English. The fields and types of the form are in
# fields.ftl. See locales/README.md.

## The form of a reference.

library-form-often-used = よく使うもの
library-form-add-field = フィールドを追加
library-form-citation-key = 引用キー
# In the empty field of the citation key: what it is given if nothing is written.
library-form-key-made = 著者と年から作られます
library-form-date-problem = 日付は1979、1979-05、1979-05-12のように、期間は1979/1985のように書いてください。
library-form-remove-field = { $field }を削除
# A button at a title: it is written in small letters but for its first word.
library-form-sentence = センテンスケース

## The people of a reference, with the name of their field: “Author: family name”.

library-names-kept-whole = 単一フィールド
library-names-prefix-suffix = 接頭辞と接尾辞
library-names-move-up = 上へ移動
library-names-move-down = 下へ移動
library-names-more = その他
library-names-name = 名前
library-names-name-of = { $role }：名前
library-names-family = 姓
library-names-family-of = { $role }：姓
library-names-given = 名
library-names-given-of = { $role }：名
library-names-prefix = 接頭辞
library-names-prefix-of = { $role }：接頭辞
library-names-suffix = 接尾辞
library-names-suffix-of = { $role }：接尾辞
# The button under a field of names. Its own words, not the field's label
# put in small letters, which is wrong in a language that writes nouns with
# a capital.
library-names-add = 名前を追加
library-names-add-of = { $role }：名前を追加

## Words for references, wherever they are shown.

library-untitled = 無題
library-no-author = 著者なし
library-no-title = タイトルなし
library-in-library = 手元の文献にあり

## Why a reference is taken for another: “the same DOI and the same file”.

library-reason-doi = 同じDOI
library-reason-isbn = 同じISBN
library-reason-identical = 詳細がすべて一致
# How far the title, the author and the year agree: the same, like (titles
# that differ in a few letters or a subtitle, an author in common, years a
# year apart), or none (one of them says nothing of it).
library-reason-alike = { $title ->
    [same] { $author ->
        [same] { $year ->
            [same] タイトル・著者・年が同じ
            [like] タイトルと著者が同じで、年が1年違う
           *[none] タイトルと著者が同じで、年は一方にしかない
        }
        [like] { $year ->
            [same] タイトルと年が同じで、共通の著者がいる
            [like] タイトルが同じで、共通の著者がいて、年が1年違う
           *[none] タイトルが同じで、共通の著者がいて、年は一方にしかない
        }
       *[none] { $year ->
            [same] タイトルと年が同じで、著者は一方にしかない
            [like] タイトルが同じで、年が1年違い、著者は一方にしかない
           *[none] タイトルが同じで、著者と年は一方にしかない
        }
    }
   *[like] { $author ->
        [same] { $year ->
            [same] 著者と年が同じで、タイトルが似ている
            [like] 著者が同じで、タイトルが似ていて、年が1年違う
           *[none] 著者が同じで、タイトルが似ていて、年は一方にしかない
        }
        [like] { $year ->
            [same] 年が同じで、タイトルが似ていて、共通の著者がいる
            [like] タイトルが似ていて、共通の著者がいて、年が1年違う
           *[none] タイトルが似ていて、共通の著者がいて、年は一方にしかない
        }
       *[none] { $year ->
            [same] 年が同じで、タイトルが似ていて、著者は一方にしかない
            [like] タイトルが似ていて、年が1年違い、著者は一方にしかない
           *[none] タイトルが似ていて、著者と年は一方にしかない
        }
    }
}
library-reason-file = 同じファイル
library-reason-name = 名前が似ている
library-reason-first-page = 1ページ目が一致
library-reason-folder = 似た名前のフォルダーにある
library-reason-searched = サービスからタイトルで
library-reason-words = 検索した語から
# Several reasons: those before the last, set apart by commas, and the last.
library-reasons = { $others }、{ $last }

## The size of a file.

library-size-bytes = { $size } B
library-size-kilobytes = { $size } kB
library-size-megabytes = { $size } MB

## What may be in the library already, while a reference is written.

library-duplicate-certain = この文献はすでにあります。
library-duplicate-probable = この文献はすでにあるかもしれません。
library-duplicate-use = これを使う

## Duplicates in the library.

library-duplicates-title = 重複
library-duplicates-count = { $count ->
   *[other] { $count }件の文献が重複しているようです
}
library-duplicates-none = 重複はありません
    .text = 重複している文献はないようです。
library-duplicates-no-more = 重複はもうありません
    .text = 統合した文献を引用していたところは、残した文献を引用するようになりました。
library-duplicates-how = 文献を一つにまとめると、残す文献は、欠けている情報をほかの文献から受け取り、食い違うところでは自分の内容を保ちます。ファイルとコレクションは一つにまとめられ、それらを引用していたところは残した文献を引用するようになります。
library-duplicates-same = 同じ
library-duplicates-probably-same = おそらく同じ
library-duplicates-keep-which = 残す文献
library-duplicates-kept = 残す
library-duplicates-different = 重複ではない
library-duplicates-merge = 統合
library-duplicates-merging = 統合しています…
library-duplicates-failed = 文献の重複を検索できませんでした
library-duplicates-merge-failed = 統合できませんでした

## Importing references: what a file holds, against what the library has.

library-import = インポート
library-import-title = 文献をインポート
# What is imported, and from where: a file, Zotero.
library-import-subtitle = { $count ->
   *[other] { $source }の文献{ $count }件
}
library-import-review = { $count ->
   *[other] すでにあるかもしれない文献{ $count }件
}
library-import-new = { $count ->
   *[other] 新しい文献{ $count }件
}
library-import-complete = { $count ->
   *[other] すでにある{ $count }件の文献に情報が加わります
}
library-import-known = { $count ->
   *[other] すでにある文献{ $count }件
}
library-import-repeated = { $count ->
   *[other] インポートの中で重複している文献{ $count }件
}
# The fields a reference of the library would be given: “Would gain: Publisher, Place”.
library-import-would-gain = 加わるもの：{ $fields }
library-import-gains-file = ファイル
library-import-gains-zotero = Zoteroのキー
library-import-what-to-do = どうするか
library-import-merge = 同じ作品：手元の文献を補う
library-import-skip = 同じ作品：手元の文献はそのままにする
library-import-add = 別の作品：追加する
# One answer for every candidate in the same case: “For all 16 that are the same: …”.
library-import-all-certain = 同じである{ $count }件すべて：
library-import-all-probable = おそらく同じである{ $count }件すべて：
library-import-all-merge = 手元の文献を補う
library-import-all-skip = 手元の文献はそのままにする
library-import-all-add = それでもすべて追加する
library-import-more = …ほか{ $count }件。
library-import-unread = { $count ->
   *[other] ファイルの{ $count }か所を読み取れませんでした
}
library-import-importing = インポートしています…
# How many are to be added, completed and left out: “3 to add, 1 to complete, 2 left out”.
library-import-counts = 追加{ $add }件{ $merge ->
        [0] {""}
       *[other] 、補完{ $merge }件
    }{ $skip ->
        [0] {""}
       *[other] 、除外{ $skip }件
    }
library-import-failed = インポートに失敗しました。

## The library: the list of references, and what can be done with them.

library-references = 文献
library-unread = 文献を読み取れませんでした
library-all-references = すべての文献
library-count = { $count ->
   *[other] { $count }件の文献
}
library-selected = { $count ->
   *[other] { $count }件の文献を選択中
}
library-selected-of = { $count ->
   *[other] { $count }件中{ $selected }件の文献を選択中
}
library-new-reference = 新しい文献
library-search = 検索
library-search-in = { $name }を検索
library-search-clear = 検索をクリア
library-sort = 並べ替え
library-sort-author = 著者順
library-sort-year = 年順
library-sort-title = タイトル順
library-sort-added = 追加日順
library-sort-modified = 変更日順
# Which way the references are sorted, under what they are sorted by: the words fit what that is.
library-sort-a-z = 昇順
library-sort-z-a = 降順
library-sort-newest = 新しい順
library-sort-oldest = 古い順

## The filters, beside the search: what kind of publication, who published it, and when.

library-filters = 絞り込み
library-filters-on = { $count ->
   *[other] 絞り込み（{ $count }）
}
library-filter-kind = 種別
library-filter-publisher = 出版社
library-filter-publisher-hint = 名前の一部
library-filter-any-publisher = すべての出版社
library-filter-year = 年
library-filter-from = 開始
library-filter-to = 終了
library-filter-clear = 絞り込みを解除
library-filter-nothing-here = ここには絞り込むものがありません。
# When the filters let nothing through.
library-nothing-passes = 表示中の文献に、絞り込みの条件に合うものはありません。
library-import-export = インポートと書き出し
library-paste = 文献を貼り付け…
library-add-pdfs = PDFファイルを追加…
library-import-zotero = Zoteroからインポート…
library-find-duplicates = 重複を探す…
library-map-library = すべての文献を要素に…
library-map-collection = 「{ $name }」を要素に…
library-export-library = すべての文献を書き出す…
library-export-collection = 「{ $name }」を書き出す…
library-export-one = 書き出す…
library-export-many = { $count ->
   *[other] { $count }件の文献を書き出す…
}
library-export-title = 文献を書き出す
# What a file of exported references is called, before it is given a name.
library-export-file-references = 文献
library-export-file-library = 文献
library-exported = { $count ->
   *[other] { $count }件の文献を書き出しました
}
library-export-failed = 書き出しに失敗しました
library-empty = 文献はまだありません
    .text = ここに追加した文献は、すべての文書で使えます。まず一件追加するか、手元にある文献を取り込んでください。
library-collection-empty = このコレクションにはまだ何もありません
    .text = 文献をここへドラッグするか、新しい文献を追加してください。
library-nothing-found = 見つかりませんでした
    .text = これらの語をすべて含む文献はありません。
library-open-file = ファイルを開く
library-file-open-failed = ファイルを開けませんでした
library-add-to-collection = コレクションに追加
library-remove-from = 「{ $name }」から外す
# Copying references as the usual reference style writes them in a bibliography.
library-copy = コピー
library-copy-key = 引用キーをコピー
library-copied-key = 「{ $key }」をコピーしました
library-copy-biblatex = BibLaTeXとしてコピー
library-copied = コピーしました
library-copy-failed = 何もコピーされませんでした
# Said under "Nothing was copied": the reference style made nothing of what was to be copied.
library-copy-nothing-written = 引用スタイルは何も書き出しませんでした。
library-delete-one-title = 「{ $name }」を削除しますか？
library-delete-many-title = { $count ->
   *[other] { $count }件の文献を削除しますか？
}
# $projects is the number of documents that cite what is deleted, which keep copies of their own.
library-delete-one-message = この文献は削除され、すべてのコレクションからもなくなります。{ $projects ->
        [0] {""}
       *[other] この文献は{ $projects }件の文書で引用されていて、各文書にはそのコピーが残ります。
    }
library-delete-many-message = これらは削除され、すべてのコレクションからもなくなります。{ $projects ->
        [0] {""}
       *[other] これらの一部を引用している{ $projects }件の文書には、それらのコピーが残ります。
    }
# Said after the message above, where what is deleted has files.
library-delete-files = { $files ->
       *[other] 削除するものには{ $files }個のファイルが属しています。ファイルもあわせて削除しないかぎり、「ファイル」の中に残ります。
    }ほかの文献にも属するファイルは、いずれにしても残ります。
library-delete-keep-files = 削除してファイルは残す
library-delete-failed = 文献を削除できませんでした
library-not-done = 実行できませんでした

## Collections.

library-collections = コレクション
# The documents that cite a work, in its pane.
library-cited-in = 引用している文書
library-not-cited = どの文書でも引用されていません。
library-cited-reading = 文書を読み取っています…
library-collections-hint = コレクションは、主題や仕事ごとに文献を集めます。一つの文献をいくつのコレクションに入れてもかまいません。
library-collection-new = 新しいコレクション
library-collection-new-inside = 中に新しいコレクション
library-collection-new-under = 「{ $name }」の中に新しいコレクション
library-collection-move-to = 移動先
library-collection-name = コレクションの名前
library-collection-name-failed = コレクションに名前を付けられませんでした
library-collection-expand = 展開する
library-collection-collapse = 折りたたむ
library-collection-to-top = 最上位へ移動
library-collection-move-failed = コレクションを移動できませんでした
library-collection-added = { $count ->
   *[other] 「{ $name }」に{ $count }件の文献を追加しました
}
library-collection-already = すでに「{ $name }」にあります
library-collection-delete = コレクションを削除
library-collection-delete-title = コレクション「{ $name }」を削除しますか？
# The number is that of the collections inside the one that is deleted.
library-collection-delete-message = { $inside ->
    [0] 文献自体は残ります。
   *[other] 中にあるコレクションも削除されます。文献自体は残ります。
}
library-collection-delete-failed = コレクションを削除できませんでした
library-collection-count = { $count ->
   *[other] { $count }個のコレクション
}

## The library, or a collection, as elements: a tree of elements at the top of a document, new or chosen.

library-map-title-library = すべての文献を要素に
library-map-title-collection = コレクションを要素に
# The name a document made of the whole library is given.
library-map-library-name = 文献
library-map-name = 名前
library-map-name-hint = 最上位の要素の名前です。そのために新しい文書を作るときは、その名前にもなります。
library-map-into = 入れる先の文書
library-map-new-project = 新しい文書（同じ名前で）
library-map-what-library = コレクションは入れ子のまま要素になり、各文献はそのコレクションの下の要素になります。要素のテキストはその文献の引用です。どのコレクションにも入っていない文献は最上位に置かれます。
library-map-what-collection = その中のコレクションは入れ子のまま要素になり、各文献はそのコレクションの下の要素になります。要素のテキストはその文献の引用です。
# What they are made of, under the number of them.
library-map-collections = { $count ->
   *[other] コレクション
}
library-map-references = { $count ->
   *[other] 文献
}
library-map-nothing = 要素にする文献がありません。
library-map-make = 要素を作る
library-map-making = 要素を作っています…
library-map-failed = 要素を作れませんでした。

## Bringing references in, from anywhere in the application.

library-files = { $count ->
   *[other] { $count }個のファイル
}
library-open-failed = 文献を開けませんでした
library-known = { $count ->
   *[other] すでにあります
}
library-nothing-to-import = インポートするものがありません
library-none-found = 文献は見つかりませんでした。
library-import-kinds = 文献は.bibファイルから読み取り、PDFファイルからは作成します。
library-filter-bib = BibLaTeXとBibTeX
library-filter-all = すべてのファイル
library-files-read-failed = { $count ->
   *[other] ファイルを読み取れませんでした
}
library-text-read-failed = テキストを読み取れませんでした
library-add-pdfs-title = PDFファイルを追加
library-pdfs-working = { $count ->
   *[other] { $count }個のファイルが何かを調べています…
}
# While PDF files are found out about, one after another.
library-pdfs-progress = { $done }/{ $count }：{ $name }
library-stop = 中止
# What came of an import, as a list: “3 references added, 1 completed, 2 files stored”.
library-imported-added = { $count ->
   *[other] { $count }件の文献を追加
}
library-imported-completed = { $count }件を補完
library-imported-skipped = { $count }件はすでにあり
library-imported-files = { $count ->
   *[other] { $count }個のファイルを保存
}
library-imported-nothing = 何も変更されませんでした
library-paste-title = 文献を貼り付け
library-paste-subtitle = BibLaTeXまたはBibTeX。項目はいくつでもかまいません
library-paste-continue = 続ける
library-source-label = BibLaTeXのソース

## Importing from Zotero.

library-zotero-title = Zoteroからインポート
# The file is the database of Zotero, zotero.sqlite, shown as code.
library-zotero-not-found = このコンピューターの、Zoteroが通常データを置く場所にZoteroは見つかりませんでした。別の場所に置いている場合は、その場所を指定してください：{ $file }のあるフォルダーです。
library-zotero-lead = インポートするものは、ファイルとともにここにコピーされます。Zoteroは読み取るだけで、何も変更しません。そのあいだZoteroを起動していてもかまいません。
library-zotero-look = このコンピューターでZoteroを探す
library-zotero-choose = Zoteroのデータフォルダー
library-zotero-none-there = そこにZoteroはありません。
library-zotero-unread = Zoteroを読み取れませんでした。
# Looking in the places where Zotero usually keeps its data failed; the reason is shown under it.
library-zotero-find-failed = Zoteroが通常データを置く場所を調べられませんでした。データの場所がわかっていれば、指定してください。
library-zotero-collections-unread = コレクションを読み取れなかったため、すべてをインポートします：{ $reason }
library-zotero-library = ライブラリ
# A library of Zotero, with the number of its references.
library-zotero-library-option = { $name }（{ $count }）
library-zotero-my-library = マイライブラリ
library-zotero-what = インポートするもの
library-zotero-everything = すべて
library-zotero-with-files = 添付ファイルも含める
library-zotero-with-notes = メモも含める（注解として）
library-zotero-elsewhere = 別の場所…
library-zotero-show-where = 場所を指定…
library-zotero-reading = 読み取っています…
library-zotero-read = { $count ->
    [0] 読み取る
   *[other] { $count }件の文献を読み取る
}

## Writing a reference.

library-dialog-edit = 文献を編集
library-dialog-add = 文献を追加
library-dialog-back = フォームに戻る
library-dialog-open-failed = 文献を開けませんでした。
library-dialog-save-failed = 文献を保存できませんでした。
# The entry as BibLaTeX, as against the form.
library-source = ソース
library-source-unread = ソースを読み取れませんでした。

## A reference, beside the list.

library-pane-label = 文献
library-pane-more = その他
library-pane-saved = 保存済み
library-pane-editing = 編集中…
library-pane-not-saved = 未保存
library-pane-unread = 文献を読み取れませんでした。
library-pane-save-failed = 変更を保存できませんでした。
library-pane-files = ファイル
library-pane-attach = 添付
library-pane-attach-title = ファイルを添付
library-pane-attach-failed = ファイルを添付できませんでした
library-pane-attach-many-title = 「{ $title }」に{ $count }個のファイルを添付しますか？
library-pane-attach-many-message = それぞれがこの文献のファイルになります。多くのファイルをそれぞれ別の文献に割り当てるには、「ファイル」で順に確認してください。
library-pane-attach-many = { $count }個のファイルを添付
library-pane-add-files = 「ファイル」から追加…
library-pane-add-files-title = 「{ $title }」にファイルを追加
library-pane-unassign-all = この文献から{ $count }個すべてを外す
library-pane-unassign-all-title = 「{ $title }」から{ $count }個のファイルをすべて外しますか？
library-pane-unassign-all-message = 「ファイル」の中に残り、そこで探して、ほかの文献に割り当てることができます。削除はそこでしかできません。
library-pane-unassign-all-confirm = { $count }個のファイルを外す
# Of a file that is attached, and not where it should be.
library-pane-missing = 見つかりません
library-pane-no-files = ファイルはありません。PDFを添付するか、ここにドロップしてください。
library-pane-detach-failed = ファイルを外せませんでした
library-pane-unassign = この文献から外す
library-pane-unassign-title = 「{ $name }」をこの文献から外しますか？
library-pane-unassign-message = 「ファイル」の中に残り、そこで探して、別の文献に割り当てることができます。削除はそこでしかできません。
library-pane-leave-collection = 「{ $name }」から外す
library-pane-duplicate = 複製
library-pane-edit-source = ソースを編集…
library-pane-source-subtitle = BibLaTeX
library-pane-source-failed = ソースを表示できませんでした
library-pane-added = { $date }に追加
library-pane-added-changed = { $added }に追加 · { $changed }に変更

## Looking up a reference.

library-lookup-placeholder = 照会：DOI、ISBN、またはタイトルと著者の語
library-lookup-label = 文献を照会
library-lookup-failed = 何も照会できませんでした。
# Where the reference came from: a service such as Crossref.
library-lookup-filled = { $source }から入力しました。
library-lookup-filled-empty = そのあいだにほかのフィールドに書き込まれていたため、{ $source }からは、まだ空だったフィールドだけを入力しました。
library-lookup-fill-all = 得られたものをすべて入力
library-lookup-others = { $count ->
   *[other] ほかのレコード{ $count }件
}
library-lookup-scope = 種別
library-lookup-any = すべて
library-lookup-books = 書籍
library-lookup-articles = 論文
library-lookup-none = 何も見つかりませんでした。語を減らすと多く見つかることがあります：著者の姓と、タイトルの一、二語。
# What was asked for: a DOI, an ISBN, a number of arXiv or of PubMed.
library-lookup-unknown = 照会先には、この{ $kind ->
        [doi] DOI
        [isbn] ISBN
        [arxiv] arXiv番号
       *[pmid] PubMed番号
    }についての情報がありませんでした。下で文献を手で入力できます。

## What the writer writes about a work.

library-notes = メモ
library-notes-yours = 自分のメモ
library-notes-on-work = この作品についての自分のメモ
library-notes-read = 自分のメモを読む
library-notes-write = メモを書く
library-notes-write-on-work = この作品についてメモを書く
library-notes-not-in-library = 手元にない文献
library-notes-this-project = この文書内
library-notes-all-projects = すべての文書
library-notes-keep-for-all = すべての文書で使う
library-notes-write-for-all = すべての文書向けに書く
library-notes-carried = この文献は文書とともに来たもので、手元の文献にはありません。ここに書いたことは、この文書を持つ全員に届きます。
library-notes-kept = 文献とともに保存されます。この作品を引用する文書にも付いていきます。
library-notes-unread = 自分のメモを読み取れませんでした
library-notes-unsaved = メモを保存できませんでした

## The switch at the head of the library: its references, Snippets, which stands in the library's place too, and its files.

## The columns of the library, which can be dragged wider or narrower.

library-resize-detail = ペインの幅を変更

## Fewer words, stage 2 (agent "chrome")

# Importing a file of references: .bib, BibLaTeX or BibTeX.
library-import-bibtex = Bib(La)TeXをインポート…

# The files of a reference in its pane (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
