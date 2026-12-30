# What the core says of synchronization between the writer's devices, in English.
# See locales/README.md.

## What is on disk.

# Bytes that should be a change to a document and cannot be read as one. The
# reason is the library's, in English.
core-sync-not-a-change = En endring i et dokument lar seg ikke lese: { $why }

## The server.

core-sync-old-server = Serveren på { $host } er eldre enn denne versjonen av Glaukopis og kan ikke synkronisere. Den må oppdateres.
core-sync-refused = Serveren slipper ikke lenger inn denne enheten. Den er fjernet fra enhetene som synkroniseres, eller serveren har ikke lenger noe lagret for dem.
# Said on a device whose version of Glaukopis is older than the form of something that is synchronized: the synchronization has stopped on it, as a whole, until Glaukopis is updated there. The words are the owner's.
core-sync-update-needed = Oppdatering trengs for synkronisering.

## Turning it on, and the devices.

core-sync-not-on = Denne enheten synkroniseres ikke.
core-sync-already = Denne enheten synkroniseres allerede.
core-sync-needs-name = Gi denne enheten et navn.
core-sync-remove-self = Denne enheten tas ut ved å stoppe synkroniseringen her.

## What could not be synchronized. The reason is a sentence of its own.

core-sync-problem-project = «{ $name }» lot seg ikke synkronisere. { $why }
core-sync-problem-notebook = Det som er samlet, lot seg ikke synkronisere. { $why }
core-sync-problem-library = Referansene og filene lot seg ikke synkronisere. { $why }
# A file of the library, by the name it has there.
core-sync-file-too-large = «{ $name }» er større enn serveren tar imot (høyst { $most } MB), og finnes ikke på de andre enhetene dine.
# The server has no room for more files: how many files on this device were not sent for that, those of the snippets apart (core-sync-server-full-notes). Said for as long as it is so.
core-sync-server-full = { $count ->
    [one] Serveren er full. Én fil finnes ikke på de andre enhetene dine.
   *[other] Serveren er full. { $count } filer finnes ikke på de andre enhetene dine.
}
# The same of the files of what was collected, pictures above all, said before the others.
core-sync-server-full-notes = { $count ->
    [one] Serveren er full. Én fil av det du har samlet, finnes ikke på de andre enhetene dine.
   *[other] Serveren er full. { $count } filer av det du har samlet, finnes ikke på de andre enhetene dine.
}
core-sync-file-not-sent = «{ $name }» kunne ikke sendes til serveren. { $why }
core-sync-file-not-fetched = «{ $name }» kunne ikke hentes fra serveren. { $why }
core-sync-file-not-as-named = Det serveren ga, er ikke filen det ble bedt om: den ble skadet underveis eller der den lagres.
# The name of a document that came from another device and says no name of its own.
core-sync-unnamed = Uten tittel
