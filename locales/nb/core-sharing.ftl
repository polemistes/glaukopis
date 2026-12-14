# Det kjernen sier om å dele dokumenter gjennom en server, på bokmål.
# Se locales/README.md.

## Adressen til en server, slik den ble skrevet.

core-sharing-enter-address = Skriv inn adressen til serveren.
core-sharing-no-spaces = Adressen til en server har ingen mellomrom.
core-sharing-scheme = En server nås med http eller https, ikke med «{ $scheme }».
core-sharing-not-an-address = Det ser ikke ut som adressen til en server.
core-sharing-no-server = Det er ingen Glaukopis-server på { $host }. Sjekk adressen med den som ga deg den.
core-sharing-no-answer-behind = { $host } er der, men serveren bak svarer ikke
core-sharing-newer = Serveren er nyere enn denne versjonen av Glaukopis, som må oppdateres for å kunne bruke den.

## Det serveren sier nei til, etter hva slags nei det er.

core-sharing-no-room = Dokumentet er ikke lenger på serveren.
core-sharing-not-admitted = Serveren slipper ikke lenger inn denne kopien av dokumentet.
core-sharing-not-owner = Bare den som deler dokumentet, kan gjøre dette.
core-sharing-bad-code = Koden er ikke gyldig. Den kan være skrevet feil, allerede brukt eller trukket tilbake, eller den har gått ut.
core-sharing-exists = Dokumentet er allerede på serveren.
core-sharing-full = Serveren har så mange dokumenter som den er satt opp til å ha.
core-sharing-password-asked = Denne serveren ber om passord fra dem som deler dokumenter gjennom den.
core-sharing-password-wrong = Passordet er ikke det serveren ber om.
core-sharing-too-many = Det er gjort for mange forsøk herfra. Prøv igjen om ti minutter.
core-sharing-no-file = Serveren har ikke bildet.
core-sharing-server-error = { $host } svarte med en feil.

## Det serveren sier med egne ord, som er engelske, der programmet kjenner dem.

core-sharing-no-name = Dokumentet har ikke noe navn.
core-sharing-bad-id = Serveren kan ikke bruke id-en til dokumentet.
core-sharing-many-invitations = Det er allerede femti åpne invitasjoner; trekk tilbake noen.
core-sharing-no-collaborator = Det finnes ingen slik medarbeider.
core-sharing-not-whole = Filen kom ikke helt fram.
core-sharing-bad-file-name = En fil har navn etter SHA-256 av det den inneholder: 64 tegn, hvert av dem 0 til 9 eller a til f.
core-sharing-not-as-named = Det som ble sendt, er ikke det navnet sier at det er: SHA-256 av det er en annen.
core-sharing-file-too-large = Filen er større enn denne serveren tar imot: én fil kan være på høyst { $most }.
core-sharing-project-full = Det er ikke plass til filen: filene i ett dokument kan til sammen være på høyst { $most } på denne serveren.

## Det serveren sier nei til ved synkronisering av en skribents egne
## enheter, som den holder sammen i det den kaller et hjem.

core-sharing-no-home = Serveren har ikke lenger det disse enhetene synkroniserer.
core-sharing-later = Noe ble skrevet på en annen enhet med en nyere versjon av Glaukopis. Oppdater denne for å synkronisere det.
core-sharing-home-not-admitted = Serveren slipper ikke lenger inn denne enheten: den kan være fjernet fra dem som synkroniseres.
core-sharing-home-full = Serveren synkroniserer enhetene til så mange skribenter som den er satt opp til.
core-sharing-many-computers = Seksten enheter synkroniseres allerede, og det er det meste; fjern én først.
core-sharing-many-codes = Det er allerede fem åpne koder; trekk tilbake én.
core-sharing-no-computer = Det finnes ingen slik enhet blant dem som synkroniseres.
core-sharing-no-computer-name = Enheten har ikke noe navn.
core-sharing-bad-kind = Hva slags dokument det er, skrives med én til seksten små bokstaver.
core-sharing-bad-document = Serveren kan ikke bruke id-en til dokumentet.
core-sharing-many-documents = Serveren har så mange dokumenter for disse enhetene som den kan ha.
core-sharing-not-an-exchange = Serveren kunne ikke lese det som ble sendt.
core-sharing-unreadable-change = En endring som ble sendt, kunne ikke leses.
core-sharing-document-too-large = Et dokument eller biblioteket ville bli større enn denne serveren tar vare på.
core-sharing-home-files-full = Det er ikke plass til filen: filene som synkroniseres, kan til sammen være på høyst { $most } på denne serveren.

## Bildene til figurene, som sendes og hentes ett og ett.

core-sharing-picture-too-large = { $host } tar ikke imot et så stort bilde.
core-sharing-picture-larger = Et bilde er større enn { $host } tar imot (høyst { $most } MB), og kommer ikke fram til de andre.
core-sharing-picture-not-sent = Et bilde kunne ikke sendes: { $error }.
core-sharing-picture-says = Et bilde som sier hvor, når eller med hva det ble laget, ble ikke sendt: { $name }.
core-sharing-picture-not-fetched = Et bilde kunne ikke hentes: { $error }.
core-sharing-picture-not-as-listed = En fil { $host } ga, er ikke den som ble oppgitt: den ble skadet underveis eller der den lagres.
# Skriftene et dokument har med seg. $name: navnet på filen.
core-sharing-font-larger = Skriften { $name } er større enn { $host } tar imot (høyst { $most } MB), og kommer ikke fram til de andre.
core-sharing-font-not-sent = Skriften { $name } kunne ikke sendes: { $error }.
core-sharing-font-not-fetched = Skriften { $name } kunne ikke hentes: { $error }.

## Å dele og å bli med.

core-sharing-shared-already = Dokumentet er allerede delt.
core-sharing-own-code = Koden er for «{ $name }», som deles fra denne datamaskinen: du har det allerede.
