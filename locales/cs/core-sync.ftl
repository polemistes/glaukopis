# What the core says of synchronization between the writer's devices, in English.
# See locales/README.md.

## What is on disk.

# Bytes that should be a change to a document and cannot be read as one. The
# reason is the library's, in English.
core-sync-not-a-change = Změnu dokumentu nelze přečíst: { $why }

## The server.

core-sync-old-server = Server na { $host } je starší než tato verze Glaukopis a neumí synchronizovat. Je třeba ho aktualizovat.
core-sync-refused = Server už toto zařízení nepouští. Bylo odebráno z těch, která se synchronizují, nebo z nich na serveru už nic není.
# Said on a device whose version of Glaukopis is older than the form of something that is synchronized: the synchronization has stopped on it, as a whole, until Glaukopis is updated there. The words are the owner's.
core-sync-update-needed = Pro synchronizaci je potřeba aktualizace.

## Turning it on, and the devices.

core-sync-not-on = Toto zařízení se nesynchronizuje.
core-sync-already = Toto zařízení se už synchronizuje.
core-sync-needs-name = Dejte tomuto zařízení název.
core-sync-remove-self = Toto zařízení se odebere tím, že se synchronizace zastaví zde.

## What could not be synchronized. The reason is a sentence of its own.

core-sync-problem-project = „{ $name }“ nelze synchronizovat. { $why }
core-sync-problem-notebook = Co jste shromáždili, nelze synchronizovat. { $why }
core-sync-problem-library = Záznamy a soubory nelze synchronizovat. { $why }
# A file of the library, by the name it has there.
core-sync-file-too-large = „{ $name }“ je větší, než server přijímá (nejvýše { $most } MB), a není na vašich ostatních zařízeních.
# The server has no room for more files: how many files on this device were not sent for that, those of the snippets apart (core-sync-server-full-notes). Said for as long as it is so.
core-sync-server-full = { $count ->
    [one] Server je plný. Jeden soubor není na vašich ostatních zařízeních.
    [few] Server je plný. { $count } soubory nejsou na vašich ostatních zařízeních.
   *[other] Server je plný. { $count } souborů není na vašich ostatních zařízeních.
}
# The same of the files of what was collected, pictures above all, said before the others.
core-sync-server-full-notes = { $count ->
    [one] Server je plný. Jeden soubor z toho, co jste shromáždili, není na vašich ostatních zařízeních.
    [few] Server je plný. { $count } soubory z toho, co jste shromáždili, nejsou na vašich ostatních zařízeních.
   *[other] Server je plný. { $count } souborů z toho, co jste shromáždili, není na vašich ostatních zařízeních.
}
core-sync-file-not-sent = „{ $name }“ nelze odeslat na server. { $why }
core-sync-file-not-fetched = „{ $name }“ nelze stáhnout ze serveru. { $why }
core-sync-file-not-as-named = Co server dal, není soubor, o nějž bylo žádáno: poškodil se cestou nebo tam, kde je uchováván.
# The name of a document that came from another device and says no name of its own.
core-sync-unnamed = Bez názvu
