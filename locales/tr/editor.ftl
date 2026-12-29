# The editor of texts: the tools for writing, citations and notes.
# See locales/README.md.

## The marks and the kinds of paragraph, in the bar over a selection and in
## the tools over the text.

editor-writing = Yazma
editor-italic = İtalik
editor-bold = Kalın
editor-small-capitals = Küçük büyük harf
editor-superscript = Üst simge
editor-subscript = Alt simge
editor-struck = Üstü çizili
editor-quotation = Alıntı
editor-list = Liste
editor-text = Metin
editor-numbered-list = Numaralı liste
editor-verse = Dize
editor-speaker = Konuşan
editor-direction = Sahne yönergesi
editor-attribution = Söyleyen
editor-epigraph = Epigraf
editor-headword = Madde başı
editor-gloss = Açıklama
editor-code = Kod
editor-break = Ara
editor-draft = Taslak notu
editor-foreign = Yabancı sözcükler
editor-title-of-work = Eser adı
editor-term = Terim
editor-mention = Anma
editor-highlight = Vurgu
editor-underline = Altı çizili
editor-code-words = Satır içi kod
editor-scene = Sahne başlığı
editor-action = Eylem
editor-character = Karakter
editor-dialogue = Diyalog
editor-parenthetical = Parantez içi
editor-transition = Geçiş
editor-comment = Yorum
editor-parallel = Yan yana iki metin
editor-paragraph-kind = Paragraf türü
# Said of the button that shows the kind of paragraph the cursor is in.
editor-paragraph-kind-now = Paragraf türü: { $kind }

## The kind menu: the kinds in hand, the whole catalogue under "More…", and
## the format that sets them at its foot. The words menu, with the kinds of
## words. And a kind of the writer's own, in its dialog.

editor-kinds-make = Tür oluştur…
editor-kinds-change-own = Kendi türünüzü değiştir…
editor-words-make = Söz türü oluştur…
# What a kind of words is based on when it is based on no kind in particular.
editor-plain-words = Düz sözler
editor-own-kind-new = Kendi türünüz
editor-own-kind-change = Türü değiştir
editor-own-kind-name = Ad
editor-own-kind-name-taken = Bu adda bir tür zaten var.
editor-own-kind-based-on = Temeli
editor-own-kind-look = Nasıl ayrılıyor
editor-own-kind-create = Oluştur
editor-own-kind-delete-title = “{ $name }” türü silinsin mi?
editor-own-kind-delete-message = { $count ->
    [0] Bu türde metin yok.
    [one] Bir öğede bu türde olanlar olduğu gibi kalır ve belgelerde metin olarak dizilir.
   *[other] { $count } öğede bu türde olanlar olduğu gibi kalır ve belgelerde metin olarak dizilir.
}

## Citing, notes, and what is put into the text.

editor-note = Not
editor-insert = Ekle
editor-equation = Denklem
editor-table = Tablo…
editor-table-file = Dosyadan tablo…
editor-formula = Formül
editor-pointer = Gönderme…
# What a picture that was pasted without a name of its own is called in the store of pictures.
editor-pasted-picture = resim

## Choosing a work to cite.

editor-picker = Bir kaynak seçin
editor-picker-placeholder = Atıf: yazar, ad, yıl
editor-picker-search = Kaynaklarda ara
editor-picker-results = Kaynaklar
editor-picker-in-project = Bu projede
editor-picker-recent = Son eklenenler
editor-picker-empty = Kitaplığınız boş.
editor-picker-no-match = Kitaplığınızda bu sözcükleri içeren bir şey yok.
editor-picker-type = Kitaplığınızda aramak için yazın.
editor-picker-new = Yeni kaynak…
editor-picker-import = İçe aktar…

## A citation, and each work in it.

editor-citation = Atıf
editor-citation-add = Eser ekle
editor-citation-add-purpose = Atıfa bir eser ekle
editor-citation-in-text = Yazar metinde: Nagy (1979)
editor-citation-remove = Atıfı kaldır
editor-citation-split = Sözleri atıftan ayır
editor-citation-split-hint = Önceki ve sonraki sözler satırın metni olur; her eser de yalnızca sayfasıyla kendi başına bir atıf olur
editor-citation-not-in-library = Bu kaynak kitaplığınızda yok.
editor-citation-edit-reference = Kaynağı düzenle
editor-citation-before = Önce
editor-citation-after = Sonra
editor-citation-locator-kind = Yer türü
editor-citation-suppress-author = Yazar cümlemde anılıyor: yalnızca yılı ver
editor-citation-remove-work = Bu eseri kaldır
# Stands in the text in place of a citation of a work that is in neither the library nor the project.
editor-citation-missing = [kaynak bulunamadı]
# Stands in the text in place of a citation of no work.
editor-citation-empty = (atıf)

## The kinds of place in a work a citation can point to, as the menu of a
## citation names them.

editor-locator-page = Sayfa
editor-locator-chapter = Bölüm
editor-locator-section = Kesim
editor-locator-paragraph = Paragraf
editor-locator-line = Satır
editor-locator-verse = Dize
editor-locator-book = Kitap
editor-locator-volume = Cilt
editor-locator-part = Kısım
editor-locator-column = Sütun
editor-locator-folio = Varak
editor-locator-figure = Şekil
editor-locator-note = Not
editor-locator-number = Sayı
editor-locator-sub-verbo = Sub verbo

## A note, in the panel it is written in.

# The number is that of the note, or a letter for a note that stands in a place of its own.
editor-note-numbered = Not { $number }
editor-note-place = Notun yeri
editor-note-place-foot = Sayfanın altında
editor-note-place-end = Metnin sonunda
editor-note-placeholder = Notun metni
