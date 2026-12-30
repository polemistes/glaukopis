# The chat of a shared document (record 0092): a tab of the document pane.

chat-title = Chat
chat-between = Entre el documento y el chat
chat-none = Aún no hay mensajes
chat-none-detail = Lo que se escribe aquí lo ven todos los que comparten el documento, y se guarda con él. Nunca forma parte del texto.
chat-write = Escribir un mensaje
chat-send = Enviar
chat-someone = Alguien
# Under the messages, where the document is not shared now: nothing can be written.
chat-not-shared = El documento no está compartido ahora.
chat-message-menu = Mensaje
chat-deleted = Se eliminó el mensaje
chat-delete-all = Eliminar la conversación
chat-delete-all-title = ¿Eliminar la conversación?
chat-delete-all-message = Se eliminan todos los mensajes del chat de este documento. Esto no se puede deshacer.
# A message of another that arrived: their name and its first words.
chat-said = { $name }: { $words }
chat-arrived = { $count ->
    [one] Un mensaje nuevo en { $project }
    [many] { $count } de mensajes nuevos en { $project }
   *[other] { $count } mensajes nuevos en { $project }
}
chat-show = Mostrar

# A message answered, set, reacted to, read and changed (record 0107).
chat-answer = Responder
chat-react = Reaccionar
# In the right-click menu of a message: opens the choosing of an emoji.
chat-react-choose = Reaccionar…
chat-edit = Editar
# After the words of a message its writer changed.
chat-edited = editado
# Over the field, while an answer is written: $name wrote the message answered.
chat-answering = Respondiendo a { $name }
chat-editing = Editando el mensaje
# In the place of a message that was deleted, over its answers.
chat-gone = Mensaje eliminado
# $names: those who have read a message, as a list.
chat-read-by = Leído por { $names }
# The button over the foot of the list that leads to new messages not yet seen.
chat-new = { $count ->
    [one] 1 mensaje nuevo
    [many] { $count } de mensajes nuevos
   *[other] { $count } mensajes nuevos
}
# The button under the field that opens the emojis.
chat-emoji = Emojis
# The tooltip of words quoted at the top of a message: $name wrote the message they are from.
chat-quote-from = De { $name }
