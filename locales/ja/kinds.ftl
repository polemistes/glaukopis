# The writer's own labels of elements (a character, a place, an idea…), each with a name and a colour. They change nothing that is printed: what an element is in the document is said by Set as. The messages are named kinds, as the code names them.

kinds-kind = ラベル
# For those who hear it read: what an element is in the document, at its name. $name: the element's name; $part: Chapter, Abstract.
kinds-what-it-is = { $name }：{ $part }
kinds-what-it-is-nothing = { $name }：位置のとおり
kinds-title = ラベル
kinds-subtitle = この文書の要素に付ける独自のラベルです。それぞれに色があります。印刷されるものは何も変わりません。
kinds-new = 新しいラベル
kinds-new-ellipsis = 新しいラベル…
kinds-change = ラベルを変更
kinds-manage = この文書のラベル…
kinds-none-of-them = なし
kinds-none = まだラベルはありません。ラベルとは、要素に付ける独自の名前と色です：人物、場所、アイデアなど。
kinds-name = 名前
kinds-name-taken = その名前のラベルはすでにあります。
kinds-colour = 色
kinds-colour-teal = 青緑
kinds-colour-amber = 琥珀色
kinds-colour-violet = すみれ色
kinds-colour-rose = ばら色
kinds-colour-green = 緑
kinds-colour-blue = 青
kinds-colour-rust = 錆色
kinds-colour-olive = オリーブ色
kinds-colour-slate = 青灰色
kinds-colour-plum = 赤紫
kinds-template = 最初に入るテキスト
kinds-template-hint = テキストのない要素にこのラベルを付けると、これらの行から始まります。一行が一つの段落になります。
kinds-begins = 段落の種類
kinds-create = 作成
kinds-elements = { $count }個の要素
kinds-delete-title = ラベル「{ $name }」を削除しますか？
kinds-delete-message = { $count ->
    [0] このラベルの付いた要素はありません。
   *[other] このラベルの付いた{ $count }個の要素は、ラベルなしになります。
}
