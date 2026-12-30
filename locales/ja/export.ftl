# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = 文書
export-title = 書き出し
export-kind = ファイル形式
export-docx-about = たいていの出版社や学術誌が求める形式
export-odt-about = LibreOffice Writerなど向け
export-latex-about = LuaLaTeXまたはXeLaTeXで組版するためのもの
export-markdown-about = プレーンテキスト。引用はキーのまま
export-html = ウェブページ
export-html-about = ブラウザーで読む一つのファイル
export-epub = 電子書籍
export-epub-about = EPUB。電子書籍リーダーとそのアプリ向けで、文字の組み方は読む側が決めます
export-biblatex = 引用をBibLaTeXのコマンドのまま残す
export-biblatex-hint = 文献は文書の隣の.bibファイルに書き出されます。引用スタイルは、選んだものに最も近いBibLaTeXのスタイルになります。

## What of the pages goes into a file for Word or Writer, a row for each thing.

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = { $kind }として書き出す
export-run = 書き出す…
export-working = 文書を作成しています…
export-failed = 文書を作成できませんでした。
export-stop = 中止
export-stopped = 作成を中止しました。ファイルは書き込まれていません。
# Under the name of the file that was made: another file made with it.
export-also = あわせて{ $file }
export-missing = { $count ->
   *[other] 引用した文献{ $count }件が見つからず、テキストに印を付けてあります。
}
export-show-in-folder = フォルダーに表示
export-open-failed = ファイルを開けませんでした
export-folder-failed = フォルダーを開けませんでした
export-another = 別のファイルを書き出す
# Told while the pages are fetched for printing, before the system's dialog opens.
export-print-preparing = 印刷のために{ $count }ページを準備しています…
export-print-failed = ページを印刷できませんでした
