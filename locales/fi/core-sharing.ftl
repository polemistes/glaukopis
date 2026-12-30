# What the core says of sharing documents through a server, in English.
# See locales/README.md.

## The address of a server, as it was typed.

core-sharing-enter-address = Anna palvelimen osoite.
core-sharing-no-spaces = Palvelimen osoitteessa ei ole välilyöntejä.
# The scheme is what was typed before "://".
core-sharing-scheme = Palvelimeen otetaan yhteys http:llä tai https:llä, ei tavalla ”{ $scheme }”.
core-sharing-not-an-address = Tuo ei näytä palvelimen osoitteelta.
core-sharing-no-server = Osoitteessa { $host } ei ole Glaukopis-palvelinta. Tarkista osoite siltä, joka antoi sen sinulle.
core-sharing-no-answer-behind = { $host } on paikallaan, mutta sen takana oleva palvelin ei vastaa
core-sharing-newer = Palvelin on uudempi kuin tämä Glaukopiin versio, joka on päivitettävä, jotta palvelinta voi käyttää.

## What the server refuses, by its kind.

core-sharing-no-room = Asiakirja ei ole enää palvelimella.
core-sharing-not-admitted = Palvelin ei enää päästä tätä asiakirjan kopiota sisään.
core-sharing-not-owner = Vain omistaja voi tehdä tämän.
core-sharing-bad-code = Koodi ei kelpaa. Se on voitu näppäillä väärin, käyttää jo tai peruuttaa, tai se on vanhentunut.
core-sharing-exists = Asiakirja on jo palvelimella.
core-sharing-full = Palvelimella on niin monta asiakirjaa kuin sille on sallittu.
core-sharing-password-asked = Tämä palvelin pyytää salasanan niiltä, jotka jakavat asiakirjoja sen kautta.
core-sharing-password-wrong = Salasana ei ole se, jota palvelin pyytää.
core-sharing-too-many = Täältä on tehty liian monta yritystä. Yritä uudelleen kymmenen minuutin kuluttua.
core-sharing-no-file = Palvelimella ei ole kuvaa.
core-sharing-server-error = { $host } vastasi virheellä.

## What the server says in its own words, which are English, where the
## application knows them.

core-sharing-no-name = Asiakirjalla ei ole nimeä.
core-sharing-bad-id = Palvelin ei voi käyttää asiakirjan tunnistetta.
core-sharing-many-invitations = Avoimia kutsuja on jo viisikymmentä; peruuta joitakin.
core-sharing-no-collaborator = Tällaista osallistujaa ei ole.
core-sharing-not-whole = Tiedosto ei saapunut kokonaan.
core-sharing-bad-file-name = Tiedoston nimi on sen sisällön SHA-256: 64 merkkiä, kukin 0–9 tai a–f.
core-sharing-not-as-named = Lähetetty ei ole se, mikä sen nimen mukaan pitäisi olla: sen SHA-256 on toinen.
# The most is in the server's words: "25 MB".
core-sharing-file-too-large = Tiedosto on suurempi kuin tämä palvelin ottaa vastaan: yksi tiedosto voi olla enintään { $most }.
core-sharing-project-full = Tiedosto ei mahdu: yhden asiakirjan tiedostot voivat olla tällä palvelimella yhteensä enintään { $most }.

## What the server refuses of the synchronization of a writer's own
## devices, which it keeps together as what it calls a home.

core-sharing-no-home = Palvelin ei enää säilytä sitä, mitä nämä laitteet synkronoivat.
# The texts of a document, the snippets or the library use something this version does not know.
core-sharing-later = Glaukopiin myöhempi versio on kirjoittanut jotain toisella laitteella. Synkronoi se päivittämällä tämä.
core-sharing-home-not-admitted = Palvelin ei enää päästä tätä laitetta sisään: se on voitu poistaa synkronoitavista.
core-sharing-home-full = Palvelin synkronoi jo niin monen kirjoittajan laitteita kuin sille on sallittu.
core-sharing-many-computers = Synkronoituja laitteita on jo kuusitoista, joka on enimmäismäärä; poista ensin yksi.
core-sharing-many-codes = Avoimia koodeja on jo viisi; peruuta yksi.
core-sharing-no-computer = Synkronoitavien joukossa ei ole tällaista laitetta.
core-sharing-no-computer-name = Laitteella ei ole nimeä.
core-sharing-bad-kind = Asiakirjan lajissa on 1–16 pientä kirjainta.
core-sharing-bad-document = Palvelin ei voi käyttää asiakirjan tunnistetta.
core-sharing-many-documents = Palvelin säilyttää näille laitteille jo niin monta asiakirjaa kuin se saa.
core-sharing-not-an-exchange = Palvelin ei voinut lukea lähetettyä.
core-sharing-unreadable-change = Yhtä lähetettyä muutosta ei voitu lukea.
core-sharing-document-too-large = Asiakirjasta, lähteistä tai tiedostoista tulisi suurempi kuin tämä palvelin säilyttää.
# The most is in the server's words: "10 GB".
core-sharing-home-files-full = Tiedosto ei mahdu: synkronoitavat tiedostot voivat olla tällä palvelimella yhteensä enintään { $most }.

## The pictures of the figures, which are sent and fetched one by one.

core-sharing-picture-too-large = { $host } ei ota vastaan näin suurta kuvaa.
core-sharing-picture-larger = Yksi kuva on suurempi kuin { $host } ottaa vastaan (enintään { $most } Mt), eikä se tavoita muita.
core-sharing-picture-not-sent = Yhtä kuvaa ei voitu lähettää: { $error }.
core-sharing-picture-says = Kuvaa, jossa on metatietoja, ei lähetetty: { $name }.
core-sharing-picture-not-fetched = Yhtä kuvaa ei voitu hakea: { $error }.
# The server gave a picture whose content is not what its name says: damaged on the way or where the server keeps it.
core-sharing-picture-not-as-listed = Tiedosto, jonka { $host } antoi, ei ole se, jonka se luetteli: se vioittui matkalla tai siellä, missä sitä säilytetään.
# The fonts that a document has with it. $name: the name of the file.
core-sharing-font-larger = Fontti { $name } on suurempi kuin { $host } ottaa vastaan (enintään { $most } Mt), eikä se tavoita muita.
core-sharing-font-not-sent = Fonttia { $name } ei voitu lähettää: { $error }.
core-sharing-font-not-fetched = Fonttia { $name } ei voitu hakea: { $error }.

## Publishing and joining.

core-sharing-shared-already = Asiakirja on jo jaettu.
core-sharing-own-code = Koodi on asiakirjaan ”{ $name }”, joka on jaettu tältä tietokoneelta: sinulla on se jo.
