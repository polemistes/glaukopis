# An element as text: its own text first, with no name over it, the elements
# under it one after another, each a heading and its text.

text-name = 要素の名前
text-grip = この要素を移動または変更
# Where elements dragged in the text would go, said by the line drawn there.
text-drop-under = 「{ $name }」の下
text-drop-after = 「{ $name }」の後
text-drop-before = 「{ $name }」の前
text-make-paragraph-element = 段落を要素にする
text-make-selection-element = 選択範囲を要素にする
# In the menu of a paragraph: turns to the page it is printed on, in the view Pages.
text-show-on-page = ページで表示
text-paragraph-holds = 段落に{ $things }が含まれているため、要素にしませんでした
text-selection-holds = 選択範囲に{ $things }が含まれているため、要素にしませんでした
# What stands in a paragraph or a selection that a name cannot hold, as the two messages above name it.
text-holds-citation = 引用
text-holds-footnote = 注
text-holds-math = 数式
text-holds-number = 番号
text-holds-crossref = 相互参照
text-holds-field = フィールド
text-holds-linemark = 手で付けた番号または注記
text-holds-other = 名前に入れられないもの
text-join = 上の要素とつなげる
text-open-as-map = 中に入る

## Associations, in the margin

text-associations = 関連付け
text-outline = アウトライン
text-outline-between = アウトラインとテキストの境
text-go-to = 「{ $name }」へ移動
text-add-label = ラベルを追加…
text-change-label = ラベルを変更…
text-remove-association = 関連付けを解除
text-hint-linking = 関連付ける要素の名前をクリックします · { $esc }でやめる

## Under the text

text-notes = { $count }件の注
# The keys are shown as keys, where the variables stand.
text-keys = { $alt }+{ $enter }で新しい要素 · { $alt }+{ $shift }+{ $enter }でその下に要素 · { $at }で引用
# The same while the cursor is in a paragraph with words, and while words are selected: these are made the element.
text-keys-paragraph = { $alt }+{ $enter } 段落を要素にする · { $alt }+{ $shift }+{ $enter } 下の要素にする · { $at } 引用する
text-keys-selection = { $alt }+{ $enter } 選択範囲を要素にする · { $alt }+{ $shift }+{ $enter } 下の要素にする · { $at } 引用する

## Fewer words, stage 2 (agent "chrome")

text-unfold = この要素を展開
text-fold-this = この要素を折りたたむ
text-unfold-all-under = 下位要素をすべて展開
text-fold-all-sub = 下位要素をすべて折りたたむ
# The tooltips of the mark that folds an element in the text.
text-unfold-shift = 展開 · Shiftを押しながらで、下位要素もすべて
text-fold-this-shift = この要素を折りたたむ · Shiftを押しながらで、下位要素をすべて展開
# The buttons of the outline.
text-outline-unfold = 下位要素を展開
text-outline-fold-sub = 下位要素を折りたたむ
