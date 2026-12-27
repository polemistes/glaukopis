# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } word; the document type allows { $limit }.
   *[other] { $count } words; the document type allows { $limit }.
}
# Where the document type counts the notes in its limit.
checklist-words-with-notes = { $count ->
    [one] { $count } word, notes included; the document type allows { $limit }.
   *[other] { $count } words, notes included; the document type allows { $limit }.
}
checklist-abstract-words = { $count ->
    [one] The abstract has { $count } word; the document type allows { $limit }.
   *[other] The abstract has { $count } words; the document type allows { $limit }.
}
checklist-keywords = { $count ->
    [one] { $count } keyword; the document type allows { $limit }.
   *[other] { $count } keywords; the document type allows { $limit }.
}
checklist-unplaced = { $count ->
    [one] The document type makes no cover: one element that is a part of the cover is not printed.
   *[other] The document type makes no cover: { $count } elements that are parts of the cover are not printed.
}

## Fewer words, stage 4: what the type and the layout ask of the front page and of quotations.

checklist-anonymous = The document type asks for an anonymous document. Turn on Anonymize in Document properties, under Details.
# A quotation within a paragraph of text, between quotation marks, as long as the layout sets quotations off from. The lines are estimated from the layout.
checklist-long-quotation = { $by ->
    [lines] “{ $element }” has a quotation of { $words } words in the text, about { $lines ->
        [one] { $lines } line
       *[other] { $lines } lines
    }; the document type sets quotations off from { $limit } lines.
   *[words] “{ $element }” has a quotation of { $words } words in the text, about { $lines ->
        [one] { $lines } line
       *[other] { $lines } lines
    }; the document type sets quotations off from { $limit } words.
}

## The order of the tree: what is said of the parts, and never mended.

# Works are cited in the text, and no element that is the part Bibliography stands under the document.
checklist-no-bibliography = Works are cited, and the document has no bibliography. Put one in with Insert.
# The parts the document has, in the order its type has them: "Title block · Abstract · The text · Bibliography".
checklist-order = The document type has these parts in this order: { $parts }.
