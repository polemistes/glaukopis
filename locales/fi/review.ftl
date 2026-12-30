# Reviewing changes afterwards (ADR 0022): the panel of changes beside the
# text, in English. See locales/README.md.

review-title = Muutokset
review-since-last = Viime tarkistuksesi jälkeen
review-since-beginning = Historian alusta
review-since-session = Siitä, kun { $who } aloitti, { $when }
review-since-named = Hetkestä ”{ $name }”
# When the moment compared with was, under what it is.
review-since-when = Alkaen { $when }
# Mends a review that has gone wrong: what was accepted since the moment
# reviewed from is forgotten, and those changes are shown again.
review-forget-accepted = Unohda, mitä olet hyväksynyt
review-own = Myös omat muutoksesi
review-show-org = Näytä Org-tekstinä
review-unit = Tarkistuksen yksikkö
review-by-sentence = Virke
review-by-paragraph = Kappale
review-left = { $count ->
    [one] Yksi muutos jäljellä
   *[other] { $count } muutosta jäljellä
}
review-position = { $index } / { $count }
review-working = Selvitetään muutoksia…
review-failed = Muutoksia ei voitu selvittää.
review-nothing = Ei mitään tarkistettavaa
review-nothing-text = Kaikki muiden sen jälkeen tekemät muutokset on hyväksytty.
review-list = Muutokset

## What a change is.

review-kind-changed = Muutettu
review-kind-added = Uusi teksti
review-kind-removed = Poistettu teksti
review-kind-moved = Siirretty
review-kind-divided = Jaettu
review-kind-joined = Yhdistetty
review-kind-object = { $what ->
    [figure] Kuva
    [table] Taulukko
    [equation] Yhtälö
    [citation] Lähdeviite
    [math] Kaava
    [footnote] Viite
    [crossref] Ristiviittaus
    [place] Numero
   *[other] Jotain, mikä ei ole tekstiä
}
review-kind-put-in = { $what } lisätty
review-kind-taken-out = { $what } poistettu
review-kind-altered = { $what } muutettu
review-element-added = Elementti lisätty
review-element-removed = Elementti poistettu
review-element-moved = Elementti siirretty
review-element-heading = Tulostetaan otsikkona
review-element-no-heading = Ei enää tulosteta otsikkona
review-element-printed-usual = Nimi tulostetaan niin kuin asiakirja sanoo
review-element-excluded = Ei enää tulosteta
review-element-included = Tulostetaan taas
review-element-only-in-boxes = Tästä lähin vain kehyksissä
review-element-not-only-in-boxes = Ei enää vain kehyksissä
review-element-other = Elementti muutettu
# One of the numberings of an element, by its name: Numbering “Verse” added.
review-numbering-added = Numerointi ”{ $name }” lisätty
review-numbering-removed = Numerointi ”{ $name }” poistettu
review-numbering-changed = Numerointi ”{ $name }” muutettu
# For an element and what is under it.
review-numbering-off = Numerointi ”{ $name }” pois päältä
review-numbering-on = Numerointi ”{ $name }” päälle
review-numbering-turned = Numerointi ”{ $name }” aloitettu tai lopetettu tekstissä
review-numbering-ordered = Numeroinnit eri järjestyksessä
# Where a change is: the name of the element.
review-in = Elementissä ”{ $element }”
review-moved-from = Elementistä ”{ $element }”
review-untitled = Nimetön
review-gone-element = Elementti, jota ei enää ole
review-was = Sellaisena kuin se oli
review-is = Sellaisena kuin se on
review-nothing-there = Ei mitään
review-someone = Joku
review-now-under = Nyt elementin ”{ $element }” alla
review-was-under = Oli elementin ”{ $element }” alla

## What is done with a change.

review-accept = Hyväksy
review-reject = Hylkää
review-later = Myöhemmin
review-previous = Edellinen muutos
review-rejected-elsewhere = Poistettu elementti palautetaan historiasta, ja solu taulukkonsa kanssa.
review-versions = Sen historia
review-versions-count = { $count ->
    [one] Yksi versio
   *[other] { $count } versiota
}
review-versions-reading = Luetaan sen historiaa…
review-versions-none = Alun ja lopun välillä ei tapahtunut mitään.
review-versions-failed = Sen historiaa ei voitu lukea.
review-version-by = { $who }, { $when }
review-accept-up-to = Hyväksy tähän asti
review-use-version = Käytä tätä versiota

## Without the history.

review-no-history = Tämän asiakirjan historiaa ei säilytetä
review-no-history-text = Muutokset tarkistetaan asiakirjan historiasta, joka kertoo, kuka on muuttanut mitäkin ja milloin. Sitä säilytetään siitä hetkestä, kun se otetaan käyttöön.
review-turn-on = Säilytä historia
review-turn-on-elsewhere = Se otetaan käyttöön asiakirjan historiassa.
