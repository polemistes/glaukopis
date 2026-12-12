# The export of a document as a file, and its printing, in sl. See locales/README.md.

# The last among the reference styles, which opens the search for more.
about-style-more = Več slogov…
about-words = { $count ->
    [one] { $count } beseda
    [two] { $count } besedi
    [few] { $count } besede
   *[other] { $count } besed
}
# The words of the text, and the most the format allows.
about-words-of = { $limit ->
    [one] { $count } od { $limit } besede
    [two] { $count } od { $limit } besed
    [few] { $count } od { $limit } besed
   *[other] { $count } od { $limit } besed
}
