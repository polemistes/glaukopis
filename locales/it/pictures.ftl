## The tools of pictures on the elements of a project (record 0147). Snippets says the same of its snippets in notebook.ftl.

# Make text of it: the elements made of the words read in pictures.
pictures-made-text = { $count ->
    [one] È stato creato un elemento con le parole lette
    [many] Sono stati creati { $count } elementi con le parole lette
   *[other] Sono stati creati { $count } elementi con le parole lette
}
# Split the pages…: the new element, holding the pages.
pictures-split-made = { $count ->
    [one] È stata creata una pagina, sotto un nuovo elemento
    [many] Sono state create { $count } pagine, sotto un nuovo elemento
   *[other] Sono state create { $count } pagine, sotto un nuovo elemento
}
# Without its details: the copy now shown.
pictures-without-details-done = L'elemento mostra { $name }
# Make a PDF: elements that made no page.
pictures-pdf-left-out = { $count ->
    [one] Un elemento non si è potuto trasformare in pagina.
    [many] { $count } elementi non si sono potuti trasformare in pagine.
   *[other] { $count } elementi non si sono potuti trasformare in pagine.
}
# In the editor of images, beside Keep: the same edit for every picture under the element the picture stands under.
pictures-keep-all-under = Conserva per tutte sotto «{ $name }»
