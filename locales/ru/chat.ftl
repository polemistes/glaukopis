# The chat of a shared document (record 0092): a tab of the document pane.

chat-title = Чат
chat-between = Между документом и чатом
chat-none = Сообщений пока нет
chat-none-detail = Написанное здесь видят все, у кого есть документ, и оно хранится вместе с ним. Частью текста оно не становится.
chat-write = Написать сообщение
chat-send = Отправить
chat-someone = Кто-то
# Under the messages, where the document is not shared now: nothing can be written.
chat-not-shared = Сейчас документ никому не открыт.
chat-message-menu = Сообщение
chat-deleted = Сообщение удалено
chat-delete-all = Удалить переписку
chat-delete-all-title = Удалить переписку?
chat-delete-all-message = Все сообщения из чата этого документа будут удалены. Отменить это нельзя.
# A message of another that arrived: their name and its first words.
chat-said = { $name }: { $words }
chat-arrived = { $count ->
    [1] Новое сообщение в документе «{ $project }»
    [one] { $count } новое сообщение в документе «{ $project }»
    [few] { $count } новых сообщения в документе «{ $project }»
    [many] { $count } новых сообщений в документе «{ $project }»
   *[other] { $count } новых сообщения в документе «{ $project }»
}
chat-show = Показать

# A message answered, set, reacted to, read and changed (record 0107).
chat-answer = Ответить
chat-react = Отреагировать
# In the right-click menu of a message: opens the choosing of an emoji.
chat-react-choose = Отреагировать…
chat-edit = Изменить
# After the words of a message its writer changed.
chat-edited = изменено
# Over the field, while an answer is written: $name wrote the message answered.
chat-answering = Ответ на сообщение: { $name }
chat-editing = Изменение сообщения
# In the place of a message that was deleted, over its answers.
chat-gone = Удалённое сообщение
# $names: those who have read a message, as a list.
chat-read-by = Прочитали: { $names }
# The button over the foot of the list that leads to new messages not yet seen.
chat-new = { $count ->
    [one] { $count } новое сообщение
    [few] { $count } новых сообщения
    [many] { $count } новых сообщений
   *[other] { $count } новых сообщения
}
# The button under the field that opens the emojis.
chat-emoji = Эмодзи
# The tooltip of words quoted at the top of a message: $name wrote the message they are from.
chat-quote-from = Автор: { $name }
