## What the core says of the pages of a document, shown in the view Pages.

# What could not be found, in error-not-found: "not found: the pages of the document".
core-pages-the-pages = le pagine del documento
core-pages-stopped = Le pagine non vengono più composte.
core-pages-time = La composizione delle pagine è durata più di quanto possa, ed è stata fermata.
core-pages-memory = La composizione delle pagine ha preso più memoria di quanta possa, ed è stata fermata.
# $message: why, as the system or the program said it, in English.
core-pages-ended = Le pagine non si sono potute comporre: { $message }
# The pages are made by a process of their own, and the system would not start it.
core-pages-not-started = Le pagine non si sono potute comporre: il processo che le compone non si è potuto avviare.
# The design is how the document looks: its letters, its pages. $message: what is wrong in it, in English.
core-pages-design-unread = L'aspetto del documento non si è potuto leggere, e si usa quello predefinito: { $message }
# $path: the name of the setting, as it is kept: styles/text/size.
core-pages-change-unread = Una modifica dell'aspetto del documento non si è potuta leggere, ed è lasciata fuori: { $path }
# Words of the text that point to the page something stands on: “see page 47”.
core-pages-nowhere = { $count ->
    [one] Un rimando a una pagina nel testo riguarda qualcosa che non sta su nessuna pagina. È reso come ?.
    [many] { $count } rimandi a pagine nel testo riguardano qualcosa che non sta su nessuna pagina. Sono resi come ?.
   *[other] { $count } rimandi a pagine nel testo riguardano qualcosa che non sta su nessuna pagina. Sono resi come ?.
}
# Where a PDF was asked for.
core-pages-none = Il documento non ha pagine.
# A profile says how a printing press prints, so that the colours of a document can be made its inks. $name: the name of the profile; $message: why, as the program said it, in English.
core-pages-press-unread = Il profilo di stampa «{ $name }» non si è potuto leggere: { $message }
# The profile is of a screen or a scanner, not of a press that prints in inks.
core-pages-press-not-inks = «{ $name }» non è un profilo di stampa.
# A file for a printing press names the profile of the press in it, which must be of a version that its standard (PDF/X-4) knows. $version: as 4.3.
core-pages-press-too-new = Il profilo di stampa «{ $name }» è della versione { $version }, più recente di quella che un PDF per la stampa può avere: al massimo la 4.2.
# The title of a PDF for print, where the document has none.
core-pages-untitled = Senza titolo
# A PDF for an archive (PDF/A) has every letter drawn in a font that is in it. $letters: the letters; $page: the number of the page, or 0 where it is not known.
core-pages-archive-letters = { $page ->
    [0] Non si può creare un PDF/A: le lettere «{ $letters }» non sono in nessuno dei font che ci sono.
   *[other] Non si può creare un PDF/A: le lettere «{ $letters }» a pagina { $page } non sono in nessuno dei font che ci sono.
}
# $font: the name of the font, as it names itself.
core-pages-archive-licence = Non si può creare un PDF/A: la licenza del font «{ $font }» non permette di metterlo in un file.
# A shading that repeats or goes round, as a drawing may have, is not allowed in a PDF for an archive. $page as above.
core-pages-archive-shading = { $page ->
    [0] Non si può creare un PDF/A: un'immagine ha una sfumatura che si ripete o che gira intorno a un punto, e un file di questo tipo non la può avere.
   *[other] Non si può creare un PDF/A: un'immagine a pagina { $page } ha una sfumatura che si ripete o che gira intorno a un punto, e un file di questo tipo non la può avere.
}
# A special ink is an ink of its own, printed by its name. $name: its name.
core-pages-archive-ink = Non si può creare un PDF/A: la tinta piatta «{ $name }» è definita in due modi.
core-pages-archive-too-large = Non si può creare un PDF/A: il documento è più grande di quanto un file di questo tipo possa essere.
core-pages-archive-not-made = Non si è potuto creare un PDF/A di questo documento.
# A file that was to be the profile of a press is far larger than any such is.
core-pages-press-too-large = «{ $name }» è troppo grande per essere un profilo di stampa.
