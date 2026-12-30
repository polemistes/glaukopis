# The synchronization between the writer's devices, computers and phones, in
# English: its section in the settings, and what is told when a document was
# written in on two devices apart. See locales/README.md.

sync-title = Synchronisatie
sync-about = Documenten, referenties, bestanden en je instellingen worden tussen apparaten gesynchroniseerd.
# Under the heading on a device that takes the Inbox only, a phone.
sync-about-inbox = De Inbox wordt hier hetzelfde als op je computers.

## Before it is on.

sync-server = Server
sync-computer-name = Naam van dit apparaat
# The choice between the two ways of beginning, as a screen reader names it.
sync-how = Hoe dit apparaat begint
sync-how-start = Hier beginnen
sync-how-join = Deelnemen met een code
sync-password = Wachtwoord van de server
sync-code = Code
sync-start = Beginnen te synchroniseren
sync-starting = Er wordt begonnen…
sync-join = Deelnemen
sync-joining = Er wordt deelgenomen…
sync-unreachable = De server was niet te bereiken.

## While it is on.

sync-working = Er wordt gesynchroniseerd…
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-last = Laatst gesynchroniseerd: { $when }
sync-never = Nog niet gesynchroniseerd
sync-offline = De server is niet te bereiken. Wat hier wordt geschreven, wordt bewaard, en verstuurd zodra het kan.
sync-refused = De synchronisatie is op dit apparaat gestopt
sync-now = Nu synchroniseren
sync-computers = Apparaten
sync-this-computer = { $name } (dit apparaat)
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-seen = Laatst gezien: { $when }
sync-computers-unread = Aan de server kon niet worden gevraagd welke apparaten er zijn.
sync-add = Een apparaat toevoegen…
# $join is the name of the choice the other device makes, shown in italics; $until is a time of day.
sync-code-hint = Vul de code in op het andere apparaat, met { $join } onder Synchronisatie in de instellingen. Ze kan één keer worden gebruikt, tot { $until }.
sync-code-failed = Er kon geen code worden gemaakt.
sync-rename-title = Het apparaat hernoemen
sync-remove-title = ‘{ $name }’ verwijderen?
sync-remove-message = Het wordt niet meer gesynchroniseerd. Wat erop staat, blijft daar.
# $why is what went wrong, a sentence of its own.
sync-remove-failed = ‘{ $name }’ kon niet worden verwijderd. { $why }
sync-stop = Op dit apparaat stoppen met synchroniseren
sync-stop-title = Op dit apparaat stoppen met synchroniseren?
sync-stop-message = Wat op dit apparaat staat, blijft hier zoals het is. Wat op je andere apparaten wordt geschreven, komt hier niet meer, en wat hier wordt geschreven, gaat niet meer naar hen.
sync-stop-message-alone = Wat op dit apparaat staat, blijft hier zoals het is. Het is het enige apparaat dat wordt gesynchroniseerd, dus er blijft niets op de server.
# Where the device that stops is the last, and takes the Inbox only, a phone: what the server keeps of the rest goes too.
sync-stop-message-alone-inbox = De Inbox blijft hier zoals ze is. Dit is het enige apparaat dat wordt gesynchroniseerd, dus er blijft niets op de server. Je andere documenten, je referenties en je bestanden staan niet op dit apparaat: wat de server ervan bewaart, wordt gewist.
sync-stop-confirm = Stoppen met synchroniseren
sync-stop-failed = De synchronisatie kon niet worden gestopt

## What the server takes, as it says.
# A size the server takes, in megabytes (MB) and gigabytes (GB) of 1024 megabytes; $size is a number written in the way of the language.
sync-size-megabytes = { $size } MB
sync-size-gigabytes = { $size } GB
# Under the server's address. $file, $files and $document are sizes such as "50 MB": the most one file may hold, all files together, and one document's text and history.
sync-limits-devices = Tussen je apparaten: één bestand tot { $file }, alle bestanden tot { $files }, een document tot { $document }.
# Under the line above, of the same server, for documents shared with others through it.
sync-limits-shared = Gedeelde documenten: één bestand tot { $file }, alle bestanden van een document tot { $files }, de tekst en geschiedenis ervan tot { $document }.
# Under the address of another server that documents are shared through.
sync-limits-documents = Eén bestand tot { $file }, alle bestanden van een document tot { $files }, de tekst en geschiedenis ervan tot { $document }.
# A heading over the other servers that documents are shared through, each with what it takes.
sync-shared-servers = Servers van gedeelde documenten

## Written apart.

sync-apart = In ‘{ $name }’ is op twee apparaten geschreven terwijl ze niet verbonden waren.
sync-apart-show = De wijzigingen tonen
sync-apart-no-history = De geschiedenis ervan wordt niet bijgehouden, dus de wijzigingen kunnen niet worden getoond. Het document zoals het ervoor was, staat bij zijn eerdere versies.
sync-apart-earlier = Eerdere versies
# The moment the review of such a document goes from, as the review names it: Since “the devices met”.
sync-apart-moment = de apparaten elkaar weer troffen
