## The tools of pictures on the elements of a project (record 0147). Snippets says the same of its snippets in notebook.ftl.

# Make text of it: the elements made of the words read in pictures.
pictures-made-text = { $count ->
    [one] Ett element av de lästa orden har gjorts
   *[other] { $count } element av de lästa orden har gjorts
}
# Split the pages…: the new element, holding the pages.
pictures-split-made = { $count ->
    [one] En sida har gjorts, under ett nytt element
   *[other] { $count } sidor har gjorts, under ett nytt element
}
# Without its details: the copy now shown.
pictures-without-details-done = Elementet visar { $name }
# Make a PDF: elements that made no page.
pictures-pdf-left-out = { $count ->
    [one] Ett element kunde inte göras till en sida.
   *[other] { $count } element kunde inte göras till sidor.
}
# In the editor of images, beside Keep: the same edit for every picture under the element the picture stands under.
pictures-keep-all-under = Spara för alla under ”{ $name }”
