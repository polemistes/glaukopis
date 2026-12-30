# The words of a language made into a document, to be read through and
# mended in Glaukopis, and written back as Fluent files (ADR 0034). In the
# settings of languages, and over such a document. See locales/README.md.

words-title = Tee Glaukopiin sanoista käännösasiakirja
words-hint = Glaukopiin käyttöliittymän kääntäjille. Tällä voi myös muuttaa oman Glaukopis-asennuksensa käyttöliittymän sanoja haluamallaan kielellä.
words-language = Kieli
words-make = Tee asiakirja
words-making = Tehdään…
words-make-failed = Sanojen asiakirjaa ei voitu tehdä
# $language is the name of the language: "Norwegian Bokmål".
words-project-name = Sanat: { $language }
words-not-a-project = Tässä asiakirjassa ei ole Glaukopiin sanoja.
words-bar = Glaukopiin sanat, kieli: { $language }. Muuta sanoja englannin alla; muutokset kirjoitetaan takaisin Fluent-tiedostoiksi.
words-write = Kirjoita Fluent-tiedostoiksi…
words-writing = Kirjoitetaan…
words-write-choose = Kielen Fluent-tiedostojen kansio
words-write-failed = Sanoja ei voitu kirjoittaa
# $count is how many messages; $files how many files.
words-written = { $count ->
    [0] Mitään ei ollut muutettu, eikä mitään kirjoitettu.
    [one] Yksi viesti kirjoitettiin { $files ->
        [one] yhteen tiedostoon
       *[other] { $files } tiedostoon
    }.
   *[other] { $count } viestiä kirjoitettiin { $files ->
        [one] yhteen tiedostoon
       *[other] { $files } tiedostoon
    }.
}
words-result-title = Kirjoitetut sanat
words-conflicts = Muutettu tiedostoissa asiakirjan tekemisen jälkeen, ja jätetty niin kuin tiedostoissa on
words-refused = Ei kirjoitettu, korjattava asiakirjassa
# $detail says more: the variables it has and must have, the plural forms it lacks.
words-refused-fluent = se ei ole kelvollista Fluentia: { $detail }
words-refused-variables = sen muuttujat eivät ole samat kuin englannissa: { $detail }
words-refused-reference = se viittaa kohteeseen { $detail }, johon englanti ei viittaa
words-refused-plurals = sen monikkomuodot eivät ole tämän kielen: { $detail }
words-refused-missing = englannissa ei ole tällaista viestiä, tai viestin tekstiä ei ollut kirjoitettu
words-refused-file = tiedostoa { $detail } ei voisi lukea sen jälkeen

# Putting the changed words to use at once, without a new version of
# Glaukopis (ADR 0035): they are written into the data directory and laid
# over the words Glaukopis came with.
words-use = Ota heti käyttöön
words-using = Otetaan käyttöön…
words-use-hint = Ottaa muutetut sanat heti käyttöön Glaukopiin mukana tulleiden sijaan, ilman uutta versiota. Fluent-tiedostoja tämä ei kirjoita.
words-use-failed = Sanoja ei voitu ottaa käyttöön
# $count is how many messages.
words-used = { $count ->
    [0] Mitään ei ollut muutettu, eikä mitään otettu käyttöön.
    [one] Yksi viesti on nyt käytössä.
   *[other] { $count } viestiä on nyt käytössä.
}
words-used-title = Käyttöön otetut sanat
words-used-refused = Ei otettu käyttöön, korjattava asiakirjassa
# $languages are the names of the languages: "English, Norwegian Bokmål".
words-own-in-use = Muuttamasi sanat ovat käytössä Glaukopiin mukana tulleiden sijaan. Kielet: { $languages }.
words-own-remove = Poista ne käytöstä
words-own-remove-title = Poistetaanko muuttamasi sanat käytöstä?
words-own-remove-message = Käyttöön ottamasi sanat poistetaan (kielet: { $languages }), ja Glaukopiin mukana tulleet ovat taas käytössä. Sanojen asiakirjat säilyvät.
words-own-removed = Glaukopiin mukana tulleet sanat ovat taas käytössä.
words-own-remove-failed = Muuttamiasi sanoja ei voitu poistaa käytöstä
