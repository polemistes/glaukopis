## What the core says of the pages of a document, shown in the view Pages.

# What could not be found, in error-not-found: "not found: the pages of the document".
core-pages-the-pages = 文書のページ
core-pages-stopped = ページの作成は中止されました。
core-pages-time = ページの作成が制限時間を超えたため、中止しました。
core-pages-memory = ページの作成に使うメモリが上限を超えたため、中止しました。
# $message: why, as the system or the program said it, in English.
core-pages-ended = ページを作れませんでした：{ $message }
# The pages are made by a process of their own, and the system would not start it.
core-pages-not-started = ページを作れませんでした：作成のためのプロセスを開始できませんでした。
# The design is how the document looks: its letters, its pages. $message: what is wrong in it, in English.
core-pages-design-unread = デザインを読み込めなかったため、既定のものを使います：{ $message }
# $path: the name of the setting, as it is kept: styles/text/size.
core-pages-change-unread = 文書の見た目の変更を読み込めなかったため、除きます：{ $path }
# Words of the text that point to the page something stands on: “see page 47”.
core-pages-nowhere = { $count ->
   *[other] テキスト中のページへの参照{ $count }件が、どのページにもないものを指しています。?として組まれます。
}
# Where a PDF was asked for.
core-pages-none = 文書にページがありません。
# A profile says how a printing press prints, so that the colours of a document can be made its inks. $name: the name of the profile; $message: why, as the program said it, in English.
core-pages-press-unread = 出力プロファイル「{ $name }」を読み込めませんでした：{ $message }
# The profile is of a screen or a scanner, not of a press that prints in inks.
core-pages-press-not-inks = 「{ $name }」は出力プロファイルではありません。
# A file for a printing press names the profile of the press in it, which must be of a version that its standard (PDF/X-4) knows. $version: as 4.3.
core-pages-press-too-new = 出力プロファイル「{ $name }」のバージョンは{ $version }で、印刷用のPDFで使えるバージョン（4.2まで）より新しいものです。
# The title of a PDF for print, where the document has none.
core-pages-untitled = 無題
# A PDF for an archive (PDF/A) has every letter drawn in a font that is in it. $letters: the letters; $page: the number of the page, or 0 where it is not known.
core-pages-archive-letters = { $page ->
    [0] PDF/Aを作れません：文字「{ $letters }」が、使えるどのフォントにもありません。
   *[other] PDF/Aを作れません：{ $page }ページの文字「{ $letters }」が、使えるどのフォントにもありません。
}
# $font: the name of the font, as it names itself.
core-pages-archive-licence = PDF/Aを作れません：フォント「{ $font }」のライセンスが、ファイルへの埋め込みを許可していません。
# A shading that repeats or goes round, as a drawing may have, is not allowed in a PDF for an archive. $page as above.
core-pages-archive-shading = { $page ->
    [0] PDF/Aを作れません：画像に、この形式では使えないグラデーション（繰り返すもの、または円錐形のもの）があります。
   *[other] PDF/Aを作れません：{ $page }ページの画像に、この形式では使えないグラデーション（繰り返すもの、または円錐形のもの）があります。
}
# A special ink is an ink of its own, printed by its name. $name: its name.
core-pages-archive-ink = PDF/Aを作れません：特色「{ $name }」が二通りに定義されています。
core-pages-archive-too-large = PDF/Aを作れません：文書が、この形式のファイルの上限を超えています。
core-pages-archive-not-made = この文書からPDF/Aを作れませんでした。
# A file that was to be the profile of a press is far larger than any such is.
core-pages-press-too-large = 「{ $name }」は、出力プロファイルとしては大きすぎます。
