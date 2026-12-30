# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Un file da portare dentro
documents-filter = File di testo
documents-filter-all = Tutti i file
# Over the window, where a file is brought into an element: by its name, and where it has none.
documents-title-into = Importa in «{ $name }»
documents-title-element = Importa in questo elemento
documents-title-project = Importa un documento
documents-reading = Lettura di { $file }…
documents-no-pandoc = I file di questo tipo sono letti da Pandoc, che non è installato o non si trova. Nelle impostazioni si può indicare dov'è.
documents-unread = Il file non si è potuto leggere.
documents-title = Titolo
# What a document made of a file is called when the file has no title.
documents-untitled = Senza titolo

# The type that a new document, or one made of a file, is to have, over the field where it is chosen; and the type that one has, first in the panel beside its pages.
documents-type = Tipo di documento
# Under it, where the type has levels: a row for each depth of headings in the file, 1 the outermost, before what those headings become, Chapter.
documents-heading-depth = Titolo { $depth }

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

documents-numbers = Lascia fuori i numeri ({ $count })
# In place of the name that is left, where the name was nothing but its number: “Chapter 4 → no name”.
documents-numbers-no-name = nessun nome

## What the file holds, under the number of each.

documents-parts = { $count ->
    [one] Parte
    [many] Parti
   *[other] Parti
}
documents-words = { $count ->
    [one] Parola
    [many] Parole
   *[other] Parole
}
documents-notes = { $count ->
    [one] Nota
    [many] Note
   *[other] Note
}
documents-figures = { $count ->
    [one] Immagine
    [many] Immagini
   *[other] Immagini
}
documents-tables = { $count ->
    [one] Tabella
    [many] Tabelle
   *[other] Tabelle
}
documents-equations = { $count ->
    [one] Equazione
    [many] Equazioni
   *[other] Equazioni
}

## How often the file cites works of the library, and works the library does not have.

documents-cited-in-library = Le opere tra i tuoi riferimenti sono citate { $cited ->
        [1] una volta
        [2] due volte
       *[other] { $cited } volte
    }.
documents-cited-not-in-library = Le opere che non sono tra i tuoi riferimenti sono citate { $missing ->
        [1] una volta
        [2] due volte
       *[other] { $missing } volte
    }.
documents-cited-both = Le opere tra i tuoi riferimenti sono citate { $cited ->
        [1] una volta
        [2] due volte
       *[other] { $cited } volte
    }, quelle che non vi sono { $missing ->
        [1] una volta
        [2] due volte
       *[other] { $missing } volte
    }.

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
    [one] È stata trovata una citazione.
    [many] Sono state trovate { $count } citazioni.
   *[other] Sono state trovate { $count } citazioni.
}
documents-found-made = { $count ->
    [one] È stata trovata una citazione, fatta da un gestore di riferimenti.
    [many] Sono state trovate { $count } citazioni, tutte fatte da un gestore di riferimenti.
   *[other] Sono state trovate { $count } citazioni, tutte fatte da un gestore di riferimenti.
}
documents-found-some-made = Sono state trovate { $count } citazioni, { $made } delle quali fatte da un gestore di riferimenti.
documents-at-once = Converti le citazioni di Zotero per le opere tra i tuoi riferimenti
documents-go-through-element = Passa in rassegna le citazioni quando il file è stato portato dentro
documents-go-through-project = Passa in rassegna le citazioni quando il documento è stato creato

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Osservazioni
documents-making = Importazione del file…
documents-make-element = Importa
documents-make-project = Crea il documento
documents-failed = Il file non si è potuto portare dentro.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = Da { $name }
