# The full history of a document, in English.
# See locales/README.md.

history-title = Historia
history-between = Asiakirjan ja historian välissä
history-settings = Historian asetukset
history-failed = Historiaa ei voitu lukea.
history-reading = Luetaan historiaa…

## When it is not kept

history-off = Tämän asiakirjan historiaa ei säilytetä.
history-on-word = Kaikki muutokset säilytetään
history-off-word = Ei säilytetä
history-off-about = Kun historia on käytössä, jokainen muutos säilytetään: kuka sen teki ja milloin. Asiakirjaa voi katsoa sellaisena kuin se oli millä hetkellä hyvänsä, ja sen voi palauttaa. Se vie tilaa, ja jaetussa asiakirjassa se näyttää muille, mitä kukin on kirjoittanut ja milloin.
history-turn-on = Säilytä historia

## The moments

# Someone whose name the history does not know.
history-someone = Joku
history-began = Historia alkaa
# The time a session began and ended.
history-span = { $from } – { $to }
# Older history that was merged, so that moments within it are gone.
history-merged = säilytetty karkeammin
history-added = { $count ->
    [one] +1 merkki
   *[other] +{ $count } merkkiä
}
history-removed = { $count ->
    [one] −1 merkki
   *[other] −{ $count } merkkiä
}

## The document as it was

history-back = Takaisin nykyhetkeen
history-as-it-was = Sellaisena kuin se oli { $when }
history-marked = Edellisen hetken jälkeen muuttunut on merkitty muuttajansa värillä.
history-map-not-there = Tätä elementtiä ei silloin ollut.
history-added-by = Lisännyt { $name }
history-removed-by = Poistanut { $name }
history-changed-by = Muuttanut { $name }
# A cross-reference to a figure, a table or a part, where it is not known what it said.
history-pointer = ristiviittaus
# What was said by hand of a number along the text, after the number that was typed, if one was: 312, not shown.
history-number-counted = numeroitu
history-number-not-counted = ei numeroitu
history-number-shown = näkyvissä
history-number-not-shown = ei näkyvissä
history-number-again = alkaa alusta
history-number-not-again = jatkuu
history-number-joined = osa edellistä
history-number-position = { $position ->
    [left] vasen marginaali
    [right] oikea marginaali
    [inner] sisämarginaali
    [outer] ulkomarginaali
    [text] tekstissä
   *[above] yläpuolella
}
history-name-moment = Nimeä tämä hetki
history-name-placeholder = Nimi
history-named = Hetken nimi on ”{ $name }”.
history-bring-back-element = Palauta tämä elementti sellaiseksi kuin se oli
history-bring-back-map = Palauta kaikki näkyvissä oleva sellaiseksi kuin se oli
history-brought-back = Palautettu sellaiseksi kuin se oli. Sen voi kumota.
history-bring-back-failed = Sitä ei voitu palauttaa.
history-open-copy = Avaa omana asiakirjanaan
history-copy-name = { $name }, sellaisena kuin se oli { $day }
history-copy-failed = Asiakirjaa ei voitu tehdä.

## Archives

history-open-archive = Avaa arkisto…
history-archive-kind = Glaukopiin historia
history-archive-unread = Arkistoa ei voitu lukea.
history-archive-of = Arkisto: { $name }
history-archive-close = Sulje

## Settings

history-keep = Säilytä historia
history-room = Historia vie { $size }.
history-turn-off-title = Lopetetaanko historian säilyttäminen?
history-turn-off-message = Säilytetty poistetaan. Itse asiakirja pysyy ennallaan.
history-turn-off-shared = Säilytetty poistetaan täältä ja niiden tietokoneilta, joille asiakirja on jaettu. Itse asiakirja pysyy ennallaan.
history-turn-off = Poista historia
history-finely = Vanhempi historia
history-finely-about = Vanhat muutokset yhdistetään, jotta ne vievät vähemmän tilaa ja ne luetaan nopeammin; niiden sisältämiä hetkiä ei voi sitten enää erottaa toisistaan. Nimetyt hetket ja ne, joihin tarkistukset vertaavat, säilyvät.
history-hourly = Yhdistä kukin tunti yhdeksi, kun on kulunut
history-weeks = { $count ->
    [one] viikko
   *[other] viikkoa
}
history-daily = Yhdistä kukin päivä yhdeksi, kun on kulunut
history-months = { $count ->
    [one] kuukausi
   *[other] kuukautta
}
history-before = Aiempi historia
history-before-choose = Valitse historiasta hetki, jota edeltävä arkistoidaan tai poistetaan.
history-before-about = Historian ennen hetkeä { $when } voi arkistoida tiedostoon myöhemmin katsottavaksi, tai poistaa.
history-archive = Arkistoi…
history-delete = Poista
history-archive-title = Arkistoidaanko historia ennen hetkeä { $when }?
history-delete-title = Poistetaanko historia ennen hetkeä { $when }?
history-cut-message = Jäljelle jäävä alkaa asiakirjasta sellaisena kuin se silloin oli.
history-cut-kept = { $count ->
    [one] Sitä ennen on yksi nimetty tai tarkistettu hetki, eikä sitä voi enää katsoa täällä.
   *[other] Sitä ennen on { $count } nimettyä tai tarkistettua hetkeä, eikä niitä voi enää katsoa täällä.
}
history-cut-not-here = Tätä hetkeä edeltävää historiaa ei voi poistaa.
history-cut-failed = Historiaa ei voitu poistaa.
history-archive-until = hetkeen { $when } asti
history-archived = Historia ennen hetkeä { $when } on arkistoitu.
history-deleted = Historia ennen hetkeä { $when } on poistettu.

## The text as Org: as it was and as it is, as a difference of two Org texts

history-show-org = Näytä Org-tekstinä
history-org-about = Näkyvissä olevan elementin ja kaiken sen alla olevan teksti Org-muodossa: sellaisena kuin se oli silloin ja sellaisena kuin se on nyt. Poistetut rivit on merkitty merkillä −, lisätyt merkillä +, ja muuttuneessa rivissä muuttuneet sanat.
history-org-same = Teksti on nyt sama kuin silloin.
