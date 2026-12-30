# The words of a language made into a document, to be read through and
# mended in Glaukopis, and written back as Fluent files (ADR 0034). In the
# settings of languages, and over such a document. See locales/README.md.

words-title = Lag et oversettelsesdokument av tekstene i Glaukopis
words-hint = For dem som oversetter brukergrensesnittet i Glaukopis. Brukere kan også bruke dette til å endre tekstene i grensesnittet på et språk de velger, i sin egen installasjon av Glaukopis.
words-language = Språk
words-make = Lag dokumentet
words-making = Lager det …
words-make-failed = Oversettelsesdokumentet kunne ikke lages
# $language is the name of the language: "Norwegian Bokmål".
words-project-name = Ord: { $language }
words-not-a-project = Dette dokumentet har ingen ord fra Glaukopis.
words-bar = Ordene i Glaukopis på { $language }. Endre ordene under engelsken; det du endrer, skrives tilbake som Fluent-filer.
words-write = Skriv som Fluent-filer …
words-writing = Skriver …
words-write-choose = Mappen med språkets Fluent-filer
words-write-failed = Ordene kunne ikke skrives
# $count is how many messages; $files how many files.
words-written = { $count ->
    [0] Ingenting var endret, og ingenting ble skrevet.
    [one] Én melding ble skrevet, til { $files ->
        [one] én fil
       *[other] { $files } filer
    }.
   *[other] { $count } meldinger ble skrevet, til { $files ->
        [one] én fil
       *[other] { $files } filer
    }.
}
words-result-title = Ordene som ble skrevet
words-conflicts = Endret i filene siden dokumentet ble laget, og beholdt slik de står i filene
words-refused = Ikke skrevet, rett dem i dokumentet
# $detail says more: the variables it has and must have, the plural forms it lacks.
words-refused-fluent = det er ikke gyldig Fluent: { $detail }
words-refused-variables = variablene er ikke de samme som i engelsken: { $detail }
words-refused-reference = det viser til { $detail }, som engelsken ikke gjør
words-refused-plurals = flertallsformene er ikke dem språket har: { $detail }
words-refused-missing = engelsken har ingen slik melding, eller teksten i meldingen ble ikke skrevet
words-refused-file = filen { $detail } ville ikke kunne leses etterpå

# Putting the changed words to use at once, without a new version of
# Glaukopis (ADR 0035): they are written into the data directory and laid
# over the words Glaukopis came with.
words-use = Bruk dem nå
words-using = Tar dem i bruk …
words-use-hint = Tar det du har endret i bruk med en gang, i stedet for ordene som følger med Glaukopis, uten en ny versjon. Dette skriver ikke Fluent-filene.
words-use-failed = Ordene kunne ikke tas i bruk
# $count is how many messages.
words-used = { $count ->
    [0] Ingenting var endret, og ingenting ble tatt i bruk.
    [one] Én melding er nå i bruk.
   *[other] { $count } meldinger er nå i bruk.
}
words-used-title = Ordene som ble tatt i bruk
words-used-refused = Ikke tatt i bruk, rett dem i dokumentet
# $languages are the names of the languages: "English, Norwegian Bokmål".
words-own-in-use = Ord du har endret, er i bruk i stedet for dem som følger med Glaukopis, for { $languages }.
words-own-remove = Fjern dem
words-own-remove-title = Fjerne ordene du har endret?
words-own-remove-message = Ordene du har tatt i bruk for { $languages }, fjernes, og ordene som følger med Glaukopis, brukes igjen. Oversettelsesdokumentene beholdes.
words-own-removed = Ordene som følger med Glaukopis, brukes igjen.
words-own-remove-failed = Ordene du har endret, kunne ikke fjernes
