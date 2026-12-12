# The export of a document as a file, and its printing, in el. See locales/README.md.

# The name of an exported file, where the map has none.
export-file-name = έγγραφο
export-title = Εξαγωγή
export-kind = Τύπος αρχείου
export-docx-about = Ό,τι ζητούν οι περισσότεροι εκδότες και τα περιοδικά
export-odt-about = Για το LibreOffice Writer και άλλα
export-latex-about = Για στοιχειοθεσία με LuaLaTeX ή XeLaTeX
export-markdown-about = Απλό κείμενο, με τις παραπομπές ως κλειδιά
export-html = Ιστοσελίδα
export-html-about = Ένα αρχείο, για ανάγνωση σε πρόγραμμα περιήγησης
export-epub = Ηλεκτρονικό βιβλίο
export-epub-about = EPUB, για ηλεκτρονικούς αναγνώστες και τις εφαρμογές που τους διαβάζουν· τη στοιχειοθεσία την κάνει ο αναγνώστης
export-biblatex = Οι παραπομπές να μείνουν εντολές του BibLaTeX
export-biblatex-hint = Οι αναφορές γράφονται σε αρχείο .bib δίπλα στο έγγραφο. Το στυλ παραπομπών είναι τότε εκείνο του BibLaTeX που είναι πλησιέστερο στο επιλεγμένο.
# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = Εξαγωγή ως { $kind }
export-run = Εξαγωγή…
export-working = Φτιάχνεται το έγγραφο…
export-failed = Το έγγραφο δεν μπόρεσε να φτιαχτεί.
export-stop = Διακοπή
export-stopped = Η δημιουργία σταμάτησε. Δεν γράφτηκε αρχείο.
# Under the name of the file that was made: another file made with it.
export-also = με { $file }
export-missing = { $count ->
    [one] Ένα έργο που παρατίθεται δεν βρέθηκε, και σημειώνεται μέσα στο κείμενο.
   *[other] { $count } έργα που παρατίθενται δεν βρέθηκαν, και σημειώνονται μέσα στο κείμενο.
}
export-show-in-folder = Εμφάνιση στον φάκελο
export-open-failed = Το αρχείο δεν μπόρεσε να ανοίξει
export-folder-failed = Ο φάκελος δεν μπόρεσε να ανοίξει
export-another = Νέα εξαγωγή
