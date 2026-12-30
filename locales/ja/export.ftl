# The export of a document as a file, and its printing, in English. See locales/README.md.

# The name of an exported file, where the element has no name.
export-file-name = 文書
export-title = 書き出し
export-kind = ファイル形式
export-pdf-about = 印刷されるとおり
export-docx-about = たいていの出版社や学術誌が求める形式
export-odt-about = LibreOffice Writerなど向け
export-latex-about = LuaLaTeXまたはXeLaTeXで組版するためのもの
export-markdown-about = プレーンテキスト。引用はキーのまま
export-html = ウェブページ
export-html-about = ブラウザーで読む一つのファイル
export-epub = 電子書籍
export-epub-about = EPUB。電子書籍リーダーとそのアプリ向けで、文字の組み方は読む側が決めます
export-biblatex = 引用をBibLaTeXのコマンドのまま残す
export-biblatex-hint = 文献はファイルの隣の.bibファイルに書き出されます。引用スタイルは、選んだものに最も近いBibLaTeXのスタイルになります。

## What of the pages goes into a file for Word or Writer, a row for each thing.

export-look = 見た目
export-as-design = デザインのとおり
# Every style by its name, and nothing said of how it looks.
export-plain = 飾りなし
export-page = ページサイズと余白
export-as-pages = ページのとおり
export-not-said = 指定しない
export-edges = ヘッダーとフッター
export-none = なし
export-breaks = 改ページ
export-columns = 段
export-columns-one = 1段
export-fields = フィールド
export-as-fields = フィールドとして
export-as-words = 語句として
export-notes = 余白の注
export-as-footnotes = 脚注として
export-in-frames = フレームに入れる
# What boxes show on the pages that the text does not hold.
export-boxes = ボックス
# Each in a frame, by the paragraph that it stood nearest to.
export-boxes-near = テキストの近くに
# Each as paragraphs of the text.
export-boxes-text = テキストの中に
export-annotations = 注記
export-left-out = 除く
export-in-line = 行の中に
# The lines are counted by the program that opens the file.
export-counted-word = Wordの行番号
export-counted-writer = Writerの行番号
# Where a number or an annotation stands in its line, and what parts it from the words.
export-place-in-line = 行の中の位置
export-before = 前
export-after = 後
export-set-off = 区切り
export-tab = タブ
export-spaces = { $count ->
   *[other] 空白{ $count }個
}
# The choices saved under a name, one for each who receives files.
export-set = 選択のセット
export-set-none = セット
export-set-save = 名前を付けて保存…
export-set-name = 名前

# The title of the window where the file is named; the kind is PDF, Word, and so on.
export-as = { $kind }として書き出す
export-run = 書き出す…
export-working = ファイルを作成しています…
export-failed = ファイルを作成できませんでした。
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

# What a PDF is made for, asked where it is exported. Three to choose from:
export-pdf-for = 用途
# to be read on a screen and printed on one's own printer;
export-pdf-screen = 画面
# to be printed on a printing press, in its inks;
export-pdf-press = 印刷所での印刷
# to be kept in an archive, unchanged for years.
export-pdf-archive = 長期保存
# The printing press a PDF is made for: each by what it prints on, with the name of its standard after it in brackets.
export-press = 印刷機
# Offset on coated paper, the usual in Europe.
export-press-coated = コート紙
export-press-coated-older = コート紙、旧規格
export-press-uncoated = 非コート紙
export-press-uncoated-older = 非コート紙、旧規格
export-press-yellowish = 非コート紙、クリーム系
# Web offset, a press that prints from a roll, as magazines are printed.
export-press-web = オフセット輪転、コート紙
export-press-lightweight = オフセット輪転、軽量コート紙
# Rotogravure on supercalendered paper, as magazines are printed.
export-press-supercalendered = グラビア、雑誌用紙
export-press-newsprint = 新聞用紙
export-press-newsprint-america = 新聞用紙、北米
export-press-coated-america = コート紙、北米
export-press-web-america = オフセット輪転、北米
export-press-web-america-lower = オフセット輪転、低グレード、北米
# Over the presses that come with Glaukopis, where profiles of presses have been added.
export-press-included = Glaukopisに付属
# Over the profiles of presses the writer added, which the document carries.
export-press-added = 追加したもの
# A profile is the file in which a printer says how their press prints.
export-press-add = プロファイルを追加…
export-press-add-title = 印刷機のプロファイルを追加
# The kind of file in the dialog that asks for one.
export-press-filter = カラープロファイル
export-press-add-failed = プロファイルを追加できませんでした。
export-marks-cut = トンボ
export-marks-folds = 折りトンボ
export-black-over = 黒をオーバープリント
# $mm: how far, in millimetres, as the design of the pages has it.
export-past = 裁ち落とし：{ $mm } mm
export-past-none = 裁ち落としなし
export-lacks-looking = ページを調べています…
export-lacks-failed = ページを調べられませんでした。
# What a document lacks for a press, a line each, beginning with the pages it is on; $pages: their numbers, "4, 7–9".
export-lack-pages = { $count ->
   *[other] { $pages }ページ
}
# $pages: "Page 4"; $name: the name of the picture's file; $dots: how many dots to an inch it is printed with; $asked: how many a press asks for.
export-lack-not-sharp = { $pages }：画像「{ $name }」は{ $dots } dpiですが、印刷機では{ $asked } dpiが求められます。
export-lack-not-sharp-nameless = { $pages }：{ $dots } dpiの画像がありますが、印刷機では{ $asked } dpiが求められます。
# $sides: the edges it reaches, "the foot", "the top, the left side".
export-lack-edge = { $pages }：ページの{ $sides }に届いているものがありますが、そこには裁ち落としがありません。
export-lack-edge-nowhere = { $pages }：ページの{ $sides }に届いているものがありますが、ページに裁ち落としがありません。
# Words stand past an edge of the page where it is cut, or nearer to it than $mm millimetres; $sides as above.
export-lack-words = { $pages }：語句がページの{ $sides }から{ $mm } mm以内にあり、断裁で切れるおそれがあります。
# A box of the pages that has no room for all that is in it, a line each, said before a document is printed or written as a PDF; $page: the page's number as it is printed; $name: the element in the box, or that a picture, a table or a formula is written in.
export-short-element = { $page }ページ：「{ $name }」のボックスに、テキストの全部は表示されません。
export-short-element-things = { $page }ページ：「{ $name }」のボックスに、中身の全部は表示されません。
# $kind: what the box has: table, formula or picture.
export-short-figure = { $page }ページ：「{ $name }」の{ $kind ->
    [table] 表
    [formula] 数式
   *[picture] 画像
}がボックスに収まりません。
export-short-figure-nameless = { $page }ページ：{ $kind ->
    [table] 表
    [formula] 数式
   *[picture] 画像
}がボックスに収まりません。
export-short-box = { $page }ページ：中身の全部は表示されないボックスがあります。
# Something of the running text that has no room on any page and stands past its foot, or a table turned on its side past the side of the page; $kind: table, formula, picture or text; $name: the element it is written in.
export-short-past = { $page }ページ：「{ $name }」の{ $kind ->
    [table] 表
    [formula] 数式
    [picture] 画像
   *[text] テキスト
}がページの下端からはみ出しています。
export-short-past-nameless = { $page }ページ：{ $kind ->
    [table] 表
    [formula] 数式
    [picture] 画像
   *[text] テキスト
}がページの下端からはみ出しています。
export-short-past-turned = { $page }ページ：「{ $name }」の横向きにした表が、ページの横からはみ出しています。
export-short-past-turned-nameless = { $page }ページ：横向きにした表が、ページの横からはみ出しています。
# Of an equation that is wider than the box it stands in, and is not to be made smaller.
export-short-past-wide = { $page }ページ：「{ $name }」の数式がボックスより幅が広く、横からはみ出しています。
export-short-past-wide-nameless = { $page }ページ：数式がボックスより幅が広く、横からはみ出しています。
# Asked before a document is printed where boxes do not show all that is in them; what is left out is not printed.
export-short-title = 印刷されない部分があります
export-short-print = それでも印刷
export-side-top = 上端
export-side-foot = 下端
export-side-left = 左端
export-side-right = 右端
# The edge away from the spine, of a page that faces another.
export-side-outer = 小口側

# A booklet: the pages two to a sheet on both sides, in the order in which the sheets are folded once, one inside the
# other, and stapled through the fold. Printed on one's own printer from More of the bar of a side, and made as a PDF.
# The fourth thing a PDF is made for: a booklet, to be printed elsewhere.
export-pdf-booklet = 小冊子
# Under it, where a PDF is made for a booklet.
export-pdf-booklet-sides = 両面に、短辺とじで印刷してください。
export-booklet-title = 小冊子として印刷
export-booklet-paper = 用紙
# A paper of the printer's that has no name, by its size; $width and $height in millimetres.
export-booklet-paper-size = { $width } × { $height } mm
# The pages of the inner sheets moved towards the fold, by the thickness of the sheets round them.
export-booklet-move = 内側のページを折り目のほうへ寄せる
# Under it: when that is needed. A booklet that is not cut needs nothing moved.
export-booklet-move-when = 綴じた後に断裁する小冊子用です。
# How the paper's thickness is said: the field beside it is its weight, or its thickness.
export-booklet-by = 指定方法
export-booklet-weight = 重さ
export-booklet-thickness = 厚さ
# Grams a square metre, as a pack of paper says its weight.
export-booklet-grams = g/m²
export-booklet-setting = ページを組版しています…
export-booklet-failed = ページを組版できませんでした。
# What the booklet comes to.
export-booklet-sheets = { $sheets ->
   *[other] { $pages ->
       *[other] { $pages }ページを用紙{ $sheets }枚に
    }
}
# $percent: how large the pages are printed, of their own size.
export-booklet-smaller = 用紙の半分に収まるように、ページを{ $percent }%に縮小します。
export-booklet-empty = { $count ->
   *[other] 末尾に空白ページが{ $count }ページあります。
}
# $mm: how far, in millimetres; the pages of the sheets further out are moved less.
export-booklet-moved = 最も内側のページを折り目のほうへ{ $mm } mm寄せます。
export-booklet-printer = プリンターの印刷面
export-booklet-printer-both = 両面
export-booklet-printer-one = 片面
# Said before the system's dialog opens, where the printer prints on both sides.
export-booklet-both-sides = プリンターのダイアログで、両面印刷、短辺とじを選んでください。
export-booklet-fronts-first = 先に用紙の表面を、次に裏面を印刷します。
export-booklet-print = 印刷…
# Between the fronts and the backs, on a printer that prints on one side.
export-booklet-turn = 表面を印刷しました。用紙の束を裏返して、もう一度プリンターに入れてください。
export-booklet-print-backs = 裏面を印刷…
