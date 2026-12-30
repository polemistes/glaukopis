# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = 取り込む文書
documents-filter = 文書
documents-filter-all = すべてのファイル
documents-title-element = 表示中の要素に文書を取り込む
documents-title-project = 文書からプロジェクトを作る
documents-reading = { $file }を読み込んでいます…
documents-no-pandoc = この種類の文書はPandocで読み込みますが、Pandocがインストールされていないか、見つかりません。場所は設定で指定できます。
documents-unread = ファイルを読み込めませんでした。
documents-title = タイトル
# What a document made of a file is called when the file has no title.
documents-untitled = 無題

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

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
   *[other] 図
}
documents-tables = { $count ->
   *[other] 表
}
documents-equations = { $count ->
   *[other] 数式
}

## How often the file cites works of the library, and works the library does not have.

documents-cited-in-library = ライブラリにある作品が{ $cited }回引用されています。
documents-cited-not-in-library = ライブラリにない作品が{ $missing }回引用されています。
documents-cited-both = ライブラリにある作品が{ $cited }回、ない作品が{ $missing }回引用されています。

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
   *[other] 引用が{ $count }件見つかりました。
}
documents-found-made = { $count ->
   *[other] 引用が{ $count }件見つかりました。すべて文献管理ソフトで作られたものです。
}
documents-found-some-made = 引用が{ $count }件見つかりました。そのうち{ $made }件は文献管理ソフトで作られたものです。
documents-at-once = Zoteroで作られた引用のうち、ライブラリにある作品のものはすぐに引用にする
documents-go-through-element = 文書を取り込むときに引用を順に確認する
documents-go-through-project = プロジェクトを作るときに引用を順に確認する

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = 確認事項
documents-making = 文書を取り込んでいます…
documents-make-element = 取り込む
documents-make-project = プロジェクトを作る
documents-failed = 文書を取り込めませんでした。

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = { $name }から継承
