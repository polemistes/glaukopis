# The synchronization between the writer's devices, computers and phones, in
# English: its section in the settings, and what is told when a document was
# written in on two devices apart. See locales/README.md.

sync-title = Sincronizare
sync-about = Documentele, referințele, fișierele și setările dumneavoastră se vor sincroniza între dispozitive.
# Under the heading on a device that takes the Inbox only, a phone.
sync-about-inbox = Dosarul Primite va fi același aici ca pe calculatoarele dumneavoastră.

## Before it is on.

sync-server = Server
sync-computer-name = Numele acestui dispozitiv
# The choice between the two ways of beginning, as a screen reader names it.
sync-how = Cum începe acest dispozitiv
sync-how-start = Începe aici
sync-how-join = Alătură-te cu un cod
sync-password = Parola serverului
sync-code = Cod
sync-start = Pornește sincronizarea
sync-starting = Se pornește…
sync-join = Alătură-te
sync-joining = Se alătură…
sync-unreachable = Serverul nu a putut fi contactat.

## While it is on.

sync-working = Se sincronizează…
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-last = Sincronizat ultima dată { $when }
sync-never = Nesincronizat încă
sync-offline = Serverul nu poate fi contactat. Ce se scrie aici se păstrează și se trimite când se va putea.
sync-refused = Sincronizarea s-a oprit pe acest dispozitiv
sync-now = Sincronizează acum
sync-computers = Dispozitive
sync-this-computer = { $name } (acest dispozitiv)
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-seen = Văzut ultima dată { $when }
sync-computers-unread = Serverul nu a putut fi întrebat ce dispozitive există.
sync-add = Adaugă un dispozitiv…
# $join is the name of the choice the other device makes, shown in italics; $until is a time of day.
sync-code-hint = Introduceți codul pe celălalt dispozitiv, cu { $join }, la Sincronizare în setările lui. Se poate folosi o singură dată, până la { $until }.
sync-code-failed = Nu s-a putut face un cod.
sync-rename-title = Redenumește dispozitivul
sync-remove-title = Scoateți „{ $name }”?
sync-remove-message = Nu se mai sincronizează. Ce este pe el rămâne acolo.
# $why is what went wrong, a sentence of its own.
sync-remove-failed = „{ $name }” nu s-a putut scoate. { $why }
sync-stop = Oprește sincronizarea pe acest dispozitiv
sync-stop-title = Opriți sincronizarea pe acest dispozitiv?
sync-stop-message = Ce este pe acest dispozitiv rămâne aici cum este. Ce se scrie pe celelalte dispozitive ale dumneavoastră nu mai ajunge aici, iar ce se scrie aici nu mai ajunge la ele.
sync-stop-message-alone = Ce este pe acest dispozitiv rămâne aici cum este. Este singurul dispozitiv sincronizat, așa că pe server nu rămâne nimic.
# Where the device that stops is the last, and takes the Inbox only, a phone: what the server keeps of the rest goes too.
sync-stop-message-alone-inbox = Dosarul Primite rămâne aici cum este. Este singurul dispozitiv sincronizat, așa că pe server nu rămâne nimic. Celelalte documente, referințele și fișierele dumneavoastră nu sunt pe acest dispozitiv: ce păstrează serverul din ele se șterge.
sync-stop-confirm = Oprește sincronizarea
sync-stop-failed = Sincronizarea nu s-a putut opri

## What the server takes, as it says.
# A size the server takes, in megabytes (MB) and gigabytes (GB) of 1024 megabytes; $size is a number written in the way of the language.
sync-size-megabytes = { $size } MB
sync-size-gigabytes = { $size } GB
# Under the server's address. $file, $files and $document are sizes such as "50 MB": the most one file may hold, all files together, and one document's text and history.
sync-limits-devices = Între dispozitivele dumneavoastră: un fișier până la { $file }, toate fișierele până la { $files }, un document până la { $document }.
# Under the line above, of the same server, for documents shared with others through it.
sync-limits-shared = Documente partajate: un fișier până la { $file }, toate fișierele unui document până la { $files }, textul și istoricul lui până la { $document }.
# Under the address of another server that documents are shared through.
sync-limits-documents = Un fișier până la { $file }, toate fișierele unui document până la { $files }, textul și istoricul lui până la { $document }.
# A heading over the other servers that documents are shared through, each with what it takes.
sync-shared-servers = Serverele documentelor partajate

## Written apart.

sync-apart = În „{ $name }” s-a scris pe două dispozitive cât timp erau despărțite.
sync-apart-show = Arată modificările
sync-apart-no-history = Istoricul lui nu se păstrează, așa că modificările nu se pot arăta. Documentul cum era înainte este printre versiunile lui anterioare.
sync-apart-earlier = Versiuni anterioare
# The moment the review of such a document goes from, as the review names it: Since “the devices met”.
sync-apart-moment = întâlnirea dispozitivelor
