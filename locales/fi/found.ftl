# Citations that were found in a text written elsewhere, and the panel at
# the side in which they are gone through (ADR 0015), in English. See
# locales/README.md.

## The panel.

found-title = Irralliset lähdeviitteet
# On the tab of the panel, beside the other tabs: short.
found-tab = Irralliset lähdeviitteet
found-between = Muuta paneelin kokoa
found-taken-years = Sulkeet, joissa on vuosi
found-taken-named = Viitteet, joissa mainitaan jokin lähteistäsi
found-taken-notes = Kaikki viitteet
found-asking = Käydään lähteitäsi läpi…
found-make-certain = { $count ->
    [one] Tee varmasta osumasta lähdeviite
   *[other] Tee { $count } varmasta osumasta lähdeviitteet
}
found-made = { $count ->
    [one] Yksi lähdeviite tehtiin
   *[other] { $count } lähdeviitettä tehtiin
}
found-made-undo = Ctrl+Z peruu ne kerralla.
found-library-failed = Lähteitäsi ei voitu käydä läpi.
found-nothing = Ei mitään läpikäytävää
found-nothing-looked = Näkyvissä olevassa tekstissä ei ole enää irrallisia lähdeviitteitä, ei edes tekstiä, joka vain näyttää sellaiselta.
found-nothing-looked-more = Näkyvissä olevassa tekstissä ei ole enää irrallisia lähdeviitteitä, ei edes tekstiä, joka vain näyttää sellaiselta. Yllä voi valita, että lähdeviitteiksi otetaan enemmän.
found-nothing-not-looked = Näkyvissä olevassa tekstissä ei ole enää ohjelman tekemiä irrallisia lähdeviitteitä eikä tunnisteita. Tekstiä, joka vain näyttää lähdeviitteeltä, etsitään, kun sanot yllä, mikä sellaiseksi otetaan: sulkeet, joissa on vuosi, tai viitteet.
found-list-label = Irralliset lähdeviitteet
found-untitled = Nimetön
found-in-a-note = Viitteessä
# The element of the document a citation stands in.
found-in = Elementissä ”{ $element }”
found-in-note-of = Elementin ”{ $element }” viitteessä
# Set small and high after the words a note stands after.
found-note-mark = viite
found-position = { $index } / { $count }
found-previous = Edellinen
found-next = Seuraava
found-list-show = Näytä luettelo
found-list-hide = Piilota luettelo
found-later = Myöhemmin
found-leave = Jätä tekstiksi
found-make = Tee lähdeviitteeksi

## How sure the library is of what it proposes.

found-sure-certain = Varma osuma
found-sure-likely = Todennäköinen osuma
found-sure-possible = Mahdollinen osuma
found-sure-none = Ei osumaa

## By what a citation was found.

found-by-zotero = Zoteron tekemä
found-by-mendeley = Mendeley
found-by-key = Viiteavain
found-by-form = Näyttää lähdeviitteeltä

## The citation that is to be made.

found-the-citation = Lähdeviite
found-no-works = Se ei nimeä mitään teosta. Lisää teos tai jätä se tekstiksi.
found-add-work = Lisää teos
found-author-in-text = Kirjoittaja tekstissä: Nagy (1979)
found-pick-work = Viitattu teos: kirjoittaja, nimeke, vuosi
found-pick-add = Lisää teos lähdeviitteeseen
found-too-little = Tiedosto kertoo tästä teoksesta liian vähän, jotta siitä voisi tehdä lähteen
found-reference-failed = Lähdettä ei voitu tehdä

## A citation that stands in a note.

found-in-note = Se on viitteessä
found-note-becomes = Viitteestä tulee lähdeviite
# What the note says besides its works, which becomes the words before them, after them, or both.
found-note-around = Muu, mitä viitteessä sanotaan, tulee sen teosten edelle ja jälkeen{ $has ->
        [before] : ”{ $before }” edelle
        [after] : ”{ $after }” jälkeen
       *[both] : ”{ $before }” edelle, ”{ $after }” jälkeen
    }. Viitetyyli latoo sen riville tai viitteeseen.
found-note-style = Viitetyyli latoo sen riville tai viitteeseen.
found-citation-in-note = Lähdeviite on viitteessä
    .hint = Viite pysyy viitteenä muun sisältönsä kanssa.
found-for-all = Näin kaikille seuraaville
found-note-not = Se ei ole viitteessä.
# What else the note holds, by the name of what it is in the text.
found-note-holds = Viitteessä on { $what ->
        [math] kaava
        [crossref] ristiviittaus
        [citation] lähdeviite
        [hard_break] toinen rivi
       *[other] jotain, mikä ei ole tekstiä
    }, eikä sitä voi olla teoksen edellä ja jäljessä olevissa sanoissa.
found-note-another = Viitteessä on toinen irrallinen lähdeviite, joka katoaisi tämän jälkeisiin sanoihin.

## Why what was asked could not be done.

found-trouble-gone = Se ei ole enää tekstissä.
found-trouble-changed = Teksti on muuttunut tässä ehdotuksen jälkeen, ja se katsottiin uudelleen.
found-trouble-cannot = Siitä ei voi tehdä tässä lähdeviitettä.

## One work of a citation, as the text says it is.

# Those who made it: “Nagy and Lord”, “Nagy et al.”
found-people-two = { $first } ja { $second }
found-people-more = { $first } ym.
found-work-a-work = Teos
found-work-looking = { $work }: etsitään lähteistäsi…
found-work-no-tag = { $work } on tunniste, jota ei ole millään lähteelläsi.
found-work-not-found = { $work }: ei löytynyt lähteistäsi.
found-work-chosen = Itse valitsemasi
# The writer chose this reference for another citation of the same work, and this one followed.
found-work-followed = Kuten valitsit samalle teokselle
found-work-certain = Varma
found-work-likely = Todennäköinen
found-work-possible = Mahdollinen
# What the text says the work is.
found-work-for = tekstille ”{ $work }”
found-work-others = Muut osumat
found-work-or = Tai
found-work-may-be = Se voi olla
found-work-another = Toinen…
found-work-find = Etsi se…
found-work-add = Lisää se lähteisiisi

## Fewer words, stage 2 (agent "chrome")

# Over the switches of what is taken for citations in plain text.
found-plain-text = Lähdeviitteet pelkkänä tekstinä
