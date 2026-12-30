# The synchronization between the writer's devices, computers and phones, in
# English: its section in the settings, and what is told when a document was
# written in on two devices apart. See locales/README.md.

sync-title = Synkronisering
sync-about = Dokument, referenser, filer och dina inställningar synkroniseras mellan enheterna.
# Under the heading on a device that takes the Inbox only, a phone.
sync-about-inbox = Inkorgen blir densamma här som på dina datorer.

## Before it is on.

sync-server = Server
sync-computer-name = Namn på den här enheten
# The choice between the two ways of beginning, as a screen reader names it.
sync-how = Hur den här enheten börjar
sync-how-start = Börja här
sync-how-join = Gå med via en kod
sync-password = Serverns lösenord
sync-code = Kod
sync-start = Starta synkronisering
sync-starting = Startar…
sync-join = Gå med
sync-joining = Går med…
sync-unreachable = Servern kunde inte nås.

## While it is on.

sync-working = Synkroniserar…
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-last = Senast synkroniserat { $when }
sync-never = Inte synkroniserat än
sync-offline = Servern kan inte nås. Det som skrivs här sparas och skickas när det går.
sync-refused = Synkroniseringen har stoppats på den här enheten
sync-now = Synkronisera nu
sync-computers = Enheter
sync-this-computer = { $name } (den här enheten)
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-seen = Senast sedd { $when }
sync-computers-unread = Det gick inte att fråga servern vilka enheter som finns.
sync-add = Lägg till en enhet…
# $join is the name of the choice the other device makes, shown in italics; $until is a time of day.
sync-code-hint = Skriv in koden på den andra enheten, med { $join } under Synkronisering i inställningarna där. Den kan användas en gång, till klockan { $until }.
sync-code-failed = Ingen kod kunde göras.
sync-rename-title = Byt namn på enheten
sync-remove-title = Ta bort ”{ $name }”?
sync-remove-message = Den synkroniseras inte längre. Det som finns på den blir kvar där.
# $why is what went wrong, a sentence of its own.
sync-remove-failed = ”{ $name }” kunde inte tas bort. { $why }
sync-stop = Sluta synkronisera på den här enheten
sync-stop-title = Sluta synkronisera på den här enheten?
sync-stop-message = Det som finns på den här enheten blir kvar här som det är. Det som skrivs på dina andra enheter kommer inte längre hit, och det som skrivs här går inte längre till dem.
sync-stop-message-alone = Det som finns på den här enheten blir kvar här som det är. Det är den enda enheten som synkroniseras, så inget blir kvar på servern.
# Where the device that stops is the last, and takes the Inbox only, a phone: what the server keeps of the rest goes too.
sync-stop-message-alone-inbox = Inkorgen blir kvar här som den är. Det här är den enda enheten som synkroniseras, så inget blir kvar på servern. Dina andra dokument, dina referenser och dina filer finns inte på den här enheten: det som servern förvarar av dem raderas.
sync-stop-confirm = Sluta synkronisera
sync-stop-failed = Synkroniseringen kunde inte stoppas

## What the server takes, as it says.
# A size the server takes, in megabytes (MB) and gigabytes (GB) of 1024 megabytes; $size is a number written in the way of the language.
sync-size-megabytes = { $size } MB
sync-size-gigabytes = { $size } GB
# Under the server's address. $file, $files and $document are sizes such as "50 MB": the most one file may hold, all files together, and one document's text and history.
sync-limits-devices = Mellan dina enheter: en fil upp till { $file }, alla filer upp till { $files }, ett dokument upp till { $document }.
# Under the line above, of the same server, for documents shared with others through it.
sync-limits-shared = Delade dokument: en fil upp till { $file }, alla filer i ett dokument upp till { $files }, dess text och historik upp till { $document }.
# Under the address of another server that documents are shared through.
sync-limits-documents = En fil upp till { $file }, alla filer i ett dokument upp till { $files }, dess text och historik upp till { $document }.
# A heading over the other servers that documents are shared through, each with what it takes.
sync-shared-servers = Servrar för delade dokument

## Written apart.

sync-apart = ”{ $name }” skrevs i på två enheter medan de inte var i kontakt med varandra.
sync-apart-show = Visa ändringarna
sync-apart-no-history = Dess historik sparas inte, så ändringarna kan inte visas. Dokumentet som det var förut finns bland dess tidigare versioner.
sync-apart-earlier = Tidigare versioner
# The moment the review of such a document goes from, as the review names it: Since “the devices met”.
sync-apart-moment = enheterna möttes
