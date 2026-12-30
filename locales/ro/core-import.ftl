# What the core says of references brought in from elsewhere, in English.
# See locales/README.md.

## Where the references came from, as the list of them says: "3 references in pasted text".

core-import-pasted = text lipit
core-import-files = { $count ->
    [one] un fișier
    [few] { $count } fișiere
   *[other] { $count } de fișiere
}

## Files of BibTeX and BibLaTeX.

core-import-file-not-found = Fișierul „{ $name }” nu a fost găsit.
core-import-empty-entry = Rândul { $line }: intrarea „{ $key }” este goală și a fost lăsată afară.
# Where in a file a reference that has no key was found.
core-import-origin-line = rândul { $line }
core-import-origin-key-line = { $key }, rândul { $line }

## What went wrong as the references were taken in, each after the reference
## it concerns: Nagy 1979 “The Best of the Achaeans”.

core-import-title = „{ $title }”
core-import-merge-gone = { $reference }: intrarea cu care trebuia unită nu mai este acolo

## PDF files.

core-import-not-a-pdf = { $name } nu este un PDF.
# The service is a name: Crossref, DataCite.
core-import-details-from = Datele sunt de la { $service }.
core-import-number-unknown = În fișier s-a găsit un număr, dar bazele de date nu știu nimic despre el; datele sunt din fișierul însuși și ar trebui verificate.
core-import-databases-failed = Bazele de date nu au putut fi întrebate ({ $error }); datele sunt din fișierul însuși și ar trebui verificate.

## Zotero.

core-import-zotero-my-library = Biblioteca mea
core-import-zotero-group = Grupul { $id }
core-import-zotero-the-library = biblioteca { $id } din Zotero
core-import-zotero-own-library = biblioteca proprie a utilizatorului din Zotero
core-import-zotero-the-collection = colecția { $key } din Zotero
core-import-zotero-unknown-base = Fișierul „{ $name }” nu a fost găsit. Zotero trimite la el dintr-un dosar ales de el, care nu este cunoscut aici.
core-import-zotero-empty-item = Articolul { $key } din Zotero este gol și a fost lăsat afară.
core-import-zotero-alone = { $count ->
    [one] { $count } fișier sau notă stă în Zotero sub nicio referință și a fost lăsat afară.
    [few] { $count } fișiere și note stau în Zotero sub nicio referință și au fost lăsate afară.
   *[other] { $count } de fișiere și note stau în Zotero sub nicio referință și au fost lăsate afară.
}
# The role is Zotero's own name for it: "recipient", "reviewed author".
core-import-zotero-not-a-field = Zotero îl numește pe { $name } ca { $role }, pentru care BibLaTeX nu are câmp. Numele a fost lăsat afară.
core-import-zotero-collaborator = Zotero îl numește pe { $name } ca { $role }, pentru care BibLaTeX nu are câmp. Numele a fost pus printre colaboratori, iar rolul nu se păstrează.
core-import-zotero-collaborator-unnamed = Zotero îl numește pe { $name } într-un rol căruia nu îi dă nume, iar BibLaTeX nu are câmp pentru asta. Numele a fost pus printre colaboratori.
core-import-zotero-left-out = Câmpul „{ $field }” din Zotero nu are corespondent în BibLaTeX și a fost lăsat afară: { $value }

## Zotero's database.

core-import-zotero-no-database = o bază de date Zotero ({ $file }) în { $path }
core-import-zotero-copying = la copierea { $path } într-un dosar temporar
core-import-zotero-locked = Zotero ține { $path } încuiat cât timp rulează, așa că nu s-a putut citi. Închideți Zotero și importați din nou
core-import-zotero-empty = fișierul este gol
core-import-zotero-disturbed = Zotero scria în baza lui de date în timp ce era citită. Dacă lipsește ceva, închideți Zotero și importați din nou.
core-import-zotero-backup-read = Baza de date a lui Zotero nu s-a putut citi ({ $error }). S-a citit în schimb copia ei de siguranță, { $backup }: ce s-a schimbat în Zotero de când a fost făcută copia lipsește.
core-import-zotero-backup-read-locked = Zotero își ține baza de date încuiată cât timp rulează, așa că baza de date nu s-a putut citi. S-a citit în schimb copia ei de siguranță, { $backup }: lipsește ce s-a schimbat în Zotero de când a fost făcută copia. Închideți Zotero și importați din nou ca să se citească baza de date însăși.
core-import-zotero-not-a-database = { $path } nu este o bază de date a lui Zotero.
core-import-zotero-unreadable = Baza de date Zotero are o formă care nu se poate citi aici: { $what }. Dacă a fost scrisă de o versiune veche de Zotero, deschiderea ei o dată într-una curentă o aduce la zi.
core-import-zotero-unreadable-version = Baza de date Zotero are o formă care nu se poate citi aici (versiunea { $version } a bazei de date Zotero): { $what }. Dacă a fost scrisă de o versiune veche de Zotero, deschiderea ei o dată într-una curentă o aduce la zi.
core-import-zotero-no-table = tabelul „{ $table }” lipsește
core-import-zotero-no-column = tabelul „{ $table }” nu are coloana „{ $column }”
# What is lacking where a table is not there: one of the six below.
core-import-zotero-no-optional = Baza de date Zotero nu are tabelul „{ $table }” în forma cunoscută aici: { $consequence }.
core-import-zotero-no-bin = articolele din coșul lui Zotero nu se pot deosebi de celelalte
core-import-zotero-no-collections = colecțiile nu au fost citite
core-import-zotero-no-attachments = fișierele atașate nu au fost citite
core-import-zotero-no-notes = notele nu au fost citite
core-import-zotero-no-keywords = cuvintele-cheie nu au fost citite
core-import-zotero-no-group-names = numele bibliotecilor de grup nu sunt cunoscute

## PDF files, as they are read for a reference.

core-import-pdf-empty = Fișierul „{ $name }” este gol.
core-import-pdf-not-a-pdf = Fișierul „{ $name }” nu este un PDF.
core-import-pdf-not-started = „{ $name }” nu s-a putut citi, fiindcă nu s-a putut porni niciun proces care să-l citească: { $message }
core-import-pdf-unreadable = Fișierul nu s-a putut citi: este stricat, apărat de o parolă sau prea mare.
core-import-pdf-scan = Fișierul nu are strat de text: este o scanare.
core-import-pdf-from-file = Datele sunt din fișierul însuși, nu dintr-un catalog, și ar trebui verificate.
core-import-pdf-from-metadata = În fișier nu s-a găsit niciun DOI sau ISBN; datele sunt din metadatele fișierului și ar trebui verificate.
core-import-pdf-unknown = În fișier nu s-a găsit niciun DOI sau ISBN, iar metadatele lui nu spun ce este: datele trebuie completate.

## Tables, from files of text and of sheets.

core-import-table-too-large = Fișierul are { $size } MB. Un tabel se citește dintr-un fișier de cel mult { $most } MB.
core-import-table-kinds = Tabelele se citesc din CSV și din alte texte cu valorile despărțite prin virgule, puncte și virgule sau tabulatori, și din foile de calcul LibreOffice (.ods) și Excel (.xlsx, .xls).
core-import-table-empty = Nu este nimic în fișier.
# The rows are a number, or where the counting was given up, the message below.
core-import-table-rows = Rândurile tabelului: { $rows }. Un tabel dintr-un text poate avea cel mult { $most }: nu este o foaie de calcul.
core-import-table-columns = Coloanele tabelului: { $columns }. Un tabel dintr-un text poate avea cel mult { $most }: nu este o foaie de calcul.
core-import-table-more-than = mai mult de { $count }

## Files brought in, to become documents.

core-import-document-stopped = Citirea a fost oprită.
core-import-pdfs-stopped = Aflarea a ceea ce sunt fișierele a fost oprită. Nu s-a adăugat nimic.
core-import-document-kind = „{ $file }” nu este de un fel care se poate aduce. Se pot aduce Word (DOCX), OpenDocument (ODT), Markdown, HTML, LaTeX, RTF, EPUB, Org, reStructuredText, Typst și text simplu.
core-import-document-too-large = „{ $file }” are peste 50 MB, mai mult decât se poate aduce.
core-import-document-too-deep = „{ $file }” este îmbucat prea adânc ca să poată fi adus: părțile lui stau una în alta mai adânc decât se poate citi, câteva sute de niveluri. O pagină salvată de pe un site se poate salva din nou ca HTML simplu, sau textul ei se poate copia într-un document nou.
# The kind is the kind of file: Word (DOCX), plain text.
core-import-document-unreadable = „{ $file }” nu s-a putut citi ca { $kind }. Poate fi stricat sau de alt fel decât spune numele lui. Pandoc, care îl citește, a spus: { $message }
core-import-document-pandoc-unreadable = ce a făcut Pandoc din „{ $file }” nu s-a putut citi: { $error }
# The title of a document made of a file that has none, nor a name.
core-import-document-untitled = Fără titlu
core-import-document-plain-text = text simplu
core-import-document-notebook = caiet Jupyter

## What the one who brings a file in should know of it.

core-import-document-found = { $count ->
    [one] { $made ->
        [all] S-a găsit { $count } citare care nu este încă legată de una dintre referințele dumneavoastră, făcută de un gestionar de referințe. Stă ca textul în care a fost scrisă și poate fi parcursă după ce fișierul a fost adus, și mai târziu.
       *[none] S-a găsit { $count } citare care nu este încă legată de una dintre referințele dumneavoastră. Stă ca textul în care a fost scrisă și poate fi parcursă după ce fișierul a fost adus, și mai târziu.
    }
    [few] { $made ->
        [all] S-au găsit { $count } citări care nu sunt încă legate de referințele dumneavoastră, toate făcute de un gestionar de referințe. Stau ca textul în care au fost scrise și pot fi parcurse după ce fișierul a fost adus, și mai târziu.
        [some] S-au găsit { $count } citări care nu sunt încă legate de referințele dumneavoastră, { $some } dintre ele făcute de un gestionar de referințe. Stau ca textul în care au fost scrise și pot fi parcurse după ce fișierul a fost adus, și mai târziu.
       *[none] S-au găsit { $count } citări care nu sunt încă legate de referințele dumneavoastră. Stau ca textul în care au fost scrise și pot fi parcurse după ce fișierul a fost adus, și mai târziu.
    }
   *[other] { $made ->
        [all] S-au găsit { $count } de citări care nu sunt încă legate de referințele dumneavoastră, toate făcute de un gestionar de referințe. Stau ca textul în care au fost scrise și pot fi parcurse după ce fișierul a fost adus, și mai târziu.
        [some] S-au găsit { $count } de citări care nu sunt încă legate de referințele dumneavoastră, { $some } dintre ele făcute de un gestionar de referințe. Stau ca textul în care au fost scrise și pot fi parcurse după ce fișierul a fost adus, și mai târziu.
       *[none] S-au găsit { $count } de citări care nu sunt încă legate de referințele dumneavoastră. Stau ca textul în care au fost scrise și pot fi parcurse după ce fișierul a fost adus, și mai târziu.
    }
}
core-import-document-endnote = { $count ->
    [one] { $count } citare făcută de EndNote este adusă ca textul pe care îl arată și nu este printre citările nelegate: ce spune EndNote despre lucrări nu s-a putut citi.
    [few] { $count } citări făcute de EndNote sunt aduse ca textul pe care îl arată și nu sunt printre citările nelegate: ce spune EndNote despre lucrări nu s-a putut citi.
   *[other] { $count } de citări făcute de EndNote sunt aduse ca textul pe care îl arată și nu sunt printre citările nelegate: ce spune EndNote despre lucrări nu s-a putut citi.
}
core-import-document-bookmarks = { $count ->
    [one] Fișierul ține { $count } citare într-un semn de carte, iar ce citează nu s-a putut citi: este text așa cum stă. Zotero le ține altfel acolo unde preferințele lui pentru document spun așa.
    [few] Fișierul ține { $count } citări în semne de carte, iar ce citează nu s-a putut citi: sunt text așa cum stau. Zotero le ține altfel acolo unde preferințele lui pentru document spun așa.
   *[other] Fișierul ține { $count } de citări în semne de carte, iar ce citează nu s-a putut citi: sunt text așa cum stau. Zotero le ține altfel acolo unde preferințele lui pentru document spun așa.
}
core-import-document-bibliography = Fișierul are o bibliografie, sub „{ $heading }”. Este adusă ca text, ca și restul. Glaukopis face singur o bibliografie din ce se citează.
core-import-document-bibliography-made = Fișierul are o bibliografie, făcută de gestionarul lui de referințe. Este adusă ca text, ca și restul. Glaukopis face singur o bibliografie din ce se citează.
core-import-document-tracked = Fișierul are modificări urmărite. Textul este adus așa cum stă când toate sunt primite.
core-import-document-comments = Fișierul are comentarii pe margine, care sunt lăsate afară.
core-import-document-heading-notes = { $count ->
    [one] O notă la un titlu stă la începutul textului de sub el: un titlu nu poate avea notă.
    [few] { $count } note la titluri stau la începutul textului de sub ele: un titlu nu poate avea notă.
   *[other] { $count } de note la titluri stau la începutul textului de sub ele: un titlu nu poate avea notă.
}
core-import-document-headings = { $count ->
    [one] { $count } titlu dintr-un citat, o listă sau un tabel este adus ca paragraf aldin.
    [few] { $count } titluri dintr-un citat, o listă sau un tabel sunt aduse ca paragrafe aldine.
   *[other] { $count } de titluri dintr-un citat, o listă sau un tabel sunt aduse ca paragrafe aldine.
}
core-import-document-rules = { $count ->
    [one] { $count } linie orizontală este lăsată afară.
    [few] { $count } linii orizontale sunt lăsate afară.
   *[other] { $count } de linii orizontale sunt lăsate afară.
}
core-import-document-raw = { $count ->
    [one] { $count } bucată de HTML sau TeX brut este lăsată afară.
    [few] { $count } bucăți de HTML sau TeX brut sunt lăsate afară.
   *[other] { $count } de bucăți de HTML sau TeX brut sunt lăsate afară.
}
core-import-document-pictures-wanting = { $count ->
    [one] { $count } imagine pe care o ține fișierul nu este în textul citit și este lăsată afară. Poate sta în antetul sau în subsolul paginilor, ori într-un desen.
    [few] { $count } imagini pe care le ține fișierul nu sunt în textul citit și sunt lăsate afară. Pot sta în antetul sau în subsolul paginilor, ori într-un desen.
   *[other] { $count } de imagini pe care le ține fișierul nu sunt în textul citit și sunt lăsate afară. Pot sta în antetul sau în subsolul paginilor, ori într-un desen.
}

## A picture of a file brought in that is left out, and why.

core-import-document-picture-left-out = Imaginea „{ $name }” este lăsată afară: { $why }.
core-import-document-picture-kind = este de un fel care nu se citește ({ $kind })
core-import-document-picture-not-read = nu este o imagine de un fel care se citește
core-import-document-picture-unreadable = nu s-a putut citi
core-import-document-picture-network = este în rețea, și de acolo nu se ia nimic
core-import-document-picture-not-taken-out = nu s-a putut scoate din fișier
core-import-document-picture-outside = nu este în fișier, ci altundeva pe acest calculator, și de acolo nu se ia
core-import-document-picture-outside-folder = este în afara dosarului fișierului adus, care ia numai fișierele din dosarul lui și de sub el
core-import-document-picture-not-found = nu a fost găsită acolo unde spune fișierul adus că este
core-import-document-picture-too-large = are peste 50 MB
core-import-document-picture-file-unreadable = fișierul nu s-a putut citi

## What a file brought in takes in from other files (LaTeX's \input, the includes
## of reStructuredText, Org, AsciiDoc and Typst), and what was left out.
## $name is the file as the file brought in names it.

core-import-document-include-outside = Fișierul „{ $name }”, care se ia în text, este în afara dosarului fișierului adus și a fost lăsat afară: un fișier adus citește numai fișierele din dosarul lui și de sub el.
core-import-document-include-not-found = Fișierul „{ $name }”, care se ia în text, nu a fost găsit în dosarul fișierului adus și a fost lăsat afară.
core-import-document-include-network = „{ $name }”, care se ia în text, este în rețea, și de acolo nu se ia nimic: a fost lăsat afară.
core-import-document-include-unreadable = Fișierul „{ $name }”, care se ia în text, nu s-a putut citi ca text (UTF-8) și a fost lăsat afară.
core-import-document-include-circle = Fișierul „{ $name }” se ia pe sine în text, prin fișierele pe care le ia; a fost citit o dată.
core-import-document-include-too-deep = Fișierul „{ $name }” a fost lăsat afară: fișierele luate în text iau altele la o adâncime mai mare de { $count }.
core-import-document-include-too-large = Fișierul „{ $name }” a fost lăsat afară: cu fișierele luate în text, ar avea peste 50 MB.
# A Typst module imported as a whole (#import "file.typ" or #import "file.typ" as name).
core-import-document-include-module = Fișierul Typst „{ $name }” este importat ca întreg, sub un nume al lui, ceea ce nu se citește aici; a fost lăsat afară. Ce se importă din el pe nume se citește.

## A file of text that is neither UTF-8 nor UTF-16, brought in as references, a document or a table.

# $name is the name of the file.
core-import-read-as-western = „{ $name }” nu este scris nici în UTF-8, nici în UTF-16 și a fost citit ca vest-european (Windows-1252). Literele altor alfabete pot fi ieșit greșit: ca să fiți siguri, salvați fișierul ca UTF-8 și aduceți-l din nou.
