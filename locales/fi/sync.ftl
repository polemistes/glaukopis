# The synchronization between the writer's devices, computers and phones, in
# English: its section in the settings, and what is told when a document was
# written in on two devices apart. See locales/README.md.

sync-title = Synkronointi
sync-about = Asiakirjat, lähteet, tiedostot ja asetuksesi synkronoidaan laitteiden välillä.
# Under the heading on a device that takes the Inbox only, a phone.
sync-about-inbox = Saapuneet ovat täällä samat kuin tietokoneillasi.

## Before it is on.

sync-server = Palvelin
sync-computer-name = Tämän laitteen nimi
# The choice between the two ways of beginning, as a screen reader names it.
sync-how = Miten tämä laite aloittaa
sync-how-start = Aloita tästä
sync-how-join = Liity koodilla
sync-password = Palvelimen salasana
sync-code = Koodi
sync-start = Aloita synkronointi
sync-starting = Aloitetaan…
sync-join = Liity
sync-joining = Liitytään…
sync-unreachable = Palvelimeen ei saatu yhteyttä.

## While it is on.

sync-working = Synkronoidaan…
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-last = Viimeksi synkronoitu { $when }
sync-never = Ei vielä synkronoitu
sync-offline = Palvelimeen ei saada yhteyttä. Täällä kirjoitettu säilytetään ja lähetetään, kun se on mahdollista.
sync-refused = Synkronointi on pysähtynyt tällä laitteella
sync-now = Synkronoi nyt
sync-computers = Laitteet
sync-this-computer = { $name } (tämä laite)
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-seen = Viimeksi nähty { $when }
sync-computers-unread = Palvelimelta ei voitu kysyä, mitä laitteita on.
sync-add = Lisää laite…
# $join is the name of the choice the other device makes, shown in italics; $until is a time of day.
sync-code-hint = Anna koodi toisella laitteella: valitse { $join } sen asetusten kohdassa Synkronointi. Koodin voi käyttää kerran, viimeistään { $until }.
sync-code-failed = Koodia ei voitu tehdä.
sync-rename-title = Nimeä laite uudelleen
sync-remove-title = Poistetaanko ”{ $name }”?
sync-remove-message = Sitä ei enää synkronoida. Se, mitä sillä on, jää sinne.
# $why is what went wrong, a sentence of its own.
sync-remove-failed = Laitetta ”{ $name }” ei voitu poistaa. { $why }
sync-stop = Lopeta synkronointi tällä laitteella
sync-stop-title = Lopetetaanko synkronointi tällä laitteella?
sync-stop-message = Tällä laitteella oleva jää tänne ennalleen. Muilla laitteillasi kirjoitettu ei enää tule tänne, eikä täällä kirjoitettu enää mene niille.
sync-stop-message-alone = Tällä laitteella oleva jää tänne ennalleen. Se on ainoa synkronoitu laite, joten palvelimelle ei jää mitään.
# Where the device that stops is the last, and takes the Inbox only, a phone: what the server keeps of the rest goes too.
sync-stop-message-alone-inbox = Saapuneet jäävät tänne ennalleen. Tämä on ainoa synkronoitu laite, joten palvelimelle ei jää mitään. Muut asiakirjasi, lähteesi ja tiedostosi eivät ole tällä laitteella: se, mitä palvelin niistä säilyttää, poistetaan.
sync-stop-confirm = Lopeta synkronointi
sync-stop-failed = Synkronointia ei voitu lopettaa

## What the server takes, as it says.
# A size the server takes, in megabytes (MB) and gigabytes (GB) of 1024 megabytes; $size is a number written in the way of the language.
sync-size-megabytes = { $size } Mt
sync-size-gigabytes = { $size } Gt
# Under the server's address. $file, $files and $document are sizes such as "50 MB": the most one file may hold, all files together, and one document's text and history.
sync-limits-devices = Laitteidesi välillä: yksi tiedosto enintään { $file }, kaikki tiedostot enintään { $files }, asiakirja enintään { $document }.
# Under the line above, of the same server, for documents shared with others through it.
sync-limits-shared = Jaetut asiakirjat: yksi tiedosto enintään { $file }, asiakirjan kaikki tiedostot enintään { $files }, sen teksti ja historia enintään { $document }.
# Under the address of another server that documents are shared through.
sync-limits-documents = Yksi tiedosto enintään { $file }, asiakirjan kaikki tiedostot enintään { $files }, sen teksti ja historia enintään { $document }.
# A heading over the other servers that documents are shared through, each with what it takes.
sync-shared-servers = Jaettujen asiakirjojen palvelimet

## Written apart.

sync-apart = Asiakirjaan ”{ $name }” kirjoitettiin kahdella laitteella niiden ollessa erillään.
sync-apart-show = Näytä muutokset
sync-apart-no-history = Sen historiaa ei säilytetä, joten muutoksia ei voi näyttää. Asiakirja entisellään on sen aiempien versioiden joukossa.
sync-apart-earlier = Aiemmat versiot
# The moment the review of such a document goes from, as the review names it: Since “the devices met”.
sync-apart-moment = laitteet kohtasivat
