# The library: the references, the form they are written in, and what
# brings them in, in English. The fields and types of the form are in
# fields.ftl. See locales/README.md.

## The form of a reference.

library-form-often-used = Mykje brukte
library-form-add-field = Legg til felt
library-form-citation-key = Referansenøkkel
# In the empty field of the citation key: what it is given if nothing is written.
library-form-key-made = blir laga av forfattar og år
library-form-date-problem = Skriv ein dato som 1979, 1979-05 eller 1979-05-12, og eit tidsrom som 1979/1985.
library-form-remove-field = Fjern { $field }
# A button at a title: it is written in small letters but for its first word.
library-form-sentence = Skriv som setning

## The people of a reference, with the name of their field: “Author: family name”.

library-names-kept-whole = Eitt felt
library-names-prefix-suffix = Forledd og etterledd
library-names-move-up = Flytt opp
library-names-move-down = Flytt ned
library-names-more = Meir
library-names-name = Namn
library-names-name-of = { $role }: namn
library-names-family = Etternamn
library-names-family-of = { $role }: etternamn
library-names-given = Førenamn
library-names-given-of = { $role }: førenamn
library-names-prefix = Forledd
library-names-prefix-of = { $role }: forledd
library-names-suffix = Etterledd
library-names-suffix-of = { $role }: etterledd
# The button under a field of names. Its own words, not the field's label
# put in small letters, which is wrong in a language that writes nouns with
# a capital.
library-names-add = Legg til eit namn
library-names-add-of = { $role }: legg til eit namn

## Words for references, wherever they are shown.

library-untitled = Utan tittel
library-no-author = Ingen forfattar
library-no-title = Ingen tittel
library-in-library = Blant referansane dine

## Why a reference is taken for another: “the same DOI and the same file”.

library-reason-doi = same DOI
library-reason-isbn = same ISBN
library-reason-identical = identiske opplysningar
# How far the title, the author and the year agree: the same, like (titles
# that differ in a few letters or a subtitle, an author in common, years a
# year apart), or none (one of them says nothing of it).
library-reason-alike = { $title ->
    [same] { $author ->
        [same] { $year ->
            [same] same tittel, forfattar og år
            [like] same tittel og forfattar, eitt år frå kvarandre
           *[none] same tittel og forfattar, år berre på den eine
        }
        [like] { $year ->
            [same] same tittel og år, og ein felles forfattar
            [like] same tittel, ein felles forfattar, eitt år frå kvarandre
           *[none] same tittel, ein felles forfattar, år berre på den eine
        }
       *[none] { $year ->
            [same] same tittel og år, forfattar berre på den eine
            [like] same tittel, eitt år frå kvarandre, forfattar berre på den eine
           *[none] same tittel, forfattar og år berre på den eine
        }
    }
   *[like] { $author ->
        [same] { $year ->
            [same] same forfattar og år, og ein liknande tittel
            [like] same forfattar, ein liknande tittel, eitt år frå kvarandre
           *[none] same forfattar, ein liknande tittel, år berre på den eine
        }
        [like] { $year ->
            [same] same år, ein liknande tittel, ein felles forfattar
            [like] ein liknande tittel, ein felles forfattar, eitt år frå kvarandre
           *[none] ein liknande tittel, ein felles forfattar, år berre på den eine
        }
       *[none] { $year ->
            [same] same år, ein liknande tittel, forfattar berre på den eine
            [like] ein liknande tittel, eitt år frå kvarandre, forfattar berre på den eine
           *[none] ein liknande tittel, forfattar og år berre på den eine
        }
    }
}
library-reason-file = same fil
library-reason-name = namnet stemmer
library-reason-first-page = første sida stemmer
library-reason-folder = namnet på mappa stemmer
library-reason-searched = frå tenestene, etter tittelen
library-reason-words = frå orda det vart søkt etter
# Several reasons: those before the last, set apart by commas, and the last.
library-reasons = { $others } og { $last }

## The size of a file.

library-size-bytes = { $size } B
library-size-kilobytes = { $size } kB
library-size-megabytes = { $size } MB

## What may be in the library already, while a reference is written.

library-duplicate-certain = Du har allereie denne referansen.
library-duplicate-probable = Du har kanskje allereie denne referansen.
library-duplicate-use = Bruk denne

## Duplicates in the library.

library-duplicates-title = Duplikat
library-duplicates-count = { $count ->
    [one] { $count } referanse ser ut til å finnast meir enn éin gong
   *[other] { $count } referansar ser ut til å finnast meir enn éin gong
}
library-duplicates-none = Ingen duplikat
    .text = Ingen referanse ser ut til å finnast meir enn éin gong.
library-duplicates-no-more = Ingen fleire duplikat
    .text = Kjeldetilvisingar til referansane som vart slegne saman med andre, viser no til dei som vart verande.
library-duplicates-how = Når referansar blir slegne saman, får den du vel å ha, det den manglar, frå dei andre, og held på sitt eige der dei er ulike. Filene og samlingane blir òg slegne saman, og det som viser til dei andre, viser til den som blir verande.
library-duplicates-same = Same verk
library-duplicates-probably-same = Truleg same verk
library-duplicates-keep-which = Den som skal bli verande
library-duplicates-kept = Blir verande
library-duplicates-different = Ikkje duplikat
library-duplicates-merge = Slå saman
library-duplicates-merging = Slår saman …
library-duplicates-failed = Det gjekk ikkje å leite etter duplikat blant referansane
library-duplicates-merge-failed = Dei kunne ikkje slåast saman

## Importing references: what a file holds, against what the library has.

library-import = Importer
library-import-title = Importer referansar
# What is imported, and from where: a file, Zotero.
library-import-subtitle = { $count ->
    [one] { $count } referanse i { $source }
   *[other] { $count } referansar i { $source }
}
library-import-review = { $count ->
    [one] { $count } referanse som du kanskje allereie har
   *[other] { $count } referansar som du kanskje allereie har
}
library-import-new = { $count ->
    [one] { $count } ny referanse
   *[other] { $count } nye referansar
}
library-import-complete = { $count ->
    [one] { $count } referanse som du allereie har, får fleire opplysningar
   *[other] { $count } referansar som du allereie har, får fleire opplysningar
}
library-import-known = { $count ->
    [one] { $count } referanse som du allereie har
   *[other] { $count } referansar som du allereie har
}
library-import-repeated = { $count ->
    [one] { $count } referanse som blir gjenteken i importen
   *[other] { $count } referansar som blir gjentekne i importen
}
# The fields a reference of the library would be given: “Would gain: Publisher, Place”.
library-import-would-gain = Vil få: { $fields }
library-import-gains-file = Fil
library-import-gains-zotero = Zotero-nøkkel
library-import-what-to-do = Kva som skal gjerast
library-import-merge = Same verk: fullfør det eg har
library-import-skip = Same verk: la mitt vere som det er
library-import-add = Eit anna verk: legg det til
# One answer for every candidate in the same case: “For all 16 that are the same: …”.
library-import-all-certain = For alle { $count } som er dei same:
library-import-all-probable = For alle { $count } som truleg er dei same:
library-import-all-merge = Fullfør dei eg har
library-import-all-skip = La mine vere som dei er
library-import-all-add = Legg dei til likevel
library-import-more = … og { $count } til.
library-import-unread = { $count ->
    [one] { $count } del av fila kunne ikkje lesast
   *[other] { $count } delar av fila kunne ikkje lesast
}
library-import-importing = Importerer …
# How many are to be added, completed and left out: “3 to add, 1 to complete, 2 left out”.
library-import-counts = { $add } å leggje til{ $merge ->
        [0] {""}
       *[other] , { $merge } å fullføre
    }{ $skip ->
        [0] {""}
       *[other] , { $skip } hoppa over
    }
library-import-failed = Importen mislukkast.

## The library: the list of references, and what can be done with them.

library-references = Referansar
library-unread = Referansane kunne ikkje lesast
library-all-references = Alle referansar
library-count = { $count ->
    [one] { $count } referanse
   *[other] { $count } referansar
}
library-selected = { $count ->
    [one] { $count } referanse vald
   *[other] { $count } referansar valde
}
library-selected-of = { $count ->
    [one] { $selected } av { $count } referanse vald
   *[other] { $selected } av { $count } referansar valde
}
library-new-reference = Ny referanse
library-search = Søk
library-search-in = Søk i { $name }
library-search-clear = Tøm søket
library-sort = Sorter
library-sort-author = Etter forfattar
library-sort-year = Etter år
library-sort-title = Etter tittel
library-sort-added = Etter dato lagd til
library-sort-modified = Etter dato endra
# Which way the references are sorted, under what they are sorted by: the words fit what that is.
library-sort-a-z = A til Å
library-sort-z-a = Å til A
library-sort-newest = Nyaste først
library-sort-oldest = Eldste først

## The filters, beside the search: what kind of publication, who published it, and when.

library-filters = Filtrer
library-filters-on = { $count ->
    [one] Filter: { $count } på
   *[other] Filter: { $count } på
}
library-filter-kind = Type
library-filter-publisher = Utgjevar
library-filter-publisher-hint = Ein del av namnet
library-filter-any-publisher = Alle utgjevarar
library-filter-year = År
library-filter-from = Frå
library-filter-to = Til
library-filter-clear = Fjern filtera
library-filter-nothing-here = Ingenting å filtrere her.
# When the filters let nothing through.
library-nothing-passes = Ingen referanse i oversikta slepp gjennom filtera.
library-import-export = Importer og eksporter
library-paste = Lim inn referansar …
library-add-pdfs = Legg til PDF-filer …
library-import-zotero = Importer frå Zotero …
library-find-duplicates = Finn duplikat …
library-map-library = Alle referansane som element …
library-map-collection = «{ $name }» som element …
library-export-library = Eksporter alle referansane …
library-export-collection = Eksporter «{ $name }» …
library-export-one = Eksporter …
library-export-many = { $count ->
    [one] Eksporter { $count } referanse …
   *[other] Eksporter { $count } referansar …
}
library-export-title = Eksporter referansar
# What a file of exported references is called, before it is given a name.
library-export-file-references = referansar
library-export-file-library = referansar
library-exported = { $count ->
    [one] { $count } referanse eksportert
   *[other] { $count } referansar eksporterte
}
library-export-failed = Eksporten mislukkast
library-empty = Ingen referansar enno
    .text = Referansar du legg til her, kan brukast i alle dokumenta dine. Byrj med éin, eller hent inn dei du alt har.
library-collection-empty = Ingenting i denne samlinga enno
    .text = Dra referansar hit, eller legg til ein ny.
library-nothing-found = Ingenting funne
    .text = Ingen referanse har alle desse orda.
library-open-file = Opne fila
library-file-open-failed = Fila kunne ikkje opnast
library-add-to-collection = Legg til i samling
library-remove-from = Fjern frå «{ $name }»
# Copying references as the usual reference style writes them in a bibliography.
library-copy = Kopier
library-copy-key = Kopier referansenøkkelen
library-copied-key = Kopierte «{ $key }»
library-copy-biblatex = Kopier som BibLaTeX
library-copied = Kopiert
library-copy-failed = Ingenting vart kopiert
# Said under "Nothing was copied": the reference style made nothing of what was to be copied.
library-copy-nothing-written = Referansestilen skreiv ingenting.
library-delete-one-title = Slette «{ $name }»?
library-delete-many-title = { $count ->
    [one] Slette { $count } referanse?
   *[other] Slette { $count } referansar?
}
# $projects is the number of documents that cite what is deleted, which keep copies of their own.
library-delete-one-message = Referansen blir sletta, og går ut av alle samlingar.{ $projects ->
    [0] {""}
    [one] {" "}Den er sitert i eit dokument, som har ein kopi av den.
   *[other] {" "}Den er sitert i { $projects } dokument, som har ein kopi av den.
}
library-delete-many-message = Referansane blir sletta, og går ut av alle samlingar.{ $projects ->
    [0] {""}
    [one] {" "}Eit dokument som siterer nokre av dei, har ein kopi av desse.
   *[other] {" "}{ $projects } dokument som siterer nokre av dei, har ein kopi av desse.
}
# Said after the message above, where what is deleted has files.
library-delete-files = { $files ->
    [one] Éi fil høyrer til det som blir sletta. Den blir verande blant filene dine, med mindre du slettar den òg.
   *[other] { $files } filer høyrer til det som blir sletta. Dei blir verande blant filene dine, med mindre du slettar dei òg.
} Ei fil som ein annan referanse har, blir verande likevel.
library-delete-keep-files = Slett, men la filene stå
library-delete-failed = Referansane kunne ikkje slettast
library-not-done = Det lét seg ikkje gjere

## Collections.

library-collections = Samlingar
# The documents that cite a work, in its pane.
library-cited-in = Sitert i
library-not-cited = Ikkje sitert i noko dokument.
library-cited-reading = Les dokumenta …
library-collections-hint = Ei samling held referansar til eit emne eller eit arbeid. Ein referanse kan vere med i så mange samlingar du vil.
library-collection-new = Ny samling
library-collection-new-inside = Ny samling inni
library-collection-new-under = Ny samling i «{ $name }»
library-collection-move-to = Flytt til
library-collection-name = Namn på samlinga
library-collection-name-failed = Samlinga kunne ikkje få namn
library-collection-expand = Brett ut
library-collection-collapse = Brett saman
library-collection-to-top = Flytt til øvste nivå
library-collection-move-failed = Samlinga kunne ikkje flyttast
library-collection-added = { $count ->
    [one] { $count } referanse lagd til i «{ $name }»
   *[other] { $count } referansar lagde til i «{ $name }»
}
library-collection-already = Allereie i «{ $name }»
library-collection-delete = Slett samlinga
library-collection-delete-title = Slette samlinga «{ $name }»?
# The number is that of the collections inside the one that is deleted.
library-collection-delete-message = { $inside ->
    [0] Sjølve referansane blir verande.
   *[other] Samlingane inni den blir òg sletta. Sjølve referansane blir verande.
}
library-collection-delete-failed = Samlinga kunne ikkje slettast
library-collection-count = { $count ->
    [one] { $count } samling
   *[other] { $count } samlingar
}

## The library, or a collection, as elements: a tree of elements at the top of a document, new or chosen.

library-map-title-library = Alle referansane som element
library-map-title-collection = Ei samling som element
# The name a document made of the whole library is given.
library-map-library-name = Referansar
library-map-name = Namn
library-map-name-hint = Namnet på det øvste elementet, og på eit nytt dokument som blir laga for det.
library-map-into = Inn i dokumentet
library-map-new-project = Eit nytt dokument, kalla opp etter det
library-map-what-library = Samlingane blir element, ordna slik dei er, og kvar referanse eit element under samlinga si, med ei kjeldetilvising til den som tekst. Referansar som ikkje er i noka samling, står øvst.
library-map-what-collection = Samlingane i den blir element, ordna slik dei er, og kvar referanse eit element under samlinga si, med ei kjeldetilvising til den som tekst.
# What they are made of, under the number of them.
library-map-collections = { $count ->
    [one] Samling
   *[other] Samlingar
}
library-map-references = { $count ->
    [one] Referanse
   *[other] Referansar
}
library-map-nothing = Det er ingen referansar å lage element av.
library-map-make = Lag elementa
library-map-making = Lagar elementa …
library-map-failed = Elementa kunne ikkje lagast.

## Bringing references in, from anywhere in the application.

library-files = { $count ->
    [one] { $count } fil
   *[other] { $count } filer
}
library-open-failed = Referansen kunne ikkje opnast
library-known = { $count ->
    [one] Du har den allereie
   *[other] Du har dei allereie
}
library-nothing-to-import = Ingenting å importere
library-none-found = Ingen referansar vart funne.
library-import-kinds = Referansar blir lesne frå .bib-filer og laga av PDF-filer.
library-filter-bib = BibLaTeX og BibTeX
library-filter-all = Alle filer
library-files-read-failed = { $count ->
    [one] Fila kunne ikkje lesast
   *[other] Filene kunne ikkje lesast
}
library-text-read-failed = Teksten kunne ikkje lesast
library-add-pdfs-title = Legg til PDF-filer
library-pdfs-working = { $count ->
    [one] Finn ut kva fila er …
   *[other] Finn ut kva { $count } filer er …
}
# While PDF files are found out about, one after another.
library-pdfs-progress = { $done } av { $count }: { $name }
library-stop = Stopp
# What came of an import, as a list: “3 references added, 1 completed, 2 files stored”.
library-imported-added = { $count ->
    [one] { $count } referanse lagd til
   *[other] { $count } referansar lagde til
}
library-imported-completed = { $count } fekk fleire opplysningar
library-imported-skipped = { $count } du hadde allereie
library-imported-files = { $count ->
    [one] { $count } fil lagra
   *[other] { $count } filer lagra
}
library-imported-nothing = Ingenting vart endra
library-paste-title = Lim inn referansar
library-paste-subtitle = BibLaTeX eller BibTeX, så mange oppføringar du vil
library-paste-continue = Hald fram
library-source-label = BibLaTeX-kode

## Importing from Zotero.

library-zotero-title = Importer frå Zotero
# The file is the database of Zotero, zotero.sqlite, shown as code.
library-zotero-not-found = Fann ikkje Zotero på denne datamaskina der programmet vanlegvis har dataa sine. Ligg dei ein annan stad, så vis kvar: mappa med { $file }.
library-zotero-lead = Det som blir importert, blir kopiert hit, med filene sine. Zotero blir berre lese, og ingenting der blir endra; programmet kan gjerne vere i gang imens.
library-zotero-look = Leit etter Zotero på denne datamaskina
library-zotero-choose = Datamappa til Zotero
library-zotero-none-there = Fann ikkje Zotero der.
library-zotero-unread = Zotero kunne ikkje lesast.
# Looking in the places where Zotero usually keeps its data failed; the reason is shown under it.
library-zotero-find-failed = Det gjekk ikkje å gå gjennom stadene der Zotero vanlegvis har dataa sine. Veit du kvar dei er, så vis kvar.
library-zotero-collections-unread = Samlingane kunne ikkje lesast, så alt blir importert: { $reason }
library-zotero-library = Bibliotek
# A library of Zotero, with the number of its references.
library-zotero-library-option = { $name } ({ $count })
library-zotero-my-library = Mitt bibliotek
library-zotero-what = Kva som skal importerast
library-zotero-everything = Alt
library-zotero-with-files = Med filene som er vedlagde
library-zotero-with-notes = Med notata, som annotasjonar
library-zotero-elsewhere = Ein annan stad …
library-zotero-show-where = Vis kvar …
library-zotero-reading = Les …
library-zotero-read = { $count ->
    [0] Les
    [one] Les { $count } referanse
   *[other] Les { $count } referansar
}

## Writing a reference.

library-dialog-edit = Rediger referanse
library-dialog-add = Legg til referanse
library-dialog-back = Tilbake til skjemaet
library-dialog-open-failed = Referansen kunne ikkje opnast.
library-dialog-save-failed = Referansen kunne ikkje lagrast.
# The entry as BibLaTeX, as against the form.
library-source = Kjeldekode
library-source-unread = Kjeldekoden kunne ikkje lesast.

## A reference, beside the list.

library-pane-label = Referanse
library-pane-more = Meir
library-pane-saved = Lagra
library-pane-editing = Redigerer …
library-pane-not-saved = Ikkje lagra
library-pane-unread = Referansen kunne ikkje lesast.
library-pane-save-failed = Endringane kunne ikkje lagrast.
library-pane-files = Filer
library-pane-attach = Legg ved
library-pane-attach-title = Legg ved filer
library-pane-attach-failed = Fila kunne ikkje leggjast ved
library-pane-attach-many-title = Leggje ved { $count } filer til «{ $title }»?
library-pane-attach-many-message = Kvar av dei blir ei fil til denne referansen. For å gi mange filer kvar til sin eigen referanse, gå gjennom dei blant filene.
library-pane-attach-many = Legg ved { $count } filer
library-pane-add-files = Legg til frå Filer …
library-pane-add-files-title = Legg til filer til «{ $title }»
library-pane-unassign-all = Fjern alle { $count } frå denne referansen
library-pane-unassign-all-title = Fjerne alle { $count } filene frå «{ $title }»?
library-pane-unassign-all-message = Dei blir verande blant filene dine, der du kan finne dei og gi dei til andre referansar. Dei blir berre sletta derifrå.
library-pane-unassign-all-confirm = Fjern { $count } filer
# Of a file that is attached, and not where it should be.
library-pane-missing = manglar
library-pane-no-files = Ingen filer. Legg ved ein PDF, eller slepp ein her.
library-pane-detach-failed = Fila kunne ikkje fjernast
library-pane-unassign = Fjern frå denne referansen
library-pane-unassign-title = Fjerne «{ $name }» frå denne referansen?
library-pane-unassign-message = Den blir verande blant filene dine, der du kan finne den og gi den til ein annan referanse. Den blir berre sletta derifrå.
library-pane-leave-collection = Fjern frå { $name }
library-pane-duplicate = Dupliser
library-pane-edit-source = Rediger kjeldekoden …
library-pane-source-subtitle = BibLaTeX
library-pane-source-failed = Kjeldekoden kunne ikkje visast
library-pane-added = Lagd til { $date }
library-pane-added-changed = Lagd til { $added } · endra { $changed }

## Looking up a reference.

library-lookup-placeholder = Slå den opp: ein DOI, eit ISBN eller ord frå tittelen og forfattaren
library-lookup-label = Slå opp ein referanse
library-lookup-failed = Ingenting kunne slåast opp.
# Where the reference came from: a service such as Crossref.
library-lookup-filled = Fylt ut frå { $source }.
library-lookup-filled-empty = Berre felta som framleis var tomme, vart fylte ut frå { $source }, sidan du hadde skrive i dei andre i mellomtida.
library-lookup-fill-all = Fyll ut alt det har
library-lookup-others = { $count ->
    [one] { $count } annan post
   *[other] { $count } andre postar
}
library-lookup-scope = Type
library-lookup-any = Alt
library-lookup-books = Bøker
library-lookup-articles = Artiklar
library-lookup-none = Ingenting vart funne. Færre ord kan finne meir: etternamnet til forfattaren og eit ord eller to frå tittelen.
# What was asked for: a DOI, an ISBN, a number of arXiv or of PubMed.
library-lookup-unknown = Ingenting er kjent om { $kind ->
        [doi] denne DOI-en
        [isbn] dette ISBN-et
        [arxiv] dette arXiv-nummeret
       *[pmid] dette PubMed-nummeret
    } der det vart spurt. Referansen kan skrivast inn for hand nedanfor.

## What the writer writes about a work.

library-notes = Notat
library-notes-yours = Notata dine
library-notes-on-work = Notata dine om dette verket
library-notes-read = Les notata dine
library-notes-write = Skriv eit notat
library-notes-write-on-work = Skriv eit notat om dette verket
library-notes-not-in-library = Ein referanse du ikkje har
library-notes-this-project = I dette dokumentet
library-notes-all-projects = I alle dokument
library-notes-keep-for-all = Bruk det i alle dokument
library-notes-write-for-all = Skriv for alle dokument
library-notes-carried = Referansen følgde med dokumentet og er ikkje blant dine. Det som blir skrive her, følgjer med til alle som har dokumentet.
library-notes-kept = Blir lagra med referansen. Det følgjer med eit dokument som viser til verket.
library-notes-unread = Notata dine kunne ikkje lesast
library-notes-unsaved = Notatet ditt kunne ikkje lagrast

## The switch at the head of the library: its references, Snippets, which stands in the library's place too, and its files.

## The columns of the library, which can be dragged wider or narrower.

library-resize-detail = Endre storleik på ruta

## Fewer words, stage 2 (agent "chrome")

# Importing a file of references: .bib, BibLaTeX or BibTeX.
library-import-bibtex = Importer Bib(La)TeX …

# The files of a reference in its pane (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
