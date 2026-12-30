# What the core says of sharing documents through a server, in English.
# See locales/README.md.

## The address of a server, as it was typed.

core-sharing-enter-address = Indtast serverens adresse.
core-sharing-no-spaces = En servers adresse har ingen mellemrum.
# The scheme is what was typed before "://".
core-sharing-scheme = En server nås med http eller https, ikke med »{ $scheme }«.
core-sharing-not-an-address = Det ligner ikke adressen på en server.
core-sharing-no-server = Der er ingen Glaukopis-server på { $host }. Tjek adressen med den, der gav dig den.
core-sharing-no-answer-behind = { $host } er der, men serveren bag den svarer ikke
core-sharing-newer = Serveren er nyere end denne version af Glaukopis, som må opdateres for at kunne bruge den.

## What the server refuses, by its kind.

core-sharing-no-room = Dokumentet er ikke længere på serveren.
core-sharing-not-admitted = Serveren lukker ikke længere denne kopi af dokumentet ind.
core-sharing-not-owner = Kun ejeren kan gøre dette.
core-sharing-bad-code = Koden gælder ikke. Den kan være skrevet forkert, allerede brugt eller trukket tilbage, eller den er udløbet.
core-sharing-exists = Dokumentet er allerede på serveren.
core-sharing-full = Serveren har så mange dokumenter, som den er sat op til at have.
core-sharing-password-asked = Denne server beder om en adgangskode fra dem, der deler dokumenter gennem den.
core-sharing-password-wrong = Adgangskoden er ikke den, serveren beder om.
core-sharing-too-many = Der er gjort for mange forsøg herfra. Prøv igen om ti minutter.
core-sharing-no-file = Serveren har ikke billedet.
core-sharing-server-error = { $host } svarede med en fejl.

## What the server says in its own words, which are English, where the
## application knows them.

core-sharing-no-name = Dokumentet har intet navn.
core-sharing-bad-id = Dokumentets id er ikke et, serveren kan bruge.
core-sharing-many-invitations = Der er allerede halvtreds åbne invitationer; træk nogle tilbage.
core-sharing-no-collaborator = Der er ingen sådan deltager.
core-sharing-not-whole = Filen kom ikke helt frem.
core-sharing-bad-file-name = En fil har navn efter SHA-256 af det, den indeholder: 64 tegn, hvert af dem 0 til 9 eller a til f.
core-sharing-not-as-named = Det, der blev sendt, er ikke det, dets navn siger, det er: dets SHA-256 er en anden.
# The most is in the server's words: "25 MB".
core-sharing-file-too-large = Filen er større, end denne server tager imod: én fil må højst fylde { $most }.
core-sharing-project-full = Der er ikke plads til filen: ét dokuments filer må tilsammen højst fylde { $most } på denne server.

## What the server refuses of the synchronization of a writer's own
## devices, which it keeps together as what it calls a home.

core-sharing-no-home = Serveren opbevarer ikke længere det, disse enheder synkroniserer.
# The texts of a document, the snippets or the library use something this version does not know.
core-sharing-later = Noget blev skrevet på en anden enhed med en nyere version af Glaukopis. Opdater denne for at synkronisere det.
core-sharing-home-not-admitted = Serveren lukker ikke længere denne enhed ind: den kan være fjernet fra dem, der synkroniseres.
core-sharing-home-full = Serveren synkroniserer enhederne for så mange personer, som den er sat op til.
core-sharing-many-computers = Seksten enheder synkroniseres allerede, og flere kan der ikke være; fjern først én.
core-sharing-many-codes = Der er allerede fem åbne koder; træk én tilbage.
core-sharing-no-computer = Der er ingen sådan enhed blandt dem, der synkroniseres.
core-sharing-no-computer-name = Enheden har intet navn.
core-sharing-bad-kind = Hvilken slags dokument det er, skrives med ét til seksten små bogstaver.
core-sharing-bad-document = Dokumentets id er ikke et, serveren kan bruge.
core-sharing-many-documents = Serveren opbevarer så mange dokumenter for disse enheder, som den må.
core-sharing-not-an-exchange = Serveren kunne ikke læse det, der blev sendt.
core-sharing-unreadable-change = En ændring, der blev sendt, kunne ikke læses.
core-sharing-document-too-large = Et dokument, referencerne eller filerne ville blive større, end denne server opbevarer.
# The most is in the server's words: "10 GB".
core-sharing-home-files-full = Der er ikke plads til filen: de filer, der synkroniseres, må tilsammen højst fylde { $most } på denne server.

## The pictures of the figures, which are sent and fetched one by one.

core-sharing-picture-too-large = { $host } tager ikke imod et så stort billede.
core-sharing-picture-larger = Et billede er større, end { $host } tager imod (højst { $most } MB), og når ikke frem til de andre.
core-sharing-picture-not-sent = Et billede kunne ikke sendes: { $error }.
core-sharing-picture-says = Et billede med metadata blev ikke sendt: { $name }.
core-sharing-picture-not-fetched = Et billede kunne ikke hentes: { $error }.
# The server gave a picture whose content is not what its name says: damaged on the way or where the server keeps it.
core-sharing-picture-not-as-listed = En fil, { $host } gav, er ikke den, den anførte: den blev beskadiget på vejen eller der, hvor den opbevares.
# The fonts that a document has with it. $name: the name of the file.
core-sharing-font-larger = Skriften { $name } er større, end { $host } tager imod (højst { $most } MB), og når ikke frem til de andre.
core-sharing-font-not-sent = Skriften { $name } kunne ikke sendes: { $error }.
core-sharing-font-not-fetched = Skriften { $name } kunne ikke hentes: { $error }.

## Publishing and joining.

core-sharing-shared-already = Dokumentet er allerede delt.
core-sharing-own-code = Koden er til »{ $name }«, som deles fra denne computer: du har det allerede.
