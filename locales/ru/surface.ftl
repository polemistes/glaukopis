## A surface of cards (the plan of the Inbox and surfaces, stage 2): copies of documents and of their elements, laid out as cards that expand.

surface-show-all = Показать всё

# In the middle of a surface on which nothing lies yet.
surface-drag-here = Перетащите сюда документы и элементы из списка.
# The arrow in the head of a card, and the menu of a card: it shows all of its text and the cards of what is under it, or only how it begins.
surface-expand = Развернуть
surface-collapse = Свернуть
# Said of the number in the head of a card: how many elements stand under the one it shows, at every depth.
surface-holds = { $count ->
    [one] { $count } элемент под ним
    [few] { $count } элемента под ним
    [many] { $count } элементов под ним
   *[other] { $count } элемента под ним
}
# Puts what is chosen under a new element, whose name is written at once.
surface-gather = Собрать вместе
# Takes the copy off the surface, with what is under it. Nothing happens to the document it was copied from.
surface-remove = Убрать с доски
# A new document is made of the thing on the surface, which stays there.
# In the menu of a document and of an element: the surfaces by name are under it.
surface-copy-to = Копировать на доску
surface-save-document = Сохранить как документ
surface-saved-document = Сохранено как документ «{ $name }»
surface-not-saved = Не удалось сохранить как документ.
# What was dragged onto the surface could not be copied there.
surface-not-taken = Не удалось положить на доску.
