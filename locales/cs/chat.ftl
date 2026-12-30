# The chat of a shared document (record 0092): a tab of the document pane.

chat-title = Chat
chat-between = Mezi dokumentem a chatem
chat-none = Zatím žádné zprávy
chat-none-detail = Co se napíše zde, uvidí každý, kdo dokument sdílí, a uchovává se to s ním. Součástí textu to nikdy není.
chat-write = Napsat zprávu
chat-send = Odeslat
chat-someone = Někdo
# Under the messages, where the document is not shared now: nothing can be written.
chat-not-shared = Dokument teď není sdílen.
chat-message-menu = Zpráva
chat-deleted = Zpráva byla smazána
chat-delete-all = Smazat konverzaci
chat-delete-all-title = Smazat konverzaci?
chat-delete-all-message = Smažou se všechny zprávy z chatu tohoto dokumentu. Nelze to vzít zpět.
# A message of another that arrived: their name and its first words.
chat-said = { $name }: { $words }
chat-arrived = { $count ->
    [one] Nová zpráva v dokumentu „{ $project }“
    [few] { $count } nové zprávy v dokumentu „{ $project }“
   *[other] { $count } nových zpráv v dokumentu „{ $project }“
}
chat-show = Zobrazit

# A message answered, set, reacted to, read and changed (record 0107).
chat-answer = Odpovědět
chat-react = Reagovat
# In the right-click menu of a message: opens the choosing of an emoji.
chat-react-choose = Reagovat…
chat-edit = Upravit
# After the words of a message its writer changed.
chat-edited = upraveno
# Over the field, while an answer is written: $name wrote the message answered.
chat-answering = Odpověď pro: { $name }
chat-editing = Úprava zprávy
# In the place of a message that was deleted, over its answers.
chat-gone = Smazaná zpráva
# $names: those who have read a message, as a list.
chat-read-by = Přečetli: { $names }
# The button over the foot of the list that leads to new messages not yet seen.
chat-new = { $count ->
    [one] 1 nová zpráva
    [few] { $count } nové zprávy
   *[other] { $count } nových zpráv
}
# The button under the field that opens the emojis.
chat-emoji = Emodži
# The tooltip of words quoted at the top of a message: $name wrote the message they are from.
chat-quote-from = Od: { $name }
