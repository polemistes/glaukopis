# The credits of Glaukopis: what it is built on and comes with, with their
# licences, in the window that a button in the About section of the
# settings opens. The names of the projects and their licences are not
# translated: they are in src/lib/settings/credits.ts.

credits-button = Kiitokset ja käyttöoikeudet…
credits-title = Kiitokset ja käyttöoikeudet
credits-own-licence = Glaukopis on vapaa ohjelma, jonka lisenssi on GNU General Public License, versio 3 tai myöhempi (GPL-3.0-or-later). Se on tehty alla olevien hankkeiden työn varaan niiden antamilla lisensseillä.
# Before the authors of a project, where its licence asks for them to be named.
credits-by = Tekijät: { $who }
# What a name stands for, when it is a link: "Opens { $url }".
credits-open = Avaa osoitteen { $url }

## The groups

credits-group-built-on = Minkä varaan se on rakennettu
credits-group-copied = Siihen otettu koodi
credits-group-fonts = Fontit
credits-group-data = Tyylit, sanastot ja muu aineisto
credits-group-programs = Ohjelmat, joita se käyttää, kun ne on asennettu
credits-group-icons = Kuvakkeet
credits-group-owl = Pöllö
credits-group-lookup = Mistä lähteitä haetaan
credits-lookup-about = DOI-tunnukset palveluista doi.org, Crossref ja DataCite; kirjat luetteloista K10plus, Norjan tieteelliset kirjastot, Deutsche Nationalbibliothek ja Library of Congress; preprintit arXivista; lääketieteen kirjallisuus PubMedista. Niille lähetetään vain se, minkä kirjoitat hakuun.

## What each is to Glaukopis

credits-what-tauri = Sovelluksen runko: sen ikkuna ja yhteys käyttöliittymän ja muun välillä.
credits-what-tauri-plugins = Ikkunat tiedostojen ja kansioiden valitsemiseen, tiedostojen ja osoitteiden avaaminen muissa ohjelmissa ja uusi ikkuna, kun Glaukopis käynnistetään uudelleen.
credits-what-webkitgtk = Verkkomoottori, jossa käyttöliittymä näkyy Linuxissa. Se on osa järjestelmää, ei Glaukopista.
credits-what-gtk = Mitä ikkunalle ja sivulle tapahtuu Linuxissa, lokia varten.
credits-what-zbus = Järjestelmän ikkuna, jossa valitaan ohjelma tiedoston avaamiseen, ja näytön lukeminen työpöytäportaalin kautta Linuxissa.
credits-what-x11-dl = Näytön lukeminen, kun siitä leikataan osa, Linuxissa X11:llä.
credits-what-core-graphics = Näyttöjen paikat, kun näytöstä leikataan osa, macOS:ssä.
credits-what-core-foundation = Näytöllä olevien ikkunoiden lukeminen, kun siitä leikataan osa, macOS:ssä.
credits-what-svelte = Käyttöliittymä on kirjoitettu sillä.
credits-what-prosemirror = Tekstien muokkain.
credits-what-yjs = Säilyttää asiakirjat niin, että muutokset voi kumota ja jakaa muille sitä mukaa kuin niitä tehdään.
credits-what-y-prosemirror = Yhdistää tekstien muokkaimen siihen, mitä asiakirja säilyttää.
credits-what-y-protocols = Tapa, jolla jaetun asiakirjan muutokset kulkevat palvelimelle ja sieltä takaisin.
credits-what-lib0 = Pieniä työkaluja, joilla Yjs on rakennettu ja joilla käyttöliittymä kirjoittaa sen, minkä se lähettää palvelimelle.
credits-what-yrs = Säilyttää jaetut asiakirjat Glaukopiin mukana tulevassa palvelimessa.
credits-what-fractional-indexing = Pitää elementtien ja osien järjestyksen, kun moni siirtää niitä yhtä aikaa.
credits-what-fluent-js = Käyttöliittymän sanat kaikilla kielillä.
credits-what-fluent-rs = Ytimen sanat kaikilla kielillä ja omien sanojen tarkistus.
credits-what-pluralrules = Mikä sanan muoto kuuluu luvun kanssa kussakin kielessä.
credits-what-unic-langid = Lukee kielten nimet.
credits-what-sys-locale = Selvittää järjestelmän kielen.
credits-what-typst = Antaa kirjaimet fontteineen ja latoo kaavat.
credits-what-krilla = Kirjoittaa PDF-tiedostot.
credits-what-comemo = Muistaa, mitä Typst on laskenut, jotta sivut ladotaan uudelleen nopeasti.
credits-what-moxcms = Muuttaa asiakirjan värit painokoneen painoväreiksi.
# The licence asks for the words about the Independent JPEG Group as they stand.
credits-what-jpeg-encoder = Kirjoittaa valokuvat painokoneen painoväreillä. This software is based in part on the work of the Independent JPEG Group.
credits-what-hayro = Piirtää PDF-tiedostojen sivut, jotta niiden teksti voidaan lukea ja ne voidaan näyttää, ja lukee pienennettävän PDF:n kuvat.
credits-what-fax = Kirjoittaa mustavalkoiset kuvat faksina, jotta PDF-tiedostot pienenevät.
credits-what-lopdf = Lukee ja kirjoittaa PDF-tiedostoja: PDF:n omaa tekstiä ja skannauksen päälle pantavaa tekstiä.
credits-what-flate2 = Purkaa sen, mikä PDF-tiedostoissa on pakattuna, mutta vain rajaan asti, jottei pieni tiedosto voi täyttää muistia.
credits-what-pdf-text-part = Lukee PDF-tiedostojen fontit ja merkkikartat Glaukopiiseen otettua pdf-extractin koodia varten.
credits-what-image = Lukee ja kirjoittaa kuvia.
credits-what-rusqlite = Lukee Zoteron tietokannan, jotta sen lähteet voidaan tuoda.
credits-what-sqlite = Tietokanta, jossa Zotero säilyttää lähteensä, luettuna rusqliten kautta. Windowsissa ja macOS:ssä käännetty mukaan; Linuxissa järjestelmän oma.
credits-what-roxmltree = Lukee XML:ää: viitetyylejä, Word-tiedostoja ja sitä, mitä luettelot lähettävät.
credits-what-zip = Lukee ja kirjoittaa Word- ja OpenDocument-tiedostoja, asiakirjoja tiedostoina ja kielipaketteja.
credits-what-calamine = Lukee laskentataulukoita, kun taulukoita tuodaan.
credits-what-kamadak-exif = Lukee, milloin ja missä valokuva on otettu.
credits-what-img-parts = Poistaa kuvasta sen, mitä sen tiedosto kertoo itsestään, anonymisoituja asiakirjoja varten.
credits-what-onenote-parser = Lukee OneNoten omia tiedostoja, kun siitä tuodaan muistiinpanoja.
credits-what-typed-path = Antaa tiedoston polun OneNoten tiedostojen lukijalle.
credits-what-encoding-rs = Lukee tekstiä vanhojen tiedostojen merkistöillä.
credits-what-spellbook = Tarkistaa oikeinkirjoituksen Hunspellin sanastoilla.
credits-what-icu = Tietää, mikä kukin merkki on, jotta sanat löytyvät, ja missä rivi voi päättyä.
credits-what-unicode-segmentation = Erottaa tekstin sanat toisistaan niiden jakamista varten.
credits-what-hypher = Tietää, mistä sanat voi jakaa, monella kielellä.
credits-what-ttf-parser = Lukee, mitä fontti kertoo itsestään.
credits-what-resvg = Piirtää SVG-kuvia, jotta niiden ääriviivat löytyvät.
credits-what-unicode-normalization = Muuttaa tarkkeelliset kirjaimet yhteen muotoon, jotta ne löytyvät ja niitä voi verrata.
credits-what-strsim = Kuinka samanlaisia kaksi nimeä tai nimekettä ovat, kaksoiskappaleiden löytämiseksi.
credits-what-ureq = Keskustelee palvelujen kanssa, joista lähteitä haetaan, ja kielipakettien palvelimen kanssa.
credits-what-sha2 = Erottaa tiedostot niiden sisällön mukaan ja löytää Evernotesta tuotujen muistiinpanojen tiedostot.
credits-what-base64 = Kuljettaa kuvia ja tiedostoja tekstinä.
credits-what-serde = Lukee ja kirjoittaa Glaukopiin tiedot JSON-muodossa.
credits-what-uuid = Antaa kaikelle säilytettävälle oman nimen.
credits-what-time = Päivämäärät ja kellonajat.
credits-what-tempfile = Kirjoittaa tiedostot turvallisesti viereisen tiedoston kautta.
credits-what-tracing = Loki siitä, mitä sovellus tekee.
credits-what-thiserror = Glaukopiin mukana tulevan palvelimen virheet.
credits-what-tokio = Pyörittää Glaukopiin mukana tulevaa palvelinta, jolla asiakirjoja jaetaan.
credits-what-axum = Vastaa niille, jotka ottavat yhteyden Glaukopiin mukana tulevaan palvelimeen.
credits-what-futures = Käsittelee sitä, mitä palvelimelle lähetetään ja mitä se lähettää, sitä mukaa kuin sitä tulee.
credits-what-clap = Lukee, millä Glaukopiin mukana tuleva palvelin käynnistetään.
credits-what-getrandom = Tekee Glaukopiin mukana tulevan palvelimen tunnukset ja kutsukoodit.
credits-what-libc = Pitää PDF:n lukemisen omassa prosessissaan ajan ja muistin rajoissa Linuxissa ja macOS:ssä.
credits-what-windows-sys = Pitää PDF:n lukemisen omassa prosessissaan ajan ja muistin rajoissa ja lukee näytön, kun siitä leikataan osa, Windowsissa.
credits-what-pdf-extract = Lukee PDF-tiedostojen tekstin. Otettu Glaukopiiseen nimellä pdf-text ja muutettu niin, että se antaa glyyfien nimet.
credits-what-literata = Käyttöliittymän tekstien fontti ja yksi asiakirjojen sivujen fonteista.
credits-what-inter = Käyttöliittymän fontti ja yksi asiakirjojen sivujen fonteista.
credits-what-stix = Käyttöliittymän matematiikan fontti ja yksi asiakirjojen kaavojen fonteista.
credits-what-font = Asiakirjojen sivujen fontti.
credits-what-font-widths = Fontteja asiakirjojen sivuille, kirjain kirjaimelta yhtä leveitä kuin Times New Roman, Arial ja Courier New.
credits-what-font-formulas = Asiakirjojen kaavojen fontti.
credits-what-foxit = Fontit, jotka korvaavat PDF:n neljätoista vakiofonttia, kun PDF-tiedostoja piirretään ja kun PDF:n kuvia ladotaan.
credits-what-colord-profiles = Painokoneiden profiilit, jotka kertovat, miten kukin painaa.
credits-what-csl-styles = Viitetyylit, jotka tulevat Glaukopiin mukana, ja ne, jotka haetaan tyylivarastosta.
credits-what-csl-locales = Lähdeviitteiden sanat kullakin kielellä: ”sivu”, ”luku” ja muut sellaiset.
credits-what-hyphenation-grc = Mistä muinaiskreikan sanat voi jakaa rivin lopussa.
credits-what-hyphenation-ro = Mistä romanian sanat voi jakaa rivin lopussa.
credits-what-ordboka = Norjan bokmålin ja nynorskin sanastojen sanat, jotka tulevat Glaukopiin mukana.
credits-what-ordbank = Norjan sanastojen sanojen taivutukset sekä sanat, jotka puuttuvat Bokmålsordbokasta ja Nynorskordbokasta.
credits-what-spell-norwegian = Norjan sanastojen säännöt.
credits-what-spelling-en-us = Amerikanenglannin sanasto, kielipakettien palvelimelta.
credits-what-spelling-en-gb = Brittienglannin sanasto, kielipakettien palvelimelta.
credits-what-spelling-sv = Ruotsin sanasto, kielipakettien palvelimelta.
credits-what-spelling-da = Tanskan sanasto, kielipakettien palvelimelta.
credits-what-spelling-de = Saksan sanasto, kielipakettien palvelimelta.
credits-what-spelling-fr = Ranskan sanasto, kielipakettien palvelimelta.
credits-what-spelling-it = Italian sanasto, kielipakettien palvelimelta.
credits-what-tessdata = Tiedot, joilla Tesseract lukee kutakin kieltä, kielipakettien palvelimelta.
credits-what-pandoc = Tuo tiedostoja Wordista ja muista muodoista ja tekee asiakirjoista Word-, OpenDocument-, LaTeX-, HTML- ja EPUB-tiedostoja.
credits-what-tesseract = Lukee skannausten ja kuvien tekstin.
credits-what-poppler = Piirtää sellaisten PDF-tiedostojen sivut, joita ei muuten voi piirtää, niiden tekstin lukemista varten.
credits-what-latex = Tekee PDF-tiedostoja LaTeXista, jona asiakirja tehdään, LuaLaTeXilla, XeLaTeXilla tai pdfLaTeXilla.
credits-what-lucide = Käyttöliittymän kuvakkeet.
credits-what-feather = Osa Luciden kuvakkeista on piirretty Featherin kuvakkeiden mukaan.
credits-name-owl = Glaukopiin pöllö
credits-what-owl = Glaukopiin merkki ja kuvake: Athenen pöllö, jonka Robert Emil Berge on piirtänyt ateenalaisen tetradrakman valokuvan mukaan. Piirrosta käyttävä mainitsee hänet sen piirtäjänä ja Classical Numismatic Group, Inc:n (http://www.cngcoins.com) sen lähteenä, jonka mukaan se on piirretty.
credits-what-owl-photo = Valokuva, jonka mukaan pöllö on piirretty: ateenalainen tetradrakma vuosilta 454–404 eaa., kuvannut Classical Numismatic Group, Inc. (http://www.cngcoins.com).
