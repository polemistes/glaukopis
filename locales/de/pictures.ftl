## The tools of pictures on the elements of a project (record 0147). Snippets says the same of its snippets in notebook.ftl.

# Make text of it: the elements made of the words read in pictures.
pictures-made-text = { $count ->
    [one] Ein Element aus den gelesenen Wörtern wurde angelegt
   *[other] { $count } Elemente aus den gelesenen Wörtern wurden angelegt
}
# Split the pages…: the new element, holding the pages.
pictures-split-made = { $count ->
    [one] Eine Seite wurde unter einem neuen Element angelegt
   *[other] { $count } Seiten wurden unter einem neuen Element angelegt
}
# Without its details: the copy now shown.
pictures-without-details-done = Das Element zeigt { $name }
# Make a PDF: elements that made no page.
pictures-pdf-left-out = { $count ->
    [one] Aus einem Element konnte keine Seite gemacht werden.
   *[other] Aus { $count } Elementen konnten keine Seiten gemacht werden.
}
# In the editor of images, beside Keep: the same edit for every picture under the element the picture stands under.
pictures-keep-all-under = Für alle unter „{ $name }“ behalten
