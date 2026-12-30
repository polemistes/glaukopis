# The chat of a shared document (record 0092): a tab of the document pane.

chat-title = Chat
chat-between = Tussen het document en de chat
chat-none = Nog geen berichten
chat-none-detail = Wat hier wordt geschreven, is te zien voor iedereen die het document deelt, en wordt erbij bewaard. Het wordt nooit deel van de tekst.
chat-write = Schrijf een bericht
chat-send = Versturen
chat-someone = Iemand
# Under the messages, where the document is not shared now: nothing can be written.
chat-not-shared = Het document wordt nu niet gedeeld.
chat-message-menu = Bericht
chat-deleted = Het bericht is gewist
chat-delete-all = Het gesprek wissen
chat-delete-all-title = Het gesprek wissen?
chat-delete-all-message = Elk bericht van de chat van dit document wordt gewist. Dit kan niet ongedaan worden gemaakt.
# A message of another that arrived: their name and its first words.
chat-said = { $name }: { $words }
chat-arrived = { $count ->
    [one] Een nieuw bericht in { $project }
   *[other] { $count } nieuwe berichten in { $project }
}
chat-show = Tonen

# A message answered, set, reacted to, read and changed (record 0107).
chat-answer = Antwoorden
chat-react = Reageren
# In the right-click menu of a message: opens the choosing of an emoji.
chat-react-choose = Reageren…
chat-edit = Bewerken
# After the words of a message its writer changed.
chat-edited = bewerkt
# Over the field, while an answer is written: $name wrote the message answered.
chat-answering = Antwoord aan { $name }
chat-editing = Bericht bewerken
# In the place of a message that was deleted, over its answers.
chat-gone = Gewist bericht
# $names: those who have read a message, as a list.
chat-read-by = Gelezen door { $names }
# The button over the foot of the list that leads to new messages not yet seen.
chat-new = { $count ->
    [one] 1 nieuw bericht
   *[other] { $count } nieuwe berichten
}
# The button under the field that opens the emojis.
chat-emoji = Emoji's
# The tooltip of words quoted at the top of a message: $name wrote the message they are from.
chat-quote-from = Van { $name }
