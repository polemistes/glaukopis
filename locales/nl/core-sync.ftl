# What the core says of synchronization between the writer's devices, in English.
# See locales/README.md.

## What is on disk.

# Bytes that should be a change to a document and cannot be read as one. The
# reason is the library's, in English.
core-sync-not-a-change = Een wijziging aan een document kan niet worden gelezen: { $why }

## The server.

core-sync-old-server = De server op { $host } is ouder dan deze versie van Glaukopis en kan niet synchroniseren. Hij moet worden bijgewerkt.
core-sync-refused = De server laat dit apparaat niet meer toe. Het is verwijderd uit de apparaten die worden gesynchroniseerd, of er wordt niets meer van ze op de server bewaard.
# Said on a device whose version of Glaukopis is older than the form of something that is synchronized: the synchronization has stopped on it, as a whole, until Glaukopis is updated there. The words are the owner's.
core-sync-update-needed = Voor de synchronisatie moet Glaukopis worden bijgewerkt.

## Turning it on, and the devices.

core-sync-not-on = Dit apparaat wordt niet gesynchroniseerd.
core-sync-already = Dit apparaat wordt al gesynchroniseerd.
core-sync-needs-name = Geef dit apparaat een naam.
core-sync-remove-self = Dit apparaat wordt eruit gehaald door de synchronisatie hier te stoppen.

## What could not be synchronized. The reason is a sentence of its own.

core-sync-problem-project = ‘{ $name }’ kon niet worden gesynchroniseerd. { $why }
core-sync-problem-notebook = Wat is verzameld, kon niet worden gesynchroniseerd. { $why }
core-sync-problem-library = De referenties en bestanden konden niet worden gesynchroniseerd. { $why }
# A file of the library, by the name it has there.
core-sync-file-too-large = ‘{ $name }’ is groter dan de server aanneemt (ten hoogste { $most } MB), en staat niet op je andere apparaten.
# The server has no room for more files: how many files on this device were not sent for that, those of the snippets apart (core-sync-server-full-notes). Said for as long as it is so.
core-sync-server-full = { $count ->
    [one] De server is vol. Eén bestand staat niet op je andere apparaten.
   *[other] De server is vol. { $count } bestanden staan niet op je andere apparaten.
}
# The same of the files of what was collected, pictures above all, said before the others.
core-sync-server-full-notes = { $count ->
    [one] De server is vol. Eén bestand van wat je hebt verzameld, staat niet op je andere apparaten.
   *[other] De server is vol. { $count } bestanden van wat je hebt verzameld, staan niet op je andere apparaten.
}
core-sync-file-not-sent = ‘{ $name }’ kon niet naar de server worden verstuurd. { $why }
core-sync-file-not-fetched = ‘{ $name }’ kon niet van de server worden opgehaald. { $why }
core-sync-file-not-as-named = Wat de server gaf, is niet het bestand waarom werd gevraagd: het is beschadigd, onderweg of op de plaats waar het wordt bewaard.
# The name of a document that came from another device and says no name of its own.
core-sync-unnamed = Zonder titel
