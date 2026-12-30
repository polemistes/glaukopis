# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } слово; тип документа допускает не больше { $limit }.
    [few] { $count } слова; тип документа допускает не больше { $limit }.
    [many] { $count } слов; тип документа допускает не больше { $limit }.
   *[other] { $count } слова; тип документа допускает не больше { $limit }.
}
# Where the document type counts the notes in its limit.
checklist-words-with-notes = { $count ->
    [one] { $count } слово, включая сноски; тип документа допускает не больше { $limit }.
    [few] { $count } слова, включая сноски; тип документа допускает не больше { $limit }.
    [many] { $count } слов, включая сноски; тип документа допускает не больше { $limit }.
   *[other] { $count } слова, включая сноски; тип документа допускает не больше { $limit }.
}
checklist-abstract-words = { $count ->
    [one] В аннотации { $count } слово; тип документа допускает не больше { $limit }.
    [few] В аннотации { $count } слова; тип документа допускает не больше { $limit }.
    [many] В аннотации { $count } слов; тип документа допускает не больше { $limit }.
   *[other] В аннотации { $count } слова; тип документа допускает не больше { $limit }.
}
checklist-keywords = { $count ->
    [one] { $count } ключевое слово; тип документа допускает не больше { $limit }.
    [few] { $count } ключевых слова; тип документа допускает не больше { $limit }.
    [many] { $count } ключевых слов; тип документа допускает не больше { $limit }.
   *[other] { $count } ключевого слова; тип документа допускает не больше { $limit }.
}
checklist-unplaced = { $count ->
    [one] В типе документа нет обложки: { $count } элемент, который является частью обложки, не печатается.
    [few] В типе документа нет обложки: { $count } элемента, которые являются частями обложки, не печатаются.
    [many] В типе документа нет обложки: { $count } элементов, которые являются частями обложки, не печатаются.
   *[other] В типе документа нет обложки: { $count } элемента, которые являются частями обложки, не печатаются.
}

## What the type asks of the front page.

checklist-anonymous = Тип документа требует анонимности. Включите «Сделать анонимным» в свойствах документа, в разделе «Сведения».

## The order of the tree: what is said of the parts, and never mended.

# Works are cited in the text, and no element that is the part Bibliography stands under the document.
checklist-no-bibliography = В документе есть ссылки на работы, но нет библиографии. Добавьте её через «Вставить».
# The parts the document has, in the order its type has them: "Title block · Abstract · The text · Bibliography".
checklist-order = В типе документа эти части идут в таком порядке: { $parts }.
