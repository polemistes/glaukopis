## The tools of pictures on the elements of a document (record 0147). Snippets says the same of its snippets in notebook.ftl.

# Make text of it: the elements made of the words read in pictures.
pictures-made-text = { $count ->
    [one] S-a făcut un element din cuvintele citite
    [few] S-au făcut { $count } elemente din cuvintele citite
   *[other] S-au făcut { $count } de elemente din cuvintele citite
}
# Split the pages…: the new element, holding the pages.
pictures-split-made = { $count ->
    [one] S-a făcut o pagină, sub un element nou
    [few] S-au făcut { $count } pagini, sub un element nou
   *[other] S-au făcut { $count } de pagini, sub un element nou
}
# Remove metadata: the copy now shown.
pictures-without-details-done = Elementul arată { $name }
# Make a PDF: elements that made no page.
pictures-pdf-left-out = { $count ->
    [one] Dintr-un element nu s-a putut face o pagină.
    [few] Din { $count } elemente nu s-au putut face pagini.
   *[other] Din { $count } de elemente nu s-au putut face pagini.
}
# In the editor of images, beside Keep: the same edit for every picture under the element the picture stands under.
pictures-keep-all-under = Păstrează pentru toate de sub „{ $name }”
