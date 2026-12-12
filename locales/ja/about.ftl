# 文書のプロパティ：要素の文書が自分について言うこと。その詳細、種別（何を
# 書くか、そのテンプレート）、言語、テンプレートが求めることのチェックリスト。
# どう見えるか、何を含むかは「見た目」で決める。

about-window = 文書のプロパティ
# 要素のメニューと、見た目の欄の下端に。
about-menu = 文書のプロパティ…
about-sections = ウィンドウの各部

## ウィンドウの各部。左側に上から並ぶ。

about-section-details = 詳細
about-section-language = 言語
about-section-checklist = チェックリスト

## 詳細：最初のページと、ファイルのメタデータに入るもの。

about-title = タイトル
about-title-placeholder = 要素の名前
about-subtitle = サブタイトル
about-name = 名前
about-affiliation = 所属
about-email = メールアドレス
about-orcid = ORCID
about-date = 日付
about-date-placeholder = 印刷するとおりに
about-keywords = キーワード
about-keywords-placeholder = コンマで区切る
about-keywords-count = { $count }個のキーワード
# 入力したキーワードの数と、テンプレートが許す最大の数。
about-keywords-of = { $count } / { $limit }
about-identifiers = 識別子
about-identifier-isbn = ISBN
about-identifier-edition = 版
about-identifier-publisher = 出版社
about-identifier-place = 出版地
about-identifier-doi = DOI
about-identifier-name = ほかの識別子の名前
about-identifier-name-placeholder = ISSN、LCCN…
# プラスの隣：名前を入れた識別子を追加する。
about-identifier-add = 識別子

## 言語。

about-language = テキストの言語

## チェックリスト：テンプレートが求めることを、ツリーの中身と照らし合わせる。

about-checklist-clear = 指摘することはありません。
about-requirement-words = 本文の語数
about-requirement-anonymous = 査読用：著者等は文書から除かれます。

## 側、ペイン、バーの第2段階：組版ペイン、文書ペイン、文書のプロパティ。

# 文書が何であるかのタブ：何を書くか、そのテンプレート。
about-section-type = 文書種別

## 言葉を減らす、第3段階：レイアウトの要件の出典。文書種別がもたらすレイアウトの下に。

about-layout-source = 出典：{ $name }

## 著者等、第3段階：文書の人。それぞれに役割がある。

about-contributors = 著者等
# プラスの隣、著者等の下：一人を追加する。
about-add-contributor = 著者等を追加
about-contributor-role = { $number }人目の役割
about-role-author = 著者
about-role-editor = 編者
about-role-translator = 訳者
about-contributor-name = { $number }人目の名前
about-contributor-affiliation = { $number }人目の所属
about-contributor-email = { $number }人目のメールアドレス
about-contributor-orcid = { $number }人目のORCID
# 詳細の下：印刷されるページのすべての行に、余白で番号を振るかどうか。
about-page-lines = 印刷されるページのすべての行に番号を振る

# 引用スタイルの最後の項目。ほかのスタイルの検索を開く。
about-style-more = その他のスタイル…
about-words = { $count ->
   *[other] { $count }語
}
# 本文の語数と、テンプレートが認める上限。
about-words-of = { $limit ->
   *[other] { $count }語（上限{ $limit }語）
}
about-limit-words = 本文の語数の上限
about-limit-abstract-words = 要旨の語数の上限
about-limit-keywords = キーワードの数の上限
about-section-style = 引用スタイル
about-style-change = この引用スタイルを変更…
