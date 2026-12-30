## The tools of pictures on the elements of a document (record 0147). Snippets says the same of its snippets in notebook.ftl.

# Make text of it: the elements made of the words read in pictures.
pictures-made-text = { $count ->
    [one] Z odczytanych słów powstał jeden element
    [few] Z odczytanych słów powstały { $count } elementy
    [many] Z odczytanych słów powstało { $count } elementów
   *[other] Z odczytanych słów powstało { $count } elementów
}
# Split the pages…: the new element, holding the pages.
pictures-split-made = { $count ->
    [one] Powstała jedna strona, pod nowym elementem
    [few] Powstały { $count } strony, pod nowym elementem
    [many] Powstało { $count } stron, pod nowym elementem
   *[other] Powstało { $count } stron, pod nowym elementem
}
# Remove metadata: the copy now shown.
pictures-without-details-done = Element pokazuje { $name }
# Make a PDF: elements that made no page.
pictures-pdf-left-out = { $count ->
    [one] Z jednego elementu nie udało się zrobić strony.
    [few] Z { $count } elementów nie udało się zrobić stron.
    [many] Z { $count } elementów nie udało się zrobić stron.
   *[other] Z { $count } elementów nie udało się zrobić stron.
}
# In the editor of images, beside Keep: the same edit for every picture under the element the picture stands under.
pictures-keep-all-under = Zachowaj dla wszystkich pod „{ $name }”
