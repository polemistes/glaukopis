## The tools of pictures on the elements of a document (record 0147). Snippets says the same of its snippets in notebook.ftl.

# Make text of it: the elements made of the words read in pictures.
pictures-made-text = { $count ->
    [one] Se creó un elemento con las palabras leídas
    [many] Se crearon { $count } de elementos con las palabras leídas
   *[other] Se crearon { $count } elementos con las palabras leídas
}
# Split the pages…: the new element, holding the pages.
pictures-split-made = { $count ->
    [one] Se creó una página, bajo un elemento nuevo
    [many] Se crearon { $count } de páginas, bajo un elemento nuevo
   *[other] Se crearon { $count } páginas, bajo un elemento nuevo
}
# Remove metadata: the copy now shown.
pictures-without-details-done = El elemento muestra { $name }
# Make a PDF: elements that made no page.
pictures-pdf-left-out = { $count ->
    [one] De un elemento no se pudo hacer una página.
    [many] De { $count } de elementos no se pudieron hacer páginas.
   *[other] De { $count } elementos no se pudieron hacer páginas.
}
# In the editor of images, beside Keep: the same edit for every picture under the element the picture stands under.
pictures-keep-all-under = Conservar para todas las que hay bajo «{ $name }»
