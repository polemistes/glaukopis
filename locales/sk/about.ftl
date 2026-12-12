# The export of a document as a file, and its printing, in sk. See locales/README.md.

# The last among the reference styles, which opens the search for more.
about-style-more = Ďalšie štýly…
about-words = { $count ->
    [one] { $count } slovo
    [few] { $count } slová
   *[other] { $count } slov
}
# The words of the text, and the most the format allows.
about-words-of = { $limit ->
    [one] { $count } z { $limit } slova
    [few] { $count } z { $limit } slov
   *[other] { $count } z { $limit } slov
}
