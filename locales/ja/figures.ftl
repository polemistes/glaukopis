# Figures, formulas and equations in the text, and the cross-references to
# them. See locales/README.md.

## An image in the text, and the panel of what can be said of it.

figures-image = 画像
figures-width = 幅
figures-width-third = 3分の1
figures-width-half = 半分
figures-width-three-quarters = 4分の3
figures-width-whole = 全幅
figures-shows = 説明
figures-shows-placeholder = 画像の説明
figures-another-picture = 別の画像…
figures-remove = 画像を外す
# The switch that gives an image, a table or an equation a caption, and what an empty caption says.
figures-caption = キャプション
# What a list of figures or of tables has for a caption, instead of what that says.
figures-short-caption = 短いキャプション
# The title of the window in which a picture is chosen among the files of the computer.
figures-choose-picture = 画像を選ぶ
# What the files that can be chosen there are called.
figures-picture-files = 画像

## The images of the library, as the text reads them.

figures-picture-not-taken = 画像を追加できませんでした
# It was put where none can be, as in one of two texts side by side.
figures-cannot-stand = ここには画像を置けません
figures-picture-not-kept = キャプションを保存できませんでした

## Where a figure, a table or an equation stands.

figures-stands = 配置
figures-stands-in-row = 他と横に並べる
figures-stands-alone = 単独に戻す
# Said of the choices of where it stands; the kind is figure (an image), table or equation, for a language that words it by the kind.
figures-stands-where = { $kind ->
       *[other] 位置
    }
figures-side-format = 文書種別のとおり
figures-side-left = 左
figures-side-middle = 中央
figures-side-right = 右
# What the layout of the document says of where things of a kind stand. The
# flow is none for equations, and for what stands in the middle.
figures-usual = 文書種別では、{ $kind ->
        [figure] 画像
        [table] 表
       *[equation] 数式
    }を{ $side ->
        [left] 左
        [right] 右
       *[center] 中央
    }に置き{ $flow ->
        [around] 、周りにテキストを回り込ませます
        [apart] 、テキストから離します
       *[none] ます
    }。
figures-text = テキスト
# The kind as above.
figures-flows-where = { $kind ->
       *[other] テキストの回り込み
    }
figures-flow-format = 文書種別のとおり
figures-flow-around = 回り込ませる
figures-flow-apart = 離して置く
figures-beside = 前のものと横に並べる

## A formula in the line, and an equation on a line of its own.

figures-formula = 数式
figures-equation = 別行立ての数式
# As of an image, figures-cannot-stand.
figures-equation-cannot-stand = ここには別行立ての数式を置けません
figures-formula-field = 数式（TeX）
figures-formula-empty = 書いたものが、組まれる姿でここに表示されます。
figures-formula-hint = TeXのように書きます。Enterで確定、Escで元のまま。
figures-equation-hint = TeXのように書きます。Enterで確定、Shift+Enterで改行、Escで元のまま。
figures-formula-unread = 数式を読み取れませんでした。
# Where no formula could be made, as when Pandoc is not there: the reason is what the program said.
figures-formula-failed = 数式を表示できません：{ $reason }
# Shown in the text where a formula has nothing written in it yet.
figures-formula-blank = 数式
figures-equation-blank = 別行立ての数式

## What can be put into a formula by pressing.

figures-sign-raised = 上付き
figures-sign-lowered = 下付き
figures-sign-fraction = 分数
figures-sign-root = 根号
figures-sign-sum = 総和
figures-sign-integral = 積分
figures-sign-brackets = 大きな括弧
figures-sign-alpha = アルファ
figures-sign-beta = ベータ
figures-sign-gamma = ガンマ
figures-sign-lambda = ラムダ
figures-sign-pi = パイ
figures-sign-sigma = シグマ
figures-sign-less-or-equal = 小なりイコール
figures-sign-greater-or-equal = 大なりイコール
figures-sign-not-equal = 等しくない
figures-sign-nearly-equal = ほぼ等しい
figures-sign-times = 掛ける
figures-sign-plus-or-minus = プラスマイナス
figures-sign-arrow = 矢印
figures-sign-infinity = 無限大
figures-sign-words = テキスト
figures-may-break = ここで改行してよい
figures-may-break-not-here = 分数、波括弧、伸縮する括弧の中では、数式を改行できません。

## Cross-references to a figure, a table, an equation, a part or words in a text.

figures-points-by = 表示
figures-form-full = 語と番号
figures-form-number = 番号のみ
figures-form-equation = 数式の横にある番号
figures-form-its-number = 番号
figures-form-its-name = 名前
# Of a figure, a table, an equation and a part: the number of the page that it stands on.
figures-form-page = ページ番号
# Seen in the text where that number is to be printed, since the text has no pages. $what: "Figure 2", or the name of a part.
figures-page-of = { $what }のページ
# The same of words in a text that are made a target.
figures-page-of-words = 「{ $words }」のページ
# The number that a numbering gives a place in the text, where only the pages know which: the name of the numbering, and the words.
figures-number-of-words = 「{ $words }」の{ $name }
figures-go-to = 参照先へ移動
figures-pointed-gone = この参照先はもう文書にありません
# The same where it is there, but has no number, which the cross-reference is to show.
figures-pointed-unnumbered = この参照先には番号がありません
figures-point-elsewhere = 別のものを参照…

## Choosing what a cross-reference refers to.

figures-targets = 参照先を選ぶ
figures-targets-placeholder = 画像、表、数式、部分、テキスト中の位置
figures-targets-search = 参照先を検索
figures-targets-results = 結果
figures-targets-figures = 画像
figures-targets-tables = 表
figures-targets-equations = 数式
figures-targets-parts = 文書の部分
figures-targets-words = テキスト中の位置
figures-targets-figure-unsaid = キャプションのない画像
figures-targets-table-unsaid = キャプションのない表
figures-targets-no-match = 見つかりません
figures-targets-none = 参照できるものがまだありません。画像も表も、番号付きの数式も、名前のある部分も、参照先にした語句もありません。
# A box to tick: what is chosen is referred to by the number of the page it stands on.
figures-targets-by-page = ページ番号で参照

## Fields: names and numbers in a text that follow what they say. These are the
## names of what there is to choose among, and stand in the text where what a
## field says is known only on the pages.

figures-field-page = ページ番号
figures-field-pages = 総ページ数
figures-field-title = タイトル
figures-field-subtitle = サブタイトル
figures-field-author = 著者
figures-field-date = 日付
figures-field-place = 出版地
figures-field-affiliation = 所属
figures-field-email = メールアドレス
figures-field-publisher = 出版社
figures-field-edition = 版
figures-field-isbn = ISBN
figures-field-doi = DOI
figures-field-next = 次のボックスのページ
figures-field-previous = 前のボックスのページ
# The first and the last page that the notes at the end which stand on this page are called on: 12–30.
figures-field-notes = 注のページ範囲
# A number of its own for each label: how many there have been by now with the same words before it.
figures-field-count = 通し番号
# The name and the number of an element of a level, by what the document calls the level: Chapter name, Scene number.
figures-field-level-name = { $level }の名前
figures-field-level-number = { $level }の番号
# What a level is called there in a document that has none: by how deep the element stands.
figures-field-deep = レベル{ $level }
# Of an element, where the field says of none which it is.
figures-field-name = 名前
figures-field-number = 番号
# Over how a count can be written: 1, i, a.
figures-field-written = 表記
# Which field it is, in the menu of a field in the text.
figures-field-shows = 表示するもの
# In the menu of a field: the words before it and after it, which are printed only where the field says something.
figures-field-words = 前後の語句…
# The title of the window for them. $field is what the field is called: Date.
figures-field-words-of = { $field }の前後の語句
figures-field-before = 前
figures-field-after = 後

## Shown by the stylesheet, where the page has no element for the words.

figures-picture-absent = 画像がこのデバイスにありません
# A picture that is on this computer and could not be read: the reason is what the reading said.
figures-picture-unread = 画像を読み込めませんでした：{ $reason }

# A simple image editor (docs/plans/a-simple-image-editor.md): the versions of a figure's image.
figures-versions = バージョン
# The size of a version, after its name in the menu.
figures-version-size = { $width } × { $height }
