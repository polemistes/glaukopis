# The checklist of a document (ADR 0038): what the template requires and
# the tree says, as remarks in the window of the document.

checklist-words = { $count ->
    [one] { $count } слово; тип документа дозволяє { $limit }.
    [few] { $count } слова; тип документа дозволяє { $limit }.
    [many] { $count } слів; тип документа дозволяє { $limit }.
   *[other] { $count } слова; тип документа дозволяє { $limit }.
}
# Where the document type counts the notes in its limit.
checklist-words-with-notes = { $count ->
    [one] { $count } слово разом із примітками; тип документа дозволяє { $limit }.
    [few] { $count } слова разом із примітками; тип документа дозволяє { $limit }.
    [many] { $count } слів разом із примітками; тип документа дозволяє { $limit }.
   *[other] { $count } слова разом із примітками; тип документа дозволяє { $limit }.
}
checklist-abstract-words = { $count ->
    [one] В анотації { $count } слово; тип документа дозволяє { $limit }.
    [few] В анотації { $count } слова; тип документа дозволяє { $limit }.
    [many] В анотації { $count } слів; тип документа дозволяє { $limit }.
   *[other] В анотації { $count } слова; тип документа дозволяє { $limit }.
}
checklist-keywords = { $count ->
    [one] { $count } ключове слово; тип документа дозволяє { $limit }.
    [few] { $count } ключові слова; тип документа дозволяє { $limit }.
    [many] { $count } ключових слів; тип документа дозволяє { $limit }.
   *[other] { $count } ключового слова; тип документа дозволяє { $limit }.
}
checklist-unplaced = { $count ->
    [one] Тип документа не створює обкладинки: { $count } елемент, що є її частиною, не друкується.
    [few] Тип документа не створює обкладинки: { $count } елементи, що є її частинами, не друкуються.
    [many] Тип документа не створює обкладинки: { $count } елементів, що є її частинами, не друкуються.
   *[other] Тип документа не створює обкладинки: { $count } елемента, що є її частинами, не друкуються.
}

## What the type asks of the front page.

checklist-anonymous = Тип документа вимагає анонімного документа. Увімкніть «Анонімізувати» у «Властивостях документа», у розділі «Відомості».

## The order of the tree: what is said of the parts, and never mended.

# Works are cited in the text, and no element that is the part Bibliography stands under the document.
checklist-no-bibliography = Праці цитуються, а бібліографії в документі немає. Додайте її через «Вставити».
# The parts the document has, in the order its type has them: "Title block · Abstract · The text · Bibliography".
checklist-order = У цьому типі документа частини йдуть у такому порядку: { $parts }.
