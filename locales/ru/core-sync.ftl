# What the core says of synchronization between the writer's devices, in English.
# See locales/README.md.

## What is on disk.

# Bytes that should be a change to a document and cannot be read as one. The
# reason is the library's, in English.
core-sync-not-a-change = Не удаётся прочитать изменение документа: { $why }

## The server.

core-sync-old-server = Сервер { $host } старее этой версии Glaukopis и не может синхронизировать. Его нужно обновить.
core-sync-refused = Сервер больше не пускает это устройство. Его убрали из синхронизируемых, или на сервере от них больше ничего не хранится.
# Said on a device whose version of Glaukopis is older than the form of something that is synchronized: the synchronization has stopped on it, as a whole, until Glaukopis is updated there. The words are the owner's.
core-sync-update-needed = Для синхронизации нужно обновление.

## Turning it on, and the devices.

core-sync-not-on = Это устройство не синхронизируется.
core-sync-already = Это устройство уже синхронизируется.
core-sync-needs-name = Дайте этому устройству название.
core-sync-remove-self = Чтобы убрать это устройство, прекратите синхронизацию на нём.

## What could not be synchronized. The reason is a sentence of its own.

core-sync-problem-project = Не удалось синхронизировать документ «{ $name }». { $why }
core-sync-problem-notebook = Не удалось синхронизировать собранное. { $why }
core-sync-problem-library = Не удалось синхронизировать источники и файлы. { $why }
# A file of the library, by the name it has there.
core-sync-file-too-large = Файл «{ $name }» больше, чем принимает сервер (не больше { $most } МБ), и на других ваших устройствах его нет.
# The server has no room for more files: how many files on this device were not sent for that, those of the snippets apart (core-sync-server-full-notes). Said for as long as it is so.
core-sync-server-full = { $count ->
    [one] Сервер полон. { $count } файла нет на других ваших устройствах.
    [few] Сервер полон. { $count } файлов нет на других ваших устройствах.
    [many] Сервер полон. { $count } файлов нет на других ваших устройствах.
   *[other] Сервер полон. { $count } файла нет на других ваших устройствах.
}
# The same of the files of what was collected, pictures above all, said before the others.
core-sync-server-full-notes = { $count ->
    [one] Сервер полон. { $count } файла из собранного нет на других ваших устройствах.
    [few] Сервер полон. { $count } файлов из собранного нет на других ваших устройствах.
    [many] Сервер полон. { $count } файлов из собранного нет на других ваших устройствах.
   *[other] Сервер полон. { $count } файла из собранного нет на других ваших устройствах.
}
core-sync-file-not-sent = Не удалось отправить файл «{ $name }» на сервер. { $why }
core-sync-file-not-fetched = Не удалось получить файл «{ $name }» с сервера. { $why }
core-sync-file-not-as-named = Сервер дал не тот файл, который запрашивался: он повреждён по пути или там, где хранится.
# The name of a document that came from another device and says no name of its own.
core-sync-unnamed = Без названия
