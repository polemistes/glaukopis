# The synchronization between the writer's devices, computers and phones, in
# English: its section in the settings, and what is told when a document was
# written in on two devices apart. See locales/README.md.

sync-title = Synkronisering
sync-about = Dokumenter, referanser, filer og innstillingene dine blir synkronisert mellom enhetene.
# Under the heading on a device that takes the Inbox only, a phone.
sync-about-inbox = Innboksen blir den samme her som på datamaskinene dine.

## Before it is on.

sync-server = Server
sync-computer-name = Navn på denne enheten
# The choice between the two ways of beginning, as a screen reader names it.
sync-how = Hvordan denne enheten begynner
sync-how-start = Begynn her
sync-how-join = Bruk en kode
sync-password = Passordet til serveren
sync-code = Kode
sync-start = Start synkronisering
sync-starting = Starter …
sync-join = Bli med
sync-joining = Blir med …
sync-unreachable = Serveren kunne ikke nås.

## While it is on.

sync-working = Synkroniserer …
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-last = Sist synkronisert { $when }
sync-never = Ikke synkronisert ennå
sync-offline = Serveren kan ikke nås. Det som skrives her, tas vare på og sendes når det går.
sync-refused = Synkroniseringen har stoppet på denne enheten
sync-now = Synkroniser nå
sync-computers = Enheter
sync-this-computer = { $name } (denne enheten)
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-seen = Sist sett { $when }
sync-computers-unread = Det gikk ikke å få vite fra serveren hvilke enheter som er med.
sync-add = Legg til en enhet …
# $join is the name of the choice the other device makes, shown in italics; $until is a time of day.
sync-code-hint = Skriv inn koden på den andre enheten, med { $join } under Synkronisering i innstillingene der. Den kan brukes én gang, til klokken { $until }.
sync-code-failed = Det kunne ikke lages noen kode.
sync-rename-title = Gi enheten nytt navn
sync-remove-title = Fjerne «{ $name }»?
sync-remove-message = Den synkroniseres ikke lenger. Det som er på den, blir der.
# $why is what went wrong, a sentence of its own.
sync-remove-failed = «{ $name }» kunne ikke fjernes. { $why }
sync-stop = Slutt å synkronisere på denne enheten
sync-stop-title = Slutte å synkronisere på denne enheten?
sync-stop-message = Det som er på denne enheten, blir her som det er. Det som skrives på de andre enhetene dine, kommer ikke lenger hit, og det som skrives her, går ikke lenger til dem.
sync-stop-message-alone = Det som er på denne enheten, blir her som det er. Dette er den eneste enheten som synkroniseres, så ingenting blir igjen på serveren.
# Where the device that stops is the last, and takes the Inbox only, a phone: what the server keeps of the rest goes too.
sync-stop-message-alone-inbox = Innboksen blir her som den er. Dette er den eneste enheten som synkroniseres, så ingenting blir igjen på serveren. De andre dokumentene dine, referansene og filene er ikke på denne enheten: det serveren har av dem, blir slettet.
sync-stop-confirm = Slutt å synkronisere
sync-stop-failed = Synkroniseringen kunne ikke stoppes

## What the server takes, as it says.
# A size the server takes, in megabytes (MB) and gigabytes (GB) of 1024 megabytes; $size is a number written in the way of the language.
sync-size-megabytes = { $size } MB
sync-size-gigabytes = { $size } GB
# Under the server's address. $file, $files and $document are sizes such as "50 MB": the most one file may hold, all files together, and one document's text and history.
sync-limits-devices = Mellom enhetene dine: én fil opptil { $file }, alle filer opptil { $files }, et dokument opptil { $document }.
# Under the line above, of the same server, for documents shared with others through it.
sync-limits-shared = Delte dokumenter: én fil opptil { $file }, alle filene i et dokument opptil { $files }, teksten og historikken opptil { $document }.
# Under the address of another server that documents are shared through.
sync-limits-documents = Én fil opptil { $file }, alle filene i et dokument opptil { $files }, teksten og historikken opptil { $document }.
# A heading over the other servers that documents are shared through, each with what it takes.
sync-shared-servers = Servere for delte dokumenter

## Written apart.

sync-apart = «{ $name }» ble skrevet i på to enheter mens de var uten forbindelse med hverandre.
sync-apart-show = Vis endringene
sync-apart-no-history = Historikken til dokumentet tas ikke vare på, så endringene kan ikke vises. Dokumentet slik det var før, ligger blant de tidligere versjonene.
sync-apart-earlier = Tidligere versjoner
# The moment the review of such a document goes from, as the review names it: Since “the devices met”.
sync-apart-moment = enhetene møttes
