# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } słowo; typ dokumentu dopuszcza { $limit }.
    [few] { $count } słowa; typ dokumentu dopuszcza { $limit }.
    [many] { $count } słów; typ dokumentu dopuszcza { $limit }.
   *[other] { $count } słów; typ dokumentu dopuszcza { $limit }.
}
# Where the document type counts the notes in its limit.
checklist-words-with-notes = { $count ->
    [one] { $count } słowo, z przypisami; typ dokumentu dopuszcza { $limit }.
    [few] { $count } słowa, z przypisami; typ dokumentu dopuszcza { $limit }.
    [many] { $count } słów, z przypisami; typ dokumentu dopuszcza { $limit }.
   *[other] { $count } słów, z przypisami; typ dokumentu dopuszcza { $limit }.
}
checklist-abstract-words = { $count ->
    [one] Streszczenie ma { $count } słowo; typ dokumentu dopuszcza { $limit }.
    [few] Streszczenie ma { $count } słowa; typ dokumentu dopuszcza { $limit }.
    [many] Streszczenie ma { $count } słów; typ dokumentu dopuszcza { $limit }.
   *[other] Streszczenie ma { $count } słów; typ dokumentu dopuszcza { $limit }.
}
checklist-keywords = { $count ->
    [one] { $count } słowo kluczowe; typ dokumentu dopuszcza { $limit }.
    [few] { $count } słowa kluczowe; typ dokumentu dopuszcza { $limit }.
    [many] { $count } słów kluczowych; typ dokumentu dopuszcza { $limit }.
   *[other] { $count } słów kluczowych; typ dokumentu dopuszcza { $limit }.
}
checklist-unplaced = { $count ->
    [one] Typ dokumentu nie przewiduje okładki: jeden element, który jest częścią okładki, nie jest drukowany.
    [few] Typ dokumentu nie przewiduje okładki: { $count } elementy, które są częściami okładki, nie są drukowane.
    [many] Typ dokumentu nie przewiduje okładki: { $count } elementów, które są częściami okładki, nie jest drukowanych.
   *[other] Typ dokumentu nie przewiduje okładki: { $count } elementów, które są częściami okładki, nie jest drukowanych.
}

## What the type asks of the front page.

checklist-anonymous = Typ dokumentu wymaga dokumentu anonimowego. Włącz Anonimizuj we Właściwościach dokumentu, na karcie Dane.

## The order of the tree: what is said of the parts, and never mended.

# Works are cited in the text, and no element that is the part Bibliography stands under the document.
checklist-no-bibliography = W tekście są cytowane dzieła, a dokument nie ma bibliografii. Dodaj ją przez Wstaw.
# The parts the document has, in the order its type has them: "Title block · Abstract · The text · Bibliography".
checklist-order = Typ dokumentu ma te części w tej kolejności: { $parts }.
