# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
   *[other] { $count }語。文書種別の上限は{ $limit }語です。
}
checklist-abstract-words = { $count ->
   *[other] 要旨は{ $count }語です。文書種別の上限は{ $limit }語です。
}
checklist-keywords = { $count ->
   *[other] キーワードは{ $count }個です。文書種別の上限は{ $limit }個です。
}
checklist-unplaced = { $count ->
   *[other] 文書種別は表紙を作りません。表紙の種類の要素{ $count }個は印刷されません。
}

## What the type asks of the front page.

## The order of the tree: what is said of the parts, and never mended.
# The parts the document has, in the order its type has them: "Title block · Abstract · The text · Bibliography".
checklist-order = この文書種別の部分は、次の順です：{ $parts }。
