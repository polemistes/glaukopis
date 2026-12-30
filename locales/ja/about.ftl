# Document properties: what an element's document says of itself, its
# details, its type (what you are writing, its template), its reference
# style, its language and the checklist of what is required of it.

about-window = 文書のプロパティ
# The same window, of an element in the document: a chapter, an article.
about-window-element = プロパティ
# In the menu of a document.
about-menu = 文書のプロパティ…
# In the menu of an element in it.
about-menu-element = プロパティ…
about-sections = ウィンドウの各部

## The parts of the window, as they stand down its left.

about-section-details = 詳細
# The numberings of the text: of its lines, its paragraphs and so on.
about-section-numbering = 番号付け
about-section-language = 言語
about-section-checklist = チェックリスト

## The details: what stands on the first page, and in the metadata of the files.

about-title = タイトル
about-title-placeholder = 要素の名前
about-subtitle = サブタイトル
about-name = 名前
about-affiliation = 所属
about-email = メールアドレス
about-orcid = ORCID
about-date = 日付
about-keywords = キーワード
about-keywords-placeholder = コンマで区切る
about-keywords-count = { $count }個のキーワード
# The keywords given, and the most the template allows.
about-keywords-of = { $count } / { $limit }
about-identifiers = 識別子
about-identifier-isbn = ISBN
about-identifier-edition = 版
about-identifier-publisher = 出版社
about-identifier-place = 出版地
about-identifier-doi = DOI
about-identifier-name = ほかの識別子の名前
about-identifier-name-placeholder = 名前
# Beside a plus: adds the identifier named.
about-identifier-add = 識別子

## The language.

about-language = テキストの言語

## The checklist: what the template requires, against what the tree holds.

about-checklist-clear = 指摘することはありません。
about-requirement-words = 語数
about-requirement-anonymous = 査読用：著者等は印刷されません。

## The sides, the panes and the bars, stage 2: the typesetting pane, the document pane, Document properties.

# The tab of what the document is: what you are writing, its template.
about-section-type = 文書種別

## Under the type in use: where its requirements were found, by the name of the page, which opens it.

about-layout-source = 出典：{ $name }

## The contributors, stage 3: the persons of a document, each with a role.

about-contributors = 著者等
# Beside a plus, under the contributors: adds one.
about-add-contributor = 著者等を追加
about-contributor-role = { $number }人目の役割
about-role-author = 著者
about-role-editor = 編者
about-role-translator = 訳者
about-role-illustrator = 挿絵画家
# Any other role, which is then written in a field under it.
about-role-other = その他
# Grey in that field: what the contributor did, in the writer's own words.
about-role = 役割
# The same field, told to those who cannot see it.
about-contributor-called = { $number }人目の役割（自由に記入）
about-contributor-name = { $number }人目の名前
about-contributor-affiliation = { $number }人目の所属
about-contributor-email = { $number }人目のメールアドレス
about-contributor-orcid = { $number }人目のORCID
# Under the contributors, a box: nothing made of the document names them.
about-anonymize = 匿名にする
# Where the document is anonymized: before the names of the elements in whose text a contributor is named, each to be pressed, and the header and the footer. Also a remark of the checklist.
about-names-in-text = 著者等の名前が次のテキストにあります：

## The tab Reference style, and what the document requires, in the tab Checklist.

# The last among the reference styles, which opens the search for more.
about-style-more = その他のスタイル…
about-words = { $count ->
   *[other] { $count }語
}
# The words of the text, and the most the template allows.
about-words-of = { $limit ->
   *[other] { $count }語（上限{ $limit }語）
}
# Where the notes are counted in the limit.
about-words-of-with-notes = { $limit ->
   *[other] { $limit }語中{ $count }語（注を含む）
}
about-limit-words = 語数の上限
# A tick under the word limit: the words of the notes are counted in it.
about-limit-with-notes = 注を含める
about-limit-abstract-words = 要旨の語数の上限
about-limit-keywords = キーワード数の上限
# What the limits count, and anything else that is asked for: a few lines of the writer's own.
about-requirement-note = メモ
about-section-style = 引用スタイル
about-style-change = この引用スタイルを変更…
# The choice of no style of the document's own: that of its document type, by its name.
about-style-of-type = 文書種別のとおり：{ $name }
