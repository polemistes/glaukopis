# What the core says of sharing projects through a server, in English.
# See locales/README.md.

## The address of a server, as it was typed.

core-sharing-enter-address = Skriv inn adressa til tenaren.
core-sharing-no-spaces = Adressa til ein tenar har ingen mellomrom.
# The scheme is what was typed before "://".
core-sharing-scheme = Ein tenar blir nådd med http eller https, ikkje med «{ $scheme }».
core-sharing-not-an-address = Det ser ikkje ut som adressa til ein tenar.
core-sharing-no-server = Det er ingen Glaukopis-tenar på { $host }. Sjekk adressa med den som gav deg den.
core-sharing-no-answer-behind = { $host } er der, men tenaren bak svarer ikkje
core-sharing-newer = Tenaren er nyare enn denne versjonen av Glaukopis, som må oppdaterast for å kunne bruke han.

## What the server refuses, by its kind.

core-sharing-no-room = Prosjektet er ikkje lenger på tenaren.
core-sharing-not-admitted = Tenaren slepp ikkje lenger inn denne kopien av prosjektet.
core-sharing-not-owner = Berre den som deler prosjektet, kan gjere dette.
core-sharing-bad-code = Koden er ikkje gyldig. Den kan vere skriven feil, allereie brukt eller trekt tilbake, eller den har gått ut.
core-sharing-exists = Prosjektet er allereie på tenaren.
core-sharing-full = Tenaren har så mange prosjekt som den er sett opp til å ha.
core-sharing-password-asked = Denne tenaren ber om passord frå dei som deler prosjekt gjennom den.
core-sharing-password-wrong = Passordet er ikkje det tenaren ber om.
core-sharing-too-many = Det er gjort for mange forsøk herifrå. Prøv igjen om ti minutt.
core-sharing-no-file = Tenaren har ikkje biletet.
core-sharing-server-error = { $host } svarte med ein feil.

## What the server says in its own words, which are English, where the
## application knows them.

core-sharing-no-name = Prosjektet har ikkje noko namn.
core-sharing-bad-id = Tenaren kan ikkje bruke id-en til prosjektet.
core-sharing-many-invitations = Det er allereie femti opne invitasjonar; trekk tilbake nokre.
core-sharing-no-collaborator = Det finst ingen slik medarbeidar.
core-sharing-not-whole = Fila kom ikkje heilt fram.
core-sharing-bad-file-name = Ei fil har namn etter SHA-256 av det den inneheld: 64 teikn, kvart av dei 0 til 9 eller a til f.
core-sharing-not-as-named = Det som vart sendt, er ikkje det namnet seier at det er: SHA-256 av det er ein annan.
# The most is in the server's words: "25 MB".
core-sharing-file-too-large = Fila er større enn denne tenaren tek imot: éi fil kan vere på høgst { $most }.
core-sharing-project-full = Det er ikkje plass til fila: filene i eitt prosjekt kan til saman vere på høgst { $most } på denne tenaren.

## What the server refuses of the synchronization of a writer's own
## devices, which it keeps together as what it calls a home.

core-sharing-no-home = Tenaren tek ikkje lenger vare på det desse einingane synkroniserer.
# The texts of a project, the snippets or the library use something this version does not know.
core-sharing-later = Noko vart skrive på ei anna eining med ein nyare versjon av Glaukopis. Oppdater Glaukopis på denne eininga for å synkronisere det.
core-sharing-home-not-admitted = Tenaren slepp ikkje lenger inn denne eininga: den kan ha vorte fjerna frå dei som blir synkroniserte.
core-sharing-home-full = Tenaren synkroniserer einingane til så mange skribentar som den er sett opp til.
core-sharing-many-computers = Det er allereie seksten einingar som blir synkroniserte, og fleire kan det ikkje vere; fjern éi først.
core-sharing-many-codes = Det er allereie fem opne kodar; trekk tilbake éin.
core-sharing-no-computer = Det finst inga slik eining blant dei som blir synkroniserte.
core-sharing-no-computer-name = Eininga har ikkje noko namn.
core-sharing-bad-kind = Kva slag dokument det er, blir skrive med éin til seksten små bokstavar.
core-sharing-bad-document = Tenaren kan ikkje bruke id-en til dokumentet.
core-sharing-many-documents = Tenaren har så mange dokument for desse einingane som den kan ha.
core-sharing-not-an-exchange = Tenaren kunne ikkje lese det som vart sendt.
core-sharing-unreadable-change = Ei endring som vart sendt, kunne ikkje lesast.
core-sharing-document-too-large = Eit prosjekt, snuttane eller biblioteket ville bli større enn denne tenaren tek vare på.
# The most is in the server's words: "10 GB".
core-sharing-home-files-full = Det er ikkje plass til fila: filene som blir synkroniserte, kan til saman vere på høgst { $most } på denne tenaren.

## The pictures of the figures, which are sent and fetched one by one.

core-sharing-picture-too-large = { $host } tek ikkje imot eit så stort bilete.
core-sharing-picture-larger = Eit bilete er større enn { $host } tek imot (høgst { $most } MB), og kjem ikkje fram til dei andre.
core-sharing-picture-not-sent = Eit bilete kunne ikkje sendast: { $error }.
core-sharing-picture-says = Eit bilete som seier kvar, når eller med kva det vart laga, vart ikkje sendt: { $name }.
core-sharing-picture-not-fetched = Eit bilete kunne ikkje hentast: { $error }.
# The server gave a picture whose content is not what its name says: damaged on the way or where the server keeps it.
core-sharing-picture-not-as-listed = Eit bilete { $host } gav, er ikkje det den oppgav: det vart skadd på vegen eller der det blir lagra.

## Publishing and joining.

core-sharing-shared-already = Prosjektet er allereie delt.
core-sharing-own-code = Koden er for «{ $name }», som blir delt frå denne datamaskina: du har det allereie.
