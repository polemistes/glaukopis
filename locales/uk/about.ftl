# The export of a document as a file, and its printing, in uk. See locales/README.md.

# The last among the reference styles, which opens the search for more.
about-style-more = Більше стилів…
about-words = { $count ->
    [one] { $count } слово
    [few] { $count } слова
    [many] { $count } слів
   *[other] { $count } слова
}
# The words of the text, and the most the format allows.
about-words-of = { $limit ->
    [one] { $count } з { $limit } слова
    [few] { $count } з { $limit } слів
    [many] { $count } з { $limit } слів
   *[other] { $count } з { $limit } слова
}
