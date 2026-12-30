## The tools of pictures on the elements of a document (record 0147). Snippets says the same of its snippets in notebook.ftl.

# Make text of it: the elements made of the words read in pictures.
pictures-made-text = { $count ->
    [one] Luetuista sanoista on tehty elementti
   *[other] Luetuista sanoista on tehty { $count } elementtiä
}
# Split the pages…: the new element, holding the pages.
pictures-split-made = { $count ->
    [one] Yksi sivu on tehty uuden elementin alle
   *[other] { $count } sivua on tehty uuden elementin alle
}
# Remove metadata: the copy now shown.
pictures-without-details-done = Elementti näyttää kuvan { $name }
# Make a PDF: elements that made no page.
pictures-pdf-left-out = { $count ->
    [one] Yhdestä elementistä ei voitu tehdä sivua.
   *[other] { $count } elementistä ei voitu tehdä sivuja.
}
# In the editor of images, beside Keep: the same edit for every picture under the element the picture stands under.
pictures-keep-all-under = Säilytä kaikille elementin ”{ $name }” alla
