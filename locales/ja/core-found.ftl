# Why a reference of the library may be the work that a citation found in a
# text names, in a few words, in English. See locales/README.md.

## By what tells one work from another.

core-found-same-zotero-item = Zoteroの同じアイテム
core-found-same-key = 同じ引用キー
core-found-earlier-key = 以前の引用キー
core-found-same-doi = 同じDOI
core-found-same-isbn = 同じISBN
core-found-alike-in-all = 詳細がすべて一致
core-found-same-doi-other-title = DOIが同じで、タイトルが異なる
core-found-same-isbn-other-title = ISBNが同じで、タイトルが異なる
core-found-same-title-author-year = タイトル・著者・年が同じ
# What the two have that is the same, of author, year and title, joined by
# "-" (author-year), or none; and whether their titles are alike without
# being the same (yes or no).
core-found-alike = { $like ->
    [yes] { $same ->
        [author] 著者が同じで、タイトルが似ている
        [year] 年が同じで、タイトルが似ている
        [author-year] 著者と年が同じで、タイトルが似ている
       *[none] タイトルが似ている
    }
   *[no] { $same ->
        [author] 著者が同じ
        [year] 年が同じ
        [title] タイトルが同じ
        [author-year] 著者と年が同じ
        [author-title] 著者とタイトルが同じ
        [year-title] 年とタイトルが同じ
        [author-year-title] タイトル・著者・年が同じ
       *[none] {""}
    }
}

## By the words that name the work. The people are those of the reference,
## as the lists show them: "Nagy and Lord".

core-found-another-year = { $people }、年が異なる
# The name in the citation is not an author of the work but its editor or translator, or the author of the book it is in; { $name } is that person's family name.
core-found-behind = { $year }、{ $name }は{ $people }の作品の編者または訳者
core-found-name-like = { $year }、名前が{ $people }に似ている
# A citation that says it is of the work cited before it: ibid.
core-found-cited-before = 直前に引用された作品：{ $why }
