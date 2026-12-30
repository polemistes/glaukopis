# Figures, formulas and equations in the text, and the cross-references to
# them. See locales/README.md.

## An image in the text, and the panel of what can be said of it.
figures-width = 幅
figures-width-third = 3分の1
figures-width-half = 半分
figures-width-three-quarters = 4分の3
figures-width-whole = 全幅
figures-shows = 内容
figures-shows-placeholder = 見ることのできない人のための説明
figures-another-picture = 別の画像…
figures-remove = 図を外す
# The title of the window in which a picture is chosen among the files of the computer.
figures-choose-picture = 画像
# What the files that can be chosen there are called.
figures-picture-files = 画像

## The images of the library, as the text reads them.

figures-picture-not-taken = 画像を追加できませんでした
figures-picture-not-kept = 画像の説明を保存できませんでした

## Where a figure, a table or an equation stands.

figures-stands = 配置
figures-stands-in-row = 他と横に並べる
figures-stands-alone = 単独に戻す
# Said of the choices of where it stands; the kind is figure (an image), table or equation, for a language that words it by the kind.
figures-stands-where = { $kind ->
        [figure] 図
        [table] 表
       *[equation] 数式
    }の配置
figures-side-left = 左
figures-side-middle = 中央
figures-side-right = 右
figures-text = テキスト
# The kind as above.
figures-flows-where = { $kind ->
        [figure] 図
        [table] 表
       *[equation] 数式
    }の周りにテキストを回り込ませるか
figures-flow-around = 回り込ませる
figures-flow-apart = 離して置く
figures-beside = 前のものと横に並べる

## A formula in the line, and an equation on a line of its own.

figures-formula = 数式
figures-equation = 別行立ての数式
figures-formula-field = TeXの記法による数式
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
figures-sign-brackets = 伸縮する括弧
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
figures-sign-words = 数式内の語句

## Cross-references to a figure, a table, an equation, a part or words in a text.

figures-points-by = 表示
figures-form-full = 語と番号
figures-form-number = 番号のみ
figures-form-equation = 数式の横にある番号
figures-form-its-number = 番号
figures-form-its-name = 名前
figures-go-to = 参照先へ移動
figures-pointed-gone = この参照先はもう文書にありません
figures-point-elsewhere = 別のものを参照…

## Choosing what a cross-reference refers to.

figures-targets = 参照先を選ぶ
figures-targets-placeholder = 図、表、数式、部分を参照
figures-targets-search = 参照先を検索
figures-targets-results = 参照できるもの
figures-targets-figures = 図
figures-targets-tables = 表
figures-targets-equations = 数式
figures-targets-parts = 文書の部分
figures-targets-figure-unsaid = 説明のない図
figures-targets-table-unsaid = 説明のない表
figures-targets-no-match = 文書にこの語に当てはまるものはありません。
figures-targets-none = 参照できるものがまだありません。図も表も、番号付きの数式も、名前のある部分もありません。

## Fields: names and numbers in a text that follow what they say. These are the
## names of what there is to choose among, and stand in the text where what a
## field says is known only on the pages.

## Shown by the stylesheet, where the page has no element for the words.

figures-picture-absent = 画像がこのデバイスにありません
# A picture that is on this computer and could not be read: the reason is what the reading said.
figures-picture-unread = 画像を読み込めませんでした：{ $reason }

# A simple image editor (docs/plans/a-simple-image-editor.md): the versions of a figure's image.
figures-versions = バージョン
# The size of a version, after its name in the menu.
figures-version-size = { $width } × { $height }
