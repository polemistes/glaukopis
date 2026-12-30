# The chat of a shared document (record 0092): a tab of the document pane.

chat-title = Discuție
chat-between = Între document și discuție
chat-none = Niciun mesaj încă
chat-none-detail = Ce se scrie aici este văzut de toți cei cu care este partajat documentul și se păstrează cu el. Nu face niciodată parte din text.
chat-write = Scrieți un mesaj
chat-send = Trimite
chat-someone = Cineva
# Under the messages, where the document is not shared now: nothing can be written.
chat-not-shared = Documentul nu este partajat acum.
chat-message-menu = Mesaj
chat-deleted = Mesajul a fost șters
chat-delete-all = Șterge conversația
chat-delete-all-title = Ștergeți conversația?
chat-delete-all-message = Se șterge fiecare mesaj din discuția acestui document. Ștergerea nu se poate anula.
# A message of another that arrived: their name and its first words.
chat-said = { $name }: { $words }
chat-arrived = { $count ->
    [one] Un mesaj nou în { $project }
    [few] { $count } mesaje noi în { $project }
   *[other] { $count } de mesaje noi în { $project }
}
chat-show = Arată

# A message answered, set, reacted to, read and changed (record 0107).
chat-answer = Răspunde
chat-react = Reacționează
# In the right-click menu of a message: opens the choosing of an emoji.
chat-react-choose = Reacționează…
chat-edit = Modifică
# After the words of a message its writer changed.
chat-edited = modificat
# Over the field, while an answer is written: $name wrote the message answered.
chat-answering = Răspuns pentru { $name }
chat-editing = Se modifică mesajul
# In the place of a message that was deleted, over its answers.
chat-gone = Mesaj șters
# $names: those who have read a message, as a list.
chat-read-by = Citit de { $names }
# The button over the foot of the list that leads to new messages not yet seen.
chat-new = { $count ->
    [one] 1 mesaj nou
    [few] { $count } mesaje noi
   *[other] { $count } de mesaje noi
}
# The button under the field that opens the emojis.
chat-emoji = Emoji
# The tooltip of words quoted at the top of a message: $name wrote the message they are from.
chat-quote-from = De la { $name }
