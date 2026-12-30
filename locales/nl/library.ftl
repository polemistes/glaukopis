# The library: the references, the form they are written in, and what
# brings them in, in English. The fields and types of the form are in
# fields.ftl. See locales/README.md.

## The form of a reference.

library-form-often-used = Vaak gebruikt
library-form-add-field = Veld toevoegen
library-form-citation-key = Citeersleutel
# In the empty field of the citation key: what it is given if nothing is written.
library-form-key-made = gemaakt uit auteur en jaar
library-form-date-problem = Schrijf een datum als 1979, 1979-05 of 1979-05-12; een periode als 1979/1985.
library-form-remove-field = { $field } verwijderen
# A button at a title: it is written in small letters but for its first word.
library-form-sentence = Zoals in een zin

## The people of a reference, with the name of their field: “Author: family name”.

library-names-kept-whole = Eén veld
library-names-prefix-suffix = Tussenvoegsel en achtervoegsel
library-names-move-up = Omhoog
library-names-move-down = Omlaag
library-names-more = Meer
library-names-name = Naam
library-names-name-of = { $role }: naam
library-names-family = Achternaam
library-names-family-of = { $role }: achternaam
library-names-given = Voornamen
library-names-given-of = { $role }: voornamen
library-names-prefix = Tussenvoegsel
library-names-prefix-of = { $role }: tussenvoegsel
library-names-suffix = Achtervoegsel
library-names-suffix-of = { $role }: achtervoegsel
# The button under a field of names. Its own words, not the field's label
# put in small letters, which is wrong in a language that writes nouns with
# a capital.
library-names-add = Een naam toevoegen
library-names-add-of = { $role }: een naam toevoegen

## Words for references, wherever they are shown.

library-untitled = Zonder titel
library-no-author = Geen auteur
library-no-title = Geen titel
library-in-library = Tussen je referenties

## Why a reference is taken for another: “the same DOI and the same file”.

library-reason-doi = dezelfde DOI
library-reason-isbn = hetzelfde ISBN
library-reason-identical = dezelfde gegevens
# How far the title, the author and the year agree: the same, like (titles
# that differ in a few letters or a subtitle, an author in common, years a
# year apart), or none (one of them says nothing of it).
library-reason-alike = { $title ->
    [same] { $author ->
        [same] { $year ->
            [same] dezelfde titel, auteur en jaar
            [like] dezelfde titel en auteur, een jaar verschil
           *[none] dezelfde titel en auteur, het jaar maar op een van beide
        }
        [like] { $year ->
            [same] dezelfde titel en hetzelfde jaar, en een auteur gemeen
            [like] dezelfde titel, een auteur gemeen, een jaar verschil
           *[none] dezelfde titel, een auteur gemeen, het jaar maar op een van beide
        }
       *[none] { $year ->
            [same] dezelfde titel en hetzelfde jaar, de auteur maar op een van beide
            [like] dezelfde titel, een jaar verschil, de auteur maar op een van beide
           *[none] dezelfde titel, de auteur en het jaar maar op een van beide
        }
    }
   *[like] { $author ->
        [same] { $year ->
            [same] dezelfde auteur en hetzelfde jaar, en een titel die erop lijkt
            [like] dezelfde auteur, een titel die erop lijkt, een jaar verschil
           *[none] dezelfde auteur, een titel die erop lijkt, het jaar maar op een van beide
        }
        [like] { $year ->
            [same] hetzelfde jaar, een titel die erop lijkt, een auteur gemeen
            [like] een titel die erop lijkt, een auteur gemeen, een jaar verschil
           *[none] een titel die erop lijkt, een auteur gemeen, het jaar maar op een van beide
        }
       *[none] { $year ->
            [same] hetzelfde jaar, een titel die erop lijkt, de auteur maar op een van beide
            [like] een titel die erop lijkt, een jaar verschil, de auteur maar op een van beide
           *[none] een titel die erop lijkt, de auteur en het jaar maar op een van beide
        }
    }
}
library-reason-file = hetzelfde bestand
library-reason-name = heet net zo
library-reason-first-page = de eerste pagina komt overeen
library-reason-folder = in een map die net zo heet
library-reason-searched = van de diensten, op de titel
library-reason-words = van de gezochte woorden
# Several reasons: those before the last, set apart by commas, and the last.
library-reasons = { $others } en { $last }

## The size of a file.

library-size-bytes = { $size } B
library-size-kilobytes = { $size } kB
library-size-megabytes = { $size } MB

## What may be in the library already, while a reference is written.

library-duplicate-certain = Je hebt deze referentie al.
library-duplicate-probable = Je hebt deze referentie misschien al.
library-duplicate-use = Deze gebruiken

## Duplicates in the library.

library-duplicates-title = Duplicaten
library-duplicates-count = { $count ->
    [one] { $count } referentie lijkt er meer dan eens te staan
   *[other] { $count } referenties lijken er meer dan eens te staan
}
library-duplicates-none = Geen duplicaten
    .text = Geen enkele referentie lijkt er meer dan eens te staan.
library-duplicates-no-more = Geen duplicaten meer
    .text = Verwijzingen naar de samengevoegde referenties verwijzen nu naar de referenties die zijn behouden.
library-duplicates-how = Wanneer referenties worden samengevoegd, krijgt de referentie die je behoudt, van de andere wat er nog aan ontbreekt. Waar ze verschillen, blijft staan wat er al stond. Hun bestanden en verzamelingen worden samengebracht, en wat ernaar verwijst, verwijst naar de behouden referentie.
library-duplicates-same = Dezelfde
library-duplicates-probably-same = Waarschijnlijk dezelfde
library-duplicates-keep-which = Welke te behouden
library-duplicates-kept = Behouden
library-duplicates-different = Geen duplicaten
library-duplicates-merge = Samenvoegen
library-duplicates-merging = Samenvoegen…
library-duplicates-failed = De referenties konden niet op duplicaten worden doorzocht
library-duplicates-merge-failed = Ze konden niet worden samengevoegd

## Importing references: what a file holds, against what the library has.

library-import = Importeren
library-import-title = Referenties importeren
# What is imported, and from where: a file, Zotero.
library-import-subtitle = { $count ->
    [one] { $count } referentie in { $source }
   *[other] { $count } referenties in { $source }
}
library-import-review = { $count ->
    [one] { $count } referentie die je misschien al hebt
   *[other] { $count } referenties die je misschien al hebt
}
library-import-new = { $count ->
    [one] { $count } nieuwe referentie
   *[other] { $count } nieuwe referenties
}
library-import-complete = { $count ->
    [one] { $count } referentie die je al hebt, krijgt er gegevens bij
   *[other] { $count } referenties die je al hebt, krijgen er gegevens bij
}
library-import-known = { $count ->
    [one] { $count } referentie die je al hebt
   *[other] { $count } referenties die je al hebt
}
library-import-repeated = { $count ->
    [one] { $count } referentie komt in de import meer dan eens voor
   *[other] { $count } referenties komen in de import meer dan eens voor
}
# The fields a reference of the library would be given: “Would gain: Publisher, Place”.
library-import-would-gain = Krijgt erbij: { $fields }
library-import-gains-file = Bestand
library-import-gains-zotero = Zotero-sleutel
library-import-what-to-do = Wat te doen
library-import-merge = Hetzelfde werk: de mijne aanvullen
library-import-skip = Hetzelfde werk: de mijne laten zoals ze is
library-import-add = Een ander werk: toevoegen
# One answer for every candidate in the same case: “For all 16 that are the same: …”.
library-import-all-certain = Voor alle { $count } die dezelfde zijn:
library-import-all-probable = Voor alle { $count } die waarschijnlijk dezelfde zijn:
library-import-all-merge = De mijne aanvullen
library-import-all-skip = De mijne laten zoals ze zijn
library-import-all-add = Ze toch toevoegen
library-import-more = …en nog { $count }.
library-import-unread = { $count ->
    [one] { $count } deel van het bestand kon niet worden gelezen
   *[other] { $count } delen van het bestand konden niet worden gelezen
}
library-import-importing = Importeren…
# How many are to be added, completed and left out: “3 to add, 1 to complete, 2 left out”.
library-import-counts = { $add } toe te voegen{ $merge ->
        [0] {""}
       *[other] , { $merge } aan te vullen
    }{ $skip ->
        [0] {""}
       *[other] , { $skip } weggelaten
    }
library-import-failed = De import is mislukt.

## The library: the list of references, and what can be done with them.

library-references = Referenties
library-unread = De referenties konden niet worden gelezen
library-all-references = Alle referenties
library-count = { $count ->
    [one] { $count } referentie
   *[other] { $count } referenties
}
library-selected = { $count ->
    [one] { $count } referentie geselecteerd
   *[other] { $count } referenties geselecteerd
}
library-selected-of = { $count ->
    [one] { $selected } van { $count } referentie geselecteerd
   *[other] { $selected } van { $count } referenties geselecteerd
}
library-new-reference = Nieuwe referentie
library-search = Zoeken
library-search-in = Zoeken in { $name }
library-search-clear = De zoekopdracht wissen
library-sort = Sorteren
library-sort-author = Op auteur
library-sort-year = Op jaar
library-sort-title = Op titel
library-sort-added = Op datum van toevoegen
library-sort-modified = Op wijzigingsdatum
# Which way the references are sorted, under what they are sorted by: the words fit what that is.
library-sort-a-z = A tot Z
library-sort-z-a = Z tot A
library-sort-newest = Nieuwste eerst
library-sort-oldest = Oudste eerst

## The filters, beside the search: what kind of publication, who published it, and when.

library-filters = Filter
library-filters-on = { $count ->
    [one] Filter: { $count } aan
   *[other] Filter: { $count } aan
}
library-filter-kind = Type
library-filter-publisher = Uitgever
library-filter-publisher-hint = Deel van de naam
library-filter-any-publisher = Elke uitgever
library-filter-year = Jaar
library-filter-from = Van
library-filter-to = Tot
library-filter-clear = De filters wissen
library-filter-nothing-here = Hier is niets te filteren.
# When the filters let nothing through.
library-nothing-passes = Geen referentie in beeld komt door de filters.
library-import-export = Importeren en exporteren
library-paste = Referenties plakken…
library-add-pdfs = PDF-bestanden toevoegen…
library-import-zotero = Importeren uit Zotero…
library-find-duplicates = Duplicaten zoeken…
library-map-library = Alle referenties als elementen…
library-map-collection = ‘{ $name }’ als elementen…
library-export-library = Alle referenties exporteren…
library-export-collection = ‘{ $name }’ exporteren…
library-export-one = Exporteren…
library-export-many = { $count ->
    [one] { $count } referentie exporteren…
   *[other] { $count } referenties exporteren…
}
library-export-title = Referenties exporteren
# What a file of exported references is called, before it is given a name.
library-export-file-references = referenties
library-export-file-library = referenties
library-exported = { $count ->
    [one] { $count } referentie geëxporteerd
   *[other] { $count } referenties geëxporteerd
}
library-export-failed = Het exporteren is mislukt
library-empty = Nog geen referenties
    .text = Referenties die je hier toevoegt, zijn beschikbaar in al je documenten. Begin met één, of haal binnen wat je al hebt.
library-collection-empty = Nog niets in deze verzameling
    .text = Sleep referenties hierheen, of voeg een nieuwe toe.
library-nothing-found = Niets gevonden
    .text = Geen referentie bevat al deze woorden.
library-open-file = Het bestand openen
library-file-open-failed = Het bestand kon niet worden geopend
library-add-to-collection = Aan verzameling toevoegen
library-remove-from = Uit ‘{ $name }’ verwijderen
# Copying references as the usual reference style writes them in a bibliography.
library-copy = Kopiëren
library-copy-key = Citeersleutel kopiëren
library-copied-key = ‘{ $key }’ gekopieerd
library-copy-biblatex = Kopiëren als BibLaTeX
library-copied = Gekopieerd
library-copy-failed = Er is niets gekopieerd
# Said under "Nothing was copied": the reference style made nothing of what was to be copied.
library-copy-nothing-written = De citeerstijl heeft niets geschreven.
library-delete-one-title = ‘{ $name }’ wissen?
library-delete-many-title = { $count ->
    [one] { $count } referentie wissen?
   *[other] { $count } referenties wissen?
}
# $projects is the number of documents that cite what is deleted, which keep copies of their own.
library-delete-one-message = De referentie wordt gewist, en verdwijnt uit elke verzameling.{ $projects ->
        [0] {""}
        [one] {" "}Ze wordt geciteerd in een document, dat er een kopie van houdt.
       *[other] {" "}Ze wordt geciteerd in { $projects } documenten, die er een kopie van houden.
    }
library-delete-many-message = Ze worden gewist, en verdwijnen uit elke verzameling.{ $projects ->
        [0] {""}
        [one] {" "}Een document dat er enkele van citeert, houdt daar een kopie van.
       *[other] {" "}{ $projects } documenten die er enkele van citeren, houden daar een kopie van.
    }
# Said after the message above, where what is deleted has files.
library-delete-files = { $files ->
        [one] Eén bestand hoort bij wat wordt gewist. Het blijft tussen je bestanden, tenzij je het ook wist.
       *[other] { $files } bestanden horen bij wat wordt gewist. Ze blijven tussen je bestanden, tenzij je ze ook wist.
    } Een bestand dat ook een andere referentie heeft, blijft hoe dan ook.
library-delete-keep-files = Wissen, de bestanden behouden
library-delete-failed = De referenties konden niet worden gewist
library-not-done = Dat kon niet worden gedaan

## Collections.

library-collections = Verzamelingen
# The documents that cite a work, in its pane.
library-cited-in = Geciteerd in
library-not-cited = In geen enkel document geciteerd.
library-cited-reading = De documenten worden gelezen…
library-collections-hint = Verzamelingen brengen referenties bijeen voor een onderwerp of een stuk werk. Een referentie kan in zoveel verzamelingen staan als je wilt.
library-collection-new = Nieuwe verzameling
library-collection-new-inside = Nieuwe verzameling hierin
library-collection-new-under = Nieuwe verzameling in ‘{ $name }’
library-collection-move-to = Verplaatsen naar
library-collection-name = Naam van de verzameling
library-collection-name-failed = De verzameling kon geen naam krijgen
library-collection-expand = Uitvouwen
library-collection-collapse = Invouwen
library-collection-to-top = Naar het hoogste niveau verplaatsen
library-collection-move-failed = De verzameling kon niet worden verplaatst
library-collection-added = { $count ->
    [one] { $count } referentie toegevoegd aan ‘{ $name }’
   *[other] { $count } referenties toegevoegd aan ‘{ $name }’
}
library-collection-already = Al in ‘{ $name }’
library-collection-delete = Verzameling wissen
library-collection-delete-title = De verzameling ‘{ $name }’ wissen?
# The number is that of the collections inside the one that is deleted.
library-collection-delete-message = { $inside ->
    [0] De referenties zelf blijven.
   *[other] De verzamelingen erin worden ook gewist. De referenties zelf blijven.
}
library-collection-delete-failed = De verzameling kon niet worden gewist
library-collection-count = { $count ->
    [one] { $count } verzameling
   *[other] { $count } verzamelingen
}

## The library, or a collection, as elements: a tree of elements at the top of a document, new or chosen.

library-map-title-library = Alle referenties als elementen
library-map-title-collection = Een verzameling als elementen
# The name a document made of the whole library is given.
library-map-library-name = Referenties
library-map-name = Naam
library-map-name-hint = De naam van het bovenste element, en van een nieuw document dat ervoor wordt gemaakt.
library-map-into = In het document
library-map-new-project = Een nieuw document, ernaar genoemd
library-map-what-library = De verzamelingen worden elementen, genest zoals ze zijn, en elke referentie een element onder de verzameling waarin ze staat, met een verwijzing ernaar als tekst. Referenties in geen enkele verzameling staan bovenaan.
library-map-what-collection = De verzamelingen erin worden elementen, genest zoals ze zijn, en elke referentie een element onder de verzameling waarin ze staat, met een verwijzing ernaar als tekst.
# What they are made of, under the number of them.
library-map-collections = { $count ->
    [one] Verzameling
   *[other] Verzamelingen
}
library-map-references = { $count ->
    [one] Referentie
   *[other] Referenties
}
library-map-nothing = Er zijn geen referenties om elementen van te maken.
library-map-make = De elementen maken
library-map-making = De elementen worden gemaakt…
library-map-failed = De elementen konden niet worden gemaakt.

## Bringing references in, from anywhere in the application.

library-files = { $count ->
    [one] { $count } bestand
   *[other] { $count } bestanden
}
library-open-failed = De referentie kon niet worden geopend
library-known = { $count ->
    [one] Je hebt die al
   *[other] Je hebt ze al
}
library-nothing-to-import = Niets te importeren
library-none-found = Er zijn geen referenties gevonden.
library-import-kinds = Referenties worden gelezen uit .bib-bestanden, en gemaakt van PDF-bestanden.
library-filter-bib = BibLaTeX en BibTeX
library-filter-all = Alle bestanden
library-files-read-failed = { $count ->
    [one] Het bestand kon niet worden gelezen
   *[other] De bestanden konden niet worden gelezen
}
library-text-read-failed = De tekst kon niet worden gelezen
library-add-pdfs-title = PDF-bestanden toevoegen
library-pdfs-working = { $count ->
    [one] Uitzoeken wat het bestand is…
   *[other] Uitzoeken wat { $count } bestanden zijn…
}
# While PDF files are found out about, one after another.
library-pdfs-progress = { $done } van { $count }: { $name }
library-stop = Stoppen
# What came of an import, as a list: “3 references added, 1 completed, 2 files stored”.
library-imported-added = { $count ->
    [one] { $count } referentie toegevoegd
   *[other] { $count } referenties toegevoegd
}
library-imported-completed = { $count } aangevuld
library-imported-skipped = { $count } had je al
library-imported-files = { $count ->
    [one] { $count } bestand opgeborgen
   *[other] { $count } bestanden opgeborgen
}
library-imported-nothing = Er is niets veranderd
library-paste-title = Referenties plakken
library-paste-subtitle = BibLaTeX of BibTeX, zoveel items als je wilt
library-paste-continue = Verder
library-source-label = BibLaTeX-bron

## Importing from Zotero.

library-zotero-title = Importeren uit Zotero
# The file is the database of Zotero, zotero.sqlite, shown as code.
library-zotero-not-found = Er is op deze computer geen Zotero gevonden op de plaatsen waar het zijn gegevens gewoonlijk bewaart. Als het ze elders bewaart, wijs dan aan waar: de map die { $file } bevat.
library-zotero-lead = Wat wordt geïmporteerd, wordt hierheen gekopieerd, met de bestanden. Zotero wordt alleen gelezen en er wordt niets in veranderd; het mag ondertussen openstaan.
library-zotero-look = Op deze computer naar Zotero zoeken
library-zotero-choose = De gegevensmap van Zotero
library-zotero-none-there = Daar is geen Zotero.
library-zotero-unread = Zotero kon niet worden gelezen.
# Looking in the places where Zotero usually keeps its data failed; the reason is shown under it.
library-zotero-find-failed = De plaatsen waar Zotero zijn gegevens gewoonlijk bewaart, konden niet worden doorzocht. Als je weet waar het ze bewaart, wijs dan aan waar.
library-zotero-collections-unread = De verzamelingen konden niet worden gelezen, dus alles wordt geïmporteerd: { $reason }
library-zotero-library = Bibliotheek
# A library of Zotero, with the number of its references.
library-zotero-library-option = { $name } ({ $count })
library-zotero-my-library = Mijn bibliotheek
library-zotero-what = Wat te importeren
library-zotero-everything = Alles
library-zotero-with-files = Met de bijgevoegde bestanden
library-zotero-with-notes = Met de notities, als annotaties
library-zotero-elsewhere = Een andere plaats…
library-zotero-show-where = Aanwijzen waar…
library-zotero-reading = Lezen…
library-zotero-read = { $count ->
    [0] Gelezen
    [one] { $count } referentie gelezen
   *[other] { $count } referenties gelezen
}

## Writing a reference.

library-dialog-edit = Referentie bewerken
library-dialog-add = Referentie toevoegen
library-dialog-back = Terug naar het formulier
library-dialog-open-failed = De referentie kon niet worden geopend.
library-dialog-save-failed = De referentie kon niet worden opgeslagen.
# The entry as BibLaTeX, as against the form.
library-source = Bron
library-source-unread = De bron kon niet worden gelezen.

## A reference, beside the list.

library-pane-label = Referentie
library-pane-more = Meer
library-pane-saved = Opgeslagen
library-pane-editing = Bewerken…
library-pane-not-saved = Niet opgeslagen
library-pane-unread = De referentie kon niet worden gelezen.
library-pane-save-failed = De wijzigingen konden niet worden opgeslagen.
library-pane-files = Bestanden
library-pane-attach = Bijvoegen
library-pane-attach-title = Bestanden bijvoegen
library-pane-attach-failed = Het bestand kon niet worden bijgevoegd
library-pane-attach-many-title = { $count } bestanden bijvoegen bij ‘{ $title }’?
library-pane-attach-many-message = Elk wordt een bestand van deze referentie. Om veel bestanden elk aan een eigen referentie toe te wijzen, neem je ze door bij de bestanden.
library-pane-attach-many = { $count } bestanden bijvoegen
library-pane-add-files = Uit Bestanden toevoegen…
library-pane-add-files-title = Bestanden toevoegen aan ‘{ $title }’
library-pane-unassign-all = Alle { $count } bij deze referentie weghalen
library-pane-unassign-all-title = Alle { $count } bestanden bij ‘{ $title }’ weghalen?
library-pane-unassign-all-message = Ze blijven tussen je bestanden, waar ze te vinden zijn en aan andere referenties kunnen worden toegewezen. Alleen daar worden ze gewist.
library-pane-unassign-all-confirm = { $count } bestanden weghalen
# Of a file that is attached, and not where it should be.
library-pane-missing = ontbreekt
library-pane-no-files = Geen bestanden. Voeg een PDF bij, of laat er hier een vallen.
library-pane-detach-failed = Het bestand kon niet worden verwijderd
library-pane-unassign = Bij deze referentie weghalen
library-pane-unassign-title = ‘{ $name }’ bij deze referentie weghalen?
library-pane-unassign-message = Het blijft tussen je bestanden, waar het te vinden is en aan een andere referentie kan worden toegewezen. Alleen daar wordt het gewist.
library-pane-leave-collection = Uit { $name } verwijderen
library-pane-duplicate = Dupliceren
library-pane-edit-source = De bron bewerken…
library-pane-source-subtitle = BibLaTeX
library-pane-source-failed = De bron kon niet worden getoond
library-pane-added = Toegevoegd { $date }
library-pane-added-changed = Toegevoegd { $added } · gewijzigd { $changed }

## Looking up a reference.

library-lookup-placeholder = Opzoeken: een DOI, een ISBN, of woorden uit de titel en de auteur
library-lookup-label = Een referentie opzoeken
library-lookup-failed = Er kon niets worden opgezocht.
# Where the reference came from: a service such as Crossref.
library-lookup-filled = Ingevuld vanuit { $source }.
library-lookup-filled-empty = Alleen de velden die nog leeg waren, zijn ingevuld vanuit { $source }, omdat je intussen in de andere had geschreven.
library-lookup-fill-all = Alle gegevens ervan invullen
library-lookup-others = { $count ->
    [one] { $count } ander record
   *[other] { $count } andere records
}
library-lookup-scope = Type
library-lookup-any = Alles
library-lookup-books = Boeken
library-lookup-articles = Artikelen
library-lookup-none = Er is niets gevonden. Minder woorden vinden misschien meer: de achternaam van de auteur en een paar woorden van de titel.
# What was asked for: a DOI, an ISBN, a number of arXiv or of PubMed.
library-lookup-unknown = Over { $kind ->
        [doi] deze DOI
        [isbn] dit ISBN
        [arxiv] dit arXiv-nummer
       *[pmid] dit PubMed-nummer
    } is niets bekend waar ernaar is gevraagd. De referentie kan hieronder met de hand worden ingevuld.

## What the writer writes about a work.

library-notes = Notities
library-notes-yours = Je notities
library-notes-on-work = Je notities bij dit werk
library-notes-read = Je notities lezen
library-notes-write = Een notitie schrijven
library-notes-write-on-work = Een notitie bij dit werk schrijven
library-notes-not-in-library = Een referentie die je niet hebt
library-notes-this-project = In dit document
library-notes-all-projects = In alle documenten
library-notes-keep-for-all = Voor alle documenten bewaren
library-notes-write-for-all = Voor alle documenten schrijven
library-notes-carried = De referentie kwam mee met het document, en staat niet tussen de jouwe. Wat hier wordt geschreven, is bij iedereen die het document heeft.
library-notes-kept = Bewaard bij de referentie. Het gaat mee met een document dat het werk citeert.
library-notes-unread = Je notities konden niet worden gelezen
library-notes-unsaved = Je notitie kon niet worden bewaard

## The switch at the head of the library: its references, Snippets, which stands in the library's place too, and its files.

## The columns of the library, which can be dragged wider or narrower.

library-resize-detail = Paneelgrootte wijzigen

## Fewer words, stage 2 (agent "chrome")

# Importing a file of references: .bib, BibLaTeX or BibTeX.
library-import-bibtex = Bib(La)TeX importeren…

# The files of a reference in its pane (docs/plans/the-tabs-opened-files-by-their-references-and-a-file-read-in-the-library.md).
