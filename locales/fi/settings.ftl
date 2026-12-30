# The settings.

settings-title = Asetukset
settings-error-system = Jotain sovelluksesta ei voitu lukea
settings-error-read = Asetuksia ei voitu lukea
settings-error-save = Asetuksia ei voitu tallentaa
settings-error-fonts = Tämän tietokoneen fontteja ei voitu luetella
settings-error-templates = Asiakirjatyyppejä ei voitu luetella
# A damaged file of settings was renamed and left beside where it was; $path is where it is now.
settings-set-aside = Asetuksia ei voitu lukea, ja ne siirrettiin syrjään nimellä { $path }; käytössä ovat oletukset
settings-set-aside-person = Asetuksia ei voitu lukea, ja ne siirrettiin syrjään nimellä { $path }; käytössä ovat oletukset, ja tämä laite on asiakirjojen historiassa uusi henkilö

## Appearance

settings-appearance = Ulkoasu
settings-theme = Värit
settings-theme-system = Kuten järjestelmässä
settings-theme-light = Vaalea
settings-theme-dark = Tumma
# A theme of pastel colours, warm and soft.
settings-theme-mellow = Pehmeä
settings-theme-own = Omat
settings-own = Omat värisi
settings-own-paper = Paperi
settings-own-ink = Muste
settings-own-accent = Tehoste
settings-own-gold = Toinen tehoste
settings-own-begin = Aloita väreistä
# The contrast of the ink and of the accent on the paper, as WCAG counts it; 4.5 and 3 are what reads well.
settings-own-weak = Vaikealukuinen: musteen kontrasti paperilla on { $ink }:1 ja tehosteen { $accent }:1; hyvin luettavia ovat vähintään 4,5 ja 3.
settings-text-size = Muokkaimen tekstin koko
settings-editor-font = Muokkaimen fontti
settings-editor-font-default = Kuten käyttöliittymässä (Literata)
# How the text of a document shows how deep each element stands: on the screen only.
# How the text editor shows how deep each element stands: on the screen only.
settings-text-depth = Asiakirjan rakenne
settings-text-depth-numbers = Numerot
settings-text-depth-dots = Pisteet
settings-text-depth-indent = Sisennetty
# Whether the number a heading will print stands before its name in the text view and the diagram: the outline has it always.
settings-heading-numbers = Otsikkonumerot
settings-heading-numbers-printed = Niin kuin asiakirja tulostaa ne
# Every box of the diagram numbered from the element in view, whatever the look prints (record 0083).
settings-heading-numbers-tree = Joka elementillä
settings-heading-numbers-hidden = Piilotettu
settings-heading-numbers-text = Tekstinäkymässä
settings-heading-numbers-diagram = Kaaviossa
settings-interface-size = Käyttöliittymän koko
# A line of text in the size chosen, which shows the face of the letters; a
# line of Homer's Greek follows it.
# A sentence with every letter of the language's alphabet (a pangram), set in
# the size and the font chosen; where no good pangram is known, the alphabet.
settings-sample = On sangen hauskaa, että polkupyörä on maanteiden jokapäiväinen ilmiö.
# The three levels of the sample of the document structure, the sample sentence under the third.
settings-sample-heading = Otsikko
settings-sample-subheading = Väliotsikko
settings-sample-third = Kolmas taso

## New documents

settings-new-documents = Uudet asiakirjat

## You

settings-you = Omat tietosi
settings-first-name = Etunimi
settings-last-name = Sukunimi
settings-organization = Organisaatio
settings-email = Sähköposti
settings-orcid = ORCID
settings-orcid-problem = ORCID-tunnuksessa on neljä neljän numeron ryhmää: 0000-0002-1825-0097.
settings-contact-problem = Tuo ei näytä osoitteelta.
# Whether one's mark of how far one has read in the chat of a shared document is shown to the others.
settings-chat-read = Näytä muille, mitä olen lukenut keskustelusta
settings-chat-read-on = Päällä
settings-chat-read-off = Pois

## Programs: Pandoc and Typst

settings-programs = Ohjelmat
settings-pandoc-need = Tarvitaan lähdeviitteisiin ja kaavoihin sekä kaikkeen vientiin paitsi PDF:ään.
settings-looking = Etsitään…
# "need" is what the program is needed for: settings-pandoc-need.
settings-program-missing = Ei löytynyt. { $need } Asenna se järjestelmäsi paketinhallinnalla, tai kerro alla, missä se on.
settings-program-old = Vanhempi kuin Glaukopis tarvitsee: { $least } tai uudempi.
# The program found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
settings-program-needs-newer-system = Löydetty { $program } tarvitsee macOS:n version { $least } tai uudemman.
# The field for the path to a program, and the title of the dialog that chooses it.
settings-program-where = Ohjelman { $program } sijainti
settings-program-found-by-itself = Löytyi automaattisesti
settings-look-again = Etsi uudelleen
settings-error-programs = Ohjelmia ei voitu etsiä

## About

settings-about = Tietoja
settings-licence = Vapaa ohjelma, jonka lisenssi on GNU General Public License, versio 3 tai myöhempi. Sillä ei ole takuuta.
settings-data = Tietokansio
# Whether Glaukopis asks at its start, on Windows and macOS, whether a newer version is out (record 0099).
settings-new-versions = Kerro, kun uusi versio on ilmestynyt
settings-new-versions-on = Päällä
settings-new-versions-off = Pois
# $version is the newer version, such as 0.2.12.
settings-new-version-out = Glaukopis { $version } on ilmestynyt.
# The button that opens the web page of the installers.
settings-download-page = Lataussivu

## Language

settings-language = Kieli
settings-language-interface = Käyttöliittymä
settings-language-system = Kuten järjestelmässä ({ $language })
settings-language-texts = Uusien tekstien kieli
# The words of the language chosen for the interface could not be read; it stays in the one it was in.
settings-language-error-load = Kielen { $language } sanoja ei voitu ladata

## The log of the runs.

settings-logs = Loki

## The settings in plain words, stage 1: the defaults of new documents, and the look chips.

# Whether a new document opens in its diagram or in its text; the choices are the names of the two views.
settings-default-view = Uusien asiakirjojen oletusnäkymä
settings-default-type = Oletusasiakirjatyyppi

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

settings-data-change = Muuta…
settings-data-move = Siirrä kaikki kansioon ”{ $path }”
settings-data-use = Käytä sitä, mitä on kansiossa ”{ $path }”
settings-data-use-note = Se, mitä kansiossa ”{ $path }” nyt on, jää sinne käyttämättömänä.
settings-data-not-empty = Kansio ei ole tyhjä.
settings-data-restart = Glaukopis sulkeutuu ja käynnistyy uudelleen.
settings-data-move-button = Siirrä
settings-data-use-button = Käytä
settings-data-copying = Kopioidaan… { $done } / { $count } tiedostoa
settings-data-failed = Kansiota ei voitu vaihtaa

# The Inbox: what the names of documents made of what comes without a name begin with, what the images cut out are kept as, and Firefox told of the helper of the plugin (record 0102).
settings-inbox = Saapuneet
settings-inbox-prefix = Nimien alku
# What the images Glaukopis cuts out of a page or a picture are kept as: PNG or JPEG, and for JPEG how good it is.
settings-inbox-images = Kuvamuoto
settings-inbox-quality = Laatu

settings-firefox-set-up = Firefox on otettu käyttöön
settings-firefox-not-set-up = Firefoxia ei ole otettu käyttöön
settings-firefox-other = Firefox on otettu käyttöön toiselle Glaukopis-asennukselle
settings-firefox-set-up-button = Ota käyttöön
settings-firefox-remove = Poista
settings-firefox-unread = Ei voitu lukea, onko Firefox otettu käyttöön
settings-firefox-not-set-up-error = Firefoxia ei voitu ottaa käyttöön
settings-firefox-not-removed = Firefoxin käyttöönottoa ei voitu poistaa
