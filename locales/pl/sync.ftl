# The synchronization between the writer's devices, computers and phones, in
# English: its section in the settings, and what is told when a document was
# written in on two devices apart. See locales/README.md.

sync-title = Synchronizacja
sync-about = Dokumenty, pozycje, pliki i twoje ustawienia będą synchronizowane między urządzeniami.
# Under the heading on a device that takes the Inbox only, a phone.
sync-about-inbox = Skrzynka będzie tu taka sama jak na twoich komputerach.

## Before it is on.

sync-server = Serwer
sync-computer-name = Nazwa tego urządzenia
# The choice between the two ways of beginning, as a screen reader names it.
sync-how = Jak zaczyna to urządzenie
sync-how-start = Zacznij tutaj
sync-how-join = Dołącz z kodem
sync-password = Hasło serwera
sync-code = Kod
sync-start = Zacznij synchronizować
sync-starting = Rozpoczynanie…
sync-join = Dołącz
sync-joining = Dołączanie…
sync-unreachable = Nie można połączyć się z serwerem.

## While it is on.

sync-working = Synchronizowanie…
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-last = Ostatnia synchronizacja: { $when }
sync-never = Jeszcze nie synchronizowano
sync-offline = Serwer jest nieosiągalny. To, co tu piszesz, jest zachowywane i zostanie wysłane, gdy będzie to możliwe.
sync-refused = Synchronizacja na tym urządzeniu się zatrzymała
sync-now = Synchronizuj teraz
sync-computers = Urządzenia
sync-this-computer = { $name } (to urządzenie)
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-seen = Ostatnio widziane: { $when }
sync-computers-unread = Nie udało się zapytać serwera, jakie są urządzenia.
sync-add = Dodaj urządzenie…
# $join is the name of the choice the other device makes, shown in italics; $until is a time of day.
sync-code-hint = Wpisz kod na drugim urządzeniu, wybierając { $join } w części Synchronizacja jego ustawień. Można go użyć raz, do { $until }.
sync-code-failed = Nie udało się utworzyć kodu.
sync-rename-title = Zmień nazwę urządzenia
sync-remove-title = Usunąć „{ $name }”?
sync-remove-message = Nie będzie już synchronizowane. To, co na nim jest, tam zostaje.
# $why is what went wrong, a sentence of its own.
sync-remove-failed = Nie udało się usunąć „{ $name }”. { $why }
sync-stop = Przestań synchronizować na tym urządzeniu
sync-stop-title = Przestać synchronizować na tym urządzeniu?
sync-stop-message = To, co jest na tym urządzeniu, zostaje tu, jak jest. To, co piszesz na innych urządzeniach, już tu nie dociera, a to, co piszesz tutaj, nie dociera do nich.
sync-stop-message-alone = To, co jest na tym urządzeniu, zostaje tu, jak jest. Jest ono jedynym synchronizowanym, więc na serwerze nic nie zostaje.
# Where the device that stops is the last, and takes the Inbox only, a phone: what the server keeps of the rest goes too.
sync-stop-message-alone-inbox = Skrzynka zostaje tu, jak jest. To urządzenie jest jedynym synchronizowanym, więc na serwerze nic nie zostaje. Twoich innych dokumentów, pozycji i plików nie ma na tym urządzeniu: to, co z nich przechowuje serwer, zostanie usunięte.
sync-stop-confirm = Przestań synchronizować
sync-stop-failed = Nie udało się zatrzymać synchronizacji

## What the server takes, as it says.
# A size the server takes, in megabytes (MB) and gigabytes (GB) of 1024 megabytes; $size is a number written in the way of the language.
sync-size-megabytes = { $size } MB
sync-size-gigabytes = { $size } GB
# Under the server's address. $file, $files and $document are sizes such as "50 MB": the most one file may hold, all files together, and one document's text and history.
sync-limits-devices = Między twoimi urządzeniami: jeden plik do { $file }, wszystkie pliki do { $files }, dokument do { $document }.
# Under the line above, of the same server, for documents shared with others through it.
sync-limits-shared = Udostępnione dokumenty: jeden plik do { $file }, wszystkie pliki dokumentu do { $files }, jego tekst i historia do { $document }.
# Under the address of another server that documents are shared through.
sync-limits-documents = Jeden plik do { $file }, wszystkie pliki dokumentu do { $files }, jego tekst i historia do { $document }.
# A heading over the other servers that documents are shared through, each with what it takes.
sync-shared-servers = Serwery udostępnionych dokumentów

## Written apart.

sync-apart = W „{ $name }” pisano na dwóch urządzeniach, gdy nie miały ze sobą łączności.
sync-apart-show = Pokaż zmiany
sync-apart-no-history = Jego historia nie jest prowadzona, więc zmian nie da się pokazać. Dokument, jaki był przedtem, jest wśród swoich wcześniejszych wersji.
sync-apart-earlier = Wcześniejsze wersje
# The moment the review of such a document goes from, as the review names it: Since “the devices met”.
sync-apart-moment = ponowne połączenie urządzeń
