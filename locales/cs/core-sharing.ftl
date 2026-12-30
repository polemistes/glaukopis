# What the core says of sharing documents through a server, in English.
# See locales/README.md.

## The address of a server, as it was typed.

core-sharing-enter-address = Zadejte adresu serveru.
core-sharing-no-spaces = Adresa serveru neobsahuje mezery.
# The scheme is what was typed before "://".
core-sharing-scheme = K serveru se přistupuje přes http nebo https, ne přes „{ $scheme }“.
core-sharing-not-an-address = To nevypadá jako adresa serveru.
core-sharing-no-server = Na { $host } není žádný server Glaukopis. Ověřte adresu u toho, kdo vám ji dal.
core-sharing-no-answer-behind = { $host } existuje, ale server za ním neodpovídá
core-sharing-newer = Server je novější než tato verze Glaukopis; aby se dal použít, je třeba ji aktualizovat.

## What the server refuses, by its kind.

core-sharing-no-room = Dokument už na serveru není.
core-sharing-not-admitted = Server už tuto kopii dokumentu nepřijímá.
core-sharing-not-owner = To může udělat jen vlastník.
core-sharing-bad-code = Kód neplatí. Může být přepsaný, už použitý, odvolaný, nebo mu vypršela platnost.
core-sharing-exists = Dokument už na serveru je.
core-sharing-full = Server má tolik dokumentů, na kolik je nastaven.
core-sharing-password-asked = Tento server žádá heslo od těch, kdo přes něj sdílejí dokumenty.
core-sharing-password-wrong = Heslo není to, které server žádá.
core-sharing-too-many = Odtud bylo příliš mnoho pokusů. Zkuste to znovu za deset minut.
core-sharing-no-file = Server obrázek nemá.
core-sharing-server-error = { $host } odpověděl chybou.

## What the server says in its own words, which are English, where the
## application knows them.

core-sharing-no-name = Dokument nemá název.
core-sharing-bad-id = Id dokumentu není takové, jaké server může použít.
core-sharing-many-invitations = Otevřených pozvánek je už padesát; některé odvolejte.
core-sharing-no-collaborator = Takový spolupracovník není.
core-sharing-not-whole = Soubor nepřišel celý.
core-sharing-bad-file-name = Soubor se jmenuje podle SHA-256 toho, co obsahuje: 64 znaků, každý 0 až 9 nebo a až f.
core-sharing-not-as-named = Co bylo odesláno, není to, co říká název: má jiné SHA-256.
# The most is in the server's words: "25 MB".
core-sharing-file-too-large = Soubor je větší, než tento server přijímá: jeden soubor může mít nejvýše { $most }.
core-sharing-project-full = Pro soubor není místo: soubory jednoho dokumentu mohou mít na tomto serveru dohromady nejvýše { $most }.

## What the server refuses of the synchronization of a writer's own
## devices, which it keeps together as what it calls a home.

core-sharing-no-home = Server už neuchovává, co tato zařízení synchronizují.
# The texts of a document, the snippets or the library use something this version does not know.
core-sharing-later = Na jiném zařízení něco zapsala novější verze Glaukopis. Chcete-li to synchronizovat, aktualizujte Glaukopis i zde.
core-sharing-home-not-admitted = Server už toto zařízení nepouští: možná bylo odebráno z těch, která se synchronizují.
core-sharing-home-full = Server synchronizuje zařízení tolika pisatelů, na kolik je nastaven.
core-sharing-many-computers = Synchronizuje se už šestnáct zařízení, což je nejvíc; nejprve některé odeberte.
core-sharing-many-codes = Otevřených kódů je už pět; některý zrušte.
core-sharing-no-computer = Mezi synchronizovanými zařízeními takové není.
core-sharing-no-computer-name = Zařízení nemá název.
core-sharing-bad-kind = Druh dokumentu je jedno až šestnáct malých písmen.
core-sharing-bad-document = Id dokumentu není takové, jaké server může použít.
core-sharing-many-documents = Server pro tato zařízení uchovává tolik dokumentů, kolik smí.
core-sharing-not-an-exchange = Server nedokázal přečíst, co bylo odesláno.
core-sharing-unreadable-change = Odeslanou změnu nelze přečíst.
core-sharing-document-too-large = Některý dokument, záznamy nebo soubory by byly větší, než tento server uchovává.
# The most is in the server's words: "10 GB".
core-sharing-home-files-full = Pro soubor není místo: synchronizované soubory mohou mít na tomto serveru dohromady nejvýše { $most }.

## The pictures of the figures, which are sent and fetched one by one.

core-sharing-picture-too-large = { $host } nepřijímá tak velký obrázek.
core-sharing-picture-larger = Obrázek je větší, než { $host } přijímá (nejvýše { $most } MB), a k ostatním se nedostane.
core-sharing-picture-not-sent = Obrázek se nepodařilo odeslat: { $error }.
core-sharing-picture-says = Obrázek s metadaty nebyl odeslán: { $name }.
core-sharing-picture-not-fetched = Obrázek se nepodařilo stáhnout: { $error }.
# The server gave a picture whose content is not what its name says: damaged on the way or where the server keeps it.
core-sharing-picture-not-as-listed = Soubor, který poslal { $host }, není ten, který uváděl: poškodil se cestou nebo tam, kde je uchováván.
# The fonts that a document has with it. $name: the name of the file.
core-sharing-font-larger = Písmo { $name } je větší, než { $host } přijímá (nejvýše { $most } MB), a k ostatním se nedostane.
core-sharing-font-not-sent = Písmo { $name } se nepodařilo odeslat: { $error }.
core-sharing-font-not-fetched = Písmo { $name } se nepodařilo stáhnout: { $error }.

## Publishing and joining.

core-sharing-shared-already = Dokument už je sdílen.
core-sharing-own-code = Kód je pro „{ $name }“, který je sdílen z tohoto počítače: ten už máte.
