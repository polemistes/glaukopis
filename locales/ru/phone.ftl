# The page of the phone, in English: the few words that are its own. The
# rest are those of Snippets, the settings, the synchronization and the
# editor. See locales/README.md.

# The arrow at the head of a snippet and of the settings.
phone-back = Назад
# The button at the head of a snippet that opens what more can be done with it.
phone-more = Ещё
# In the row at the foot of the list, and in the row over the keyboard of a snippet: the camera, which makes an image snippet of each photograph taken.
phone-photograph = Фотография
# The button of the row over the keyboard that opens the system's picker of pictures, and makes an image snippet of each picture chosen, beside the snippet. The name of the message stays from when it took files too.
phone-picture-or-file = Изображение
# Said under the heading that some files could not be taken in, of a file chosen that is larger than a snippet takes; $most is a number of megabytes.
phone-file-too-large = Файл { $name } больше { $most } МБ
# The camera screen: the round button that takes a photograph, read out by a screen reader.
phone-camera-shutter = Сфотографировать
# The camera screen: how many photographs have been taken since it was opened.
phone-camera-count = { $count ->
    [one] { $count } фотография
    [few] { $count } фотографии
    [many] { $count } фотографий
   *[other] { $count } фотографии
}
# The camera screen: the last photograph taken, shown small; pressed, it is shown whole, to be deleted. Read out by a screen reader.
phone-camera-last = Последняя фотография
# The camera screen, where the camera of the app cannot be used: the button that opens the phone's own camera app instead.
phone-camera-system = Открыть камеру
# Said where a photograph could not be taken on the camera screen; what went wrong follows.
phone-camera-not-taken = Не удалось сфотографировать
# In the settings, the heading of what is done with photographs before they are kept: photographs taken in the app, chosen, or shared from another app.
phone-photographs = Фотографии
# The choice under it: photographs are kept as the camera made them.
phone-photographs-as-they-are = Как есть
# The choice under it: photographs are kept made smaller, as JPEG files of the size and quality set under it.
phone-photographs-smaller = Меньше
# Under Smaller: the field for how many pixels the longest side of a photograph made smaller is.
phone-photographs-longest = Длинная сторона, в пикселях
# Under Smaller: the field for the quality of the JPEG file, 1 to 100.
phone-photographs-quality = Качество, от 1 до 100
# Under Smaller: that the photograph as it came is not kept beside the smaller one.
phone-photographs-not-kept = Сохраняется только уменьшенная фотография, а исходная — нет.

## The Inbox on the phone (the plan of the Inbox on the phone).

phone-new-snippet = Новая вырезка
# Pictures or other files chosen in the system's picker, made one document.
phone-collect-files = Изображение или файл
phone-file-not-collected = Файл не добавлен
# Said where a text written could not be made a document; what went wrong follows.
phone-text-not-made = Не удалось сделать документ из текста
# Said where what was collected could not be made a document; what went wrong follows.
phone-not-made = Не удалось сделать документ из собранного
# Said in a folder of the Inbox that holds nothing.
phone-inbox-none = Здесь ничего нет
# In the row at the top while folders and documents are chosen by a long press: how many are chosen.
phone-chosen = Выбрано: { $count }
# In that row: opens the sheet of the Inbox and its folders, to move the documents chosen to one. The title of that sheet is phone-move-title.
phone-move = Переместить в…
phone-move-title = Переместить в
# The button of the question of a new folder's name that makes it.
phone-make = Создать
# Said where a document of the Inbox could not be opened; what went wrong follows.
phone-document-not-opened = Не удалось открыть документ
# In a document of pictures: the system's picker of pictures, to add pictures at its end.
phone-picture-from-phone = Изображение с телефона
# Said where pictures could not be added to a document; what went wrong follows.
phone-pictures-not-added = Не удалось добавить изображения
