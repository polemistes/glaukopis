# What the core says of making documents and previews, of reference styles
# and of document formats, in English. See locales/README.md.

## Making a document.

core-export-picture-missing = Kuva ”{ $name }” ei ole tällä tietokoneella, ja se jätetään pois.
# Pictures that are in the store, and could not be put where the document is made: $error is why the first could not.
core-export-files-not-placed = { $count ->
    [one] Yhden kuvan tiedostoa ei voitu panna sinne, missä asiakirja tehdään, ja kuva jätetään siitä pois: { $error }
   *[other] { $count } kuvan tiedostoja ei voitu panna sinne, missä asiakirja tehdään, ja kuvat jätetään siitä pois: { $error }
}
core-export-cover-left-out = Kannen kuvaa ei voitu panna sinne, missä kirja tehdään, ja kirja jää ilman kantta: { $error }
core-export-pages-uncounted = Joitakin sivuja ei lasketa. Tällainen tiedosto laskee joka sivun, joten numerot niiden jälkeen ovat suurempia kuin sivuilla.
core-export-astray = { $count ->
    [one] Tekstissä on yksi ristiviittaus, joka viittaa johonkin, mitä ei ladota, tai sellaisen numeroon, jolla ei ole numeroa. Sen tilalla on [?].
   *[other] Tekstissä on { $count } ristiviittausta, jotka viittaavat johonkin, mitä ei ladota, tai sellaisen numeroon, jolla ei ole numeroa. Niiden tilalla on [?].
}
# What was left out of a file for Word or Writer by what was chosen: $name is what a numbering is called.
core-export-left-numbers = { $count ->
    [one] Yksi numero jätetään pois numeroinnista { $name }.
   *[other] { $count } numeroa jätetään pois numeroinnista { $name }.
}
core-export-left-annotations = { $count ->
    [one] Yksi reunamerkintä jätetään pois.
   *[other] { $count } reunamerkintää jätetään pois.
}
core-export-left-boxes = { $count ->
    [one] Yhden sivuilla olevan kehyksen sisältö jätetään pois.
   *[other] { $count } sivuilla olevan kehyksen sisältö jätetään pois.
}
# Of a numbering of the lines as they fall on the pages; $name: what it is called.
core-export-left-lines = Numeroinnin { $name } numerot jätetään pois.
# A numbering without a name, by what it numbers.
core-export-numbers-passages = Katkelmat
core-export-numbers-paragraphs = Kappaleet
core-export-numbers-lines = Rivit
core-export-numbers-page-lines = Sivun rivit
core-export-numbers-places = Tekstin kohdat
# Texts of a preview that the interface did not send again, and that were not kept: it sends them all.
core-export-lacking = { $count ->
    [one] Asiakirjasta jäi lähettämättä { $count } teksti, eikä sitä ole tallessa.
   *[other] Asiakirjasta jäi lähettämättä { $count } tekstiä, eikä niitä ole tallessa.
}
core-export-reading-made = luettaessa tehtyä tiedostoa

# What Glaukopis makes deeper down than the parts, about the element it stands under; the name is the element's.
core-export-made-kept-citations = Lähdeviitteet säilytetään niin kuin ne on kirjoitettu, ja elementin { $name } lähdeluettelo jätetään sen ohjelman tehtäväksi, joka latoo ne.
core-export-made-biblatex-within = BibLaTeX ei voi aloittaa lähdeviitteitä alusta elementissä { $name }, jonka alla on lähdeluetteloita: sen lähdeluettelossa on se, mihin sen alla viitataan, numeroituna niin kuin koko asiakirja.
# What stands for that name, where the element has none.
core-export-element-unnamed = nimetön elementti

## The pattern document, from which Word and OpenDocument take their styles.

core-export-pattern-unreadable = malliasiakirjaa ei voitu lukea: { $error }
core-export-pattern-lacks = malliasiakirjasta puuttuu { $name }
core-export-pattern-reading = luettaessa malliasiakirjaa
core-export-pattern-writing = kirjoitettaessa malliasiakirjaa

## Formulas, as they are shown where they are written.

core-export-formula-incomplete = Kaava päättyy kesken.
# The command is as it was written: \frac.
core-export-formula-unknown = { $command } on tuntematon.
core-export-formula-unexpected = { $what } on odottamattomassa kohdassa.
core-export-formula-unreadable = Kaavaa ei voitu lukea.
core-export-formula-too-long = Kaava on liian pitkä.
# In what is said of a document that was made: a formula that could not be read. The formula is as it was written, cut where it is long; the problem is one of the sentences above.
core-export-formula-as-written = ”{ $formula }” ladotaan niin kuin se on kirjoitettu. { $problem }

## Reference styles.

core-export-style-bad-id = ”{ $id }” ei voi olla tyylin tunniste
core-export-not-a-style = Tämä ei ole tyyli: { $error }.
core-export-not-a-style-begin = Tämä ei ole tyyli: se ei ala merkinnällä <style>.
core-export-dependent-style = Tämä tyyli vain nimeää toisen tyylin, josta se saa muotonsa. Hae sen sijaan tuo toinen tyyli sen nimellä.
core-export-style-unreadable = Tyyliä ei voitu lukea takaisin.
# The reference style kept in the document is not a style; Harvard is used in its place. $error is what is wrong with it, a sentence.
core-export-style-held-unread = Asiakirjassa säilytettyä viitetyyliä ei voitu lukea, ja sen tilalla käytetään Harvardia. { $error }
core-export-style-needs-name = Tyyli tarvitsee nimen.
core-export-style-own-only = Vain omia tyylejä voi poistaa.
# Shown after "not found: ".
core-export-the-reference-style = viitetyyli ”{ $id }”
core-export-any-reference-style = mikään viitetyyli
core-export-a-reference-cited = viitattu lähde
core-export-the-style = tyyli ”{ $id }”

## Templates.

core-export-template-bad-id = ”{ $id }” ei voi olla asiakirjatyypin tunniste
core-export-the-template = asiakirjatyyppi ”{ $id }”
core-export-output-not-yet = Asiakirjatyypin tiedostoa ”{ $id }” ei voi vielä tehdä: vain asiakirjan voi.
core-export-output-unknown = Asiakirjatyyppi ei tee tiedostoa ”{ $id }”.
