# The chat of a shared document (record 0092): a tab of the document pane.

chat-title = Samtale
chat-between = Mellom dokumentet og samtalen
chat-none = Ingen meldinger ennå
chat-none-detail = Det som skrives her, ser alle som deler dokumentet, og det følger med dokumentet. Det er aldri en del av teksten.
chat-write = Skriv en melding
chat-send = Send
chat-someone = Noen
# Under the messages, where the document is not shared now: nothing can be written.
chat-not-shared = Dokumentet er ikke delt nå.
chat-message-menu = Melding
chat-deleted = Meldingen ble slettet
chat-delete-all = Slett samtalen
chat-delete-all-title = Slette samtalen?
chat-delete-all-message = Alle meldingene i samtalen i dette dokumentet slettes. Det kan ikke angres.
# A message of another that arrived: their name and its first words.
chat-said = { $name }: { $words }
chat-arrived = { $count ->
    [one] En ny melding i { $project }
   *[other] { $count } nye meldinger i { $project }
}
chat-show = Vis

# A message answered, set, reacted to, read and changed (record 0107).
chat-answer = Svar
chat-react = Reager
# In the right-click menu of a message: opens the choosing of an emoji.
chat-react-choose = Reager …
chat-edit = Rediger
# After the words of a message its writer changed.
chat-edited = redigert
# Over the field, while an answer is written: $name wrote the message answered.
chat-answering = Svarer { $name }
chat-editing = Redigerer melding
# In the place of a message that was deleted, over its answers.
chat-gone = Slettet melding
# $names: those who have read a message, as a list.
chat-read-by = Lest av { $names }
# The button over the foot of the list that leads to new messages not yet seen.
chat-new = { $count ->
    [one] 1 ny melding
   *[other] { $count } nye meldinger
}
# The button under the field that opens the emojis.
chat-emoji = Emojier
# The tooltip of words quoted at the top of a message: $name wrote the message they are from.
chat-quote-from = Fra { $name }
