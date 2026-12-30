# What the core says of sharing documents through a server, in English.
# See locales/README.md.

## The address of a server, as it was typed.

core-sharing-enter-address = Skriv inn adressen til serveren.
core-sharing-no-spaces = Adressen til en server har ingen mellomrom.
# The scheme is what was typed before "://".
core-sharing-scheme = En server nås med http eller https, ikke med «{ $scheme }».
core-sharing-not-an-address = Det ser ikke ut som adressen til en server.
core-sharing-no-server = Det er ingen Glaukopis-server på { $host }. Sjekk adressen med den som ga deg den.
core-sharing-no-answer-behind = { $host } er der, men serveren bak svarer ikke
core-sharing-newer = Serveren er nyere enn denne versjonen av Glaukopis, som må oppdateres for å kunne bruke den.

## What the server refuses, by its kind.

core-sharing-no-room = Dokumentet er ikke lenger på serveren.
core-sharing-not-admitted = Serveren slipper ikke lenger inn denne kopien av dokumentet.
core-sharing-not-owner = Bare eieren kan gjøre dette.
core-sharing-bad-code = Koden er ikke gyldig. Den kan være skrevet feil, allerede brukt eller trukket tilbake, eller den har gått ut.
core-sharing-exists = Dokumentet er allerede på serveren.
core-sharing-full = Serveren har så mange dokumenter som den er satt opp til å ha.
core-sharing-password-asked = Denne serveren ber om passord fra dem som deler dokumenter gjennom den.
core-sharing-password-wrong = Passordet er ikke det serveren ber om.
core-sharing-too-many = Det er gjort for mange forsøk herfra. Prøv igjen om ti minutter.
core-sharing-no-file = Serveren har ikke bildet.
core-sharing-server-error = { $host } svarte med en feil.

## What the server says in its own words, which are English, where the
## application knows them.

core-sharing-no-name = Dokumentet har ikke noe navn.
core-sharing-bad-id = Serveren kan ikke bruke id-en til dokumentet.
core-sharing-many-invitations = Det er allerede femti åpne invitasjoner; trekk tilbake noen.
core-sharing-no-collaborator = Det finnes ingen slik medarbeider.
core-sharing-not-whole = Hele filen kom ikke fram.
core-sharing-bad-file-name = En fil har navn etter SHA-256 av det den inneholder: 64 tegn, hvert av dem 0 til 9 eller a til f.
core-sharing-not-as-named = Det som ble sendt, er ikke det navnet sier at det er: SHA-256 av det er en annen.
# The most is in the server's words: "25 MB".
core-sharing-file-too-large = Filen er større enn denne serveren tar imot: én fil kan være på høyst { $most }.
core-sharing-project-full = Det er ikke plass til filen: filene i ett dokument kan til sammen være på høyst { $most } på denne serveren.

## What the server refuses of the synchronization of a writer's own
## devices, which it keeps together as what it calls a home.

core-sharing-no-home = Serveren har ikke lenger det disse enhetene synkroniserer.
# The texts of a document, the snippets or the library use something this version does not know.
core-sharing-later = Noe ble skrevet på en annen enhet med en nyere versjon av Glaukopis. Oppdater denne for å synkronisere det.
core-sharing-home-not-admitted = Serveren slipper ikke lenger inn denne enheten: den kan være fjernet fra dem som synkroniseres.
core-sharing-home-full = Serveren synkroniserer enhetene til så mange skribenter som den er satt opp til.
core-sharing-many-computers = Seksten enheter synkroniseres allerede, og flere kan det ikke være; fjern én først.
core-sharing-many-codes = Det er allerede fem åpne koder; trekk tilbake én.
core-sharing-no-computer = Det finnes ingen slik enhet blant dem som synkroniseres.
core-sharing-no-computer-name = Enheten har ikke noe navn.
core-sharing-bad-kind = Hva slags dokument det er, skrives med én til seksten små bokstaver.
core-sharing-bad-document = Serveren kan ikke bruke id-en til dokumentet.
core-sharing-many-documents = Serveren har så mange dokumenter for disse enhetene som den kan ha.
core-sharing-not-an-exchange = Serveren kunne ikke lese det som ble sendt.
core-sharing-unreadable-change = En endring som ble sendt, kunne ikke leses.
core-sharing-document-too-large = Et dokument, referansene eller filene ville bli større enn denne serveren tar vare på.
# The most is in the server's words: "10 GB".
core-sharing-home-files-full = Det er ikke plass til filen: filene som synkroniseres, kan til sammen være på høyst { $most } på denne serveren.

## The pictures of the figures, which are sent and fetched one by one.

core-sharing-picture-too-large = { $host } tar ikke imot et så stort bilde.
core-sharing-picture-larger = Et bilde er større enn { $host } tar imot (høyst { $most } MB), og kommer ikke fram til de andre.
core-sharing-picture-not-sent = Et bilde kunne ikke sendes: { $error }.
core-sharing-picture-says = Et bilde med metadata ble ikke sendt: { $name }.
core-sharing-picture-not-fetched = Et bilde kunne ikke hentes: { $error }.
# The server gave a picture whose content is not what its name says: damaged on the way or where the server keeps it.
core-sharing-picture-not-as-listed = En fil { $host } ga, er ikke den som ble oppgitt: den ble skadet underveis eller der den lagres.
# The fonts that a document has with it. $name: the name of the file.
core-sharing-font-larger = Skriften { $name } er større enn { $host } tar imot (høyst { $most } MB), og kommer ikke fram til de andre.
core-sharing-font-not-sent = Skriften { $name } kunne ikke sendes: { $error }.
core-sharing-font-not-fetched = Skriften { $name } kunne ikke hentes: { $error }.

## Publishing and joining.

core-sharing-shared-already = Dokumentet er allerede delt.
core-sharing-own-code = Koden er for «{ $name }», som deles fra denne datamaskinen: du har det allerede.
