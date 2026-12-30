# Timelines: when elements are, and a document seen along an axis of time.

timeline-title = Aikajana
timeline-view = Aikajana
timeline-settings = Aikajana
timeline-axis = Akseli
timeline-axis-dates = Päivämäärät
timeline-axis-units = Omat yksiköt
timeline-dates-hint = Vuosia, tarvittaessa BC (eaa.), englanniksi kirjoitettuina: 431 BC, c. 480 BCE, May 1453, 1453-05-29, 5th century BC.
timeline-unit = Yksikön nimi
timeline-units-hint = Ajat ovat yksikön lukuja: Vuosi 12, Päivä 3, tai pelkkä 12. Ne voivat olla negatiivisia.
timeline-lanes = Kaistat
timeline-lanes-given = Jokainen näkyvissä olevan elementin alielementti on kaista, kunnes valitset toisin. Kaistalla on se, mikä sijoittuu sen haaraan; jos sillä on oma sijoitus, se on kaistan ajanjakso.
timeline-lanes-chosen = Valitsemasi kaistat tekstin järjestyksessä.
timeline-lanes-reset = Taas jokainen näkyvissä olevan elementin alielementti
timeline-one-lane = Yksi kaista
timeline-each-child = { $count ->
    [one] Sen alielementti kaistaksi
   *[other] Kukin { $count } alielementistä kaistaksi
}
timeline-no-branches = Näkyvissä olevan elementin alla ei ole vielä mitään.
timeline-lanes-by-kind = Kaistat nimilapun mukaan
timeline-lanes-by-kind-hint = Kukin elementti, jolla on sama nimilappu, omaksi kaistakseen: jokainen henkilö, jokainen paikka.
timeline-each-of-kind = Kukin kaistaksi
timeline-chronology = Lisää asiakirjaan kronologia
timeline-chronology-title = Kronologia
timeline-chronology-when = Milloin
timeline-chronology-what = Mitä
timeline-chronology-made = Asiakirjaan lisättiin kronologia
timeline-elsewhere = Muualla asiakirjassa
timeline-elsewhere-chosen = Kaistat on valittu: tässä on se, mikä ei ole millään niistä. Valitse kaistat uudelleen napsauttamalla.
timeline-ordered = Järjestyksessä, ilman päivämääriä
timeline-unplaced = { $count ->
    [one] Yhtä elementtiä ei voitu sijoittaa:
   *[other] { $count } elementtiä ei voitu sijoittaa:
}
timeline-contradiction = ei voi olla siinä, missä se sanoo olevansa
# Dragging what is placed, and placing what is not.
timeline-moving = Siirrä vetämällä
timeline-without = Elementit ilman aikaa
timeline-waiting-hint = Ei aikaleimaa
timeline-unknown = viittaa johonkin, mitä ei ole sijoitettu, tai aikaan, jota ei voi lukea

## Saying when an element is
when-clear = Poista aikaleima
when-kind = Hetki tai ajanjakso
when-point = Hetki
when-span = Ajanjakso
when-when = Milloin
when-start = Alkaen
when-end = Päättyen
when-at = Tiettynä aikana
when-after = Elementin jälkeen
when-before = Ennen elementtiä
when-between = Kahden elementin välissä
when-during = Elementin aikana
when-time = Aika
when-unread = Tätä ei voi lukea aikana.
when-after-what = Jälkeen
when-before-what = Ennen
when-during-what = Aikana
when-choose = Valitse elementti…
when-approx = Suunnilleen
# A margin either side of a written time, drawn fading away both ways from it.
when-margin = Plus tai miinus
when-margin-unread = Tätä ei voi lukea ajan pituutena.
when-hint-dates = Vuodet, päivämäärät, kuukaudet, vuosisadat ja vuosikymmenet luetaan englanniksi kirjoitettuina, tarvittaessa BC tai BCE (eaa.). Vuosi tarkoittaa koko vuotta.
when-hint-units = Ajat ovat aikajanan yksikön lukuja; yksikkö annetaan sen kaistojen alla. ”Vuosi 12” ja ”12” ovat sama asia.
when-bc = eaa.
# $month: 1 to 12; $year: as written.
when-month-of = { $year }, kuukausi { $month }
# How a placement is said beside the element: "after the quarrel, before the embassy";
# $name is the name of the element it is placed by.
when-said-after-name = jälkeen: { $name }
when-said-before-name = ennen: { $name }
when-said-during-name = aikana: { $name }
when-said-to = –
when-said-approx = n.

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

when-stamp = Aikaleima…
# The title of the dialog that says when an element is.
when-stamp-title = Aikaleima
timeline-empty-stamp = Millään ei ole vielä aikaleimaa. Valitse ”Aikaleima…” elementin valikosta.
