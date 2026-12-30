# What the core says of synchronization between the writer's devices, in English.
# See locales/README.md.

## What is on disk.

# Bytes that should be a change to a document and cannot be read as one. The
# reason is the library's, in English.
core-sync-not-a-change = Nie da się odczytać zmiany w dokumencie: { $why }

## The server.

core-sync-old-server = Serwer { $host } jest starszy niż ta wersja Glaukopis i nie potrafi synchronizować. Trzeba go zaktualizować.
core-sync-refused = Serwer nie wpuszcza już tego urządzenia. Usunięto je spośród synchronizowanych albo nic z nich nie jest już przechowywane na serwerze.
# Said on a device whose version of Glaukopis is older than the form of something that is synchronized: the synchronization has stopped on it, as a whole, until Glaukopis is updated there. The words are the owner's.
core-sync-update-needed = Synchronizacja wymaga aktualizacji.

## Turning it on, and the devices.

core-sync-not-on = To urządzenie nie jest synchronizowane.
core-sync-already = To urządzenie jest już synchronizowane.
core-sync-needs-name = Nadaj temu urządzeniu nazwę.
core-sync-remove-self = To urządzenie usuwa się spośród synchronizowanych, zatrzymując synchronizację tutaj.

## What could not be synchronized. The reason is a sentence of its own.

core-sync-problem-project = Nie udało się zsynchronizować „{ $name }”. { $why }
core-sync-problem-notebook = Nie udało się zsynchronizować tego, co zebrano. { $why }
core-sync-problem-library = Nie udało się zsynchronizować pozycji i plików. { $why }
# A file of the library, by the name it has there.
core-sync-file-too-large = „{ $name }” jest większy, niż serwer przyjmuje (najwyżej { $most } MB), i nie ma go na twoich innych urządzeniach.
# The server has no room for more files: how many files on this device were not sent for that, those of the snippets apart (core-sync-server-full-notes). Said for as long as it is so.
core-sync-server-full = { $count ->
    [one] Serwer jest pełny. Jednego pliku nie ma na twoich innych urządzeniach.
    [few] Serwer jest pełny. { $count } plików nie ma na twoich innych urządzeniach.
    [many] Serwer jest pełny. { $count } plików nie ma na twoich innych urządzeniach.
   *[other] Serwer jest pełny. { $count } plików nie ma na twoich innych urządzeniach.
}
# The same of the files of what was collected, pictures above all, said before the others.
core-sync-server-full-notes = { $count ->
    [one] Serwer jest pełny. Jednego pliku z tego, co zebrano, nie ma na twoich innych urządzeniach.
    [few] Serwer jest pełny. { $count } plików z tego, co zebrano, nie ma na twoich innych urządzeniach.
    [many] Serwer jest pełny. { $count } plików z tego, co zebrano, nie ma na twoich innych urządzeniach.
   *[other] Serwer jest pełny. { $count } plików z tego, co zebrano, nie ma na twoich innych urządzeniach.
}
core-sync-file-not-sent = Nie udało się wysłać „{ $name }” na serwer. { $why }
core-sync-file-not-fetched = Nie udało się pobrać „{ $name }” z serwera. { $why }
core-sync-file-not-as-named = To, co dał serwer, nie jest plikiem, o który proszono: został uszkodzony w drodze albo tam, gdzie jest przechowywany.
# The name of a document that came from another device and says no name of its own.
core-sync-unnamed = Bez tytułu
