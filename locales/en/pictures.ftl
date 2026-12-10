## The tools of pictures on the elements of a document (record 0147). Snippets says the same of its snippets in notebook.ftl.

# Make text of it: the elements made of the words read in pictures.
pictures-made-text = { $count ->
    [one] An element of the words read is made
   *[other] { $count } elements of the words read are made
}
# Split the pages…: the new element, holding the pages.
pictures-split-made = { $count ->
    [one] One page is made, under a new element
   *[other] { $count } pages are made, under a new element
}
# Without its details: the copy now shown.
pictures-without-details-done = The element shows { $name }
# Make a PDF: elements that made no page.
pictures-pdf-left-out = { $count ->
    [one] One element could not be made a page.
   *[other] { $count } elements could not be made pages.
}
# In the editor of images, beside Keep: the same edit for every picture under the element the picture stands under.
pictures-keep-all-under = Keep for all under “{ $name }”
