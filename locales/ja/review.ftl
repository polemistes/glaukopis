# Reviewing changes afterwards (ADR 0022): the panel of changes beside the
# text, in English. See locales/README.md.

review-title = 変更
review-since-last = 前回の確認から
review-since-beginning = 履歴の始まりから
review-since-session = { $who }が作業を始めた{ $when }から
review-since-named = 「{ $name }」から
# When the moment compared with was, under what it is.
review-since-when = { $when }から
# Mends a review that has gone wrong: what was accepted since the moment
# reviewed from is forgotten, and those changes are shown again.
review-forget-accepted = 承諾したものを忘れる
review-own = 自分の変更も
review-show-org = Orgで表示
review-unit = 確認の単位
review-by-sentence = 文
review-by-paragraph = 段落
review-left = 残り{ $count }件
review-position = { $count }件中{ $index }件目
review-working = 変更を調べています…
review-failed = 変更を調べられませんでした。
review-nothing = 確認するものはもうありません
review-nothing-text = その時点以降にほかの人が行った変更は、すべて承諾済みです。
review-list = 変更

## What a change is.

review-kind-changed = 変更
review-kind-added = 新しいテキスト
review-kind-removed = 削除されたテキスト
review-kind-moved = 移動
review-kind-divided = 分割
review-kind-joined = 結合
review-kind-object = { $what ->
    [figure] 画像
    [table] 表
    [equation] 別行立ての数式
    [citation] 引用
    [math] 数式
    [footnote] 注
    [crossref] 相互参照
    [place] 番号
   *[other] テキストでないもの
}
review-kind-put-in = { $what }の挿入
review-kind-taken-out = { $what }の除去
review-kind-altered = { $what }の変更
review-element-added = 要素の追加
review-element-removed = 要素の削除
review-element-moved = 要素の移動
review-element-heading = 見出しとして印刷するようになった
review-element-no-heading = 見出しとして印刷しなくなった
review-element-printed-usual = 名前を文書のとおりに印刷するようになった
review-element-excluded = 印刷しなくなった
review-element-included = 再び印刷するようになった
review-element-only-in-boxes = ボックス内のみになった
review-element-not-only-in-boxes = ボックス内のみではなくなった
review-element-other = 要素の変更
# One of the numberings of an element, by its name: Numbering “Verse” added.
review-numbering-added = 番号付け「{ $name }」の追加
review-numbering-removed = 番号付け「{ $name }」の削除
review-numbering-changed = 番号付け「{ $name }」の変更
# For an element and what is under it.
review-numbering-off = 番号付け「{ $name }」をオフにした
review-numbering-on = 番号付け「{ $name }」をオンにした
review-numbering-turned = テキストで番号付け「{ $name }」を開始または終了した
review-numbering-ordered = 番号付けの順序の変更
# Where a change is: the name of the element.
review-in = 「{ $element }」内
review-moved-from = 「{ $element }」から
review-untitled = 無題
review-gone-element = もうない要素
review-was = 以前
review-is = 現在
review-nothing-there = なし
review-someone = 誰か
review-now-under = 現在は「{ $element }」の下
review-was-under = 以前は「{ $element }」の下

## What is done with a change.

review-accept = 承諾
review-reject = 却下
review-later = あとで
review-previous = 前の変更
review-rejected-elsewhere = 削除された要素は履歴から復元し、セルは表ごと復元します。
review-versions = その履歴
review-versions-count = バージョン{ $count }個
review-versions-reading = その履歴を読み込んでいます…
review-versions-none = 両端のあいだには何も起きていません。
review-versions-failed = その履歴を読み込めませんでした。
review-version-by = { $who }、{ $when }
review-accept-up-to = ここまで承諾
review-use-version = このバージョンを使う

## Without the history.

review-no-history = この文書の履歴は保存されていません
review-no-history-text = 変更は、誰がいつ何を変えたかを記録している文書の履歴から確認します。履歴は、保存を始めた時点から保存されます。
review-turn-on = 履歴を保存する
review-turn-on-elsewhere = 文書の履歴とともにオンになります。
