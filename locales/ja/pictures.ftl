## The tools of pictures on the elements of a project (record 0147). Snippets says the same of its snippets in notebook.ftl.

# Make text of it: the elements made of the words read in pictures.
pictures-made-text = { $count ->
    [1] 読み取った語で要素を作りました
   *[other] 読み取った語で{ $count }個の要素を作りました
}
# Split the pages…: the new element, holding the pages.
pictures-split-made = { $count ->
    [1] 新しい要素の下に1ページ作りました
   *[other] 新しい要素の下に{ $count }ページ作りました
}
# Without its details: the copy now shown.
pictures-without-details-done = 要素は{ $name }を表示しています
# Make a PDF: elements that made no page.
pictures-pdf-left-out = { $count ->
    [1] 1個の要素をページにできませんでした。
   *[other] { $count }個の要素をページにできませんでした。
}
# In the editor of images, beside Keep: the same edit for every picture under the element the picture stands under.
pictures-keep-all-under = 「{ $name }」の下のすべてに保存
