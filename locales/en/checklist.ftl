# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } word; the document type allows { $limit }.
   *[other] { $count } words; the document type allows { $limit }.
}
checklist-abstract-words = { $count ->
    [one] The abstract has { $count } word; the document type allows { $limit }.
   *[other] The abstract has { $count } words; the document type allows { $limit }.
}
checklist-keywords = { $count ->
    [one] { $count } keyword; the document type allows { $limit }.
   *[other] { $count } keywords; the document type allows { $limit }.
}
checklist-doubled = { $count ->
    [one] One more element that is the part “{ $kind }” stands beside the first; only the first is printed.
   *[other] { $count } more elements that are the part “{ $kind }” stand beside the first; only the first is printed.
}
checklist-unplaced = { $count ->
    [one] The document type makes no cover: one element that is a part of the cover is not printed.
   *[other] The document type makes no cover: { $count } elements that are parts of the cover are not printed.
}

## Fewer words, stage 4: what the type and the layout ask of the front page and of quotations.

checklist-anonymous = The document type asks for an anonymous document; the title block names the contributors. Turn on Anonymize the title block under Title block, among the Parts in Look.
# A quotation within a paragraph of text, between quotation marks, as long as the layout sets quotations off from. The lines are estimated from the layout.
checklist-long-quotation = { $by ->
    [lines] “{ $element }” has a quotation of { $words } words in the text, about { $lines ->
        [one] { $lines } line
       *[other] { $lines } lines
    }; Look sets quotations off from { $limit } lines.
   *[words] “{ $element }” has a quotation of { $words } words in the text, about { $lines ->
        [one] { $lines } line
       *[other] { $lines } lines
    }; Look sets quotations off from { $limit } words.
}

## The order of the tree: what is said of the parts, and never mended.

# Works are cited in the text, and no element that is the part Bibliography stands under the document.
checklist-no-bibliography = Works are cited, and the document has no bibliography. Add one under Parts in Look.
# The parts the document has, in the order its type has them: "Title block · Abstract · The text · Bibliography".
checklist-order = The document type has these parts in this order: { $parts }.
