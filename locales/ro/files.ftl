# The files of the library, images among them: in folders of their own,
# each file belonging to no reference, to one or to several. The view stands
# in the library's place.

files-title = Fișiere
files-all = Toate fișierele
files-file = Fișier
files-unread = Fișierele nu s-au putut citi
files-count = { $count ->
    [one] { $count } fișier
    [few] { $count } fișiere
   *[other] { $count } de fișiere
}
files-shown-of = { $shown } din { $count ->
    [one] { $count } fișier
    [few] { $count } fișiere
   *[other] { $count } de fișiere
}
files-selected-of = { $selected } selectate din { $count }
files-selected = { $count ->
    [one] { $count } fișier selectat
    [few] { $count } fișiere selectate
   *[other] { $count } de fișiere selectate
}

## The types of files (a type, never a kind: kind is a paragraph's and a run of words').

files-kind = Tip de fișier
files-kind-pdf = PDF
files-kind-picture = Imagine
files-kind-document = Fișier text
files-kind-font = Font
files-kind-other = Alt fișier

## Taking in.

files-add = Adaugă fișiere…
files-add-title = Adaugă fișiere
files-add-folder = Adaugă un dosar…
files-add-folder-title = Adaugă un dosar
files-more = Alte moduri de a adăuga
files-taking-in = { $count ->
    [one] Se preia un fișier…
    [few] Se preiau { $count } fișiere și dosare…
   *[other] Se preiau { $count } de fișiere și dosare…
}
files-taking-in-progress = Se preia { $done } din { $count }: { $name }
files-taken-in = { $count ->
    [one] Un fișier preluat
    [few] { $count } fișiere preluate
   *[other] { $count } de fișiere preluate
}
files-same = { $count ->
    [one] unul era deja aici
    [few] { $count } erau deja aici
   *[other] { $count } erau deja aici
}
files-folders-made = { $count ->
    [one] un dosar făcut
    [few] { $count } dosare făcute
   *[other] { $count } de dosare făcute
}
files-problems = { $count ->
    [one] unul nu s-a putut citi
    [few] { $count } nu s-au putut citi
   *[other] { $count } nu s-au putut citi
}
files-taken-none = Nu s-a preluat nimic
files-take-in-failed = Fișierele nu s-au putut prelua

## Empty, searched and filtered.

files-empty = Niciun fișier încă
files-empty-text = Adăugați fișiere sau un dosar, sau trageți-le aici. Se păstrează orice tip de fișier, iar un dosar își păstrează dosarele din el.
files-folder-empty = Nimic în acest dosar
files-folder-empty-text = Trageți fișiere aici, de pe calculator sau din alt dosar.
files-search = Caută printre fișiere
files-search-in = Caută în { $name }
files-search-clear = Șterge căutarea
files-nothing-found = Nu s-a găsit nimic
files-nothing-found-text = Niciun fișier nu are aceste cuvinte în nume sau în referința lui.
files-nothing-passes = Niciun fișier de aici nu trece de filtre.
files-filters = Filtrează
files-filters-on = { $count ->
    [one] Filtru: unul activ
    [few] Filtru: { $count } active
   *[other] Filtru: { $count } active
}
files-filter-kind = Tip
files-filter-all = Toate tipurile
files-filter-pdf = PDF-uri
files-filter-picture = Imagini
files-filter-document = Fișiere text
files-filter-font = Fonturi
files-filter-other = Alte fișiere
files-filter-unassigned = Numai neatribuite
files-filter-search-all = Caută în toate dosarele
# A row of a type over the folders, with no file of it.
files-type-empty = Niciun fișier de acest tip
files-filter-clear = Șterge filtrele
files-sort = Ordonează
files-sort-name = După nume
files-sort-reference = După referință
files-sort-added = După data adăugării
files-sort-size = După mărime
# Which way the files are sorted, in the menu of Sort under what they are sorted by: the words fit what that is.
files-sort-a-z = De la A la Z
files-sort-z-a = De la Z la A
files-sort-newest = Cele mai noi întâi
files-sort-oldest = Cele mai vechi întâi
files-sort-largest = Cele mai mari întâi
files-sort-smallest = Cele mai mici întâi
files-sort-pdfs-first = PDF-urile întâi
files-sort-others-first = Celelalte fișiere întâi

## The list.

files-no-reference = Fără referință
files-missing = lipsește
files-reveal = Arată în gestionarul de fișiere
files-move = Mută…
files-move-to = Mută în
files-move-failed = Fișierul nu s-a putut muta
files-at-top = Nivelul de sus

## Folders.

files-folders = Dosare
files-folders-hint = Dosarele țin fișierele în ordine: un singur loc pentru fiecare fișier. Un dosar adăugat își păstrează dosarele din el.
files-folder-new = Dosar nou
files-folder-new-in = Dosar nou în { $name }
files-folder-new-inside = Dosar nou înăuntru
files-folder-name = Numele dosarului
files-folder-name-failed = Dosarul nu s-a putut numi
files-folder-move-to = Mută în
files-folder-to-top = La nivelul de sus
files-folder-move-failed = Dosarul nu s-a putut muta
files-folder-expand = Deschide
files-folder-collapse = Închide
files-folder-delete = Șterge dosarul
files-folder-delete-title = Ștergeți dosarul „{ $name }”?
files-folder-delete-empty = Dosarul este gol.
files-folder-delete-subfolders = { $count ->
    [one] Dosarul cuprinde un subdosar. Ce să se întâmple cu el?
    [few] Dosarul cuprinde { $count } subdosare. Ce să se întâmple cu ele?
   *[other] Dosarul cuprinde { $count } de subdosare. Ce să se întâmple cu ele?
}
files-folder-move-up = Mută un nivel mai sus
files-folder-delete-all-under = Șterge toate dosarele de sub acesta
files-folder-delete-files = { $count ->
    [one] Dosarul cuprinde un fișier. Ce să se întâmple cu el?
    [few] Dosarul cuprinde { $count } fișiere. Ce să se întâmple cu ele?
   *[other] Dosarul cuprinde { $count } de fișiere. Ce să se întâmple cu ele?
}
files-folder-delete-files-under = { $count ->
    [one] Dosarul și dosarele de sub el cuprind un fișier. Ce să se întâmple cu el?
    [few] Dosarul și dosarele de sub el cuprind { $count } fișiere. Ce să se întâmple cu ele?
   *[other] Dosarul și dosarele de sub el cuprind { $count } de fișiere. Ce să se întâmple cu ele?
}
# Said after the question above, where files to be deleted belong to references.
files-folder-delete-files-assigned = { $count ->
    [one] Unul dintre ele aparține unei referințe, care l-ar pierde.
    [few] { $count } dintre ele aparțin unor referințe, care le-ar pierde.
   *[other] { $count } dintre ele aparțin unor referințe, care le-ar pierde.
}
files-folder-files-to-parent = Pune-le în dosarul de deasupra
files-folder-files-delete = Șterge
files-folder-delete-failed = Dosarul nu s-a putut șterge

## The pane of a file.

files-name = Nume
files-references = Referințe
files-unassigned = Neatribuit: fișierul nu aparține niciunei referințe.
files-assign = Atribuie unei referințe…
files-assign-title = Atribuie „{ $name }” unei referințe
files-assign-failed = Fișierul nu s-a putut atribui
files-unassign = Ia de la „{ $name }”
files-unassign-failed = Fișierul nu s-a putut lua de la referință
files-about = Detaliile fișierului
files-size = Mărimea fișierului
files-pages = Pagini
# $text is one of the three below.
files-pdf-pages = { $count ->
    [one] { $count } pagină · { $text }
    [few] { $count } pagini · { $text }
   *[other] { $count } de pagini · { $text }
}
files-pdf-has-text = are text
files-pdf-no-text = fără text
# Shown as the pages of a PDF that could not be looked at; the reason is what the reading said.
files-pdf-unread = nu s-a putut citi: { $reason }
files-pdf-some-text = { $count ->
    [one] o pagină fără text
    [few] { $count } pagini fără text
   *[other] { $count } de pagini fără text
}
files-added = Adăugat
files-origin = A venit din
files-searchable = Fă-l căutabil…
files-read-into = Importă-i textul…
files-read-text = Citește textul…
# A copy of an image without what the file says of itself: where and when a
# photograph was taken, with what, and by whom.
files-without-details = Copiază fără metadate
files-without-details-done = Păstrat ca { $name }
files-without-details-nothing = Nu sunt metadate de scos
files-without-details-failed = Metadatele nu s-au putut scoate
files-bring-in = Adu ca elemente…
files-rename-failed = Fișierul nu s-a putut redenumi

## Removing.

files-remove = Scoate
files-remove-title = Scoateți „{ $name }”?
files-remove-message = Fișierul se șterge.
files-remove-message-assigned = { $count ->
    [one] Fișierul aparține referinței { $names }, care îl pierde. Se șterge.
    [few] Fișierul aparține la { $count } referințe, { $names }, care îl pierd. Se șterge.
   *[other] Fișierul aparține la { $count } de referințe, { $names }, care îl pierd. Se șterge.
}
files-remove-many-title = { $count ->
    [one] Scoateți { $count } fișier?
    [few] Scoateți { $count } fișiere?
   *[other] Scoateți { $count } de fișiere?
}
files-remove-many-message = Fișierele se șterg.
files-remove-many-assigned = { $count ->
    [one] Unul dintre ele aparține unei referințe, care îl pierde. Se șterg.
    [few] { $count } dintre ele aparțin unor referințe, care le pierd. Se șterg.
   *[other] { $count } dintre ele aparțin unor referințe, care le pierd. Se șterg.
}
files-remove-failed = Fișierul nu s-a putut scoate
# Said in the question where removing the files leaves folders empty; folders empty before are not counted.
files-remove-folders-left = { $count ->
    [one] Un dosar rămâne gol.
    [few] { $count } dosare rămân goale.
   *[other] { $count } de dosare rămân goale.
}
files-remove-with-folders = Scoate, cu dosarele goale
files-remove-keep-folders = Scoate, păstrează dosarele
files-removing = { $count ->
    [one] Se scoate { $count } fișier…
    [few] Se scot { $count } fișiere…
   *[other] Se scot { $count } de fișiere…
}
files-removed = { $count ->
    [0] Niciun fișier scos
    [one] Un fișier scos
    [few] { $count } fișiere scoase
   *[other] { $count } de fișiere scoase
}
files-removed-folders = { $count ->
    [one] cu ele, un dosar gol
    [few] cu ele, { $count } dosare goale
   *[other] cu ele, { $count } de dosare goale
}
# When references are deleted: their files go too, unless another reference has them.
files-remove-with-files = Șterge cu fișierele

## Choosing a reference.

files-choose-reference = Alegeți o referință
files-choose-search = Căutați după autor, titlu sau an
files-choose-references = Referințe
files-choose-none = Nicio referință nu are aceste cuvinte.
files-choose-empty = Nu aveți încă nicio referință.
files-choose-more = … și încă { $count }: căutați ca să le găsiți
files-choose-files = Fișiere
files-choose-files-search = Căutați după nume, sau după lucrarea căreia îi aparține un fișier
files-choose-files-none = Niciun fișier nu se potrivește
files-choose-add = { $count ->
    [0] Adaugă fișiere
    [one] Adaugă un fișier
    [few] Adaugă { $count } fișiere
   *[other] Adaugă { $count } de fișiere
}
files-added-to = { $count ->
    [one] Un fișier adăugat la „{ $title }”
    [few] { $count } fișiere adăugate la „{ $title }”
   *[other] { $count } de fișiere adăugate la „{ $title }”
}
files-choose-new = Referință nouă…
files-choose = Alege

## Nothing selected.

files-none-selected = Niciun fișier selectat
files-none-selected-text = Selectați un fișier ca să-i vedeți detaliile.
# $name is the folder in view, or “All files”.
files-tally = { $name }: { $count ->
    [one] un fișier
    [few] { $count } fișiere
   *[other] { $count } de fișiere
}, { $unassigned } fără referință

## The going-through: files given to their references.

files-go-through-head = Atribuie fișiere referințelor…
files-go-through-chosen = { $count ->
    [one] Parcurge-l…
    [few] Parcurge cele { $count }…
   *[other] Parcurge cele { $count }…
}
files-go-through-nothing = Fiecare fișier de aici aparține unei referințe
files-folder-go-through = Parcurge fișierele neatribuite…
# The bar at the head of the files, while files of the folder in view belong to no reference.
files-unassigned-here = { $count ->
    [one] Un fișier de aici nu aparține niciunei referințe.
    [few] { $count } fișiere de aici nu aparțin niciunei referințe.
   *[other] { $count } de fișiere de aici nu aparțin niciunei referințe.
}
files-unassigned-go = Parcurge-le…
files-unassigned-hide = Ascunde
files-going-title = Atribuie fișiere referințelor
files-going-subtitle = { $count ->
    [one] Un fișier
    [few] { $count } fișiere
   *[other] { $count } de fișiere
}
files-going-finding = { $count ->
    [one] Se află ce este fișierul…
    [few] Se află ce sunt cele { $count } fișiere…
   *[other] Se află ce sunt cele { $count } de fișiere…
}
files-going-progress = { $done } din { $count }: { $name }
files-going-finding-hint = În fiecare fișier se caută un identificator și un titlu, i se citește numele, iar prima lui pagină se compară cu referințele dumneavoastră. Ce se află se păstrează cât timp aplicația este deschisă.
files-going-stop = Oprește
files-going-failed = Nu s-a putut afla ce sunt fișierele
files-going-all-certain = { $count ->
    [one] Cel găsit cu siguranță:
    [few] Toate cele { $count } găsite cu siguranță:
   *[other] Toate cele { $count } găsite cu siguranță:
}
files-going-all-probable = { $count ->
    [one] Cel găsit ca probabil:
    [few] Toate cele { $count } găsite ca probabile:
   *[other] Toate cele { $count } găsite ca probabile:
}
files-going-all-new = { $count ->
    [one] Cel nou, de la servicii:
    [few] Toate cele { $count } noi, de la servicii:
   *[other] Toate cele { $count } noi, de la servicii:
}
files-going-all-nothing = { $count ->
    [one] Cel pentru care nu s-a găsit nimic:
    [few] Cele { $count } pentru care nu s-a găsit nimic:
   *[other] Cele { $count } pentru care nu s-a găsit nimic:
}
files-going-this-new = Referință nouă
files-going-show-all = Arată toate cele { $count }
files-going-what = Referința pentru { $name }
files-going-this = Aceasta
files-going-other = Alta…
files-going-new = Referință nouă…
files-going-later = Mai târziu
files-going-certain = sigură
files-going-probable = probabilă
files-going-which = Referința propusă
# $origin is where the description comes from: a service, or the file.
files-going-lookup = O referință nouă · din { $origin }
files-going-nothing = Nu s-a găsit nimic
files-going-chosen = Aleasă
files-going-made-here = Făcută aici
files-going-none = Niciunul dintre fișiere nu s-a putut parcurge.
# The files the going-through did not reach, as when it was stopped: they keep no reference, and the bar offers them again.
files-going-not-reached = { $count ->
    [one] Un fișier nu a fost parcurs. Rămâne cum este, pentru altă dată.
    [few] { $count } fișiere nu au fost parcurse. Rămân cum sunt, pentru altă dată.
   *[other] { $count } de fișiere nu au fost parcurse. Rămân cum sunt, pentru altă dată.
}
files-going-counts = { $assign } de atribuit, { $later } mai târziu
files-going-done = { $count ->
    [0] Nimic de dat
    [one] Dă un fișier referinței lui
    [few] Dă { $count } fișiere referințelor lor
   *[other] Dă { $count } de fișiere referințelor lor
}
files-going-applying = Se dau fișierele referințelor lor…
files-going-source = Fișierele
files-going-assigned = { $count ->
    [0] Niciun fișier atribuit
    [one] Un fișier atribuit
    [few] { $count } fișiere atribuite
   *[other] { $count } de fișiere atribuite
}
files-going-made = { $count ->
    [one] o referință nouă
    [few] { $count } referințe noi
   *[other] { $count } de referințe noi
}
files-going-later-count = { $count ->
    [one] unul lăsat pentru mai târziu
    [few] { $count } lăsate pentru mai târziu
   *[other] { $count } lăsate pentru mai târziu
}
files-going-undo = Anulează acțiunea
files-going-undone = { $count ->
    [0] Niciun fișier luat înapoi
    [one] Un fișier luat înapoi
    [few] { $count } fișiere luate înapoi
   *[other] { $count } de fișiere luate înapoi
}
files-going-undone-made = { $count ->
    [one] o referință nouă scoasă
    [few] { $count } referințe noi scoase
   *[other] { $count } de referințe noi scoase
}
# In the menu of the head of the files, while the last going-through can be undone.
files-undo-last = { $count ->
    [one] Anulează: un fișier dat referinței lui
    [few] Anulează: { $count } fișiere date referințelor lor
   *[other] Anulează: { $count } de fișiere date referințelor lor
}

## Exporting.

files-export-folder-title = Alegeți dosarul în care să se exporte
files-export-title = { $count ->
    [one] Exportă un fișier
    [few] Exportă { $count } fișiere
   *[other] Exportă { $count } de fișiere
}
files-export-all-what = Fiecare fișier se scrie în dosarul pe care îl alegeți acum, sub numele referinței lui, Autor An - Titlu, sau sub al lui unde nu are referință; dosarele dumneavoastră devin dosare în el.
files-export-folder-what = Fișierele dosarului se scriu în cel pe care îl alegeți acum, sub numele referințelor lor, sau sub ale lor unde nu au referință; dosarele de sub el devin dosare în el.
files-export-files-what = { $count ->
    [one] Fișierul se scrie în dosarul pe care îl alegeți acum, sub numele referinței lui, sau sub al lui unde nu are referință.
    [few] Fișierele se scriu în dosarul pe care îl alegeți acum, sub numele referințelor lor, sau sub ale lor unde nu au referință.
   *[other] Fișierele se scriu în dosarul pe care îl alegeți acum, sub numele referințelor lor, sau sub ale lor unde nu au referință.
}
files-export-bib = Cu un references.bib
files-export-bib-hint = Lucrările cărora le aparțin fișierele, fiecare numindu-și fișierele acolo unde sunt scrise, astfel încât Zotero sau JabRef să citească dosarul întreg.
files-export-go = Alege dosarul…
files-exporting = { $count ->
    [one] Se exportă un fișier…
    [few] Se exportă { $count } fișiere…
   *[other] Se exportă { $count } de fișiere…
}
files-exporting-progress = Se exportă { $done } din { $count }: { $name }
files-exported = { $count ->
    [0] Niciun fișier exportat
    [one] Un fișier exportat
    [few] { $count } fișiere exportate
   *[other] { $count } de fișiere exportate
}
files-exported-folders = { $count ->
    [one] un dosar
    [few] { $count } dosare
   *[other] { $count } de dosare
}
files-exported-bib = cu un references.bib
files-exported-stopped = { $count ->
    [one] oprit cu unul rămas
    [few] oprit cu { $count } rămase
   *[other] oprit cu { $count } rămase
}
files-exported-show = Arată
files-export-failed = Fișierele nu s-au putut exporta
files-reveal-failed = Dosarul nu s-a putut arăta
files-export = Exportă…
files-export-chosen = Exportă cele { $count }…
files-export-all = Exportă toate fișierele…

## A file shown in a side of the window (2026-10-26).

files-show = Adaugă la filele unui document…
files-open-elsewhere = Deschide în alt program

## The pane of a file in order (record 0161).

# Shows a PDF or an image on the side of the details.
files-view-file = Vezi
files-rename = Redenumește
# The tooltip of the file's name at the head of its pane.
files-rename-hint = Apăsați de două ori, sau F2, ca să redenumiți
# Where a program was chosen for files of the type: "Open in GIMP".
files-open-in = Deschide în { $program }
files-open-with = Deschide cu…
# The title of the window in which the program is chosen as a file.
files-open-with-title = Deschide „{ $name }” cu
# What the window offers to choose, on macOS.
files-open-with-programs = Aplicații
# Where a program was chosen for the type: another, or the one the system has.
files-open-with-other = Alt program…
files-open-with-system = Cel implicit al sistemului

# One place for files: images are files of the library (ADR 0070).
files-add-images = Adaugă imagini…
# After images were taken in to stand in texts; $name is the first of them.
files-images-taken-in = { $count ->
    [one] „{ $name }” este printre fișiere
    [few] { $count } imagini sunt printre fișiere
   *[other] { $count } de imagini sunt printre fișiere
}

# One place for files, the view (ADR 0070).
files-view = Vedere
files-as-list = Listă
files-as-grid = Miniaturi
files-size-small = Mici
files-size-medium = Medii
files-size-large = Mari
files-include-subfolders = Include subdosarele
files-sort-kind = După tip
# Where a file is used, where it belongs to no reference: as an image in a text.
files-column-used = Folosit în
files-used-figure = O imagine în { $project }
files-used-figures = { $count ->
    [one] O imagine în { $count } document
    [few] O imagine în { $count } documente
   *[other] O imagine în { $count } de documente
}
files-used-font = Un font în { $project }
files-used-fonts = { $count ->
    [one] Un font în { $count } document
    [few] Un font în { $count } documente
   *[other] Un font în { $count } de documente
}
# The profile of a printing press, a file a printer sent, carried by documents that are exported for that press.
files-used-profile = Un profil de tipografie în { $project }
files-used-profiles = { $count ->
    [one] Un profil de tipografie în { $count } document
    [few] Un profil de tipografie în { $count } documente
   *[other] Un profil de tipografie în { $count } de documente
}
files-used-nowhere = Nefolosit încă
files-pixels-label = Rezoluție
files-pixels = { $width } × { $height }
# Of an image, for those who cannot see it.
files-alt = Descriere
files-preview-none = Nu există previzualizare pentru acest tip de fișier
# Before the name of the file a copy was made from, to stand in a text, by editing or to be smaller; the name is a link.
files-made-from = Făcut din
# Said when a file that is an image in documents is to be removed.
files-remove-used = { $count ->
    [one] Este o imagine într-un document, care nu va arăta nimic în locul ei.
    [few] Este o imagine în { $count } documente, care nu vor arăta nimic în locul ei.
   *[other] Este o imagine în { $count } de documente, care nu vor arăta nimic în locul ei.
}
# Said when a font that documents are set in is to be removed.
files-remove-used-font = { $count ->
    [one] Un document îl folosește și va arăta altfel acolo unde fontul nu este instalat.
    [few] { $count } documente îl folosesc și vor arăta altfel acolo unde fontul nu este instalat.
   *[other] { $count } de documente îl folosesc și vor arăta altfel acolo unde fontul nu este instalat.
}
# Said when the profile of a press is to be removed, which documents are exported for.
files-remove-used-profile = { $count ->
    [one] Este profilul tipografiei pentru care se exportă un document, ceea ce nu se poate face fără el.
    [few] Este profilul tipografiei pentru care se exportă { $count } documente, ceea ce nu se poate face fără el.
   *[other] Este profilul tipografiei pentru care se exportă { $count } de documente, ceea ce nu se poate face fără el.
}

# The same three, said where several files are to be removed.
files-remove-many-used = { $count ->
    [one] Printre ele sunt imagini dintr-un document, care nu va arăta nimic în locul lor.
    [few] Printre ele sunt imagini din { $count } documente, care nu vor arăta nimic în locul lor.
   *[other] Printre ele sunt imagini din { $count } de documente, care nu vor arăta nimic în locul lor.
}
files-remove-many-used-font = { $count ->
    [one] Un document folosește un font dintre ele și va arăta altfel acolo unde fontul nu este instalat.
    [few] { $count } documente folosesc fonturi dintre ele și vor arăta altfel acolo unde fonturile nu sunt instalate.
   *[other] { $count } de documente folosesc fonturi dintre ele și vor arăta altfel acolo unde fonturile nu sunt instalate.
}
files-remove-many-used-profile = { $count ->
    [one] Printre ele este profilul tipografiei pentru care se exportă un document, ceea ce nu se poate face fără el.
    [few] Printre ele sunt profiluri ale tipografiilor pentru care se exportă { $count } documente, ceea ce nu se poate face fără ele.
   *[other] Printre ele sunt profiluri ale tipografiilor pentru care se exportă { $count } de documente, ceea ce nu se poate face fără ele.
}

# A simple image editor (docs/plans/a-simple-image-editor.md): the copies made from a file, as links.
files-copies = Copii făcute din el

# Files by their references, named on request, and a menu of documents for the tabs.
files-tabs-no-project = Niciun document la care să se adauge
files-added-to-tabs = Adăugat la filele documentului { $project }
files-already-in-tabs = Deja printre filele documentului { $project }
files-show-tabs = Arată
files-name-by-reference = Numește după referință
files-name-by-references = Numește după referințele lor
files-named = { $count ->
    [one] Un fișier numit după referința lui
    [few] { $count } fișiere numite după referințele lor
   *[other] { $count } de fișiere numite după referințele lor
}
files-named-kept = { $count ->
    [one] Un fișier fără referință și-a păstrat numele
    [few] { $count } fișiere fără referință și-au păstrat numele
   *[other] { $count } de fișiere fără referință și-au păstrat numele
}
files-named-none = Numele erau deja după referințele lor

## A file of the store taken out of Glaukopis from wherever it is seen (2026-11-26).

# On the clipboard as a file, which a file manager or another program pastes; a picture as a picture too.
files-copy = Copiază
files-copy-chosen = Copiază cele { $count }
# Of image snippets selected, their pictures.
files-copy-images = { $count ->
    [one] Copiază imaginea
    [few] Copiază cele { $count } imagini
   *[other] Copiază cele { $count } de imagini
}
files-copied = { $count ->
    [one] Copiat
    [few] { $count } fișiere copiate
   *[other] { $count } de fișiere copiate
}
files-copy-failed = Fișierul nu s-a putut copia

## A PDF made smaller by its images (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 2).

# In the menu of a PDF; a dialog follows.
files-make-smaller = Micșorează…
files-smaller-title = Micșorează „{ $name }”
# Under the title of the dialog.
files-smaller-beside = Se face un fișier nou lângă el.
files-smaller-resolution = Rezoluție (dpi)
# Of the resolution and of the colour: the images as they are.
files-smaller-as-it-is = Neschimbată
# How good the JPEG of each image is made.
files-smaller-quality = Calitate
files-smaller-high = Înaltă
files-smaller-medium = Medie
files-smaller-low = Scăzută
files-smaller-colour = Culoare
files-smaller-grey = Gri
files-smaller-black-white = Alb și negru
# What it will come to, found on a few of its images: the size now, and the size after.
files-smaller-about = Aproximativ { $before } → { $after }
files-smaller-trying = Se încearcă…
files-smaller-no-images = Nu are imagini.
files-smaller-none = Nimic nu ar ieși mai mic.
files-smaller-go = Micșorează
# In the line at the foot of the window, while it is made.
files-smaller-working = Se micșorează „{ $name }”…
files-smaller-progress = Se micșorează „{ $name }”, imaginea { $done } din { $count }
# The message when it is made: the size before, and the size after.
files-smaller-made = Micșorat: { $before } → { $after }
files-smaller-left = { $count ->
    [one] O imagine a fost lăsată cum era
    [few] { $count } imagini au fost lăsate cum erau
   *[other] { $count } de imagini au fost lăsate cum erau
}
files-smaller-nothing = Nimic din „{ $name }” nu s-a putut micșora
files-smaller-failed = „{ $name }” nu s-a putut micșora

## The reference of one file, and the services searched by title (record 0156).

files-find = Găsește-i referința…
files-find-title = Referința fișierului „{ $name }”
files-find-finding = Se caută referința…
files-find-read = Citite în fișier
files-find-read-title = Titlu
files-find-read-people = Persoane
files-find-read-year = An
files-find-read-number = Număr
files-find-read-nothing = Nu s-a putut citi nimic în el.
files-find-proposals = Propuneri
files-find-words = De căutat
files-find-search = Caută
files-find-stop = Oprește
files-find-this = Aceasta
files-find-other = Altă referință…
files-find-new = Referință nouă
files-find-given = Dat referinței { $reference }
files-find-failed = Referința nu s-a putut găsi
files-find-give-failed = Fișierul nu s-a putut da referinței
files-proposed-searched = O referință nouă · din { $source }, după titlu
files-proposed-words = O referință nouă · din { $source }, după cuvintele căutate
files-proposed-sent = Căutat după: { $words }
files-going-search-titles = Caută după titlu unde nu se găsește niciun număr
files-going-searching = Se caută după titlu…

## A copy of a PDF without what is chosen (record 0157; stage 2 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# In the menu of a PDF, beside Make smaller… (Unclutter file, record 0169); a window follows that lists what the file holds besides its pages.
files-unclutter = Curăță fișierul…
# The same, for several PDFs at once.
files-unclutter-many = Curăță fișierele…
files-without-title = O copie a fișierului „{ $name }” fără…
# Under the title of the window.
files-without-beside = Se face un fișier nou lângă el.
files-without-reading = Se citește…
files-without-nothing = Nu cuprinde nimic ce se poate scoate.
# The kinds of things a PDF holds besides its pages, each with a box.
files-without-kind-comments = Comentarii și marcaje
files-without-kind-repeated = Imagini repetate
files-without-kind-links = Linkuri
files-without-kind-bookmarks = Semne de carte
files-without-kind-attached = Fișiere atașate
files-without-kind-forms = Formulare
files-without-kind-scripts = Scripturi
files-without-kind-thumbnails = Miniaturi
files-without-kind-about = Metadate
files-without-kind-programs = Date ale aplicațiilor
files-without-kind-unseen = Strat de text ascuns
# How many of each kind there are.
files-without-count-comments = { $count ->
    [one] 1 comentariu
    [few] { $count } comentarii
   *[other] { $count } de comentarii
}
files-without-count-links = { $count ->
    [one] 1 link
    [few] { $count } linkuri
   *[other] { $count } de linkuri
}
files-without-count-bookmarks = { $count ->
    [one] 1 semn de carte
    [few] { $count } semne de carte
   *[other] { $count } de semne de carte
}
files-without-count-attached = { $count ->
    [one] 1 fișier
    [few] { $count } fișiere
   *[other] { $count } de fișiere
}
files-without-count-forms = { $count ->
    [one] 1 câmp
    [few] { $count } câmpuri
   *[other] { $count } de câmpuri
}
files-without-count-scripts = { $count ->
    [one] 1 script
    [few] { $count } scripturi
   *[other] { $count } de scripturi
}
files-without-count-thumbnails = { $count ->
    [one] pe 1 pagină
    [few] pe { $count } pagini
   *[other] pe { $count } de pagini
}
files-without-count-programs = { $count ->
    [one] într-un loc
    [few] în { $count } locuri
   *[other] în { $count } de locuri
}
files-without-count-unseen = { $count ->
    [one] pe 1 pagină
    [few] pe { $count } pagini
   *[other] pe { $count } de pagini
}
# Of a picture repeated: on how many pages it is drawn.
files-without-on-pages = { $count ->
    [one] pe 1 pagină
    [few] pe { $count } pagini
   *[other] pe { $count } de pagini
}
# What stands for a picture repeated: its size in pixels.
files-without-picture-alt = O imagine de { $width } × { $height }
files-without-signed = PDF-ul este semnat; copia nu este.
files-without-filled = Valorile completate se scot odată cu formularele.
# What the copy comes to: the size now, and the size after.
files-without-comes-to = Aproximativ { $before } → { $after }
files-without-go = Fă copia
# In the line at the foot of the window, while it is made.
files-without-working = Se face o copie a fișierului „{ $name }”…
files-without-progress = Se face o copie a fișierului „{ $name }”, pagina { $done } din { $count }
# The message when it is made: the size before, and the size after.
files-without-made = Copie făcută: { $before } → { $after }
files-without-failed = Nu s-a putut face nicio copie a fișierului „{ $name }”

## Many PDFs made smaller or copied together (record 0158; stage 4 of docs/plans/the-reference-of-a-file-what-a-pdf-holds-and-its-size.md).

# Under the title of both windows for many.
files-many-beside = Fiecare fișier nou se face lângă PDF-ul lui. Niciunul nu se scoate.
files-many-stop = Oprește
# Said where the estimates or the reading were stopped before the end.
files-many-stopped = Oprit după { $done } din { $count }
# A fold of the list: the files that could not be read.
files-many-failed = { $count ->
    [one] 1 fișier nu s-a putut citi
    [few] { $count } fișiere nu s-au putut citi
   *[other] { $count } de fișiere nu s-au putut citi
}
# After Undo: the files made of many removed again.
files-many-undone = { $count ->
    [one] Fișierul făcut a fost scos
    [few] Cele { $count } fișiere făcute au fost scoase
   *[other] Cele { $count } de fișiere făcute au fost scoase
}
files-many-undo-failed = Fișierele făcute nu s-au putut scoate
files-smaller-many-title = { $count ->
    [one] Micșorează { $count } PDF
    [few] Micșorează { $count } PDF-uri
   *[other] Micșorează { $count } de PDF-uri
}
# While what each comes to is found, one file after another.
files-smaller-many-trying = Se încearcă { $done } din { $count }: { $name }
# What one file comes to: its size now, and about what it will be.
files-smaller-many-row = { $before } → aproximativ { $after }
files-smaller-many-no-images = Fără imagini
files-smaller-many-not-tried = Neîncercat
# A fold of the list: the files that would be less than a tenth smaller.
files-smaller-many-little = { $count ->
    [one] 1 fișier cu puțin de câștigat
    [few] { $count } fișiere cu puțin de câștigat
   *[other] { $count } de fișiere cu puțin de câștigat
}
# Under the list: the files ticked, what they are together, and about what they come to.
files-smaller-many-sum = { $count ->
    [one] 1 fișier, { $before } → aproximativ { $after }
    [few] { $count } fișiere, { $before } → aproximativ { $after }
   *[other] { $count } de fișiere, { $before } → aproximativ { $after }
}
files-smaller-many-go = Micșorează ({ $count })
files-smaller-many-unread = Nu s-a putut afla cât vor avea fișierele
# In the line at the foot of the window, while they are made.
files-smaller-many-working = { $count ->
    [one] Se micșorează { $count } PDF…
    [few] Se micșorează { $count } PDF-uri…
   *[other] Se micșorează { $count } de PDF-uri…
}
files-smaller-many-progress = Se micșorează { $done } din { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-smaller-many-made = { $count ->
    [one] 1 fișier micșorat: { $before } → { $after }
    [few] { $count } fișiere micșorate: { $before } → { $after }
   *[other] { $count } de fișiere micșorate: { $before } → { $after }
}
files-smaller-many-left = { $count ->
    [one] 1 nu ieșea mai mic și nu a primit un fișier nou
    [few] { $count } nu ieșeau mai mici și nu au primit un fișier nou
   *[other] { $count } nu ieșeau mai mici și nu au primit un fișier nou
}
files-smaller-many-not-made = { $count ->
    [one] 1 nu s-a putut micșora
    [few] { $count } nu s-au putut micșora
   *[other] { $count } nu s-au putut micșora
}
files-smaller-many-nothing = Nimic nu s-a putut micșora
files-smaller-many-failed = Fișierele nu s-au putut micșora
files-without-many-title = { $count ->
    [one] Copia unui PDF fără…
    [few] Copii ale { $count } PDF-uri fără…
   *[other] Copii ale { $count } de PDF-uri fără…
}
# While what each file holds is read, one file after another.
files-without-many-reading = Se citește { $done } din { $count }: { $name }
# After how many of a kind there are, over many files: in how many files.
files-without-in-files = { $count ->
    [one] în 1 fișier
    [few] în { $count } fișiere
   *[other] în { $count } de fișiere
}
# Under the pictures repeated, where more files have them than are shown.
files-without-many-more = { $count ->
    [one] încă 1 fișier
    [few] încă { $count } fișiere
   *[other] încă { $count } de fișiere
}
files-without-many-signed = { $count ->
    [one] 1 fișier este semnat; copia lui nu este.
    [few] { $count } fișiere sunt semnate; copiile lor nu sunt.
   *[other] { $count } de fișiere sunt semnate; copiile lor nu sunt.
}
files-without-many-filled = { $count ->
    [one] Ce s-a completat se scoate odată cu formularul, în 1 fișier.
    [few] Ce s-a completat se scoate odată cu formularul, în { $count } fișiere.
   *[other] Ce s-a completat se scoate odată cu formularul, în { $count } de fișiere.
}
# What the copies come to: how many files hold something chosen, their sizes now, and about what they will be.
files-without-many-comes-to = { $count ->
    [one] 1 fișier, { $before } → aproximativ { $after }
    [few] { $count } fișiere, { $before } → aproximativ { $after }
   *[other] { $count } de fișiere, { $before } → aproximativ { $after }
}
files-without-many-go = Fă copiile ({ $count })
files-without-many-unread = Ce cuprind fișierele nu s-a putut citi
# In the line at the foot of the window, while they are made.
files-without-many-working = { $count ->
    [one] Se face { $count } copie…
    [few] Se fac { $count } copii…
   *[other] Se fac { $count } de copii…
}
files-without-many-progress = Se face o copie, { $done } din { $count }: { $name }
# The message when they are made: how many, and their sizes together before and after.
files-without-many-made = { $count ->
    [one] 1 copie făcută: { $before } → { $after }
    [few] { $count } copii făcute: { $before } → { $after }
   *[other] { $count } de copii făcute: { $before } → { $after }
}
files-without-many-not-made = { $count ->
    [one] 1 copie nu s-a putut face
    [few] { $count } copii nu s-au putut face
   *[other] { $count } de copii nu s-au putut face
}
files-without-many-nothing = Nu s-a putut face nicio copie
files-without-many-failed = Copiile nu s-au putut face

# The columns of the list of files (record 0168): the headings, the menu that chooses them, and the sort by folder.
files-column-folder = Dosar
files-column-name = Numele fișierului
files-column-size = Mărime
files-column-reference = Referință
files-column-added = Data adăugării
files-column-kind = Tip
files-columns = Coloane
files-sort-folder = După dosar

# Unclutter file (record 0169): a kind unfolded lists what it holds, thing by thing, and a thing on a page shows the page.
files-thing-show = Arată ce cuprinde
files-thing-hide = Ascunde ce cuprinde
files-thing-show-page = Arată pe pagină
files-thing-page = Pagina { $page }
files-thing-more = { $count ->
    [one] și încă 1
    [few] și încă { $count }
   *[other] și încă { $count }
}
files-thing-none = Nimic din el nu s-a putut citi.
files-thing-untitled = Fără nume
files-thing-empty = Gol
# The kinds of comments and markings.
files-thing-note = Notă
files-thing-highlight = Evidențiere
files-thing-underline = Subliniat
files-thing-struckOut = Tăiat
files-thing-text = Text pe pagină
files-thing-line = Linie
files-thing-shape = Formă
files-thing-drawing = Desen
files-thing-stamp = Ștampilă
files-thing-marking = Marcaj
# Where a link leads.
files-thing-to-page = La pagina { $page }
files-thing-to-named = La „{ $name }” din fișier
files-thing-to-file = La fișierul { $name }
files-thing-to-nowhere = Țintă necunoscută
# Where a script runs.
files-thing-runs-opening = Când se deschide fișierul
files-thing-runs-name = Prin numele „{ $name }”
files-thing-runs-field = La câmpul „{ $name }”
files-thing-runs-page = Când se deschide sau se închide pagina { $page }
files-thing-runs-marking = La un marcaj de la pagina { $page }
files-thing-runs-document = Când fișierul se închide, se salvează sau se tipărește
files-thing-runs-other = Altundeva în fișier
