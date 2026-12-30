# A document as a diagram: the elements on a canvas, their branches and associations.

diagram-map = ダイアグラム
diagram-idea = 名前
diagram-new-here = ここに新しい要素
diagram-open-as-map = 中に入る
diagram-show-all = ダイアグラム全体を表示
diagram-tidy = ダイアグラム全体を整理
# The keys are shown as keys, where the variables stand.
diagram-hint-empty = { $alt }+{ $enter }で選択中の要素の後に要素を追加 · { $alt }+{ $shift }+{ $enter }でその下に追加 · ダブルクリックで書く
diagram-hint-linking = 関連付ける要素をクリックするか、矢印キーで移動して{ $enter }を押します · { $esc }でやめる
diagram-link-handle = 別の要素へドラッグして関連付ける

## The view

diagram-view = 表示
diagram-zoom-out = 縮小
diagram-zoom-in = 拡大
diagram-actual-size = 実際のサイズ
# How large the diagram is shown, in hundredths of its size.
diagram-zoom = { $percent }%

## Copying and pasting elements.

diagram-copied = { $count ->
   *[other] 要素{ $count }個を、その下にあるものごとコピーしました
}
diagram-cut = { $count ->
   *[other] 要素{ $count }個を切り取りました。貼り付けた場所に移動します
}
diagram-paste-here = ここに貼り付け
diagram-nothing-copied = まだ何もコピーしていません
diagram-pasted-elsewhere = コピーしたものは別の文書のものなので、ここには貼り付けられません

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

# The tooltips of the mark that folds an element in the diagram.
diagram-unfold-sub = 下位要素を展開
diagram-fold-sub = 下位要素を折りたたむ

## The diagram as a picture (2026-10-26).

diagram-save-svg = ダイアグラムをSVGとして保存…
diagram-save-image = ダイアグラムを画像として保存…
diagram-save-svg-title = ダイアグラムをSVGとして保存
diagram-save-image-title = ダイアグラムを画像として保存
diagram-file-svg = SVG
diagram-file-png = PNG画像
# $name is the name of the file.
diagram-saved = ダイアグラムを「{ $name }」として保存しました
diagram-saved-size = ダイアグラムを「{ $name }」として保存しました（{ $width } × { $height }ピクセル）
diagram-saved-no-fonts = フォントをファイルに入れられませんでした。開いた人の手元のフォントで表示されます。
diagram-save-failed = ダイアグラムを保存できませんでした
diagram-too-large-for-image = ダイアグラムが大きすぎて画像にできません。SVGとして保存してください。
