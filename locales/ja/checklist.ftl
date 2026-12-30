# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
   *[other] { $count }語。文書種別の上限は{ $limit }語です。
}
# Where the document type counts the notes in its limit.
checklist-words-with-notes = { $count ->
   *[other] 注を含めて{ $count }語です。文書種別の上限は{ $limit }語です。
}
checklist-abstract-words = { $count ->
   *[other] 要旨は{ $count }語です。文書種別の上限は{ $limit }語です。
}
checklist-keywords = { $count ->
   *[other] キーワードは{ $count }個です。文書種別の上限は{ $limit }個です。
}
checklist-unplaced = { $count ->
   *[other] 文書種別は表紙を作りません。表紙の部分である要素{ $count }個は印刷されません。
}

## What the type asks of the front page.

checklist-anonymous = 文書種別は匿名の文書を求めています。文書のプロパティの「詳細」で「匿名にする」をオンにしてください。

## The order of the tree: what is said of the parts, and never mended.

# Works are cited in the text, and no element that is the part Bibliography stands under the document.
checklist-no-bibliography = 作品が引用されていますが、文書に参考文献がありません。「挿入」から入れてください。
# The parts the document has, in the order its type has them: "Title block · Abstract · The text · Bibliography".
checklist-order = この文書種別の部分は、次の順です：{ $parts }。
