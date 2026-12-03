## The tools of pictures on the elements of a project (record 0147). Snippets says the same of its snippets in notebook.ftl.

# Make text of it: the elements made of the words read in pictures.
pictures-made-text = { $count ->
    [one] Der er lavet ét element af de læste ord
   *[other] Der er lavet { $count } elementer af de læste ord
}
# Split the pages…: the new element, holding the pages.
pictures-split-made = { $count ->
    [one] Der er lavet én side under et nyt element
   *[other] Der er lavet { $count } sider under et nyt element
}
# Without its details: the copy now shown.
pictures-without-details-done = Elementet viser { $name }
# Make a PDF: elements that made no page.
pictures-pdf-left-out = { $count ->
    [one] Ét element kunne ikke gøres til en side.
   *[other] { $count } elementer kunne ikke gøres til sider.
}
# In the editor of images, beside Keep: the same edit for every picture under the element the picture stands under.
pictures-keep-all-under = Gem for alle under »{ $name }«
