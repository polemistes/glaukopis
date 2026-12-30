# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

core-export-picture-missing = 画像「{ $name }」はこのコンピューターにないため、文書から除かれます。
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [1] 画像のファイルを文書を作成する場所に置けなかったため、その画像は文書から除かれます：{ $error }
   *[other] 画像{ $count }枚のファイルを文書を作成する場所に置けなかったため、それらの画像は文書から除かれます：{ $error }
}
core-export-cover-left-out = 表紙の画像を本を作成する場所に置けなかったため、本には表紙がありません：{ $error }
core-export-astray = { $count ->
   *[other] テキスト中の相互参照{ $count }件が、文書にないものを指しています。[?]として組まれます。
}
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = 文書のテキスト{ $count }件が送られておらず、保持もされていません。
core-export-reading-made = 作成した文書の読み込み
# What stands for that name, where the element has none.
core-export-element-unnamed = 名前のない要素

## The pattern document, from which Word and OpenDocument take their styles.

core-export-pattern-unreadable = ひな形文書を読み込めませんでした：{ $error }
core-export-pattern-lacks = ひな形文書に{ $name }がありません
core-export-pattern-reading = ひな形文書の読み込み
core-export-pattern-writing = ひな形文書の書き込み

## Formulas, as they are shown where they are written.

core-export-formula-incomplete = 数式が完結する前に終わっています。
# The command is as it was written: \frac.
core-export-formula-unknown = { $command }は不明です。
core-export-formula-unexpected = この位置に{ $what }は置けません。
core-export-formula-unreadable = 数式を読み取れませんでした。
core-export-formula-too-long = 数式が長すぎます。
# In what is said of a document that was made: a formula that could not be read. The formula is as it was written, cut where it is long; the problem is one of the sentences above.
core-export-formula-as-written = 「{ $formula }」は、書かれたとおりに組まれます。{ $problem }

## Reference styles.

core-export-style-bad-id = 「{ $id }」はスタイルのIDにできません
core-export-not-a-style = これはスタイルではありません：{ $error }。
core-export-not-a-style-begin = これはスタイルではありません。<style>で始まっていません。
core-export-dependent-style = このスタイルは別のスタイルの名前を挙げ、その書き方を借りているだけです。そのスタイルを名前で取得してください。
core-export-style-unreadable = スタイルを読み戻せませんでした。
core-export-style-needs-name = スタイルには名前が必要です。
core-export-style-own-only = 削除できるのは独自のスタイルだけです。
# Shown after "not found: ".
core-export-the-reference-style = 引用スタイル「{ $id }」
core-export-any-reference-style = 引用スタイル
core-export-a-reference-cited = 引用されている文献
core-export-the-style = スタイル「{ $id }」

## Templates.

core-export-template-bad-id = 「{ $id }」は文書種別のIDにできません
core-export-the-template = 文書種別「{ $id }」
core-export-output-not-yet = 文書種別の出力「{ $id }」はまだ作成できません。作成できるのは文書だけです。
core-export-output-unknown = 文書種別に出力「{ $id }」はありません。
