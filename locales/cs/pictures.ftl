## The tools of pictures on the elements of a document (record 0147). Snippets says the same of its snippets in notebook.ftl.

# Make text of it: the elements made of the words read in pictures.
pictures-made-text = { $count ->
    [one] Z přečtených slov byl vytvořen prvek
    [few] Z přečtených slov byly vytvořeny { $count } prvky
   *[other] Z přečtených slov bylo vytvořeno { $count } prvků
}
# Split the pages…: the new element, holding the pages.
pictures-split-made = { $count ->
    [one] Pod novým prvkem byla vytvořena jedna stránka
    [few] Pod novým prvkem byly vytvořeny { $count } stránky
   *[other] Pod novým prvkem bylo vytvořeno { $count } stránek
}
# Remove metadata: the copy now shown.
pictures-without-details-done = Prvek ukazuje { $name }
# Make a PDF: elements that made no page.
pictures-pdf-left-out = { $count ->
    [one] Z jednoho prvku nelze vytvořit stránku.
    [few] Ze { $count } prvků nelze vytvořit stránky.
   *[other] Z { $count } prvků nelze vytvořit stránky.
}
# In the editor of images, beside Keep: the same edit for every picture under the element the picture stands under.
pictures-keep-all-under = Uchovat pro všechny pod prvkem „{ $name }“
