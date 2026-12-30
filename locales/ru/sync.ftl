# The synchronization between the writer's devices, computers and phones, in
# English: its section in the settings, and what is told when a document was
# written in on two devices apart. See locales/README.md.

sync-title = Синхронизация
sync-about = Документы, источники, файлы и ваши настройки будут синхронизироваться между устройствами.
# Under the heading on a device that takes the Inbox only, a phone.
sync-about-inbox = «Входящие» здесь будут такими же, как на ваших компьютерах.

## Before it is on.

sync-server = Сервер
sync-computer-name = Название этого устройства
# The choice between the two ways of beginning, as a screen reader names it.
sync-how = С чего начинает это устройство
sync-how-start = Начать здесь
sync-how-join = Присоединиться по коду
sync-password = Пароль сервера
sync-code = Код
sync-start = Начать синхронизацию
sync-starting = Запуск…
sync-join = Присоединиться
sync-joining = Присоединение…
sync-unreachable = Сервер недоступен.

## While it is on.

sync-working = Синхронизация…
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-last = Последняя синхронизация: { $when }
sync-never = Синхронизации ещё не было
sync-offline = Сервер недоступен. То, что пишется здесь, хранится и будет отправлено, когда это станет возможно.
sync-refused = Синхронизация на этом устройстве остановилась
sync-now = Синхронизировать сейчас
sync-computers = Устройства
sync-this-computer = { $name } (это устройство)
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-seen = Последний раз на связи: { $when }
sync-computers-unread = Не удалось спросить у сервера, какие есть устройства.
sync-add = Добавить устройство…
# $join is the name of the choice the other device makes, shown in italics; $until is a time of day.
sync-code-hint = Введите код на другом устройстве: { $join } в разделе «Синхронизация» его настроек. Код действует один раз, до { $until }.
sync-code-failed = Не удалось создать код.
sync-rename-title = Переименовать устройство
sync-remove-title = Убрать устройство «{ $name }»?
sync-remove-message = Оно больше не будет синхронизироваться. То, что на нём есть, там останется.
# $why is what went wrong, a sentence of its own.
sync-remove-failed = Не удалось убрать устройство «{ $name }». { $why }
sync-stop = Прекратить синхронизацию на этом устройстве
sync-stop-title = Прекратить синхронизацию на этом устройстве?
sync-stop-message = То, что есть на этом устройстве, остаётся здесь как есть. Написанное на других ваших устройствах больше сюда не приходит, а написанное здесь — не уходит к ним.
sync-stop-message-alone = То, что есть на этом устройстве, остаётся здесь как есть. Других синхронизируемых устройств нет, поэтому на сервере ничего не остаётся.
# Where the device that stops is the last, and takes the Inbox only, a phone: what the server keeps of the rest goes too.
sync-stop-message-alone-inbox = «Входящие» остаются здесь как есть. Других синхронизируемых устройств нет, поэтому на сервере ничего не остаётся. Других ваших документов, источников и файлов на этом устройстве нет: то, что хранит от них сервер, будет удалено.
sync-stop-confirm = Прекратить синхронизацию
sync-stop-failed = Не удалось прекратить синхронизацию

## What the server takes, as it says.
# A size the server takes, in megabytes (MB) and gigabytes (GB) of 1024 megabytes; $size is a number written in the way of the language.
sync-size-megabytes = { $size } МБ
sync-size-gigabytes = { $size } ГБ
# Under the server's address. $file, $files and $document are sizes such as "50 MB": the most one file may hold, all files together, and one document's text and history.
sync-limits-devices = Между вашими устройствами: один файл — до { $file }, все файлы — до { $files }, документ — до { $document }.
# Under the line above, of the same server, for documents shared with others through it.
sync-limits-shared = Совместные документы: один файл — до { $file }, все файлы документа — до { $files }, его текст и история — до { $document }.
# Under the address of another server that documents are shared through.
sync-limits-documents = Один файл — до { $file }, все файлы документа — до { $files }, его текст и история — до { $document }.
# A heading over the other servers that documents are shared through, each with what it takes.
sync-shared-servers = Серверы совместных документов

## Written apart.

sync-apart = В документе «{ $name }» писали на двух устройствах, пока между ними не было связи.
sync-apart-show = Показать изменения
sync-apart-no-history = Его история не ведётся, поэтому показать изменения нельзя. Документ, каким он был раньше, есть среди его прежних версий.
sync-apart-earlier = Прежние версии
# The moment the review of such a document goes from, as the review names it: Since “the devices met”.
sync-apart-moment = встреча устройств
