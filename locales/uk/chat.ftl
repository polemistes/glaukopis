# The chat of a shared document (record 0092): a tab of the document pane.

chat-title = Чат
chat-between = Між документом і чатом
chat-none = Повідомлень ще немає
chat-none-detail = Написане тут бачать усі, хто має спільний доступ до документа, і воно зберігається разом із ним. Це ніколи не є частиною тексту.
chat-write = Напишіть повідомлення
chat-send = Надіслати
chat-someone = Хтось
# Under the messages, where the document is not shared now: nothing can be written.
chat-not-shared = Документ зараз не спільний.
chat-message-menu = Повідомлення
chat-deleted = Повідомлення видалено
chat-delete-all = Видалити розмову
chat-delete-all-title = Видалити розмову?
chat-delete-all-message = Буде видалено кожне повідомлення в чаті цього документа. Скасувати це не можна.
# A message of another that arrived: their name and its first words.
chat-said = { $name }: { $words }
chat-arrived = { $count ->
    [one] { $count } нове повідомлення в документі «{ $project }»
    [few] { $count } нові повідомлення в документі «{ $project }»
    [many] { $count } нових повідомлень у документі «{ $project }»
   *[other] { $count } нового повідомлення в документі «{ $project }»
}
chat-show = Показати

# A message answered, set, reacted to, read and changed (record 0107).
chat-answer = Відповісти
chat-react = Відреагувати
# In the right-click menu of a message: opens the choosing of an emoji.
chat-react-choose = Відреагувати…
chat-edit = Редагувати
# After the words of a message its writer changed.
chat-edited = змінено
# Over the field, while an answer is written: $name wrote the message answered.
chat-answering = Відповідь для: { $name }
chat-editing = Редагування повідомлення
# In the place of a message that was deleted, over its answers.
chat-gone = Видалене повідомлення
# $names: those who have read a message, as a list.
chat-read-by = Прочитали: { $names }
# The button over the foot of the list that leads to new messages not yet seen.
chat-new = { $count ->
    [one] { $count } нове повідомлення
    [few] { $count } нові повідомлення
    [many] { $count } нових повідомлень
   *[other] { $count } нового повідомлення
}
# The button under the field that opens the emojis.
chat-emoji = Емодзі
# The tooltip of words quoted at the top of a message: $name wrote the message they are from.
chat-quote-from = Від: { $name }
