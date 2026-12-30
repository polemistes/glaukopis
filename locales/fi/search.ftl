# Searching: in the text of a document, in the edit box of an element, and
# through everything. See locales/README.md and docs/adr/0017.

## The bar over a text

search-find = Etsi
search-replace-with = Korvaa tekstillä
search-replace = Korvaa
search-replace-all = Korvaa kaikki
search-previous = Edellinen
search-next = Seuraava
search-close = Sulje haku
search-show-replace = Myös korvaa
search-hide-replace = Vain etsi
# Which of those found is shown: "3 of 17".
search-count = { $current } / { $count }
search-found = { $count ->
    [one] Yksi osuma
   *[other] { $count } osumaa
}
search-nothing = Mitään ei löytynyt
search-invalid = Ei säännöllinen lauseke
search-replaced = { $count ->
    [0] Mitään ei korvattu
    [one] Yksi korvattu
   *[other] { $count } korvattu
}

## The options

search-case = Sama kirjainkoko
search-whole-words = Vain kokonaiset sanat
search-accents = Ohita tarkkeet
search-accents-sign = é=e
# The hint of the option: in a regular expression, \n and \p stand for the two breaks of a text.
search-regex = Säännöllinen lauseke: \n on rivinvaihto kappaleen sisällä, \p kappaleenvaihto
search-selection = Vain valitusta tekstistä
search-selection-none = Valitse ensin teksti, jos haluat etsiä vain siitä
search-labels = Myös lähdeviitteet, kaavat ja ristiviittaukset
search-labels-outside = Myös lähdeviitteet, kaavat ja ristiviittaukset

## The search through everything

search-everything-field = Etsi asiakirjoista
search-last-project = Viimeisin asiakirja
search-all-projects = Kaikki asiakirjat
search-reading = Luetaan { $name }…
search-no-projects = Asiakirjoja, joista etsiä, ei ole.
search-more = { $count ->
    [one] ja yksi muu
   *[other] ja { $count } muuta
}
search-everything-found = { $count ->
    [one] Yksi osuma
   *[other] { $count } osumaa
} { $projects ->
    [one] yhdessä asiakirjassa
   *[other] { $projects } asiakirjassa
}
# An association that has a name, with the elements at its ends and the sign of its arrow between: "Part 1 → Part 2", "Part 1 – Part 2" where it has none.
search-where-association = Yhteys { $ends }
search-where-note = Muistiinpano: { $work }
# Said before what was found in a note.
search-in-note = viite
search-untitled = Nimetön
search-could-not-read = { $name }: ei voitu lukea.
search-read-in-part = { $name } luettiin vain osittain, ja siitä etsitään ilman { $count ->
    [one] yhtä muutosta, jota ei voitu lukea.
   *[other] { $count } muutosta, joita ei voitu lukea.
}
