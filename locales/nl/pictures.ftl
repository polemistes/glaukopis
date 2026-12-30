## The tools of pictures on the elements of a document (record 0147). Snippets says the same of its snippets in notebook.ftl.

# Make text of it: the elements made of the words read in pictures.
pictures-made-text = { $count ->
    [one] Er is een element van de gelezen woorden gemaakt
   *[other] Er zijn { $count } elementen van de gelezen woorden gemaakt
}
# Split the pages…: the new element, holding the pages.
pictures-split-made = { $count ->
    [one] Er is één pagina gemaakt, onder een nieuw element
   *[other] Er zijn { $count } pagina's gemaakt, onder een nieuw element
}
# Remove metadata: the copy now shown.
pictures-without-details-done = Het element toont { $name }
# Make a PDF: elements that made no page.
pictures-pdf-left-out = { $count ->
    [one] Van één element kon geen pagina worden gemaakt.
   *[other] Van { $count } elementen konden geen pagina's worden gemaakt.
}
# In the editor of images, beside Keep: the same edit for every picture under the element the picture stands under.
pictures-keep-all-under = Bewaren voor alle onder ‘{ $name }’
