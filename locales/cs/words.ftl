# The words of a language made into a document, to be read through and
# mended in Glaukopis, and written back as Fluent files (ADR 0034). In the
# settings of languages, and over such a document. See locales/README.md.

words-title = Vytvořit překladový dokument s řetězci Glaukopis
words-hint = Pro překladatele uživatelského rozhraní Glaukopis. Uživatelé jím také mohou změnit řetězce rozhraní ve zvoleném jazyce ve své vlastní instalaci Glaukopis.
words-language = Jazyk
words-make = Vytvořit dokument
words-making = Vytváří se…
words-make-failed = Dokument s řetězci nelze vytvořit
# $language is the name of the language: "Norwegian Bokmål".
words-project-name = Řetězce: { $language }
words-not-a-project = Tento dokument neobsahuje žádné řetězce Glaukopis.
words-bar = Řetězce Glaukopis, jazyk { $language }. Upravujte slova pod anglickým zněním; co změníte, zapíše se zpět do souborů Fluent.
words-write = Zapsat jako soubory Fluent…
words-writing = Zapisuje se…
words-write-choose = Složka se soubory Fluent tohoto jazyka
words-write-failed = Řetězce nelze zapsat
# $count is how many messages; $files how many files.
words-written = { $count ->
    [0] Nic nebylo změněno a nic zapsáno.
    [one] Byl zapsán jeden řetězec do { $files ->
        [one] jednoho souboru
        [few] { $files } souborů
       *[other] { $files } souborů
    }.
    [few] Byly zapsány { $count } řetězce do { $files ->
        [one] jednoho souboru
        [few] { $files } souborů
       *[other] { $files } souborů
    }.
   *[other] Bylo zapsáno { $count } řetězců do { $files ->
        [one] jednoho souboru
        [few] { $files } souborů
       *[other] { $files } souborů
    }.
}
words-result-title = Zapsané řetězce
words-conflicts = Od vytvoření dokumentu změněno v souborech a ponecháno, jak je v nich
words-refused = Nezapsáno, je třeba opravit v dokumentu
# $detail says more: the variables it has and must have, the plural forms it lacks.
words-refused-fluent = není to správný Fluent: { $detail }
words-refused-variables = proměnné se neshodují s anglickými: { $detail }
words-refused-reference = odkazuje na { $detail }, na což angličtina neodkazuje
words-refused-plurals = tvary množného čísla nejsou tvary tohoto jazyka: { $detail }
words-refused-missing = angličtina takový řetězec nemá, nebo jeho text nebyl napsán
words-refused-file = soubor { $detail } by potom nešel přečíst

# Putting the changed words to use at once, without a new version of
# Glaukopis (ADR 0035): they are written into the data directory and laid
# over the words Glaukopis came with.
words-use = Začít používat
words-using = Řetězce se začínají používat…
words-use-hint = Co jste změnili, začne se hned používat místo řetězců dodávaných s Glaukopis, bez nové verze. Soubory Fluent se tím nezapisují.
words-use-failed = Řetězce nelze začít používat
# $count is how many messages.
words-used = { $count ->
    [0] Nic nebylo změněno a nic se nezačalo používat.
    [one] Teď se používá jeden řetězec.
    [few] Teď se používají { $count } řetězce.
   *[other] Teď se používá { $count } řetězců.
}
words-used-title = Používané řetězce
words-used-refused = Nepoužívá se, je třeba opravit v dokumentu
# $languages are the names of the languages: "English, Norwegian Bokmål".
words-own-in-use = Místo řetězců dodávaných s Glaukopis se používají ty, které jste změnili, pro: { $languages }.
words-own-remove = Odebrat je
words-own-remove-title = Odebrat řetězce, které jste změnili?
words-own-remove-message = Řetězce, které jste začali používat pro tyto jazyky, se odeberou: { $languages }. Znovu se použijí ty dodávané s Glaukopis. Dokumenty s řetězci zůstanou.
words-own-removed = Znovu se používají řetězce dodávané s Glaukopis.
words-own-remove-failed = Řetězce, které jste změnili, nelze odebrat
