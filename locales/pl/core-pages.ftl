## What the core says of the pages of a document, shown in the view Pages.

# What could not be found, in error-not-found: "not found: the pages of the document".
core-pages-the-pages = strony dokumentu
core-pages-stopped = Strony nie są już tworzone.
core-pages-time = Tworzenie stron trwało dłużej, niż wolno, i zostało przerwane.
core-pages-memory = Tworzenie stron zajęło więcej pamięci, niż wolno, i zostało przerwane.
# $message: why, as the system or the program said it, in English.
core-pages-ended = Nie udało się utworzyć stron: { $message }
# The pages are made by a process of their own, and the system would not start it.
core-pages-not-started = Nie udało się utworzyć stron: nie dało się uruchomić procesu, który je tworzy.
# The design is how the document looks: its letters, its pages. $message: what is wrong in it, in English.
core-pages-design-unread = Nie udało się odczytać wyglądu dokumentu; użyto domyślnego: { $message }
# $path: the name of the setting, as it is kept: styles/text/size.
core-pages-change-unread = Nie udało się odczytać zmiany w wyglądzie dokumentu; pominięto ją: { $path }
# Words of the text that point to the page something stands on: “see page 47”.
core-pages-nowhere = { $count ->
    [one] Jeden odsyłacz do strony w tekście wskazuje coś, czego nie ma na żadnej stronie. Jest składany jako ?.
    [few] { $count } odsyłacze do stron w tekście wskazują coś, czego nie ma na żadnej stronie. Są składane jako ?.
    [many] { $count } odsyłaczy do stron w tekście wskazuje coś, czego nie ma na żadnej stronie. Są składane jako ?.
   *[other] { $count } odsyłaczy do stron w tekście wskazuje coś, czego nie ma na żadnej stronie. Są składane jako ?.
}
# Where a PDF was asked for.
core-pages-none = Dokument nie ma stron.
# A profile says how a printing press prints, so that the colours of a document can be made its inks. $name: the name of the profile; $message: why, as the program said it, in English.
core-pages-press-unread = Nie udało się odczytać profilu wyjściowego „{ $name }”: { $message }
# The profile is of a screen or a scanner, not of a press that prints in inks.
core-pages-press-not-inks = „{ $name }” nie jest profilem wyjściowym.
# A file for a printing press names the profile of the press in it, which must be of a version that its standard (PDF/X-4) knows. $version: as 4.3.
core-pages-press-too-new = Profil wyjściowy „{ $name }” ma wersję { $version }, nowszą, niż może mieć PDF do druku: najwyżej 4.2.
# The title of a PDF for print, where the document has none.
core-pages-untitled = Bez tytułu
# A PDF for an archive (PDF/A) has every letter drawn in a font that is in it. $letters: the letters; $page: the number of the page, or 0 where it is not known.
core-pages-archive-letters = { $page ->
    [0] Nie da się utworzyć pliku PDF/A: liter „{ $letters }” nie ma w żadnej dostępnej czcionce.
   *[other] Nie da się utworzyć pliku PDF/A: liter „{ $letters }” ze strony { $page } nie ma w żadnej dostępnej czcionce.
}
# $font: the name of the font, as it names itself.
core-pages-archive-licence = Nie da się utworzyć pliku PDF/A: licencja czcionki „{ $font }” nie pozwala umieścić jej w pliku.
# A shading that repeats or goes round, as a drawing may have, is not allowed in a PDF for an archive. $page as above.
core-pages-archive-shading = { $page ->
    [0] Nie da się utworzyć pliku PDF/A: któryś obraz ma gradient, który się powtarza lub biegnie wokół, a tego taki plik mieć nie może.
   *[other] Nie da się utworzyć pliku PDF/A: obraz na stronie { $page } ma gradient, który się powtarza lub biegnie wokół, a tego taki plik mieć nie może.
}
# A special ink is an ink of its own, printed by its name. $name: its name.
core-pages-archive-ink = Nie da się utworzyć pliku PDF/A: kolor dodatkowy „{ $name }” jest określony na dwa sposoby.
core-pages-archive-too-large = Nie da się utworzyć pliku PDF/A: dokument jest większy, niż taki plik może być.
core-pages-archive-not-made = Nie udało się utworzyć pliku PDF/A z tego dokumentu.
# A file that was to be the profile of a press is far larger than any such is.
core-pages-press-too-large = „{ $name }” jest za duży jak na profil wyjściowy.
