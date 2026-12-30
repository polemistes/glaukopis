## A surface of cards (the plan of the Inbox and surfaces, stage 2): copies of documents and of their elements, laid out as cards that expand.

surface-show-all = Показати все

# In the middle of a surface on which nothing lies yet.
surface-drag-here = Перетягніть сюди документи й елементи зі списку.
# The arrow in the head of a card, and the menu of a card: it shows all of its text and the cards of what is under it, or only how it begins.
surface-expand = Розгорнути
surface-collapse = Згорнути
# Said of the number in the head of a card: how many elements stand under the one it shows, at every depth.
surface-holds = { $count ->
    [one] { $count } елемент під ним
    [few] { $count } елементи під ним
    [many] { $count } елементів під ним
   *[other] { $count } елемента під ним
}
# Puts what is chosen under a new element, whose name is written at once.
surface-gather = Зібрати разом
# Takes the copy off the surface, with what is under it. Nothing happens to the document it was copied from.
surface-remove = Прибрати з дошки
# A new document is made of the thing on the surface, which stays there.
# In the menu of a document and of an element: the surfaces by name are under it.
surface-copy-to = Копіювати на дошку
surface-save-document = Зберегти як документ
surface-saved-document = Збережено як документ «{ $name }»
surface-not-saved = Не вдалося зберегти як документ.
# What was dragged onto the surface could not be copied there.
surface-not-taken = Не вдалося покласти на дошку.
