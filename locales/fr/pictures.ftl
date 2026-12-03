## The tools of pictures on the elements of a project (record 0147). Snippets says the same of its snippets in notebook.ftl.

# Make text of it: the elements made of the words read in pictures.
pictures-made-text = { $count ->
    [one] Un élément a été créé avec les mots lus
    [many] { $count } éléments ont été créés avec les mots lus
   *[other] { $count } éléments ont été créés avec les mots lus
}
# Split the pages…: the new element, holding the pages.
pictures-split-made = { $count ->
    [one] Une page a été créée, sous un nouvel élément
    [many] { $count } pages ont été créées, sous un nouvel élément
   *[other] { $count } pages ont été créées, sous un nouvel élément
}
# Without its details: the copy now shown.
pictures-without-details-done = L’élément montre { $name }
# Make a PDF: elements that made no page.
pictures-pdf-left-out = { $count ->
    [one] Un élément n’a pas pu devenir une page.
    [many] { $count } éléments n’ont pas pu devenir des pages.
   *[other] { $count } éléments n’ont pas pu devenir des pages.
}
# In the editor of images, beside Keep: the same edit for every picture under the element the picture stands under.
pictures-keep-all-under = Garder pour tout ce qui est sous « { $name } »
