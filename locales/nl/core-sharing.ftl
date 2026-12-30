# What the core says of sharing documents through a server, in English.
# See locales/README.md.

## The address of a server, as it was typed.

core-sharing-enter-address = Vul het adres van de server in.
core-sharing-no-spaces = Het adres van een server heeft geen spaties.
# The scheme is what was typed before "://".
core-sharing-scheme = Een server wordt bereikt via http of https, niet via ‘{ $scheme }’.
core-sharing-not-an-address = Dat ziet er niet uit als het adres van een server.
core-sharing-no-server = Er is geen Glaukopis-server op { $host }. Controleer het adres bij degene die het je gaf.
core-sharing-no-answer-behind = { $host } is er wel, maar de server erachter antwoordt niet
core-sharing-newer = De server is nieuwer dan deze versie van Glaukopis, die moet worden bijgewerkt om hem te gebruiken.

## What the server refuses, by its kind.

core-sharing-no-room = Het document staat niet meer op de server.
core-sharing-not-admitted = De server laat deze kopie van het document niet meer toe.
core-sharing-not-owner = Alleen de eigenaar kan dit doen.
core-sharing-bad-code = De code is niet geldig. Hij is misschien verkeerd getypt, al gebruikt, ingetrokken of verlopen.
core-sharing-exists = Het document staat al op de server.
core-sharing-full = De server bevat zoveel documenten als hij mag bevatten.
core-sharing-password-asked = Deze server vraagt een wachtwoord van wie er documenten via deelt.
core-sharing-password-wrong = Het wachtwoord is niet het wachtwoord dat de server vraagt.
core-sharing-too-many = Er zijn van hieruit te veel pogingen gedaan. Probeer het over tien minuten opnieuw.
core-sharing-no-file = De server heeft de afbeelding niet.
core-sharing-server-error = { $host } antwoordde met een fout.

## What the server says in its own words, which are English, where the
## application knows them.

core-sharing-no-name = Het document heeft geen naam.
core-sharing-bad-id = Het id van het document kan de server niet gebruiken.
core-sharing-many-invitations = Er staan al vijftig uitnodigingen open; trek er enkele in.
core-sharing-no-collaborator = Die medewerker is er niet.
core-sharing-not-whole = Het bestand is niet heel aangekomen.
core-sharing-bad-file-name = Een bestand wordt genoemd naar de SHA-256 van wat het bevat: 64 tekens, elk van 0 tot 9 of a tot f.
core-sharing-not-as-named = Wat is verstuurd, is niet wat de naam ervan zegt: de SHA-256 ervan is een andere.
# The most is in the server's words: "25 MB".
core-sharing-file-too-large = Het bestand is groter dan deze server aanneemt: één bestand mag ten hoogste { $most } groot zijn.
core-sharing-project-full = Er is geen ruimte voor het bestand: de bestanden van één document mogen op deze server samen ten hoogste { $most } groot zijn.

## What the server refuses of the synchronization of a writer's own
## devices, which it keeps together as what it calls a home.

core-sharing-no-home = De server bewaart niet meer wat deze apparaten synchroniseren.
# The texts of a document, the snippets or the library use something this version does not know.
core-sharing-later = Op een ander apparaat is iets geschreven met een latere versie van Glaukopis. Werk deze bij om het te synchroniseren.
core-sharing-home-not-admitted = De server laat dit apparaat niet meer toe: het is misschien verwijderd uit de apparaten die worden gesynchroniseerd.
core-sharing-home-full = De server synchroniseert de apparaten van zoveel schrijvers als is ingesteld.
core-sharing-many-computers = Er worden al zestien apparaten gesynchroniseerd, en meer kan niet; verwijder er eerst een.
core-sharing-many-codes = Er zijn al vijf open codes; trek er een in.
core-sharing-no-computer = Dat apparaat staat niet tussen de gesynchroniseerde apparaten.
core-sharing-no-computer-name = Het apparaat heeft geen naam.
core-sharing-bad-kind = De soort van een document bestaat uit één tot zestien kleine letters.
core-sharing-bad-document = Het id van het document kan de server niet gebruiken.
core-sharing-many-documents = De server bewaart voor deze apparaten zoveel documenten als hij mag.
core-sharing-not-an-exchange = De server kon niet lezen wat is verstuurd.
core-sharing-unreadable-change = Een wijziging die is verstuurd, kon niet worden gelezen.
core-sharing-document-too-large = Een document, de referenties of de bestanden zouden groter zijn dan deze server bewaart.
# The most is in the server's words: "10 GB".
core-sharing-home-files-full = Er is geen ruimte voor het bestand: de bestanden die worden gesynchroniseerd, mogen op deze server samen ten hoogste { $most } groot zijn.

## The pictures of the figures, which are sent and fetched one by one.

core-sharing-picture-too-large = { $host } neemt een afbeelding zo groot als deze niet aan.
core-sharing-picture-larger = Een afbeelding is groter dan { $host } aanneemt (ten hoogste { $most } MB), en bereikt de anderen niet.
core-sharing-picture-not-sent = Een afbeelding kon niet worden verstuurd: { $error }.
core-sharing-picture-says = Een afbeelding met metagegevens is niet verstuurd: { $name }.
core-sharing-picture-not-fetched = Een afbeelding kon niet worden opgehaald: { $error }.
# The server gave a picture whose content is not what its name says: damaged on the way or where the server keeps it.
core-sharing-picture-not-as-listed = Een bestand dat { $host } gaf, is niet het bestand dat daar in de lijst stond: het is beschadigd, onderweg of op de plaats waar het wordt bewaard.
# The fonts that a document has with it. $name: the name of the file.
core-sharing-font-larger = Het lettertype { $name } is groter dan { $host } aanneemt (ten hoogste { $most } MB), en bereikt de anderen niet.
core-sharing-font-not-sent = Het lettertype { $name } kon niet worden verstuurd: { $error }.
core-sharing-font-not-fetched = Het lettertype { $name } kon niet worden opgehaald: { $error }.

## Publishing and joining.

core-sharing-shared-already = Het document is al gedeeld.
core-sharing-own-code = De code is voor ‘{ $name }’, dat vanaf deze computer wordt gedeeld: je hebt het al.
