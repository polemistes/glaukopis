# What the core says of synchronization between the writer's devices, in English.
# See locales/README.md.

## What is on disk.

# Bytes that should be a change to a document and cannot be read as one. The
# reason is the library's, in English.
core-sync-not-a-change = Yhtä asiakirjan muutosta ei voi lukea: { $why }

## The server.

core-sync-old-server = Palvelin { $host } on vanhempi kuin tämä Glaukopiin versio eikä voi synkronoida. Se on päivitettävä.
core-sync-refused = Palvelin ei enää päästä tätä laitetta sisään. Se on poistettu synkronoitavista, tai palvelimella ei enää säilytetä niistä mitään.
# Said on a device whose version of Glaukopis is older than the form of something that is synchronized: the synchronization has stopped on it, as a whole, until Glaukopis is updated there. The words are the owner's.
core-sync-update-needed = Synkronointi vaatii päivityksen.

## Turning it on, and the devices.

core-sync-not-on = Tätä laitetta ei synkronoida.
core-sync-already = Tämä laite on jo synkronoitu.
core-sync-needs-name = Anna tälle laitteelle nimi.
core-sync-remove-self = Tämä laite poistetaan lopettamalla synkronointi täällä.

## What could not be synchronized. The reason is a sentence of its own.

core-sync-problem-project = Asiakirjaa ”{ $name }” ei voitu synkronoida. { $why }
core-sync-problem-notebook = Kerättyä ei voitu synkronoida. { $why }
core-sync-problem-library = Lähteitä ja tiedostoja ei voitu synkronoida. { $why }
# A file of the library, by the name it has there.
core-sync-file-too-large = ”{ $name }” on suurempi kuin palvelin ottaa vastaan (enintään { $most } Mt), eikä se ole muilla laitteillasi.
# The server has no room for more files: how many files on this device were not sent for that, those of the snippets apart (core-sync-server-full-notes). Said for as long as it is so.
core-sync-server-full = { $count ->
    [one] Palvelin on täynnä. Yksi tiedosto ei ole muilla laitteillasi.
   *[other] Palvelin on täynnä. { $count } tiedostoa ei ole muilla laitteillasi.
}
# The same of the files of what was collected, pictures above all, said before the others.
core-sync-server-full-notes = { $count ->
    [one] Palvelin on täynnä. Yksi keräämäsi tiedosto ei ole muilla laitteillasi.
   *[other] Palvelin on täynnä. { $count } keräämääsi tiedostoa ei ole muilla laitteillasi.
}
core-sync-file-not-sent = Tiedostoa ”{ $name }” ei voitu lähettää palvelimelle. { $why }
core-sync-file-not-fetched = Tiedostoa ”{ $name }” ei voitu hakea palvelimelta. { $why }
core-sync-file-not-as-named = Palvelimen antama ei ole pyydetty tiedosto: se vioittui matkalla tai siellä, missä sitä säilytetään.
# The name of a document that came from another device and says no name of its own.
core-sync-unnamed = Nimetön
