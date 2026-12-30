# The chat of a shared document (record 0092): a tab of the document pane.

chat-title = Keskustelu
chat-between = Asiakirjan ja keskustelun välissä
chat-none = Ei vielä viestejä
chat-none-detail = Sen, mitä tähän kirjoitetaan, näkevät kaikki, joille asiakirja on jaettu, ja se säilytetään asiakirjan mukana. Se ei ole koskaan osa tekstiä.
chat-write = Kirjoita viesti
chat-send = Lähetä
chat-someone = Joku
# Under the messages, where the document is not shared now: nothing can be written.
chat-not-shared = Asiakirja ei ole nyt jaettuna.
chat-message-menu = Viesti
chat-deleted = Viesti poistettiin
chat-delete-all = Poista keskustelu
chat-delete-all-title = Poistetaanko keskustelu?
chat-delete-all-message = Kaikki tämän asiakirjan keskustelun viestit poistetaan. Tätä ei voi kumota.
# A message of another that arrived: their name and its first words.
chat-said = { $name }: { $words }
chat-arrived = { $count ->
    [one] Uusi viesti asiakirjassa { $project }
   *[other] { $count } uutta viestiä asiakirjassa { $project }
}
chat-show = Näytä

# A message answered, set, reacted to, read and changed (record 0107).
chat-answer = Vastaa
chat-react = Reagoi
# In the right-click menu of a message: opens the choosing of an emoji.
chat-react-choose = Reagoi…
chat-edit = Muokkaa
# After the words of a message its writer changed.
chat-edited = muokattu
# Over the field, while an answer is written: $name wrote the message answered.
chat-answering = Vastataan: { $name }
chat-editing = Muokataan viestiä
# In the place of a message that was deleted, over its answers.
chat-gone = Poistettu viesti
# $names: those who have read a message, as a list.
chat-read-by = Lukeneet: { $names }
# The button over the foot of the list that leads to new messages not yet seen.
chat-new = { $count ->
    [one] 1 uusi viesti
   *[other] { $count } uutta viestiä
}
# The button under the field that opens the emojis.
chat-emoji = Emojit
# The tooltip of words quoted at the top of a message: $name wrote the message they are from.
chat-quote-from = Kirjoittaja: { $name }
