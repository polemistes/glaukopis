# What the core says of sharing documents through a server, in English.
# See locales/README.md.

## The address of a server, as it was typed.

core-sharing-enter-address = Wpisz adres serwera.
core-sharing-no-spaces = Adres serwera nie zawiera spacji.
# The scheme is what was typed before "://".
core-sharing-scheme = Z serwerem łączy się przez http lub https, nie przez „{ $scheme }”.
core-sharing-not-an-address = To nie wygląda na adres serwera.
core-sharing-no-server = Pod { $host } nie ma serwera Glaukopis. Sprawdź adres u tego, kto ci go dał.
core-sharing-no-answer-behind = { $host } istnieje, ale serwer za nim nie odpowiada
core-sharing-newer = Serwer jest nowszy niż ta wersja programu Glaukopis; trzeba ją uaktualnić, by z niego korzystać.

## What the server refuses, by its kind.

core-sharing-no-room = Dokumentu nie ma już na serwerze.
core-sharing-not-admitted = Serwer nie wpuszcza już tej kopii dokumentu.
core-sharing-not-owner = Może to zrobić tylko właściciel.
core-sharing-bad-code = Kod jest nieważny. Może został źle wpisany, już użyty, wycofany albo wygasł.
core-sharing-exists = Dokument jest już na serwerze.
core-sharing-full = Serwer ma tyle dokumentów, ile mu ustawiono.
core-sharing-password-asked = Ten serwer wymaga hasła od tych, którzy przez niego udostępniają dokumenty.
core-sharing-password-wrong = To nie jest hasło, którego wymaga serwer.
core-sharing-too-many = Zbyt wiele prób z tego miejsca. Spróbuj ponownie za dziesięć minut.
core-sharing-no-file = Serwer nie ma tego obrazu.
core-sharing-server-error = { $host } odpowiedział błędem.

## What the server says in its own words, which are English, where the
## application knows them.

core-sharing-no-name = Dokument nie ma nazwy.
core-sharing-bad-id = Identyfikator dokumentu nie nadaje się dla serwera.
core-sharing-many-invitations = Jest już pięćdziesiąt otwartych zaproszeń; wycofaj część.
core-sharing-no-collaborator = Nie ma takiego współpracownika.
core-sharing-not-whole = Plik nie nadszedł w całości.
core-sharing-bad-file-name = Nazwą pliku jest SHA-256 jego zawartości: 64 znaki, każdy od 0 do 9 lub od a do f.
core-sharing-not-as-named = To, co wysłano, nie jest tym, co mówi nazwa: ma inne SHA-256.
# The most is in the server's words: "25 MB".
core-sharing-file-too-large = Plik jest większy, niż ten serwer przyjmuje: jeden plik może mieć najwyżej { $most }.
core-sharing-project-full = Nie ma miejsca na plik: pliki jednego dokumentu mogą mieć na tym serwerze razem najwyżej { $most }.

## What the server refuses of the synchronization of a writer's own
## devices, which it keeps together as what it calls a home.

core-sharing-no-home = Serwer nie przechowuje już tego, co te urządzenia synchronizują.
# The texts of a document, the snippets or the library use something this version does not know.
core-sharing-later = Na innym urządzeniu coś zapisała nowsza wersja Glaukopis. Zaktualizuj Glaukopis tutaj, by to zsynchronizować.
core-sharing-home-not-admitted = Serwer nie wpuszcza już tego urządzenia: mogło zostać usunięte spośród synchronizowanych.
core-sharing-home-full = Serwer synchronizuje urządzenia tylu piszących, ilu mu ustawiono.
core-sharing-many-computers = Synchronizowanych jest już szesnaście urządzeń, a więcej być nie może; najpierw usuń jedno.
core-sharing-many-codes = Jest już pięć otwartych kodów; wycofaj jeden.
core-sharing-no-computer = Wśród synchronizowanych nie ma takiego urządzenia.
core-sharing-no-computer-name = Urządzenie nie ma nazwy.
core-sharing-bad-kind = Rodzaj dokumentu to od jednej do szesnastu małych liter.
core-sharing-bad-document = Identyfikator dokumentu nie nadaje się dla serwera.
core-sharing-many-documents = Serwer przechowuje dla tych urządzeń tyle dokumentów, ile może.
core-sharing-not-an-exchange = Serwer nie mógł odczytać tego, co wysłano.
core-sharing-unreadable-change = Nie udało się odczytać wysłanej zmiany.
core-sharing-document-too-large = Dokument, pozycje lub pliki byłyby większe, niż ten serwer przechowuje.
# The most is in the server's words: "10 GB".
core-sharing-home-files-full = Nie ma miejsca na plik: synchronizowane pliki mogą mieć na tym serwerze razem najwyżej { $most }.

## The pictures of the figures, which are sent and fetched one by one.

core-sharing-picture-too-large = { $host } nie przyjmuje tak dużego obrazu.
core-sharing-picture-larger = Obraz jest większy, niż { $host } przyjmuje (najwyżej { $most } MB), i nie dociera do innych.
core-sharing-picture-not-sent = Nie udało się wysłać obrazu: { $error }.
core-sharing-picture-says = Nie wysłano obrazu z metadanymi: { $name }.
core-sharing-picture-not-fetched = Nie udało się pobrać obrazu: { $error }.
# The server gave a picture whose content is not what its name says: damaged on the way or where the server keeps it.
core-sharing-picture-not-as-listed = Plik, który dał { $host }, nie jest tym z jego wykazu: został uszkodzony w drodze albo tam, gdzie jest przechowywany.
# The fonts that a document has with it. $name: the name of the file.
core-sharing-font-larger = Czcionka { $name } jest większa, niż { $host } przyjmuje (najwyżej { $most } MB), i nie dociera do innych.
core-sharing-font-not-sent = Nie udało się wysłać czcionki { $name }: { $error }.
core-sharing-font-not-fetched = Nie udało się pobrać czcionki { $name }: { $error }.

## Publishing and joining.

core-sharing-shared-already = Dokument jest już udostępniony.
core-sharing-own-code = Kod dotyczy „{ $name }”, dokumentu udostępnianego z tego komputera: już go masz.
