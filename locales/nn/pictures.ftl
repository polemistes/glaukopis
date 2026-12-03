## The tools of pictures on the elements of a project (record 0147). Snippets says the same of its snippets in notebook.ftl.

# Make text of it: the elements made of the words read in pictures.
pictures-made-text = { $count ->
    [one] Eit element av orda som vart lesne, er laga
   *[other] { $count } element av orda som vart lesne, er laga
}
# Split the pages…: the new element, holding the pages.
pictures-split-made = { $count ->
    [one] Éi side er laga, under eit nytt element
   *[other] { $count } sider er laga, under eit nytt element
}
# Without its details: the copy now shown.
pictures-without-details-done = Elementet viser { $name }
# Make a PDF: elements that made no page.
pictures-pdf-left-out = { $count ->
    [one] Eitt element kunne ikkje gjerast om til ei side.
   *[other] { $count } element kunne ikkje gjerast om til sider.
}
# In the editor of images, beside Keep: the same edit for every picture under the element the picture stands under.
pictures-keep-all-under = Ta vare på for alle under «{ $name }»
