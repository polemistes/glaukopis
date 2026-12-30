# A document as a diagram: the elements on a canvas, their branches and associations.

diagram-map = Kaavio
diagram-idea = Nimi
diagram-new-here = Uusi elementti tähän
diagram-open-as-map = Siirry sisään
diagram-show-all = Näytä koko kaavio
diagram-tidy = Siisti koko kaavio
# The keys are shown as keys, where the variables stand.
diagram-hint-empty = { $alt }+{ $enter } lisää elementin valitun jälkeen · { $alt }+{ $shift }+{ $enter } sen alle · kirjoita kaksoisnapsauttamalla
diagram-hint-linking = Napsauta elementtiä, johon yhteys luodaan, tai siirry siihen nuolilla ja paina { $enter } · { $esc } jättää sikseen
diagram-link-handle = Luo yhteys vetämällä toiseen elementtiin

## The view

diagram-view = Näkymä
diagram-zoom-out = Loitonna
diagram-zoom-in = Lähennä
diagram-actual-size = Todellinen koko
# How large the diagram is shown, in hundredths of its size.
diagram-zoom = { $percent } %

## Copying and pasting elements.

diagram-copied = { $count ->
    [one] Yksi elementti kopioitu alielementteineen
   *[other] { $count } elementtiä kopioitu alielementteineen
}
diagram-cut = { $count ->
    [one] Yksi elementti on leikattu: se siirtyy sinne, minne sen liität
   *[other] { $count } elementtiä on leikattu: ne siirtyvät sinne, minne ne liität
}
diagram-paste-here = Liitä tähän
diagram-nothing-copied = Mitään ei ole vielä kopioitu
diagram-pasted-elsewhere = Kopioitu on toisesta asiakirjasta, eikä sitä voi liittää tähän

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

# The tooltips of the mark that folds an element in the diagram.
diagram-unfold-sub = Laajenna alielementit
diagram-fold-sub = Kutista alielementit

## The diagram as a picture (2026-10-26).

diagram-save-svg = Tallenna kaavio SVG:nä…
diagram-save-image = Tallenna kaavio kuvana…
diagram-save-svg-title = Tallenna kaavio SVG:nä
diagram-save-image-title = Tallenna kaavio kuvana
diagram-file-svg = SVG
diagram-file-png = PNG-kuva
# $name is the name of the file.
diagram-saved = Kaavio tallennettiin nimellä ”{ $name }”
diagram-saved-size = Kaavio tallennettiin nimellä ”{ $name }”, { $width } × { $height } kuvapistettä
diagram-saved-no-fonts = Fontteja ei voitu panna tiedostoon: se näkyy avaajansa koneen fonteilla.
diagram-save-failed = Kaaviota ei voitu tallentaa
diagram-too-large-for-image = Kaavio on liian suuri kuvaksi: tallenna se SVG:nä.
