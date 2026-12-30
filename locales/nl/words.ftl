# The words of a language made into a document, to be read through and
# mended in Glaukopis, and written back as Fluent files (ADR 0034). In the
# settings of languages, and over such a document. See locales/README.md.

words-title = Een vertaaldocument van de teksten van Glaukopis maken
words-hint = Voor vertalers van de interface van Glaukopis. Gebruikers kunnen er ook de teksten van de interface in hun eigen taal mee wijzigen, in hun eigen installatie van Glaukopis.
words-language = Taal
words-make = Het document maken
words-making = Het wordt gemaakt…
words-make-failed = Het document met de woorden kon niet worden gemaakt
# $language is the name of the language: "Norwegian Bokmål".
words-project-name = Woorden: { $language }
words-not-a-project = Dit document bevat geen woorden van Glaukopis.
words-bar = De woorden van Glaukopis in het { $language }. Wijzig de woorden onder het Engels; wat je wijzigt, wordt teruggeschreven als Fluent-bestanden.
words-write = Als Fluent-bestanden schrijven…
words-writing = Er wordt geschreven…
words-write-choose = De map met de Fluent-bestanden van de taal
words-write-failed = De woorden konden niet worden geschreven
# $count is how many messages; $files how many files.
words-written = { $count ->
    [0] Er is niets gewijzigd, en niets geschreven.
    [one] Er is één bericht geschreven, in { $files ->
        [one] één bestand
       *[other] { $files } bestanden
    }.
   *[other] Er zijn { $count } berichten geschreven, in { $files ->
        [one] één bestand
       *[other] { $files } bestanden
    }.
}
words-result-title = De geschreven woorden
words-conflicts = In de bestanden gewijzigd sinds het document is gemaakt, en gelaten zoals de bestanden ze hebben
words-refused = Niet geschreven, in het document te verbeteren
# $detail says more: the variables it has and must have, the plural forms it lacks.
words-refused-fluent = het is geen goede Fluent: { $detail }
words-refused-variables = de variabelen zijn niet die van het Engels: { $detail }
words-refused-reference = het verwijst naar { $detail }, wat het Engels niet doet
words-refused-plurals = de meervoudsvormen zijn niet die van de taal: { $detail }
words-refused-missing = het Engels heeft zo'n bericht niet, of de tekst van het bericht is niet geschreven
words-refused-file = het bestand { $detail } zou daarna niet meer te lezen zijn

# Putting the changed words to use at once, without a new version of
# Glaukopis (ADR 0035): they are written into the data directory and laid
# over the words Glaukopis came with.
words-use = Ze nu gebruiken
words-using = Ze worden in gebruik genomen…
words-use-hint = Neemt wat je hebt gewijzigd meteen in gebruik, in plaats van de woorden waarmee Glaukopis kwam, zonder nieuwe versie. De Fluent-bestanden worden hiermee niet geschreven.
words-use-failed = De woorden konden niet in gebruik worden genomen
# $count is how many messages.
words-used = { $count ->
    [0] Er is niets gewijzigd, en niets in gebruik genomen.
    [one] Eén bericht is nu in gebruik.
   *[other] { $count } berichten zijn nu in gebruik.
}
words-used-title = De woorden in gebruik
words-used-refused = Niet in gebruik genomen, in het document te verbeteren
# $languages are the names of the languages: "English, Norwegian Bokmål".
words-own-in-use = Woorden die je hebt gewijzigd, zijn in gebruik in plaats van die waarmee Glaukopis kwam, voor { $languages }.
words-own-remove = Ze weghalen
words-own-remove-title = De woorden die je hebt gewijzigd weghalen?
words-own-remove-message = De woorden die je voor { $languages } in gebruik hebt genomen, worden weggehaald, en die waarmee Glaukopis kwam worden weer gebruikt. De documenten met woorden blijven bewaard.
words-own-removed = De woorden waarmee Glaukopis kwam, worden weer gebruikt.
words-own-remove-failed = De woorden die je hebt gewijzigd, konden niet worden weggehaald
