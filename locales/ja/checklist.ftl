# 文書のチェックリスト（ADR 0038）：テンプレートが求めることと、ツリーが
# 示すことを、文書の窓に指摘として示す。

checklist-words = { $count ->
   *[other] { $count }語。文書種別の上限は{ $limit }語です。
}
checklist-abstract-words = { $count ->
   *[other] 要旨は{ $count }語です。文書種別の上限は{ $limit }語です。
}
checklist-keywords = { $count ->
   *[other] キーワードは{ $count }個です。文書種別の上限は{ $limit }個です。
}
checklist-doubled = { $count ->
   *[other] 種類「{ $kind }」の要素が、最初のもののほかに{ $count }個あります。印刷されるのは最初のものだけです。
}
checklist-unplaced = { $count ->
   *[other] 文書種別は表紙を作りません。表紙の種類の要素{ $count }個は印刷されません。
}

## The order of the tree: what is said of the parts, and never mended.

# The parts the document has, in the order its type has them: "Title page · Abstract · The text · Bibliography".
checklist-order = この文書種別の部分は、次の順です：{ $parts }。
