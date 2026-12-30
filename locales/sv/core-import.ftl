# What the core says of references brought in from elsewhere, in English.
# See locales/README.md.

## Where the references came from, as the list of them says: "3 references in pasted text".

core-import-pasted = inklistrad text
core-import-files = { $count ->
    [one] { $count } fil
   *[other] { $count } filer
}

## Files of BibTeX and BibLaTeX.

core-import-file-not-found = Filen ”{ $name }” hittades inte.
core-import-empty-entry = Rad { $line }: posten ”{ $key }” är tom och utelämnades.
# Where in a file a reference that has no key was found.
core-import-origin-line = rad { $line }
core-import-origin-key-line = { $key }, rad { $line }

## What went wrong as the references were taken in, each after the reference
## it concerns: Nagy 1979 “The Best of the Achaeans”.

core-import-title = ”{ $title }”
core-import-merge-gone = { $reference }: posten att slå ihop med finns inte längre

## PDF files.

core-import-not-a-pdf = { $name } är inte en PDF.
# The service is a name: Crossref, DataCite.
core-import-details-from = Uppgifterna kommer från { $service }.
core-import-number-unknown = Ett nummer hittades i filen, men databaserna vet inget om det; uppgifterna kommer från själva filen och bör kontrolleras.
core-import-databases-failed = Databaserna kunde inte tillfrågas ({ $error }); uppgifterna kommer från själva filen och bör kontrolleras.

## Zotero.

core-import-zotero-my-library = Mitt bibliotek
core-import-zotero-group = Grupp { $id }
core-import-zotero-the-library = biblioteket { $id } i Zotero
core-import-zotero-own-library = användarens eget bibliotek i Zotero
core-import-zotero-the-collection = samlingen { $key } i Zotero
core-import-zotero-unknown-base = Filen ”{ $name }” hittades inte. Zotero länkar till den från en mapp som Zotero själv valt, och som inte är känd här.
core-import-zotero-empty-item = Posten { $key } i Zotero är tom och utelämnades.
core-import-zotero-alone = { $count ->
    [one] { $count } fil eller anteckning står i Zotero utan någon referens, och utelämnades.
   *[other] { $count } filer och anteckningar står i Zotero utan någon referens, och utelämnades.
}
# The role is Zotero's own name for it: "recipient", "reviewed author".
core-import-zotero-not-a-field = Zotero anger { $name } som { $role }, vilket BibLaTeX inte har något fält för. Namnet utelämnades.
core-import-zotero-collaborator = Zotero anger { $name } som { $role }, vilket BibLaTeX inte har något fält för. Namnet lades bland medarbetarna, och rollen behålls inte.
core-import-zotero-collaborator-unnamed = Zotero anger { $name } i en roll som det inte ger något namn, och BibLaTeX har inget fält för det. Namnet lades bland medarbetarna.
core-import-zotero-left-out = Zoteros fält ”{ $field }” har ingen motsvarighet i BibLaTeX och utelämnades: { $value }

## Zotero's database.

core-import-zotero-no-database = en Zotero-databas ({ $file }) i { $path }
core-import-zotero-copying = kopieringen av { $path } till en tillfällig mapp
core-import-zotero-locked = Zotero håller { $path } låst medan det körs, så den kunde inte läsas. Stäng Zotero och importera igen
core-import-zotero-empty = filen är tom
core-import-zotero-disturbed = Zotero skrev i sin databas medan den lästes. Om något saknas, stäng Zotero och importera igen.
core-import-zotero-backup-read = Zoteros databas kunde inte läsas ({ $error }). Dess säkerhetskopia, { $backup }, lästes i stället: det som ändrats i Zotero sedan kopian gjordes saknas.
core-import-zotero-backup-read-locked = Zotero håller sin databas låst medan det körs, så databasen kunde inte läsas. Dess säkerhetskopia, { $backup }, lästes i stället: det som ändrats i Zotero sedan kopian gjordes saknas. Stäng Zotero och importera igen för att läsa själva databasen.
core-import-zotero-not-a-database = { $path } är inte en databas från Zotero.
core-import-zotero-unreadable = Zotero-databasen har en form som inte kan läsas här: { $what }. Om den skrevs av en gammal version av Zotero, räcker det att öppna den en gång i en aktuell version för att föra den à jour.
core-import-zotero-unreadable-version = Zotero-databasen har en form som inte kan läsas här (version { $version } av Zoteros databas): { $what }. Om den skrevs av en gammal version av Zotero, räcker det att öppna den en gång i en aktuell version för att föra den à jour.
core-import-zotero-no-table = tabellen ”{ $table }” saknas
core-import-zotero-no-column = tabellen ”{ $table }” har ingen kolumn ”{ $column }”
# What is lacking where a table is not there: one of the six below.
core-import-zotero-no-optional = Zotero-databasen har ingen tabell ”{ $table }” av den form som är känd här: { $consequence }.
core-import-zotero-no-bin = poster i Zoteros papperskorg kan inte skiljas från de andra
core-import-zotero-no-collections = samlingarna lästes inte
core-import-zotero-no-attachments = bifogade filer lästes inte
core-import-zotero-no-notes = anteckningarna lästes inte
core-import-zotero-no-keywords = nyckelorden lästes inte
core-import-zotero-no-group-names = gruppbibliotekens namn är inte kända

## PDF files, as they are read for a reference.

core-import-pdf-empty = Filen ”{ $name }” är tom.
core-import-pdf-not-a-pdf = Filen ”{ $name }” är inte en PDF.
core-import-pdf-not-started = ”{ $name }” kunde inte läsas, eftersom ingen process kunde startas för att läsa in den: { $message }
core-import-pdf-unreadable = Filen kunde inte läsas: den är skadad, skyddad av ett lösenord, eller för stor.
core-import-pdf-scan = Filen har inget textlager: den är en inskanning.
core-import-pdf-from-file = Uppgifterna kommer från själva filen, inte från någon katalog, och bör kontrolleras.
core-import-pdf-from-metadata = Ingen DOI eller ISBN hittades i filen; uppgifterna kommer från filens egna metadata och bör kontrolleras.
core-import-pdf-unknown = Ingen DOI eller ISBN hittades i filen, och dess metadata säger inte vad den är: uppgifterna måste fyllas i.

## Tables, from files of text and of sheets.

core-import-table-too-large = Filen rymmer { $size } MB. En tabell läses från en fil på högst { $most } MB.
core-import-table-kinds = Tabeller läses från CSV och annan text med värdena åtskilda av kommatecken, semikolon eller tabbar, och från kalkylblad från LibreOffice (.ods) och Excel (.xlsx, .xls).
core-import-table-empty = Det finns inget i filen.
# The rows are a number, or where the counting was given up, the message below.
core-import-table-rows = Tabellen har { $rows } rader. En tabell i en text kan ha högst { $most }: den är inget kalkylblad.
core-import-table-columns = Tabellen har { $columns } kolumner. En tabell i en text kan ha högst { $most }: den är inget kalkylblad.
core-import-table-more-than = fler än { $count }

## Files brought in, to become documents.

core-import-document-stopped = Läsningen avbröts.
core-import-pdfs-stopped = Utrönandet av vad filerna är avbröts. Inget lades till.
core-import-document-kind = ”{ $file }” är inte av en typ som kan hämtas in. De som kan är Word (DOCX), OpenDocument (ODT), Markdown, HTML, LaTeX, RTF, EPUB, Org, reStructuredText, Typst och ren text.
core-import-document-too-large = ”{ $file }” är större än 50 MB, vilket är mer än vad som kan hämtas in.
core-import-document-too-deep = ”{ $file }” är för djupt kapslad för att hämtas in: dess delar ligger inuti varandra djupare än vad som kan läsas, några hundra nivåer. En sida som sparats från en webbplats kan sparas igen som enkel HTML, eller dess text kopieras till ett nytt dokument.
# The kind is the kind of file: Word (DOCX), plain text.
core-import-document-unreadable = ”{ $file }” kunde inte läsas som { $kind }. Den kan vara skadad, eller av ett annat slag än namnet säger. Pandoc, som läser den, sade: { $message }
core-import-document-pandoc-unreadable = det Pandoc gjorde av ”{ $file }” kunde inte läsas: { $error }
# The title of a document made of a file that has none, nor a name.
core-import-document-untitled = Utan titel
core-import-document-plain-text = ren text
core-import-document-notebook = Jupyter-anteckningsbok

## What the one who brings a file in should know of it.

core-import-document-found = { $count ->
    [one] { $made ->
        [all] { $count } källhänvisning hittades som ännu inte är knuten till någon av dina referenser, gjord av en referenshanterare. Den står kvar som vanlig text, så som den skrevs, och kan gås igenom när filen har hämtats in, och senare.
       *[none] { $count } källhänvisning hittades som ännu inte är knuten till någon av dina referenser. Den står kvar som vanlig text, så som den skrevs, och kan gås igenom när filen har hämtats in, och senare.
    }
   *[other] { $made ->
        [all] { $count } källhänvisningar hittades som ännu inte är knutna till dina referenser, alla gjorda av en referenshanterare. De står kvar som vanlig text, så som de skrevs, och kan gås igenom när filen har hämtats in, och senare.
        [some] { $count } källhänvisningar hittades som ännu inte är knutna till dina referenser, { $some } av dem gjorda av en referenshanterare. De står kvar som vanlig text, så som de skrevs, och kan gås igenom när filen har hämtats in, och senare.
       *[none] { $count } källhänvisningar hittades som ännu inte är knutna till dina referenser. De står kvar som vanlig text, så som de skrevs, och kan gås igenom när filen har hämtats in, och senare.
    }
}
core-import-document-endnote = { $count ->
    [one] { $count } källhänvisning gjord av EndNote hämtas in som den text den visar, och är inte bland de lösa källhänvisningarna: det EndNote säger om verken kunde inte läsas.
   *[other] { $count } källhänvisningar gjorda av EndNote hämtas in som den text de visar, och är inte bland de lösa källhänvisningarna: det EndNote säger om verken kunde inte läsas.
}
core-import-document-bookmarks = { $count ->
    [one] Filen har { $count } källhänvisning i ett bokmärke, och vad den hänvisar till kunde inte läsas: den blir kvar som vanlig text. Zotero sparar dem på annat sätt om dess dokumentinställningar säger det.
   *[other] Filen har { $count } källhänvisningar i bokmärken, och vad de hänvisar till kunde inte läsas: de blir kvar som vanlig text. Zotero sparar dem på annat sätt om dess dokumentinställningar säger det.
}
core-import-document-bibliography = Filen har en litteraturförteckning, under ”{ $heading }”. Den hämtas in som text, liksom resten. Glaukopis gör en egen litteraturförteckning av det som det hänvisas till.
core-import-document-bibliography-made = Filen har en litteraturförteckning, gjord av en referenshanterare. Den hämtas in som text, liksom resten. Glaukopis gör en egen litteraturförteckning av det som det hänvisas till.
core-import-document-tracked = Filen har spårade ändringar. Texten hämtas in som den står när alla ändringarna är godtagna.
core-import-document-comments = Filen har kommentarer i marginalen, som utelämnas.
core-import-document-heading-notes = { $count ->
    [one] En not till en rubrik står i början av texten under den: en rubrik kan inte ha någon not.
   *[other] { $count } noter till rubriker står i början av texten under dem: en rubrik kan inte ha någon not.
}
core-import-document-headings = { $count ->
    [one] { $count } rubrik i ett citat, en lista eller en tabell hämtas in som ett stycke i fetstil.
   *[other] { $count } rubriker i citat, listor eller tabeller hämtas in som stycken i fetstil.
}
core-import-document-rules = { $count ->
    [one] { $count } vågrät linje utelämnas.
   *[other] { $count } vågräta linjer utelämnas.
}
core-import-document-raw = { $count ->
    [one] { $count } stycke rå HTML eller TeX utelämnas.
   *[other] { $count } stycken rå HTML eller TeX utelämnas.
}
core-import-document-pictures-wanting = { $count ->
    [one] { $count } bild som filen rymmer finns inte i texten som lästes, och utelämnas. Den kan stå i sidhuvudet eller sidfoten, eller i en ritning.
   *[other] { $count } bilder som filen rymmer finns inte i texten som lästes, och utelämnas. De kan stå i sidhuvudet eller sidfoten, eller i en ritning.
}

## A picture of a file brought in that is left out, and why.

core-import-document-picture-left-out = Bilden ”{ $name }” utelämnas: { $why }.
core-import-document-picture-kind = den är av en typ som inte läses ({ $kind })
core-import-document-picture-not-read = den är inte en bild av en typ som läses
core-import-document-picture-unreadable = den kunde inte läsas
core-import-document-picture-network = den ligger på nätet, och därifrån hämtas inget
core-import-document-picture-not-taken-out = den kunde inte tas ut ur filen
core-import-document-picture-outside = den ligger inte i filen utan på annat håll på den här datorn, och tas inte därifrån
core-import-document-picture-outside-folder = den ligger utanför mappen för filen som hämtas in, som bara tar filerna i sin egen mapp och under den
core-import-document-picture-not-found = den hittades inte där filen som hämtas in säger att den ligger
core-import-document-picture-too-large = den är större än 50 MB
core-import-document-picture-file-unreadable = filen kunde inte läsas

## What a file brought in takes in from other files (LaTeX's \input, the includes
## of reStructuredText, Org, AsciiDoc and Typst), and what was left out.
## $name is the file as the file brought in names it.

core-import-document-include-outside = Filen ”{ $name }”, som tas in, ligger utanför mappen för filen som hämtas in och utelämnades: en fil som hämtas in läser bara filerna i sin egen mapp och under den.
core-import-document-include-not-found = Filen ”{ $name }”, som tas in, hittades inte i mappen för filen som hämtas in och utelämnades.
core-import-document-include-network = ”{ $name }”, som tas in, ligger på nätet, och inget hämtas därifrån: den utelämnades.
core-import-document-include-unreadable = Filen ”{ $name }”, som tas in, kunde inte läsas som text (UTF-8) och utelämnades.
core-import-document-include-circle = Filen ”{ $name }” tar in sig själv, genom de filer den tar in; den lästes en gång.
core-import-document-include-too-deep = Filen ”{ $name }” utelämnades: filerna som tas in tar in andra i mer än { $count } led.
core-import-document-include-too-large = Filen ”{ $name }” utelämnades: med filerna som tas in skulle den bli större än 50 MB.
# A Typst module imported as a whole (#import "file.typ" or #import "file.typ" as name).
core-import-document-include-module = Typst-filen ”{ $name }” importeras som helhet, under ett eget namn, vilket inte läses här; den utelämnades. Det som importeras från den med namn läses.

## A file of text that is neither UTF-8 nor UTF-16, brought in as references, a document or a table.

# $name is the name of the file.
core-import-read-as-western = ”{ $name }” är varken skriven i UTF-8 eller i UTF-16, och lästes som västeuropeisk (Windows-1252). Bokstäver i andra alfabet kan ha blivit fel: för att vara säker, spara filen som UTF-8 och hämta in den igen.
