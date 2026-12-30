## The tools of pictures on the elements of a document (record 0147). Snippets says the same of its snippets in notebook.ftl.

# Make text of it: the elements made of the words read in pictures.
pictures-made-text = { $count ->
    [one] Из распознанных слов создан { $count } элемент
    [few] Из распознанных слов создано { $count } элемента
    [many] Из распознанных слов создано { $count } элементов
   *[other] Из распознанных слов создано { $count } элемента
}
# Split the pages…: the new element, holding the pages.
pictures-split-made = { $count ->
    [one] Создана { $count } страница под новым элементом
    [few] Созданы { $count } страницы под новым элементом
    [many] Создано { $count } страниц под новым элементом
   *[other] Созданы { $count } страницы под новым элементом
}
# Remove metadata: the copy now shown.
pictures-without-details-done = Элемент показывает файл «{ $name }»
# Make a PDF: elements that made no page.
pictures-pdf-left-out = { $count ->
    [one] { $count } элемент не удалось сделать страницей.
    [few] { $count } элемента не удалось сделать страницами.
    [many] { $count } элементов не удалось сделать страницами.
   *[other] { $count } элемента не удалось сделать страницами.
}
# In the editor of images, beside Keep: the same edit for every picture under the element the picture stands under.
pictures-keep-all-under = Сохранить для всех под элементом «{ $name }»
