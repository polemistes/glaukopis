# The library: the references, the form they are written in, and what
# brings them in, in English. The fields and types of the form are in
# fields.ftl. See locales/README.md.

## The form of a reference.

library-form-often-used = Mye brukt
library-form-add-field = Legg til felt
library-form-citation-key = Referansenøkkel
# In the empty field of the citation key: what it is given if nothing is written.
library-form-key-made = lages av forfatter og år
library-form-date-problem = Skriv en dato som 1979, 1979-05 eller 1979-05-12, og et tidsrom som 1979/1985.
library-form-remove-field = Fjern { $field }
# A button at a title: it is written in small letters but for its first word.
library-form-sentence = Skriv som setning

## The people of a reference, with the name of their field: “Author: family name”.

library-names-kept-whole = Ett felt
library-names-prefix-suffix = Forledd og etterledd
library-names-move-up = Flytt opp
library-names-move-down = Flytt ned
library-names-more = Mer
library-names-name = Navn
library-names-name-of = { $role }: navn
library-names-family = Etternavn
library-names-family-of = { $role }: etternavn
library-names-given = Fornavn
library-names-given-of = { $role }: fornavn
library-names-prefix = Forledd
library-names-prefix-of = { $role }: forledd
library-names-suffix = Etterledd
library-names-suffix-of = { $role }: etterledd
# The button under a field of names. Its own words, not the field's label
# put in small letters, which is wrong in a language that writes nouns with
# a capital.
library-names-add = Legg til et navn
library-names-add-of = { $role }: legg til et navn

## Words for references, wherever they are shown.

library-untitled = Uten tittel
library-no-author = Ingen forfatter
library-no-title = Ingen tittel
library-in-library = Blant referansene dine

## Why a reference is taken for another: “the same DOI and the same file”.

library-reason-doi = samme DOI
library-reason-isbn = samme ISBN
library-reason-identical = identiske opplysninger
# How far the title, the author and the year agree: the same, like (titles
# that differ in a few letters or a subtitle, an author in common, years a
# year apart), or none (one of them says nothing of it).
library-reason-alike = { $title ->
    [same] { $author ->
        [same] { $year ->
            [same] samme tittel, forfatter og år
            [like] samme tittel og forfatter, ett år fra hverandre
           *[none] samme tittel og forfatter, år bare på den ene
        }
        [like] { $year ->
            [same] samme tittel og år, og en felles forfatter
            [like] samme tittel, en felles forfatter, ett år fra hverandre
           *[none] samme tittel, en felles forfatter, år bare på den ene
        }
       *[none] { $year ->
            [same] samme tittel og år, forfatter bare på den ene
            [like] samme tittel, ett år fra hverandre, forfatter bare på den ene
           *[none] samme tittel, forfatter og år bare på den ene
        }
    }
   *[like] { $author ->
        [same] { $year ->
            [same] samme forfatter og år, og en tittel som ligner
            [like] samme forfatter, en tittel som ligner, ett år fra hverandre
           *[none] samme forfatter, en tittel som ligner, år bare på den ene
        }
        [like] { $year ->
            [same] samme år, en tittel som ligner, en felles forfatter
            [like] en tittel som ligner, en felles forfatter, ett år fra hverandre
           *[none] en tittel som ligner, en felles forfatter, år bare på den ene
        }
       *[none] { $year ->
            [same] samme år, en tittel som ligner, forfatter bare på den ene
            [like] en tittel som ligner, ett år fra hverandre, forfatter bare på den ene
           *[none] en tittel som ligner, forfatter og år bare på den ene
        }
    }
}
library-reason-file = samme fil
library-reason-name = navnet stemmer
library-reason-first-page = første side stemmer
library-reason-folder = mappens navn stemmer
library-reason-searched = fra tjenestene, etter tittelen
library-reason-words = fra ordene det ble søkt etter
# Several reasons: those before the last, set apart by commas, and the last.
library-reasons = { $others } og { $last }

## The size of a file.

library-size-bytes = { $size } B
library-size-kilobytes = { $size } kB
library-size-megabytes = { $size } MB

## What may be in the library already, while a reference is written.

library-duplicate-certain = Du har allerede denne referansen.
library-duplicate-probable = Du har kanskje allerede denne referansen.
library-duplicate-use = Bruk denne

## Duplicates in the library.

library-duplicates-title = Duplikater
library-duplicates-count = { $count ->
    [one] { $count } referanse ser ut til å finnes mer enn én gang
   *[other] { $count } referanser ser ut til å finnes mer enn én gang
}
library-duplicates-none = Ingen duplikater
    .text = Ingen referanse ser ut til å finnes mer enn én gang.
library-duplicates-no-more = Ingen flere duplikater
    .text = Kildehenvisninger til referansene som ble slått sammen, viser nå til dem som ble beholdt.
library-duplicates-how = Når referanser slås sammen, får den du beholder, det den mangler, fra de andre, og beholder sitt eget der de er ulike. Filene og samlingene slås også sammen, og det som viser til de andre, viser til den som beholdes.
library-duplicates-same = Samme verk
library-duplicates-probably-same = Trolig samme verk
library-duplicates-keep-which = Den som skal beholdes
library-duplicates-kept = Beholdes
library-duplicates-different = Ikke duplikater
library-duplicates-merge = Slå sammen
library-duplicates-merging = Slår sammen …
library-duplicates-failed = Det gikk ikke å lete etter duplikater blant referansene
library-duplicates-merge-failed = De kunne ikke slås sammen

## Importing references: what a file holds, against what the library has.

library-import = Importer
library-import-title = Importer referanser
# What is imported, and from where: a file, Zotero.
library-import-subtitle = { $count ->
    [one] { $count } referanse i { $source }
   *[other] { $count } referanser i { $source }
}
library-import-review = { $count ->
    [one] { $count } referanse som du kanskje allerede har
   *[other] { $count } referanser som du kanskje allerede har
}
library-import-new = { $count ->
    [one] { $count } ny referanse
   *[other] { $count } nye referanser
}
library-import-complete = { $count ->
    [one] { $count } referanse som du allerede har, får flere opplysninger
   *[other] { $count } referanser som du allerede har, får flere opplysninger
}
library-import-known = { $count ->
    [one] { $count } referanse som du allerede har
   *[other] { $count } referanser som du allerede har
}
library-import-repeated = { $count ->
    [one] { $count } referanse som gjentas i importen
   *[other] { $count } referanser som gjentas i importen
}
# The fields a reference of the library would be given: “Would gain: Publisher, Place”.
library-import-would-gain = Vil få: { $fields }
library-import-gains-file = Fil
library-import-gains-zotero = Zotero-nøkkel
library-import-what-to-do = Hva som skal gjøres
library-import-merge = Samme verk: fullfør det jeg har
library-import-skip = Samme verk: la mitt være som det er
library-import-add = Et annet verk: legg det til
# One answer for every candidate in the same case: “For all 16 that are the same: …”.
library-import-all-certain = For alle { $count } som er de samme:
library-import-all-probable = For alle { $count } som trolig er de samme:
library-import-all-merge = Fullfør dem jeg har
library-import-all-skip = La mine være som de er
library-import-all-add = Legg dem til likevel
library-import-more = … og { $count } til.
library-import-unread = { $count ->
    [one] { $count } del av filen kunne ikke leses
   *[other] { $count } deler av filen kunne ikke leses
}
library-import-importing = Importerer …
# How many are to be added, completed and left out: “3 to add, 1 to complete, 2 left out”.
library-import-counts = { $add } legges til{ $merge ->
        [0] {""}
       *[other] , { $merge } fullføres
    }{ $skip ->
        [0] {""}
       *[other] , { $skip } utelates
    }
library-import-failed = Importen mislyktes.

## The library: the list of references, and what can be done with them.

library-references = Referanser
library-unread = Referansene kunne ikke leses
library-all-references = Alle referanser
library-count = { $count ->
    [one] { $count } referanse
   *[other] { $count } referanser
}
library-selected = { $count ->
    [one] { $count } referanse valgt
   *[other] { $count } referanser valgt
}
library-selected-of = { $count ->
    [one] { $selected } av { $count } referanse valgt
   *[other] { $selected } av { $count } referanser valgt
}
library-new-reference = Ny referanse
library-search = Søk
library-search-in = Søk i { $name }
library-search-clear = Tøm søket
library-sort = Sorter
library-sort-author = Etter forfatter
library-sort-year = Etter år
library-sort-title = Etter tittel
library-sort-added = Etter dato lagt til
library-sort-modified = Etter dato endret
# Which way the references are sorted, under what they are sorted by: the words fit what that is.
library-sort-a-z = A til Å
library-sort-z-a = Å til A
library-sort-newest = Nyeste først
library-sort-oldest = Eldste først

## The filters, beside the search: what kind of publication, who published it, and when.

library-filters = Filtrer
library-filters-on = { $count ->
    [one] Filter: { $count } på
   *[other] Filter: { $count } på
}
library-filter-kind = Type
library-filter-publisher = Utgiver
library-filter-publisher-hint = En del av navnet
library-filter-any-publisher = Alle utgivere
library-filter-year = År
library-filter-from = Fra
library-filter-to = Til
library-filter-clear = Fjern filtrene
library-filter-nothing-here = Ingenting å filtrere her.
# When the filters let nothing through.
library-nothing-passes = Ingen referanse i oversikten slipper gjennom filtrene.
library-import-export = Importer og eksporter
library-paste = Lim inn referanser …
library-add-pdfs = Legg til PDF-filer …
library-import-zotero = Importer fra Zotero …
library-find-duplicates = Finn duplikater …
library-map-library = Alle referansene som elementer …
library-map-collection = «{ $name }» som elementer …
library-export-library = Eksporter alle referansene …
library-export-collection = Eksporter «{ $name }» …
library-export-one = Eksporter …
library-export-many = { $count ->
    [one] Eksporter { $count } referanse …
   *[other] Eksporter { $count } referanser …
}
library-export-title = Eksporter referanser
# What a file of exported references is called, before it is given a name.
library-export-file-references = referanser
library-export-file-library = referanser
library-exported = { $count ->
    [one] { $count } referanse eksportert
   *[other] { $count } referanser eksportert
}
library-export-failed = Eksporten mislyktes
library-empty = Ingen referanser ennå
    .text = Referanser du legger til her, kan brukes i alle dokumentene dine. Begynn med én, eller hent inn dem du allerede har.
library-collection-empty = Ingenting i denne samlingen ennå
    .text = Dra referanser hit, eller legg til en ny.
library-nothing-found = Ingenting funnet
    .text = Ingen referanse har alle disse ordene.
library-open-file = Åpne filen
library-file-open-failed = Filen kunne ikke åpnes
library-add-to-collection = Legg til i samling
library-remove-from = Fjern fra «{ $name }»
# Copying references as the usual reference style writes them in a bibliography.
library-copy = Kopier
library-copy-key = Kopier referansenøkkelen
library-copied-key = Kopierte «{ $key }»
library-copy-biblatex = Kopier som BibLaTeX
library-copied = Kopiert
library-copy-failed = Ingenting ble kopiert
# Said under "Nothing was copied": the reference style made nothing of what was to be copied.
library-copy-nothing-written = Referansestilen skrev ingenting.
library-delete-one-title = Slette «{ $name }»?
library-delete-many-title = { $count ->
    [one] Slette { $count } referanse?
   *[other] Slette { $count } referanser?
}
# $projects is the number of documents that cite what is deleted, which keep copies of their own.
library-delete-one-message = Referansen slettes, og går ut av alle samlinger.{ $projects ->
        [0] {""}
        [one] {" "}Den er sitert i et dokument, som har en kopi av den.
       *[other] {" "}Den er sitert i { $projects } dokumenter, som har en kopi av den.
    }
library-delete-many-message = Referansene slettes, og går ut av alle samlinger.{ $projects ->
        [0] {""}
        [one] {" "}Et dokument som siterer noen av dem, har en kopi av disse.
       *[other] {" "}{ $projects } dokumenter som siterer noen av dem, har en kopi av disse.
    }
# Said after the message above, where what is deleted has files.
library-delete-files = { $files ->
        [one] Én fil hører til det som slettes. Den blir værende blant filene dine, med mindre du sletter den også.
       *[other] { $files } filer hører til det som slettes. De blir værende blant filene dine, med mindre du sletter dem også.
    } En fil som en annen referanse har, blir værende uansett.
library-delete-keep-files = Slett, behold filene
library-delete-failed = Referansene kunne ikke slettes
library-not-done = Det lot seg ikke gjøre

## Collections.

library-collections = Samlinger
# The documents that cite a work, in its pane.
library-cited-in = Sitert i
library-not-cited = Ikke sitert i noe dokument.
library-cited-reading = Leser dokumentene …
library-collections-hint = En samling holder referanser til et emne eller et arbeid. En referanse kan være med i så mange samlinger du vil.
library-collection-new = Ny samling
library-collection-new-inside = Ny samling inni
library-collection-new-under = Ny samling i «{ $name }»
library-collection-move-to = Flytt til
library-collection-name = Navn på samlingen
library-collection-name-failed = Samlingen kunne ikke få navn
library-collection-expand = Brett ut
library-collection-collapse = Brett sammen
library-collection-to-top = Flytt til øverste nivå
library-collection-move-failed = Samlingen kunne ikke flyttes
library-collection-added = { $count ->
    [one] { $count } referanse lagt til i «{ $name }»
   *[other] { $count } referanser lagt til i «{ $name }»
}
library-collection-already = Allerede i «{ $name }»
library-collection-delete = Slett samlingen
library-collection-delete-title = Slette samlingen «{ $name }»?
# The number is that of the collections inside the one that is deleted.
library-collection-delete-message = { $inside ->
    [0] Referansene selv blir værende.
   *[other] Samlingene inni den slettes også. Referansene selv blir værende.
}
library-collection-delete-failed = Samlingen kunne ikke slettes
library-collection-count = { $count ->
    [one] { $count } samling
   *[other] { $count } samlinger
}

## The library, or a collection, as elements: a tree of elements at the top of a document, new or chosen.

library-map-title-library = Alle referansene som elementer
library-map-title-collection = En samling som elementer
# The name a document made of the whole library is given.
library-map-library-name = Referanser
library-map-name = Navn
library-map-name-hint = Navnet på det øverste elementet, og på et nytt dokument som lages for det.
library-map-into = Inn i dokumentet
library-map-new-project = Et nytt dokument, oppkalt etter det
library-map-what-library = Samlingene blir elementer, ordnet slik de er, og hver referanse et element under samlingen sin, med en kildehenvisning til den som tekst. Referanser som ikke er i noen samling, står øverst.
library-map-what-collection = Samlingene i den blir elementer, ordnet slik de er, og hver referanse et element under samlingen sin, med en kildehenvisning til den som tekst.
# What they are made of, under the number of them.
library-map-collections = { $count ->
    [one] Samling
   *[other] Samlinger
}
library-map-references = { $count ->
    [one] Referanse
   *[other] Referanser
}
library-map-nothing = Det er ingen referanser å lage elementer av.
library-map-make = Lag elementene
library-map-making = Lager elementene …
library-map-failed = Elementene kunne ikke lages.

## Bringing references in, from anywhere in the application.

library-files = { $count ->
    [one] { $count } fil
   *[other] { $count } filer
}
library-open-failed = Referansen kunne ikke åpnes
library-known = { $count ->
    [one] Du har den allerede
   *[other] Du har dem allerede
}
library-nothing-to-import = Ingenting å importere
library-none-found = Ingen referanser ble funnet.
library-import-kinds = Referanser leses fra .bib-filer og lages av PDF-filer.
library-filter-bib = BibLaTeX og BibTeX
library-filter-all = Alle filer
library-files-read-failed = { $count ->
    [one] Filen kunne ikke leses
   *[other] Filene kunne ikke leses
}
library-text-read-failed = Teksten kunne ikke leses
library-add-pdfs-title = Legg til PDF-filer
library-pdfs-working = { $count ->
    [one] Finner ut hva filen er …
   *[other] Finner ut hva { $count } filer er …
}
# While PDF files are found out about, one after another.
library-pdfs-progress = { $done } av { $count }: { $name }
library-stop = Stopp
# What came of an import, as a list: “3 references added, 1 completed, 2 files stored”.
library-imported-added = { $count ->
    [one] { $count } referanse lagt til
   *[other] { $count } referanser lagt til
}
library-imported-completed = { $count } fikk flere opplysninger
library-imported-skipped = { $count } du hadde allerede
library-imported-files = { $count ->
    [one] { $count } fil lagret
   *[other] { $count } filer lagret
}
library-imported-nothing = Ingenting ble endret
library-paste-title = Lim inn referanser
library-paste-subtitle = BibLaTeX eller BibTeX, så mange oppføringer du vil
library-paste-continue = Fortsett
library-source-label = BibLaTeX-kode

## Importing from Zotero.

library-zotero-title = Importer fra Zotero
# The file is the database of Zotero, zotero.sqlite, shown as code.
library-zotero-not-found = Fant ikke Zotero på denne datamaskinen der programmet vanligvis har dataene sine. Ligger de et annet sted, så vis hvor: mappen med { $file }.
library-zotero-lead = Det som importeres, kopieres hit, med filene sine. Zotero blir bare lest, og ingenting der endres; programmet kan gjerne være i gang imens.
library-zotero-look = Let etter Zotero på denne datamaskinen
library-zotero-choose = Datamappen til Zotero
library-zotero-none-there = Fant ikke Zotero der.
library-zotero-unread = Zotero kunne ikke leses.
# Looking in the places where Zotero usually keeps its data failed; the reason is shown under it.
library-zotero-find-failed = Det gikk ikke å gå gjennom stedene der Zotero vanligvis har dataene sine. Vet du hvor de er, så vis hvor.
library-zotero-collections-unread = Samlingene kunne ikke leses, så alt importeres: { $reason }
library-zotero-library = Bibliotek
# A library of Zotero, with the number of its references.
library-zotero-library-option = { $name } ({ $count })
library-zotero-my-library = Mitt bibliotek
library-zotero-what = Hva som skal importeres
library-zotero-everything = Alt
library-zotero-with-files = Med filene som er vedlagt
library-zotero-with-notes = Med notatene, som annotasjoner
library-zotero-elsewhere = Et annet sted …
library-zotero-show-where = Vis hvor …
library-zotero-reading = Leser …
library-zotero-read = { $count ->
    [0] Les
    [one] Les { $count } referanse
   *[other] Les { $count } referanser
}

## Writing a reference.

library-dialog-edit = Rediger referanse
library-dialog-add = Legg til referanse
library-dialog-back = Tilbake til skjemaet
library-dialog-open-failed = Referansen kunne ikke åpnes.
library-dialog-save-failed = Referansen kunne ikke lagres.
# The entry as BibLaTeX, as against the form.
library-source = Kildekode
library-source-unread = Kildekoden kunne ikke leses.

## A reference, beside the list.

library-pane-label = Referanse
library-pane-more = Mer
library-pane-saved = Lagret
library-pane-editing = Redigerer …
library-pane-not-saved = Ikke lagret
library-pane-unread = Referansen kunne ikke leses.
library-pane-save-failed = Endringene kunne ikke lagres.
library-pane-files = Filer
library-pane-attach = Legg ved
library-pane-attach-title = Legg ved filer
library-pane-attach-failed = Filen kunne ikke legges ved
library-pane-attach-many-title = Legge ved { $count } filer til «{ $title }»?
library-pane-attach-many-message = Hver blir en fil til denne referansen. For å gi mange filer hver til sin egen referanse, gå gjennom dem blant filene.
library-pane-attach-many = Legg ved { $count } filer
library-pane-add-files = Legg til fra Filer …
library-pane-add-files-title = Legg til filer til «{ $title }»
library-pane-unassign-all = Fjern alle { $count } fra denne referansen
library-pane-unassign-all-title = Fjerne alle { $count } filer fra «{ $title }»?
library-pane-unassign-all-message = De blir værende blant filene dine, der du kan finne dem og gi dem til andre referanser. De slettes bare derfra.
library-pane-unassign-all-confirm = Fjern { $count } filer
# Of a file that is attached, and not where it should be.
library-pane-missing = mangler
library-pane-no-files = Ingen filer. Legg ved en PDF, eller slipp en her.
library-pane-detach-failed = Filen kunne ikke fjernes
library-pane-unassign = Fjern fra denne referansen
library-pane-unassign-title = Fjerne «{ $name }» fra denne referansen?
library-pane-unassign-message = Den blir værende blant filene dine, der du kan finne den og gi den til en annen referanse. Den slettes bare derfra.
library-pane-leave-collection = Fjern fra { $name }
library-pane-duplicate = Dupliser
library-pane-edit-source = Rediger kildekoden …
library-pane-source-subtitle = BibLaTeX
library-pane-source-failed = Kildekoden kunne ikke vises
library-pane-added = Lagt til { $date }
library-pane-added-changed = Lagt til { $added } · endret { $changed }

## Looking up a reference.

library-lookup-placeholder = Slå den opp: en DOI, et ISBN eller ord fra tittelen og forfatteren
library-lookup-label = Slå opp en referanse
library-lookup-failed = Ingenting kunne slås opp.
# Where the reference came from: a service such as Crossref.
library-lookup-filled = Fylt ut fra { $source }.
library-lookup-filled-empty = Bare feltene som fortsatt var tomme, ble fylt ut fra { $source }, siden du hadde skrevet i de andre i mellomtiden.
library-lookup-fill-all = Fyll ut alt den har
library-lookup-others = { $count ->
    [one] { $count } annen post
   *[other] { $count } andre poster
}
library-lookup-scope = Type
library-lookup-any = Alt
library-lookup-books = Bøker
library-lookup-articles = Artikler
library-lookup-none = Ingenting ble funnet. Færre ord kan finne mer: forfatterens etternavn og et ord eller to fra tittelen.
# What was asked for: a DOI, an ISBN, a number of arXiv or of PubMed.
library-lookup-unknown = Ingenting er kjent om { $kind ->
        [doi] denne DOI-en
        [isbn] dette ISBN-nummeret
        [arxiv] dette arXiv-nummeret
       *[pmid] dette PubMed-nummeret
    } der det ble spurt. Referansen kan skrives inn for hånd nedenfor.

## What the writer writes about a work.

library-notes = Notater
library-notes-yours = Notatene dine
library-notes-on-work = Notatene dine om dette verket
library-notes-read = Les notatene dine
library-notes-write = Skriv et notat
library-notes-write-on-work = Skriv et notat om dette verket
library-notes-not-in-library = En referanse du ikke har
library-notes-this-project = I dette dokumentet
library-notes-all-projects = I alle dokumenter
library-notes-keep-for-all = Bruk det i alle dokumenter
library-notes-write-for-all = Skriv for alle dokumenter
library-notes-carried = Referansen fulgte med dokumentet og er ikke blant dine. Det som skrives her, følger med til alle som har dokumentet.
library-notes-kept = Lagres med referansen. Det følger med et dokument som viser til verket.
library-notes-unread = Notatene dine kunne ikke leses
library-notes-unsaved = Notatet ditt kunne ikke lagres

## The switch at the head of the library: its references, Snippets, which stands in the library's place too, and its files.

## The columns of the library, which can be dragged wider or narrower.

library-resize-detail = Endre størrelse på ruten

## Fewer words, stage 2 (agent "chrome")

# Importing a file of references: .bib, BibLaTeX or BibTeX.
library-import-bibtex = Importer Bib(La)TeX …

# The files of a reference in its pane (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
