# What the core says of references brought in from elsewhere, in English.
# See locales/README.md.

## Where the references came from, as the list of them says: "3 references in pasted text".

core-import-pasted = innlimt tekst
core-import-files = { $count ->
    [one] { $count } fil
   *[other] { $count } filer
}

## Files of BibTeX and BibLaTeX.

core-import-file-not-found = Filen «{ $name }» ble ikke funnet.
core-import-empty-entry = Linje { $line }: oppføringen «{ $key }» er tom og ble utelatt.
# Where in a file a reference that has no key was found.
core-import-origin-line = linje { $line }
core-import-origin-key-line = { $key }, linje { $line }

## What went wrong as the references were taken in, each after the reference
## it concerns: Nagy 1979 “The Best of the Achaeans”.

core-import-title = «{ $title }»
core-import-merge-gone = { $reference }: oppføringen den skulle slås sammen med, finnes ikke lenger

## PDF files.

core-import-not-a-pdf = { $name } er ikke en PDF.
# The service is a name: Crossref, DataCite.
core-import-details-from = Opplysningene er hentet fra { $service }.
core-import-number-unknown = Et nummer ble funnet i filen, men databasene vet ingenting om det; opplysningene er hentet fra selve filen og bør kontrolleres.
core-import-databases-failed = Det gikk ikke å slå opp i databasene ({ $error }); opplysningene er hentet fra selve filen og bør kontrolleres.

## Zotero.

core-import-zotero-my-library = Mitt bibliotek
core-import-zotero-group = Gruppe { $id }
core-import-zotero-the-library = biblioteket { $id } i Zotero
core-import-zotero-own-library = ditt eget bibliotek i Zotero
core-import-zotero-the-collection = samlingen { $key } i Zotero
core-import-zotero-unknown-base = Filen «{ $name }» ble ikke funnet. Zotero lenker til den fra en mappe Zotero har valgt selv, og som ikke er kjent her.
core-import-zotero-empty-item = Elementet { $key } i Zotero er tomt og ble utelatt.
core-import-zotero-alone = { $count ->
    [one] { $count } fil eller notat i Zotero hører ikke til noen referanse, og ble utelatt.
   *[other] { $count } filer og notater i Zotero hører ikke til noen referanse, og ble utelatt.
}
# The role is Zotero's own name for it: "recipient", "reviewed author".
core-import-zotero-not-a-field = Zotero oppgir { $name } som { $role }, men BibLaTeX har ikke noe felt for det. Navnet ble utelatt.
core-import-zotero-collaborator = Zotero oppgir { $name } som { $role }, men BibLaTeX har ikke noe felt for det. Navnet ble ført opp blant medarbeiderne, og rollen er ikke tatt vare på.
core-import-zotero-collaborator-unnamed = Zotero oppgir { $name } i en rolle uten navn, og BibLaTeX har ikke noe felt for det. Navnet ble ført opp blant medarbeiderne.
core-import-zotero-left-out = Zotero-feltet «{ $field }» har ikke noe motstykke i BibLaTeX og ble utelatt: { $value }

## Zotero's database.

core-import-zotero-no-database = en Zotero-database ({ $file }) i { $path }
core-import-zotero-copying = kunne ikke kopiere { $path } til en midlertidig mappe
core-import-zotero-locked = Zotero holder { $path } låst så lenge programmet kjører, så filen kunne ikke leses. Lukk Zotero og importer på nytt
core-import-zotero-empty = filen er tom
core-import-zotero-disturbed = Zotero skrev til databasen sin mens den ble lest. Hvis noe mangler, lukk Zotero og importer på nytt.
core-import-zotero-backup-read = Databasen til Zotero kunne ikke leses ({ $error }). Sikkerhetskopien, { $backup }, ble lest i stedet: det som er endret i Zotero etter at sikkerhetskopien ble tatt, mangler.
core-import-zotero-backup-read-locked = Zotero holder databasen sin låst så lenge programmet kjører, så databasen kunne ikke leses. Sikkerhetskopien, { $backup }, ble lest i stedet: det som er endret i Zotero etter at sikkerhetskopien ble tatt, mangler. Lukk Zotero og importer på nytt for å lese selve databasen.
core-import-zotero-not-a-database = { $path } er ikke en Zotero-database.
core-import-zotero-unreadable = Zotero-databasen har en form som ikke kan leses her: { $what }. Hvis den ble skrevet av en gammel versjon av Zotero, blir den oppdatert når den åpnes én gang i en nyere versjon.
core-import-zotero-unreadable-version = Zotero-databasen har en form som ikke kan leses her (versjon { $version } av Zoteros database): { $what }. Hvis den ble skrevet av en gammel versjon av Zotero, blir den oppdatert når den åpnes én gang i en nyere versjon.
core-import-zotero-no-table = tabellen «{ $table }» mangler
core-import-zotero-no-column = tabellen «{ $table }» har ingen kolonne «{ $column }»
# What is lacking where a table is not there: one of the six below.
core-import-zotero-no-optional = Zotero-databasen har ingen tabell «{ $table }» i den formen som er kjent her: { $consequence }.
core-import-zotero-no-bin = elementer i papirkurven til Zotero kan ikke skilles fra de andre
core-import-zotero-no-collections = samlingene ble ikke lest
core-import-zotero-no-attachments = vedlagte filer ble ikke lest
core-import-zotero-no-notes = notatene ble ikke lest
core-import-zotero-no-keywords = nøkkelordene ble ikke lest
core-import-zotero-no-group-names = navnene på gruppebibliotekene er ikke kjent

## PDF files, as they are read for a reference.

core-import-pdf-empty = Filen «{ $name }» er tom.
core-import-pdf-not-a-pdf = Filen «{ $name }» er ikke en PDF.
core-import-pdf-not-started = «{ $name }» kunne ikke leses, fordi ingen prosess kunne startes for å lese den: { $message }
core-import-pdf-unreadable = Filen kunne ikke leses: den er skadet, beskyttet med passord eller for stor.
core-import-pdf-scan = Filen har ikke noe tekstlag: den er skannet.
core-import-pdf-from-file = Opplysningene er hentet fra selve filen, ikke fra en katalog, og bør kontrolleres.
core-import-pdf-from-metadata = Ingen DOI eller ISBN ble funnet i filen; opplysningene er hentet fra filens egne metadata og bør kontrolleres.
core-import-pdf-unknown = Ingen DOI eller ISBN ble funnet i filen, og metadataene sier ikke hva den er: opplysningene må fylles inn.

## Tables, from files of text and of sheets.

core-import-table-too-large = Filen er på { $size } MB. En tabell leses fra en fil på høyst { $most } MB.
core-import-table-kinds = Tabeller leses fra CSV og annen tekst der verdiene er skilt med komma, semikolon eller tabulator, og fra arkene i LibreOffice (.ods) og Excel (.xlsx, .xls).
core-import-table-empty = Det står ingenting i filen.
# The rows are a number, or where the counting was given up, the message below.
core-import-table-rows = Tabellen har { $rows } rader. En tabell i en tekst kan ha høyst { $most }: den er ikke et regneark.
core-import-table-columns = Tabellen har { $columns } kolonner. En tabell i en tekst kan ha høyst { $most }: den er ikke et regneark.
core-import-table-more-than = mer enn { $count }

## Files brought in, to become documents.

core-import-document-stopped = Lesingen ble stoppet.
core-import-pdfs-stopped = Arbeidet med å finne ut hva filene er, ble stoppet. Ingenting ble lagt til.
core-import-document-kind = «{ $file }» er ikke av en type som kan hentes inn. De som kan, er Word (DOCX), OpenDocument (ODT), Markdown, HTML, LaTeX, RTF, EPUB, Org, reStructuredText, Typst og ren tekst.
core-import-document-too-large = «{ $file }» er større enn 50 MB, og det er mer enn det som kan hentes inn.
core-import-document-too-deep = «{ $file }» er nøstet for dypt til å hentes inn: delene ligger inne i hverandre dypere enn det som kan leses, i flere hundre nivåer. En side som er lagret fra et nettsted, kan lagres på nytt som ren HTML, eller teksten kan kopieres inn i et nytt dokument.
# The kind is the kind of file: Word (DOCX), plain text.
core-import-document-unreadable = «{ $file }» kunne ikke leses som { $kind }. Filen kan være skadet, eller av en annen type enn navnet sier. Pandoc, som leser den, sa: { $message }
core-import-document-pandoc-unreadable = det Pandoc gjorde av «{ $file }», kunne ikke leses: { $error }
# The title of a document made of a file that has none, nor a name.
core-import-document-untitled = Uten navn
core-import-document-plain-text = ren tekst
core-import-document-notebook = Jupyter-notatbok

## What the one who brings a file in should know of it.

core-import-document-found = { $count ->
    [one] { $made ->
        [all] Det ble funnet én kildehenvisning som ennå ikke er knyttet til en av referansene dine, laget av et referanseprogram. Den står slik den ble skrevet, og kan gås gjennom når filen er hentet inn, og senere.
       *[none] Det ble funnet én kildehenvisning som ennå ikke er knyttet til en av referansene dine. Den står slik den ble skrevet, og kan gås gjennom når filen er hentet inn, og senere.
    }
   *[other] { $made ->
        [all] Det ble funnet { $count } kildehenvisninger som ennå ikke er knyttet til referansene dine, alle laget av et referanseprogram. De står slik de ble skrevet, og kan gås gjennom når filen er hentet inn, og senere.
        [some] Det ble funnet { $count } kildehenvisninger som ennå ikke er knyttet til referansene dine, { $some } av dem laget av et referanseprogram. De står slik de ble skrevet, og kan gås gjennom når filen er hentet inn, og senere.
       *[none] Det ble funnet { $count } kildehenvisninger som ennå ikke er knyttet til referansene dine. De står slik de ble skrevet, og kan gås gjennom når filen er hentet inn, og senere.
    }
}
core-import-document-endnote = { $count ->
    [one] Én kildehenvisning laget av EndNote er hentet inn som teksten den viser, og er ikke blant de løse kildehenvisningene: det EndNote sier om verkene, kunne ikke leses.
   *[other] { $count } kildehenvisninger laget av EndNote er hentet inn som teksten de viser, og er ikke blant de løse kildehenvisningene: det EndNote sier om verkene, kunne ikke leses.
}
core-import-document-bookmarks = { $count ->
    [one] Filen har én kildehenvisning i et bokmerke, og det den viser til, kunne ikke leses: den står som tekst. Zotero lagrer dem på en annen måte når dokumentinnstillingene sier det.
   *[other] Filen har { $count } kildehenvisninger i bokmerker, og det de viser til, kunne ikke leses: de står som tekst. Zotero lagrer dem på en annen måte når dokumentinnstillingene sier det.
}
core-import-document-bibliography = Filen har en litteraturliste, under «{ $heading }». Den hentes inn som tekst, som resten. Glaukopis lager sin egen litteraturliste av det som vises til.
core-import-document-bibliography-made = Filen har en litteraturliste, laget av et referanseprogram. Den hentes inn som tekst, som resten. Glaukopis lager sin egen litteraturliste av det som vises til.
core-import-document-tracked = Filen har sporede endringer. Teksten hentes inn slik den står når alle er godtatt.
core-import-document-comments = Filen har kommentarer i margen, og de utelates.
core-import-document-heading-notes = { $count ->
    [one] En note til en overskrift står i begynnelsen av teksten under den: en overskrift kan ikke ha en note.
   *[other] { $count } noter til overskrifter står i begynnelsen av teksten under dem: en overskrift kan ikke ha en note.
}
core-import-document-headings = { $count ->
    [one] Én overskrift i et sitat, en liste eller en tabell er hentet inn som et avsnitt i fet skrift.
   *[other] { $count } overskrifter i et sitat, en liste eller en tabell er hentet inn som avsnitt i fet skrift.
}
core-import-document-rules = { $count ->
    [one] Én horisontal linje er utelatt.
   *[other] { $count } horisontale linjer er utelatt.
}
core-import-document-raw = { $count ->
    [one] Én bit rå HTML eller TeX er utelatt.
   *[other] { $count } biter rå HTML eller TeX er utelatt.
}
core-import-document-pictures-wanting = { $count ->
    [one] Ett bilde som filen inneholder, er ikke med i teksten som ble lest, og er utelatt. Det kan stå i toppteksten eller bunnteksten på sidene, eller i en tegning.
   *[other] { $count } bilder som filen inneholder, er ikke med i teksten som ble lest, og er utelatt. De kan stå i toppteksten eller bunnteksten på sidene, eller i en tegning.
}

## A picture of a file brought in that is left out, and why.

core-import-document-picture-left-out = Bildet «{ $name }» er utelatt: { $why }.
core-import-document-picture-kind = det er av en type som ikke leses ({ $kind })
core-import-document-picture-not-read = det er ikke et bilde av en type som leses
core-import-document-picture-unreadable = det kunne ikke leses
core-import-document-picture-network = det ligger på nettet, og ingenting hentes derfra
core-import-document-picture-not-taken-out = det kunne ikke tas ut av filen
core-import-document-picture-outside = det ligger ikke i filen, men et annet sted på denne datamaskinen, og hentes ikke derfra
core-import-document-picture-outside-folder = det ligger utenfor mappen til filen som hentes inn, og den tar bare med filer i sin egen mappe og under den
core-import-document-picture-not-found = det ble ikke funnet der filen som hentes inn, sier det er
core-import-document-picture-too-large = det er større enn 50 MB
core-import-document-picture-file-unreadable = filen kunne ikke leses

## What a file brought in takes in from other files (LaTeX's \input, the includes
## of reStructuredText, Org, AsciiDoc and Typst), and what was left out.
## $name is the file as the file brought in names it.

core-import-document-include-outside = Filen «{ $name }», som tas inn, ligger utenfor mappen til filen som hentes inn, og ble utelatt: en fil som hentes inn, leser bare filer i sin egen mappe og under den.
core-import-document-include-not-found = Filen «{ $name }», som tas inn, ble ikke funnet i mappen til filen som hentes inn, og ble utelatt.
core-import-document-include-network = «{ $name }», som tas inn, ligger på nettet, og ingenting hentes derfra: det ble utelatt.
core-import-document-include-unreadable = Filen «{ $name }», som tas inn, kunne ikke leses som tekst (UTF-8) og ble utelatt.
core-import-document-include-circle = Filen «{ $name }» tar inn seg selv gjennom filene den tar inn; den ble lest én gang.
core-import-document-include-too-deep = Filen «{ $name }» ble utelatt: filene som tas inn, tar inn andre mer enn { $count } ledd dypt.
core-import-document-include-too-large = Filen «{ $name }» ble utelatt: med filene som tas inn, ville den blitt større enn 50 MB.
# A Typst module imported as a whole (#import "file.typ" or #import "file.typ" as name).
core-import-document-include-module = Typst-filen «{ $name }» importeres i sin helhet, under et eget navn, og det leses ikke her; den ble utelatt. Det som importeres fra den ved navn, blir lest.

## A file of text that is neither UTF-8 nor UTF-16, brought in as references, a document or a table.

# $name is the name of the file.
core-import-read-as-western = «{ $name }» er verken skrevet i UTF-8 eller i UTF-16, og ble lest som vesteuropeisk (Windows-1252). Bokstaver fra andre alfabeter kan ha blitt feil: for å være sikker, lagre filen som UTF-8 og hent den inn på nytt.
