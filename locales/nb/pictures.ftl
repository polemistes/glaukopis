## The tools of pictures on the elements of a document (record 0147). Snippets says the same of its snippets in notebook.ftl.

# Make text of it: the elements made of the words read in pictures.
pictures-made-text = { $count ->
    [one] Et element av ordene som ble lest, er laget
   *[other] { $count } elementer av ordene som ble lest, er laget
}
# Split the pages…: the new element, holding the pages.
pictures-split-made = { $count ->
    [one] Én side er laget, under et nytt element
   *[other] { $count } sider er laget, under et nytt element
}
# Remove metadata: the copy now shown.
pictures-without-details-done = Elementet viser { $name }
# Make a PDF: elements that made no page.
pictures-pdf-left-out = { $count ->
    [one] Ett element kunne ikke gjøres til en side.
   *[other] { $count } elementer kunne ikke gjøres til sider.
}
# In the editor of images, beside Keep: the same edit for every picture under the element the picture stands under.
pictures-keep-all-under = Behold for alle under «{ $name }»
