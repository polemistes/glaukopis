## The tools of pictures on the elements of a document (record 0147). Snippets says the same of its snippets in notebook.ftl.

# Make text of it: the elements made of the words read in pictures.
pictures-made-text = { $count ->
    [one] Із прочитаних слів створено { $count } елемент
    [few] Із прочитаних слів створено { $count } елементи
    [many] Із прочитаних слів створено { $count } елементів
   *[other] Із прочитаних слів створено { $count } елемента
}
# Split the pages…: the new element, holding the pages.
pictures-split-made = { $count ->
    [one] Створено { $count } сторінку, під новим елементом
    [few] Створено { $count } сторінки, під новим елементом
    [many] Створено { $count } сторінок, під новим елементом
   *[other] Створено { $count } сторінки, під новим елементом
}
# Remove metadata: the copy now shown.
pictures-without-details-done = Елемент показує { $name }
# Make a PDF: elements that made no page.
pictures-pdf-left-out = { $count ->
    [one] { $count } елемент не вдалося зробити сторінкою.
    [few] { $count } елементи не вдалося зробити сторінками.
    [many] { $count } елементів не вдалося зробити сторінками.
   *[other] { $count } елемента не вдалося зробити сторінками.
}
# In the editor of images, beside Keep: the same edit for every picture under the element the picture stands under.
pictures-keep-all-under = Зберегти для всіх під «{ $name }»
