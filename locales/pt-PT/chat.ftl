# The chat of a shared document (record 0092): a tab of the document pane.

chat-title = Conversa
chat-between = Entre o documento e a conversa
chat-none = Ainda não há mensagens
chat-none-detail = O que aqui se escreve é visto por todos os que partilham o documento, e fica guardado com ele. Nunca faz parte do texto.
chat-write = Escreva uma mensagem
chat-send = Enviar
chat-someone = Alguém
# Under the messages, where the document is not shared now: nothing can be written.
chat-not-shared = O documento não está partilhado agora.
chat-message-menu = Mensagem
chat-deleted = A mensagem foi eliminada
chat-delete-all = Eliminar a conversa
chat-delete-all-title = Eliminar a conversa?
chat-delete-all-message = Todas as mensagens da conversa deste documento são eliminadas. Isto não se pode anular.
# A message of another that arrived: their name and its first words.
chat-said = { $name }: { $words }
chat-arrived = { $count ->
    [one] Uma nova mensagem em { $project }
    [many] { $count } novas mensagens em { $project }
   *[other] { $count } novas mensagens em { $project }
}
chat-show = Mostrar

# A message answered, set, reacted to, read and changed (record 0107).
chat-answer = Responder
chat-react = Reagir
# In the right-click menu of a message: opens the choosing of an emoji.
chat-react-choose = Reagir…
chat-edit = Editar
# After the words of a message its writer changed.
chat-edited = editada
# Over the field, while an answer is written: $name wrote the message answered.
chat-answering = A responder a { $name }
chat-editing = A editar a mensagem
# In the place of a message that was deleted, over its answers.
chat-gone = Mensagem eliminada
# $names: those who have read a message, as a list.
chat-read-by = Lida por { $names }
# The button over the foot of the list that leads to new messages not yet seen.
chat-new = { $count ->
    [one] 1 nova mensagem
    [many] { $count } novas mensagens
   *[other] { $count } novas mensagens
}
# The button under the field that opens the emojis.
chat-emoji = Emojis
# The tooltip of words quoted at the top of a message: $name wrote the message they are from.
chat-quote-from = De { $name }
