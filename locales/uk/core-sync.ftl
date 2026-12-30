# What the core says of synchronization between the writer's devices, in English.
# See locales/README.md.

## What is on disk.

# Bytes that should be a change to a document and cannot be read as one. The
# reason is the library's, in English.
core-sync-not-a-change = Не вдалося прочитати зміну документа: { $why }

## The server.

core-sync-old-server = Сервер { $host } старіший за цю версію Glaukopis і не може синхронізувати. Його слід оновити.
core-sync-refused = Сервер більше не допускає цього пристрою. Його вилучено з тих, що синхронізуються, або на сервері від них уже нічого не зберігається.
# Said on a device whose version of Glaukopis is older than the form of something that is synchronized: the synchronization has stopped on it, as a whole, until Glaukopis is updated there. The words are the owner's.
core-sync-update-needed = Для синхронізації потрібне оновлення.

## Turning it on, and the devices.

core-sync-not-on = Цей пристрій не синхронізується.
core-sync-already = Цей пристрій уже синхронізується.
core-sync-needs-name = Дайте цьому пристрою назву.
core-sync-remove-self = Цей пристрій вилучають, припинивши синхронізацію тут.

## What could not be synchronized. The reason is a sentence of its own.

core-sync-problem-project = Не вдалося синхронізувати «{ $name }». { $why }
core-sync-problem-notebook = Не вдалося синхронізувати зібране. { $why }
core-sync-problem-library = Не вдалося синхронізувати джерела й файли. { $why }
# A file of the library, by the name it has there.
core-sync-file-too-large = «{ $name }» більший, ніж приймає сервер (щонайбільше { $most } МБ), і на інших ваших пристроях його немає.
# The server has no room for more files: how many files on this device were not sent for that, those of the snippets apart (core-sync-server-full-notes). Said for as long as it is so.
core-sync-server-full = { $count ->
    [one] Сервер заповнено. { $count } файлу немає на інших ваших пристроях.
    [few] Сервер заповнено. { $count } файлів немає на інших ваших пристроях.
    [many] Сервер заповнено. { $count } файлів немає на інших ваших пристроях.
   *[other] Сервер заповнено. { $count } файлу немає на інших ваших пристроях.
}
# The same of the files of what was collected, pictures above all, said before the others.
core-sync-server-full-notes = { $count ->
    [one] Сервер заповнено. { $count } файлу із зібраного вами немає на інших ваших пристроях.
    [few] Сервер заповнено. { $count } файлів із зібраного вами немає на інших ваших пристроях.
    [many] Сервер заповнено. { $count } файлів із зібраного вами немає на інших ваших пристроях.
   *[other] Сервер заповнено. { $count } файлу із зібраного вами немає на інших ваших пристроях.
}
core-sync-file-not-sent = Не вдалося надіслати «{ $name }» на сервер. { $why }
core-sync-file-not-fetched = Не вдалося отримати «{ $name }» із сервера. { $why }
core-sync-file-not-as-named = Сервер дав не той файл, про який просили: його пошкоджено в дорозі або там, де він зберігається.
# The name of a document that came from another device and says no name of its own.
core-sync-unnamed = Без назви
