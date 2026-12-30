# The words of a language made into a document, to be read through and
# mended in Glaukopis, and written back as Fluent files (ADR 0034). In the
# settings of languages, and over such a document. See locales/README.md.

words-title = Fă un document de traducere cu cuvintele lui Glaukopis
words-hint = Pentru traducătorii interfeței lui Glaukopis. Se poate folosi și ca să schimbați cuvintele interfeței, în limba pe care o alegeți, numai în propria instalare a lui Glaukopis.
words-language = Limbă
words-make = Fă documentul
words-making = Se face…
words-make-failed = Documentul cuvintelor nu s-a putut face
# $language is the name of the language: "Norwegian Bokmål".
words-project-name = Cuvinte: { $language }
words-not-a-project = Acest document nu cuprinde cuvinte ale lui Glaukopis.
words-bar = Cuvintele lui Glaukopis în { $language }. Schimbați cuvintele de sub cele englezești; ce schimbați se scrie la loc ca fișiere Fluent.
words-write = Scrie ca fișiere Fluent…
words-writing = Se scrie…
words-write-choose = Dosarul cu fișierele Fluent ale limbii
words-write-failed = Cuvintele nu s-au putut scrie
# $count is how many messages; $files how many files.
words-written = { $count ->
    [0] Nu s-a schimbat nimic, și nu s-a scris nimic.
    [one] S-a scris un mesaj, în { $files ->
        [one] un fișier
        [few] { $files } fișiere
       *[other] { $files } de fișiere
    }.
    [few] S-au scris { $count } mesaje, în { $files ->
        [one] un fișier
        [few] { $files } fișiere
       *[other] { $files } de fișiere
    }.
   *[other] S-au scris { $count } de mesaje, în { $files ->
        [one] un fișier
        [few] { $files } fișiere
       *[other] { $files } de fișiere
    }.
}
words-result-title = Cuvintele scrise
words-conflicts = Schimbate în fișiere de când a fost făcut documentul, și lăsate cum le au fișierele
words-refused = Nescrise, de îndreptat în document
# $detail says more: the variables it has and must have, the plural forms it lacks.
words-refused-fluent = nu este Fluent bun: { $detail }
words-refused-variables = variabilele lui nu sunt cele ale textului englezesc: { $detail }
words-refused-reference = se referă la { $detail }, la care textul englezesc nu se referă
words-refused-plurals = formele lui de plural nu sunt cele ale limbii: { $detail }
words-refused-missing = în engleză nu există un asemenea mesaj, sau textul mesajului nu a fost scris
words-refused-file = fișierul { $detail } nu s-ar mai putea citi după aceea

# Putting the changed words to use at once, without a new version of
# Glaukopis (ADR 0035): they are written into the data directory and laid
# over the words Glaukopis came with.
words-use = Folosește-le acum
words-using = Se pun în folosință…
words-use-hint = Pune imediat în folosință ce ați schimbat, în locul cuvintelor cu care a venit Glaukopis, fără o versiune nouă. Fișierele Fluent nu se scriu prin aceasta.
words-use-failed = Cuvintele nu s-au putut pune în folosință
# $count is how many messages.
words-used = { $count ->
    [0] Nu s-a schimbat nimic, și nu s-a pus nimic în folosință.
    [one] Un mesaj este acum în folosință.
    [few] { $count } mesaje sunt acum în folosință.
   *[other] { $count } de mesaje sunt acum în folosință.
}
words-used-title = Cuvintele puse în folosință
words-used-refused = Nepuse în folosință, de îndreptat în document
# $languages are the names of the languages: "English, Norwegian Bokmål".
words-own-in-use = Cuvinte schimbate de dumneavoastră sunt în folosință, în locul celor cu care a venit Glaukopis, pentru { $languages }.
words-own-remove = Scoate-le
words-own-remove-title = Scoateți cuvintele pe care le-ați schimbat?
words-own-remove-message = Cuvintele pe care le-ați pus în folosință pentru { $languages } se scot, și se folosesc din nou cele cu care a venit Glaukopis. Documentele cuvintelor se păstrează.
words-own-removed = Se folosesc din nou cuvintele cu care a venit Glaukopis.
words-own-remove-failed = Cuvintele pe care le-ați schimbat nu s-au putut scoate
