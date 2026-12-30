# What the core says of synchronization between the writer's devices, in English.
# See locales/README.md.

## What is on disk.

# Bytes that should be a change to a document and cannot be read as one. The
# reason is the library's, in English.
core-sync-not-a-change = O modificare a unui document nu se poate citi: { $why }

## The server.

core-sync-old-server = Serverul de la { $host } este mai vechi decât această versiune a lui Glaukopis și nu poate sincroniza. Trebuie adus la zi.
core-sync-refused = Serverul nu mai primește acest dispozitiv. A fost scos dintre cele sincronizate, sau nu se mai păstrează nimic din ele pe server.
# Said on a device whose version of Glaukopis is older than the form of something that is synchronized: the synchronization has stopped on it, as a whole, until Glaukopis is updated there. The words are the owner's.
core-sync-update-needed = Pentru sincronizare este nevoie de o actualizare.

## Turning it on, and the devices.

core-sync-not-on = Acest dispozitiv nu este sincronizat.
core-sync-already = Acest dispozitiv este deja sincronizat.
core-sync-needs-name = Dați un nume acestui dispozitiv.
core-sync-remove-self = Acest dispozitiv se scoate oprind sincronizarea aici.

## What could not be synchronized. The reason is a sentence of its own.

core-sync-problem-project = „{ $name }” nu s-a putut sincroniza. { $why }
core-sync-problem-notebook = Ce s-a adunat nu s-a putut sincroniza. { $why }
core-sync-problem-library = Referințele și fișierele nu s-au putut sincroniza. { $why }
# A file of the library, by the name it has there.
core-sync-file-too-large = „{ $name }” este mai mare decât primește serverul (cel mult { $most } MB) și nu este pe celelalte dispozitive ale dumneavoastră.
# The server has no room for more files: how many files on this device were not sent for that, those of the snippets apart (core-sync-server-full-notes). Said for as long as it is so.
core-sync-server-full = { $count ->
    [one] Serverul este plin. Un fișier nu este pe celelalte dispozitive ale dumneavoastră.
    [few] Serverul este plin. { $count } fișiere nu sunt pe celelalte dispozitive ale dumneavoastră.
   *[other] Serverul este plin. { $count } de fișiere nu sunt pe celelalte dispozitive ale dumneavoastră.
}
# The same of the files of what was collected, pictures above all, said before the others.
core-sync-server-full-notes = { $count ->
    [one] Serverul este plin. Un fișier din ce ați adunat nu este pe celelalte dispozitive ale dumneavoastră.
    [few] Serverul este plin. { $count } fișiere din ce ați adunat nu sunt pe celelalte dispozitive ale dumneavoastră.
   *[other] Serverul este plin. { $count } de fișiere din ce ați adunat nu sunt pe celelalte dispozitive ale dumneavoastră.
}
core-sync-file-not-sent = „{ $name }” nu s-a putut trimite serverului. { $why }
core-sync-file-not-fetched = „{ $name }” nu s-a putut descărca de pe server. { $why }
core-sync-file-not-as-named = Ce a dat serverul nu este fișierul cerut: s-a stricat pe drum sau acolo unde este păstrat.
# The name of a document that came from another device and says no name of its own.
core-sync-unnamed = Fără titlu
