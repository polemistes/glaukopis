# Sharing a document through a server, and joining one that is shared.

## Before the document is shared

sharing-share-title = Jaa tämä asiakirja
sharing-lead = Muut voivat sitten työskennellä asiakirjassa kanssasi yhtä aikaa palvelimen kautta. Se säilyy myös omalla tietokoneellasi, ja sen parissa voi työskennellä ilman palvelinta.
sharing-server = Palvelin
sharing-unreachable = Palvelimeen ei saatu yhteyttä.
sharing-unencrypted = Tälle palvelimelle lähetettävää ei salata matkalla. Käytä sitä verkossa, johon luotat.
sharing-password = Palvelimen salasana
sharing-password-hint = Pyydetään niiltä, jotka jakavat asiakirjoja sen kautta. Kutsumasi eivät tarvitse sitä.
sharing-your-name = Nimesi
sharing-your-name-hint = Näytetään niille, joille jaat asiakirjan.
sharing-share = Jaa
sharing-sharing = Jaetaan…
sharing-share-failed = Asiakirjaa ei voitu jakaa.

## While it is shared

sharing-shared-title = Jaettu asiakirja
# Under the title: the server the document is shared through.
sharing-through = Palvelin: { $server }
sharing-connected = Yhteydessä. Kirjoitettu on heti muilla.
sharing-connecting = Yhdistetään…
sharing-offline = Palvelimeen ei saada yhteyttä. Kirjoittamasi säilytetään täällä ja viedään mukana, kun yhteys saadaan.
sharing-too-large = Palvelin ei ota vastaan viimeisimpiä muutoksia: niiden kanssa asiakirja olisi suurempi kuin se säilyttää. Ne säilytetään täällä. Palvelimen ylläpitäjä voi sallia suuremmat asiakirjat.
# Said in the sharing window, and once in a dialog when it is found, where someone else has written in a shared document with a later version of Glaukopis than this one, in a form of the texts this one does not know. "Then" is when Glaukopis has been updated.
sharing-later = Tähän asiakirjaan on kirjoitettu Glaukopiin myöhemmällä versiolla. Päivitä Glaukopis, jotta voit työskennellä siinä muiden kanssa. Kirjoittamasi säilytetään täällä ja viedään silloin mukana.
# The title of the dialog that says sharing-later.
sharing-later-title = Kirjoitettu myöhemmällä versiolla
# Whether the sources of the elements, what is known of them and what the pictures say of themselves go to the others (record 0148).
sharing-whence = Sisällytä lähdetiedot ja metatiedot
sharing-whence-on-title = Sisällytetäänkö lähdetiedot ja metatiedot?
sharing-whence-on = Muut näkevät, mistä kukin elementti on peräisin ja mitä siitä tiedetään.
sharing-whence-on-confirm = Sisällytä
sharing-whence-off-title = Jätetäänkö lähdetiedot ja metatiedot pois?
sharing-whence-off = Ne otetaan pois asiakirjasta ja säilytetään tällä tietokoneella. Muiden jo saamaa ei oteta takaisin.
sharing-whence-off-confirm = Jätä pois

## Invitations

sharing-invite = Kutsu
sharing-code-label = Kutsukoodi
sharing-copy = Kopioi kutsu
sharing-copied-button = Kopioitu
# "join" is the name of the button that joins a shared document, in italics;
# "expires" says for whom and how long the code is good: sharing-for-one and those below it.
sharing-invite-hint = Lähetä se kutsuttavalle, joka valitsee { $join } ja antaa palvelimen ja koodin. Se on { $expires }.
sharing-make-code = Tee kutsukoodi
sharing-make-another = Tee toinen koodi
sharing-options = Valinnat
sharing-fewer-options = Vähemmän valintoja
sharing-for = Kenelle
sharing-one-person = Yhdelle henkilölle
sharing-several-people = Usealle henkilölle
sharing-good-for = Voimassa
sharing-a-day = Päivän
sharing-a-week = Viikon
sharing-a-month = Kuukauden
sharing-until-withdrawn = Kunnes peruutetaan
sharing-withdraw = Peruuta
# What is said of a code that was made before, in a list with a dot between:
# "made yesterday · for one person · 6 days left · used once". $when: as `ago` writes it.
sharing-made = tehty { $when }
sharing-codes-once = Koodi näytetään kerran, kun se tehdään: palvelin säilyttää siitä vain sen, minkä se tarvitsee tunnistaakseen sen. Jos koodi pitää lähettää uudelleen, tee uusi.
sharing-for-several = usealle
sharing-for-one = yhdelle henkilölle
sharing-for-more = vielä { $count } henkilölle
sharing-hours-left = { $count } h jäljellä
sharing-days-left = { $count ->
    [one] { $count } päivä jäljellä
   *[other] { $count } päivää jäljellä
}
sharing-used = { $count ->
    [one] käytetty kerran
   *[other] käytetty { $count } kertaa
}
# The invitation that is copied, to be sent to the one invited: three lines,
# of which this is the first. "join" is the name of the button that joins a shared document.
sharing-invitation = Liity asiakirjaan ”{ $project }” Glaukopiissa: valitse ”{ $join }” ja anna
sharing-invitation-server = Palvelin: { $server }
sharing-invitation-code = Koodi: { $code }
sharing-copied = Kutsu kopioitiin
sharing-copied-detail = Liitä se viestiin kutsuttavalle.
sharing-invite-failed = Kutsua ei voitu tehdä
sharing-copy-failed = Kutsua ei voitu kopioida
sharing-withdraw-failed = Kutsua ei voitu peruuttaa

## Who has the document

sharing-who = Jäsenet
sharing-list-unreachable = Luettelo on palvelimella, johon ei saada yhteyttä.
# The owner, when it is not you; only the first letter is shown, in a circle.
sharing-owner = Omistaja
sharing-the-owner = Omistaja
sharing-you = { $name } (sinä)
sharing-here = Paikalla nyt
sharing-not-here = Ei nyt paikalla
# "ago" is how long ago it was: "3 hours ago", "yesterday".
sharing-last-here = Viimeksi paikalla { $ago }
sharing-remove-member = Poista { $name }
sharing-none-joined = Kukaan ei ole vielä liittynyt.
sharing-remove-title = Poistetaanko { $name }?
sharing-remove-message = { $name } säilyttää asiakirjan sellaisena kuin se nyt on, eikä enää saa sitä, mitä tämän jälkeen kirjoitetaan.
sharing-remove-failed = { $name }: poistaminen epäonnistui
# What the others see you called, when you have not given a name.
sharing-name-owner = Omistaja
sharing-name-member = Osallistuja
# The others who have the document open, shown by their initials.
sharing-present = Paikalla nyt: { $names }
sharing-is-here = { $name } on paikalla

## Ending the sharing

sharing-stop = Lopeta jakaminen
sharing-stop-title = Lopetetaanko tämän asiakirjan jakaminen?
sharing-stop-message = Asiakirja poistetaan palvelimelta. Sinä ja kaikki, joille olet jakanut sen, säilytätte sen sellaisena kuin se nyt on, kukin omanaan.
sharing-stopped = Asiakirjaa ei enää jaeta
sharing-leave = Poistu
sharing-leave-project = Poistu asiakirjasta
sharing-leave-title = Poistutaanko tästä asiakirjasta?
sharing-leave-message = Säilytät asiakirjan sellaisena kuin se nyt on. Et enää saa sitä, mitä muut kirjoittavat, eivätkä he sitä, mitä sinä kirjoitat.
sharing-left = Olet poistunut asiakirjasta
sharing-untold-title = Palvelimelle ei voitu kertoa
# "error" is what went wrong, as it was told.
sharing-untold-message = Voit silti lopettaa jakamisen tällä tietokoneella; asiakirja jää silloin palvelimelle, kunnes sille voidaan kertoa. { $error }
sharing-end-here = Lopeta täällä
sharing-keep = Jatka jakamista
sharing-end-failed = Jakamista ei voitu lopettaa

## Joining a shared document

sharing-join-title = Liity jaettuun asiakirjaan
sharing-join-about = Sinulle lähetetyn palvelimen osoitteen ja koodin avulla
sharing-code = Koodi
sharing-your-name-join-hint = Näytetään asiakirjan muille jäsenille.
sharing-join = Liity
sharing-joining = Liitytään…
sharing-failed = Se ei onnistunut.
