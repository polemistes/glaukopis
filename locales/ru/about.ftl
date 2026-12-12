# The export of a document as a file, and its printing, in ru. See locales/README.md.

# The last among the reference styles, which opens the search for more.
about-style-more = Другие стили…
about-words = { $count ->
    [one] { $count } слово
    [few] { $count } слова
    [many] { $count } слов
   *[other] { $count } слова
}
# The words of the text, and the most the format allows.
about-words-of = { $limit ->
    [one] { $count } из { $limit } слова
    [few] { $count } из { $limit } слов
    [many] { $count } из { $limit } слов
   *[other] { $count } из { $limit } слова
}
