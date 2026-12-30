# The synchronization between the writer's devices, computers and phones, in
# English: its section in the settings, and what is told when a document was
# written in on two devices apart. See locales/README.md.

sync-title = Синхронізація
sync-about = Документи, джерела, файли й ваші налаштування синхронізуватимуться між пристроями.
# Under the heading on a device that takes the Inbox only, a phone.
sync-about-inbox = Вхідні тут будуть ті самі, що й на ваших компʼютерах.

## Before it is on.

sync-server = Сервер
sync-computer-name = Назва цього пристрою
# The choice between the two ways of beginning, as a screen reader names it.
sync-how = Як починає цей пристрій
sync-how-start = Почати тут
sync-how-join = Приєднатися за кодом
sync-password = Пароль сервера
sync-code = Код
sync-start = Почати синхронізацію
sync-starting = Початок…
sync-join = Приєднатися
sync-joining = Приєднання…
sync-unreachable = Сервер недосяжний.

## While it is on.

sync-working = Синхронізація…
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-last = Востаннє синхронізовано { $when }
sync-never = Ще не синхронізовано
sync-offline = Сервер недосяжний. Написане тут зберігається і буде надіслане, коли буде змога.
sync-refused = Синхронізацію на цьому пристрої припинено
sync-now = Синхронізувати зараз
sync-computers = Пристрої
sync-this-computer = { $name } (цей пристрій)
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-seen = Востаннє на звʼязку { $when }
sync-computers-unread = Не вдалося запитати в сервера, які є пристрої.
sync-add = Додати пристрій…
# $join is the name of the choice the other device makes, shown in italics; $until is a time of day.
sync-code-hint = Введіть код на іншому пристрої, вибравши { $join } у розділі «Синхронізація» його налаштувань. Код можна використати один раз, до { $until }.
sync-code-failed = Не вдалося створити код.
sync-rename-title = Перейменувати пристрій
sync-remove-title = Вилучити «{ $name }»?
sync-remove-message = Він більше не синхронізуватиметься. Те, що на ньому є, там і залишається.
# $why is what went wrong, a sentence of its own.
sync-remove-failed = Не вдалося вилучити «{ $name }». { $why }
sync-stop = Припинити синхронізацію на цьому пристрої
sync-stop-title = Припинити синхронізацію на цьому пристрої?
sync-stop-message = Те, що є на цьому пристрої, залишається тут як є. Написане на інших ваших пристроях сюди більше не надходитиме, а написане тут — до них.
sync-stop-message-alone = Те, що є на цьому пристрої, залишається тут як є. Це єдиний пристрій, що синхронізується, тож на сервері нічого не залишиться.
# Where the device that stops is the last, and takes the Inbox only, a phone: what the server keeps of the rest goes too.
sync-stop-message-alone-inbox = Вхідні залишаються тут як є. Це єдиний пристрій, що синхронізується, тож на сервері нічого не залишиться. Інших ваших документів, джерел і файлів на цьому пристрої немає: те, що сервер із них зберігає, буде видалено.
sync-stop-confirm = Припинити синхронізацію
sync-stop-failed = Не вдалося припинити синхронізацію

## What the server takes, as it says.
# A size the server takes, in megabytes (MB) and gigabytes (GB) of 1024 megabytes; $size is a number written in the way of the language.
sync-size-megabytes = { $size } МБ
sync-size-gigabytes = { $size } ГБ
# Under the server's address. $file, $files and $document are sizes such as "50 MB": the most one file may hold, all files together, and one document's text and history.
sync-limits-devices = Між вашими пристроями: один файл — до { $file }, усі файли — до { $files }, документ — до { $document }.
# Under the line above, of the same server, for documents shared with others through it.
sync-limits-shared = Спільні документи: один файл — до { $file }, усі файли документа — до { $files }, його текст та історія — до { $document }.
# Under the address of another server that documents are shared through.
sync-limits-documents = Один файл — до { $file }, усі файли документа — до { $files }, його текст та історія — до { $document }.
# A heading over the other servers that documents are shared through, each with what it takes.
sync-shared-servers = Сервери спільних документів

## Written apart.

sync-apart = У документі «{ $name }» писали на двох пристроях, поки вони були розʼєднані.
sync-apart-show = Показати зміни
sync-apart-no-history = Його історія не ведеться, тому зміни показати не можна. Документ, яким він був раніше, є серед його давніших версій.
sync-apart-earlier = Давніші версії
# The moment the review of such a document goes from, as the review names it: Since “the devices met”.
sync-apart-moment = зустріч пристроїв
