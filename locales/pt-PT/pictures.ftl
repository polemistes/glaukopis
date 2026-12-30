## The tools of pictures on the elements of a document (record 0147). Snippets says the same of its snippets in notebook.ftl.

# Make text of it: the elements made of the words read in pictures.
pictures-made-text = { $count ->
    [one] Fez-se um elemento com as palavras lidas
    [many] Fizeram-se { $count } elementos com as palavras lidas
   *[other] Fizeram-se { $count } elementos com as palavras lidas
}
# Split the pages…: the new element, holding the pages.
pictures-split-made = { $count ->
    [one] Fez-se uma página, sob um novo elemento
    [many] Fizeram-se { $count } páginas, sob um novo elemento
   *[other] Fizeram-se { $count } páginas, sob um novo elemento
}
# Remove metadata: the copy now shown.
pictures-without-details-done = O elemento mostra { $name }
# Make a PDF: elements that made no page.
pictures-pdf-left-out = { $count ->
    [one] De um elemento não foi possível fazer uma página.
    [many] De { $count } elementos não foi possível fazer páginas.
   *[other] De { $count } elementos não foi possível fazer páginas.
}
# In the editor of images, beside Keep: the same edit for every picture under the element the picture stands under.
pictures-keep-all-under = Guardar para todas sob «{ $name }»
