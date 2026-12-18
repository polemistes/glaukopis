# Documents that are brought in, each to become a map (ADR 0012), in
# English. See locales/README.md.

documents-choose = İçeri alınacak belge
documents-filter = Belgeler
documents-filter-all = Tüm dosyalar
documents-title-project = Bir belgeden proje
documents-reading = { $file } okunuyor…
documents-no-pandoc = Bu türdeki belgeleri Pandoc okur; Pandoc kurulu değil ya da bulunamadı. Nerede olduğu ayarlarda belirtilebilir.
documents-unread = Dosya okunamadı.
documents-title = Ad
# What a project made of a document is called when the document has no title.
documents-untitled = Adsız

## What the document holds, under the number of each.

documents-parts = { $count ->
    [one] Bölüm
   *[other] Bölüm
}
documents-words = { $count ->
    [one] Sözcük
   *[other] Sözcük
}
documents-notes = { $count ->
    [one] Not
   *[other] Not
}
documents-figures = { $count ->
    [one] Şekil
   *[other] Şekil
}
documents-tables = { $count ->
    [one] Tablo
   *[other] Tablo
}
documents-equations = { $count ->
    [one] Denklem
   *[other] Denklem
}

## How often the document cites works of the library, and works the library does not have.

documents-cited-in-library = Kitaplığınızdaki eserlere { $cited ->
        [1] bir kez
        [2] iki kez
       *[other] { $cited } kez
    } atıf yapılıyor.
documents-cited-not-in-library = Kitaplığınızda olmayan eserlere { $missing ->
        [1] bir kez
        [2] iki kez
       *[other] { $missing } kez
    } atıf yapılıyor.
documents-cited-both = Kitaplığınızdaki eserlere { $cited ->
        [1] bir kez
        [2] iki kez
       *[other] { $cited } kez
    }, kitaplıkta olmayanlara { $missing ->
        [1] bir kez
        [2] iki kez
       *[other] { $missing } kez
    } atıf yapılıyor.

## The citations that were found in it (ADR 0015).

documents-found = { $count ->
    [one] Bir atıf bulundu.
   *[other] { $count } atıf bulundu.
}
documents-found-made = { $count ->
    [one] Kaynak yöneten bir programla yapılmış bir atıf bulundu.
   *[other] Hepsi kaynak yöneten bir programla yapılmış { $count } atıf bulundu.
}
documents-found-some-made = { $count } atıf bulundu; bunların { $made } adedi kaynak yöneten bir programla yapılmış.
documents-at-once = Kitaplığınızda bulunan eserlere Zotero ile yapılmış atıfları hemen atıfa dönüştür
documents-go-through-project = Proje yapılırken atıfları gözden geçir

## Making the map.

# Over what the one who brings the document in should know of it.
documents-to-know = Bilinmesi gerekenler
documents-making = Harita yapılıyor…
documents-make-project = Projeyi yap
