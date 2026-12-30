# The chat of a shared document (record 0092): a tab of the document pane.

chat-title = Czat
chat-between = Między dokumentem a czatem
chat-none = Nie ma jeszcze wiadomości
chat-none-detail = To, co tu napiszesz, widzi każdy, komu udostępniono dokument, i zostaje to razem z nim. Nigdy nie jest częścią tekstu.
chat-write = Napisz wiadomość
chat-send = Wyślij
chat-someone = Ktoś
# Under the messages, where the document is not shared now: nothing can be written.
chat-not-shared = Dokument nie jest teraz udostępniony.
chat-message-menu = Wiadomość
chat-deleted = Wiadomość usunięto
chat-delete-all = Usuń rozmowę
chat-delete-all-title = Usunąć rozmowę?
chat-delete-all-message = Wszystkie wiadomości z czatu tego dokumentu zostaną usunięte. Tego nie da się cofnąć.
# A message of another that arrived: their name and its first words.
chat-said = { $name }: { $words }
chat-arrived = { $count ->
    [one] Nowa wiadomość w dokumencie „{ $project }”
    [few] { $count } nowe wiadomości w dokumencie „{ $project }”
    [many] { $count } nowych wiadomości w dokumencie „{ $project }”
   *[other] { $count } nowych wiadomości w dokumencie „{ $project }”
}
chat-show = Pokaż

# A message answered, set, reacted to, read and changed (record 0107).
chat-answer = Odpowiedz
chat-react = Zareaguj
# In the right-click menu of a message: opens the choosing of an emoji.
chat-react-choose = Zareaguj…
chat-edit = Edytuj
# After the words of a message its writer changed.
chat-edited = edytowano
# Over the field, while an answer is written: $name wrote the message answered.
chat-answering = Odpowiedź dla: { $name }
chat-editing = Edycja wiadomości
# In the place of a message that was deleted, over its answers.
chat-gone = Usunięta wiadomość
# $names: those who have read a message, as a list.
chat-read-by = Przeczytali: { $names }
# The button over the foot of the list that leads to new messages not yet seen.
chat-new = { $count ->
    [one] 1 nowa wiadomość
    [few] { $count } nowe wiadomości
    [many] { $count } nowych wiadomości
   *[other] { $count } nowych wiadomości
}
# The button under the field that opens the emojis.
chat-emoji = Emoji
# The tooltip of words quoted at the top of a message: $name wrote the message they are from.
chat-quote-from = Od: { $name }
