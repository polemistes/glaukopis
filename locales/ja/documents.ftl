# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = 取り込むファイル
documents-filter = テキストファイル
documents-filter-all = すべてのファイル
# Over the window, where a file is brought into an element: by its name, and where it has none.
documents-title-into = 「{ $name }」にインポート
documents-title-element = この要素にインポート
documents-title-project = 文書をインポート
documents-reading = { $file }を読み込んでいます…
documents-no-pandoc = この種別のファイルはPandocで読み込みますが、Pandocがインストールされていないか、見つかりません。場所は設定で指定できます。
documents-unread = ファイルを読み込めませんでした。
documents-title = タイトル
# What a document made of a file is called when the file has no title.
documents-untitled = 無題

# The type that a new document, or one made of a file, is to have, over the field where it is chosen; and the type that one has, first in the panel beside its pages.
documents-type = 文書種別
# Under it, where the type has levels: a row for each depth of headings in the file, 1 the outermost, before what those headings become, Chapter.
documents-heading-depth = 見出し{ $depth }

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

documents-numbers = 番号を除く（{ $count }）
# In place of the name that is left, where the name was nothing but its number: “Chapter 4 → no name”.
documents-numbers-no-name = 名前なし

## What the file holds, under the number of each.

documents-parts = { $count ->
   *[other] 部分
}
documents-words = { $count ->
   *[other] 語
}
documents-notes = { $count ->
   *[other] 注
}
documents-figures = { $count ->
   *[other] 画像
}
documents-tables = { $count ->
   *[other] 表
}
documents-equations = { $count ->
   *[other] 数式
}

## How often the file cites works of the library, and works the library does not have.

documents-cited-in-library = 手元の文献にある作品が{ $cited }回引用されています。
documents-cited-not-in-library = 手元の文献にない作品が{ $missing }回引用されています。
documents-cited-both = 手元の文献にある作品が{ $cited }回、ない作品が{ $missing }回引用されています。

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
   *[other] 引用が{ $count }件見つかりました。
}
documents-found-made = { $count ->
   *[other] 引用が{ $count }件見つかりました。すべて文献管理ソフトで作られたものです。
}
documents-found-some-made = 引用が{ $count }件見つかりました。そのうち{ $made }件は文献管理ソフトで作られたものです。
documents-at-once = Zoteroの引用のうち、手元の文献にある作品のものを変換する
documents-go-through-element = ファイルを取り込むときに引用を順に確認する
documents-go-through-project = 文書を作るときに引用を順に確認する

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = 確認事項
documents-making = ファイルを取り込んでいます…
documents-make-element = インポート
documents-make-project = 文書を作る
documents-failed = ファイルを取り込めませんでした。

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = { $name }から継承
