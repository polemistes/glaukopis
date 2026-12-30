# The synchronization between the writer's devices, computers and phones, in
# English: its section in the settings, and what is told when a document was
# written in on two devices apart. See locales/README.md.

sync-title = Synchronizace
sync-about = Dokumenty, záznamy, soubory a vaše nastavení se budou synchronizovat mezi zařízeními.
# Under the heading on a device that takes the Inbox only, a phone.
sync-about-inbox = Příchozí zde budou stejné jako ve vašich počítačích.

## Before it is on.

sync-server = Server
sync-computer-name = Název tohoto zařízení
# The choice between the two ways of beginning, as a screen reader names it.
sync-how = Jak toto zařízení začne
sync-how-start = Začít zde
sync-how-join = Připojit se kódem
sync-password = Heslo serveru
sync-code = Kód
sync-start = Začít synchronizovat
sync-starting = Spouští se…
sync-join = Připojit se
sync-joining = Připojuje se…
sync-unreachable = Server není dostupný.

## While it is on.

sync-working = Synchronizuje se…
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-last = Naposledy synchronizováno { $when }
sync-never = Zatím nesynchronizováno
sync-offline = Server není dostupný. Co se zde napíše, se uchová a odešle, jakmile to půjde.
sync-refused = Synchronizace se na tomto zařízení zastavila
sync-now = Synchronizovat teď
sync-computers = Zařízení
sync-this-computer = { $name } (toto zařízení)
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-seen = Naposledy viděno { $when }
sync-computers-unread = Od serveru nelze zjistit, která zařízení se synchronizují.
sync-add = Přidat zařízení…
# $join is the name of the choice the other device makes, shown in italics; $until is a time of day.
sync-code-hint = Zadejte kód na druhém zařízení, s volbou { $join } v části Synchronizace jeho nastavení. Lze ho použít jednou, do { $until }.
sync-code-failed = Kód nelze vytvořit.
sync-rename-title = Přejmenovat zařízení
sync-remove-title = Odebrat „{ $name }“?
sync-remove-message = Už se nebude synchronizovat. Co na něm je, na něm zůstane.
# $why is what went wrong, a sentence of its own.
sync-remove-failed = „{ $name }“ nelze odebrat. { $why }
sync-stop = Přestat synchronizovat na tomto zařízení
sync-stop-title = Přestat synchronizovat na tomto zařízení?
sync-stop-message = Co je na tomto zařízení, zde zůstane, jak je. Co se napíše na vašich ostatních zařízeních, už sem nepřijde, a co se napíše zde, už se nedostane na ně.
sync-stop-message-alone = Co je na tomto zařízení, zde zůstane, jak je. Je to jediné zařízení, které se synchronizuje, takže na serveru nic nezůstane.
# Where the device that stops is the last, and takes the Inbox only, a phone: what the server keeps of the rest goes too.
sync-stop-message-alone-inbox = Příchozí zde zůstanou, jak jsou. Je to jediné zařízení, které se synchronizuje, takže na serveru nic nezůstane. Vaše ostatní dokumenty, záznamy a soubory na tomto zařízení nejsou: co z nich server uchovává, se smaže.
sync-stop-confirm = Přestat synchronizovat
sync-stop-failed = Synchronizaci nelze zastavit

## What the server takes, as it says.
# A size the server takes, in megabytes (MB) and gigabytes (GB) of 1024 megabytes; $size is a number written in the way of the language.
sync-size-megabytes = { $size } MB
sync-size-gigabytes = { $size } GB
# Under the server's address. $file, $files and $document are sizes such as "50 MB": the most one file may hold, all files together, and one document's text and history.
sync-limits-devices = Mezi vašimi zařízeními: jeden soubor do { $file }, všechny soubory do { $files }, dokument do { $document }.
# Under the line above, of the same server, for documents shared with others through it.
sync-limits-shared = Sdílené dokumenty: jeden soubor do { $file }, všechny soubory dokumentu do { $files }, jeho text a historie do { $document }.
# Under the address of another server that documents are shared through.
sync-limits-documents = Jeden soubor do { $file }, všechny soubory dokumentu do { $files }, jeho text a historie do { $document }.
# A heading over the other servers that documents are shared through, each with what it takes.
sync-shared-servers = Servery sdílených dokumentů

## Written apart.

sync-apart = Do dokumentu „{ $name }“ se psalo na dvou zařízeních v době, kdy spolu nebyla ve spojení.
sync-apart-show = Zobrazit změny
sync-apart-no-history = Jeho historie se neuchovává, takže změny nelze zobrazit. Dokument v dosavadní podobě je mezi svými dřívějšími verzemi.
sync-apart-earlier = Dřívější verze
# The moment the review of such a document goes from, as the review names it: Since “the devices met”.
sync-apart-moment = setkání zařízení
