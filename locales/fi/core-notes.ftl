# What the core says of notes brought into Snippets from other programs, in English.
# See locales/README.md.

## Looking at what is to be read.

# $name is the folder or the file chosen.
core-notes-nothing-found = Kohteessa ”{ $name }” ei ole muistiinpanoja, joita Glaukopis lukee: ei Markdown- tai tekstitiedostoja (.md, .markdown, .txt), ei Evernoten vientiä (.enex), ei Google Keepin muistiinpanoja (.json) eikä OneNoten osiota (.one).
# $message says why Pandoc cannot be used.
core-notes-without-pandoc = Markdownina kirjoitetut muistiinpanot lukee Pandoc, eikä niitä voi nyt lukea: { $message }
core-notes-evernote-links = Evernoten vienti ei kerro, mihin muistiinpanoon linkki johtaa: tällaisten linkkien sanat säilyvät, muistiinpanojen väliset linkit eivät.
# $count is how many pages hold handwriting or drawings.
core-notes-onenote-ink = { $count ->
    [one] Yhdellä sivulla on käsinkirjoitusta tai piirroksia, joita ei lueta.
   *[other] { $count } sivulla on käsinkirjoitusta tai piirroksia, joita ei lueta.
}

## Reading.

core-notes-stopped = Muistiinpanojen lukeminen keskeytettiin.
# $name is the note's name, or its file; $message says what went wrong.
core-notes-unreadable = Muistiinpanoa ”{ $name }” ei voitu lukea: { $message }
# $note is the note's name; $name the picture or file; $why one of the reasons below, or another.
core-notes-picture-left-out = Muistiinpanosta ”{ $note }” jätetään pois ”{ $name }”: { $why }.
core-notes-file-unreadable = tiedostoa ei voitu lukea
core-notes-picture-outside = se on luettavan kansion ulkopuolella, ja mukaan otetaan vain siinä kansiossa ja sen alla olevat tiedostot
core-notes-picture-not-found = sitä ei löytynyt luettavasta
core-notes-too-large = ”{ $file }” on suurempi kuin Glaukopis lukee, ja se jätetään pois.
core-notes-evernote-unreadable = Tiedostoa ”{ $file }” ei voitu lukea Evernoten vientinä: { $message }
# $file is a file of OneNote, or a page of one; $message says what went wrong.
core-notes-onenote-unreadable = Kohdetta ”{ $file }” ei voitu lukea OneNoten tiedostona: { $message }
core-notes-onenote-broke = Kohdetta ”{ $file }” ei voitu lukea OneNoten tiedostona: sen lukeminen katkesi.
core-notes-onenote-not-started = OneNoten tiedostoja ei voitu lukea, koska lukevaa prosessia ei voitu käynnistää: { $message }
# $why is one of the two reasons below, or another.
core-notes-onenote-given-up = OneNoten tiedostojen lukemisesta luovuttiin: { $why }
core-notes-onenote-time = se kesti liian kauan
core-notes-onenote-memory = se vei sallittua enemmän muistia
core-notes-onenote-not-stored = OneNote ei ollut tallentanut sitä tiedostoon
core-notes-encrypted = { $count ->
    [one] { $count } muistiinpanossa on tekstiä, jonka Evernote pitää salattuna. Se teksti jätettiin pois.
   *[other] { $count } muistiinpanossa on tekstiä, jonka Evernote pitää salattuna. Se teksti jätettiin pois.
}
