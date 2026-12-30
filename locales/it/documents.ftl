# Files that are brought in, each to become a tree of elements under
# the element in view (ADR 0012, 0037), in English. See locales/README.md.

documents-choose = Un documento da portare dentro
documents-filter = Documenti
documents-filter-all = Tutti i file
documents-title-element = Un documento nell'elemento in vista
documents-title-project = Un progetto da un documento
documents-reading = Lettura di { $file }…
documents-no-pandoc = I documenti di questo tipo sono letti da Pandoc, che non è installato o non si trova. Dove si trova si può dire nelle impostazioni.
documents-unread = Il file non si è potuto leggere.
documents-title = Titolo
# What a document made of a file is called when the file has no title.
documents-untitled = Senza titolo

## The numbers written into its names, “3. The sea”, “Chapter 4: Spring”, and before its captions, “Figure 1:”: one check, off until it is checked, with a few of them under it, as they are written and as they will be. $count: how many names and captions have one.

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
    [one] Figura
    [many] Figure
   *[other] Figure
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

documents-cited-in-library = Le opere della tua biblioteca sono citate { $cited ->
        [1] una volta
        [2] due volte
       *[other] { $cited } volte
    }.
documents-cited-not-in-library = Le opere che non sono nella tua biblioteca sono citate { $missing ->
        [1] una volta
        [2] due volte
       *[other] { $missing } volte
    }.
documents-cited-both = Le opere della tua biblioteca sono citate { $cited ->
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
    [one] È stata trovata una citazione, fatta da un programma che tiene i riferimenti.
    [many] Sono state trovate { $count } citazioni, tutte fatte da un programma che tiene i riferimenti.
   *[other] Sono state trovate { $count } citazioni, tutte fatte da un programma che tiene i riferimenti.
}
documents-found-some-made = Sono state trovate { $count } citazioni, { $made } delle quali fatte da un programma che tiene i riferimenti.
documents-at-once = Fai subito citazioni di quelle fatte da Zotero per opere che la tua biblioteca ha
documents-go-through-element = Passa in rassegna le citazioni quando il documento è portato dentro
documents-go-through-project = Passa in rassegna le citazioni quando il progetto è fatto

## Making the elements.

# Over what the one who brings the file in should know of it.
documents-to-know = Da sapere
documents-making = Si porta dentro il documento…
documents-make-element = Portalo dentro
documents-make-project = Fai il progetto
documents-failed = Il documento non si è potuto portare dentro.

## What an element inherits as a document

# Under a setting an element does not make, which it takes from the element named, over it.
documents-inherited-from = Da { $name }
