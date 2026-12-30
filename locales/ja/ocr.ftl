# Text read from PDFs and pictures by Tesseract: in the dialog of files
# brought in, in the files of a reference, in the store of pictures, and in
# the settings. See locales/README.md.

## Reading

ocr-filter = PDFと画像
ocr-no-tesseract = 画像の中のテキストを読み取るTesseractが、インストールされていないか、見つかりませんでした。システムのパッケージマネージャーで、読む言語のデータとともにインストールするか（Archではtesseractとtesseract-data-eng、tesseract-data-norなど）、設定でその場所を指定してください。
ocr-failed = テキストを読み取れませんでした。
ocr-looking = { $file }を調べています…
ocr-about-picture = テキストは画像から読み取ります。
# Where the pages of a PDF are pictures of too few dots to the inch to be read well.
ocr-low-resolution = ページは{ $dpi } dpiの画像です。何を選んでも、文字をうまく読み取るには解像度が足りません。
ocr-low-resolution-text = 読み取り直しても、PDFがもつテキストよりよくはなりません。

ocr-trying = { $page }ページを読み取っています…
ocr-tried-nothing = { $label }ページからはテキストを読み取れませんでした。
ocr-tried-blocks = { $count ->
    [1] テキストブロックを表示
   *[other] { $count }個のテキストブロックを表示
}
ocr-tried-blocks-hint = Tesseractが見つけたテキストブロックで、読み取る順に番号を付けています。二つの段を一つと取ったり、注を本文に取り込んだりすると、順が誤って読まれます。別のレイアウトで分けられることがあります。

ocr-read = テキストを読み取る
ocr-read-pages = { $count }ページを読み取る
ocr-read-text-pages = テキストのあるページを使う
ocr-take-text = テキストを使う
ocr-reading = { $file }を読み取っています…
ocr-reading-pages = { $total }ページ中{ $done }ページを読み取りました
ocr-reading-hint = 1ページに数秒かかります。「キャンセル」で読み取りを中止します。

## How the text is read: what to try when a reading goes badly

ocr-how-dpi = 解像度（dpi）
ocr-how-layout = ページのレイアウト
ocr-how-layout-auto = Tesseractの判断に任せる
ocr-how-layout-column = 1段組み
ocr-how-layout-block = 一つのテキストブロック
ocr-how-layout-sparse = まばらなテキスト
ocr-how-contrast = 白黒
ocr-how-hint = 読み取りがうまくいかないときに試すこと：小さな活字には高い解像度、段が入り混じるときは1段組み、段落が一つだけなら一つのテキストブロック、薄い印刷やむらのある印刷には白黒。

## The languages of the text

ocr-languages = テキストの言語
ocr-languages-hint = 可能性の高いものから順に。一つ増やすごとに読み取りは遅くなり、よくなるとは限りません。
ocr-language-add = 言語を追加…
ocr-language-remove = { $language }を外す
# A script rather than a language: "Latin script".
ocr-language-script = { $script }文字
ocr-language-fraktur = { $language }（フラクトゥール）
ocr-language-old = { $language }（古語）
ocr-language-vertical = { $language }（縦書き）

## A PDF of the library made searchable

ocr-searchable-button = 検索可能にする…
ocr-searchable-title = PDFを検索可能にする
ocr-searchable-damaged = 変更のためにPDFを分解できませんでした。壊れているかもしれません。テキストをマップとしてプロジェクトに取り込むことはできます。
ocr-searchable-make = 検索可能にする
ocr-searchable-done = PDFを検索可能にしました：{ $count }ページを読み取りました
ocr-searchable-failed = { $count }ページを読み取れませんでした。
ocr-searchable-poorly = { $count }ページの読み取りが不十分でした：{ $pages }。別の言語で、または亀の子文字ならフラクトゥール・モデルで、ページを試してください。

## A PDF of the library read into a document, as a tree of elements

ocr-map-title = テキストをマップとしてインポート
ocr-map-into = インポート先のプロジェクト
ocr-map-new-project = 新しいプロジェクト（同じ名前で）
ocr-map-make = インポート
ocr-map-making = インポートしています…
ocr-map-failed = 要素を作れませんでした。

## The text of a picture of the store

ocr-picture-title = 画像内のテキスト
ocr-picture-empty = 画像にテキストは見つかりませんでした。
ocr-picture-copy = コピー
ocr-picture-copied = テキストをコピーしました
ocr-picture-copy-failed = テキストをコピーできませんでした
ocr-picture-map = 要素にする

## Tesseract in the settings

ocr-settings-looking = 探しています…
ocr-settings-missing = 見つかりません。スキャンや画像からテキストを読み取るのに必要です。システムのパッケージマネージャーで、読む言語のデータとともにtesseractをインストールするか（Archでは英語はtesseract-data-eng、ノルウェー語はtesseract-data-nor、古代ギリシア語はtesseract-data-grc、…）、下でその場所を指定してください。
# The Tesseract found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
ocr-settings-needs-newer-system = 見つかったTesseractにはmacOS { $least }以降が必要です。スキャンや画像のテキストを読み取るときにだけ必要です。
ocr-settings-by-itself = 自動で見つかりました
ocr-settings-where = Tesseractの場所
ocr-settings-look-failed = Tesseractを探せませんでした
ocr-settings-title = 文字認識（OCR）
ocr-settings-has-none = どの言語のデータもありません。下でインポートするか、tesseract-data-engのように、システムのパッケージマネージャーでインストールしてください。
ocr-settings-first = OCRの既定の言語
ocr-settings-how = OCRの既定の設定
ocr-settings-languages = OCRの言語
ocr-settings-languages-hint = GlaukopisはOCRにTesseractを使います。ここでインポートした言語ファイルは、システムにインストールされているものの代わりに使われます。
ocr-source-system = システム
ocr-source-imported = インポート済み
ocr-settings-not-found = Tesseractが見つかりませんでした。下の「プログラム」でその場所を指定してください。

## What becomes of the text a PDF has (the same in every dialog that reads one).

ocr-text-title = PDFがもつテキスト

## What is found of the text a PDF has, and what can be done with it (ADR 0044).

ocr-text-scheme-greek-names = ギリシア語は{ $fonts }のグリフ名として保存されていて、ギリシア文字にできます。
ocr-text-scheme-expert-names = { $fonts }のスモールキャピタルとオールドスタイル数字は名前で保存されていて、もとの文字と数字にできます。
ocr-text-scheme-beta-code = ギリシア語がBeta Codeで書かれていて、ギリシア文字にできます。
ocr-text-page = { $label }ページ
ocr-text-page-none = このページにテキストはありません。ページの画像から読み取ります。
ocr-text-rest-failed = これより後のページを読み取れませんでした。
ocr-searchable-make-readable = 読めるようにする
ocr-searchable-readable-done = PDFのテキストが読めるようになりました：{ $count }個のフォントに文字を対応付けました

## The shape of the pages, and scripts whose letters look alike (ADR 0045).

ocr-shape = ページの形を保つ
ocr-shape-hint = 見出し、改行を保った行、余白の番号を保ち、柱は除きます。オフにすると、ページはただの段落になります。
# How a PDF read with its shape kept becomes elements: the PDF's own tree, or an element for each page.
ocr-structure = 要素
ocr-structure-headings = 見出しごと
ocr-page-marks = 各ページの始まりに印を付ける
ocr-page-marks-hint = ページが始まったところに、そのページ番号の文中番号を置きます。
# What is made of a PDF that was read, asked after the reading: the same reading made anew.
ocr-made-title = 作るもの
ocr-made-headings = { $count ->
    [0] 見出しは見つかりませんでした
   *[other] 見出しごと（{ $count }個）
}
ocr-made-pages = ページごと（{ $count }ページ）
ocr-made-failed = 要素を作り直せませんでした
# The outline shown before a PDF read by its headings is made into elements.
ocr-outline-title = 作られるもの
ocr-outline-all = { $count }個すべて表示

# The styles of text that recur beside the body, shown after the reading, for the writer to say what each is.
ocr-styles-title = 見つかった文字様式
ocr-styles-about = { $count ->
    [1] 本文のほかに、一つの文字様式が繰り返し出ます。それが何かを指定するか、テキストのままにしてください。
   *[other] 本文のほかに、{ $count }個の文字様式が繰り返し出ます。それぞれが何かを指定するか、テキストのままにしてください。
}
# How often a style found occurs: "12 times on 9 pages".
ocr-styles-often = { $pages }ページで{ $count }回
ocr-styles-own = 独自の種類…
ocr-styles-own-name = 種類の名前
# The first guess of the name of a kind of your own: the look of the style in words, put together as "{ $look } text", "Smaller italic text", "Indented text", or for lines kept as lines, "{ $look } lines kept", "Lines kept". $kept is yes for lines kept, where a language bends the words of the look by it.
ocr-style-guess = { $kept ->
    [yes] 改行を保った行 { $look }
   *[other] { $look }のテキスト
}
ocr-style-indented = { $kept ->
   *[other] 字下げ
}
ocr-style-smaller = { $kept ->
   *[other] 小さめ
}
ocr-style-larger = { $kept ->
   *[other] 大きめ
}
ocr-style-bold = { $kept ->
   *[other] 太字
}
ocr-style-italic = { $kept ->
   *[other] 斜体
}
# A style that differs from the body only by its font.
ocr-style-family = { $family }のテキスト
ocr-style-other = その他のテキスト
# A script among the languages chosen, as it stands in the warning below: "the Greek script is read together with the Latin".
ocr-script = { $script ->
    [Greek] ギリシア文字
    [Cyrillic] キリル文字
   *[Latin] ラテン文字
}
# $alike: the letters that look alike, in pairs, the first script's first: "ϲ c, ο o, ν v".
ocr-languages-scripts-alike = { $a }を{ $b }といっしょに読み取ります。両者で形の似た文字（{ $alike }）はよく取り違えられ、語全体が誤って読まれます。一つの文字体系だけを読むなら、ほかを外してください。

## The strip of the pages of a PDF, drawn small, to choose a page from.

ocr-strip = ページ
ocr-strip-page = { $number }ページ
# A page that could not be drawn, where nothing more is said of why.
ocr-strip-page-failed = 描画できません
# $from and $to: the first and the last of the pages, counted from one, that were to be drawn together.
ocr-strip-failed = { $from }–{ $to }ページを描画できませんでした。

# The panes of the workbench: the picture of the page in view, the text the
# PDF has for it, what Tesseract read of it with the page's trials, and the
# column of the reading settings beside them. The panes' titles and their
# lines on a page without text are ocr-text-page, ocr-text-title and
# ocr-text-page-none above; the blocks drawn on the picture, ocr-tried-blocks.

ocr-settings-heading = Tesseractの読み取り方
# The button under the reading settings: the page in view is read with them.
ocr-settings-try = { $page }ページを試す
# A trial's settings said in a line, where no language was chosen: Tesseract then reads English.
ocr-settings-said-no-language = 英語（言語を選んでいないため）
# A trial's settings said in a line, where the page was made black and white before it was read.
ocr-settings-said-contrast = 白黒
# How large the picture of the page is shown: the whole page in the pane, or its own size, or twice that.
ocr-picture-size = 画像の大きさ
ocr-picture-fit = 全体表示
ocr-picture-actual = 100%
ocr-picture-double = 200%
# The alternative text of the picture of the page in view.
ocr-picture-alt = { $label }ページ
ocr-pane-translated = フォントの示すとおりに変換
ocr-pane-sound = テキストとして読める
ocr-pane-poor = テキストとして読めません：どの文字かを示さないフォントの文字か、読み取りが不十分です
ocr-pane-tesseract = Tesseractが読み取ったもの
ocr-pane-try-hint = 「{ $page }ページを試す」を押すと、隣の設定でこのページを読み取ります。
# How sure Tesseract was of a page tried, in one line: "Page 40: Low confidence (73%) · 89 of 251 words unsure". Low is under 80, good up to 89, high from 90.
ocr-tried-page = { $label }ページ：
ocr-confidence-low = 信頼度：低（{ $confidence }%）
ocr-confidence-good = 信頼度：良（{ $confidence }%）
ocr-confidence-high = 信頼度：高（{ $confidence }%）
ocr-tried-unsure = { $unsure ->
    [0] 不確かな語なし
   *[other] { $words }語中{ $unsure }語が不確か
}
ocr-tried-low-hint = 80%未満：別の言語、亀の子文字ならフラクトゥール・モデル、または別のレイアウトを試してください。
# The tooltip of a word Tesseract was unsure of.
ocr-pane-unsure-word = 信頼度{ $confidence }%で読み取り
# Said after the line over the settings, where the pages selected are read in different ways: a change holds for all of them.
ocr-settings-scope-differ = （読み方はページによって異なる）
# Over the list of the page's trials, each said by the settings it was read with.
ocr-trials = 試した設定
ocr-trial-confidence = { $confidence }%
ocr-trial-nothing = 読み取れたものなし
ocr-trial-use = この設定を使う

# The pages of the workbench

# The line over the strip of pages says what each page gets: the text the PDF has, or what Tesseract reads.
ocr-pages-said-pdf = { $pages ->
    [1] ページはPDFがもつテキストを使います。
   *[other] { $pages }ページすべてで、PDFがもつテキストを使います。
}
ocr-pages-said-read = { $pages ->
    [1] ページはTesseractで読み取ります。
   *[other] { $pages }ページすべてをTesseractで読み取ります。
}
ocr-pages-said-both = { $pdf }ページはPDFがもつテキストを使い、{ $read }ページはTesseractで読み取ります。
# Where Tesseract is not installed, and pages are to be read.
ocr-pages-said-unreadable = { $pages ->
    [1] ページを読み取れません：Tesseractがインストールされていません。
   *[other] { $pages }ページのどれも読み取れません：Tesseractがインストールされていません。
}
ocr-pages-said-both-unreadable = { $pdf }ページはPDFがもつテキストを使います。{ $read }ページはTesseractがないと読み取れません。
ocr-pages-said-picture = テキストは画像から読み取ります。
ocr-pages-said-picture-unreadable = Tesseractがないと、画像のテキストは読み取れません。
# What the actions beside it hold for: every page, or those selected ($pages: "pages 39–120", as ocr-pages-selection says them).
ocr-pages-scope-all = { $pages ->
    [1] 対象：このページ
   *[other] 対象：{ $pages }ページすべて
}
ocr-pages-scope = 対象：{ $pages }
# Pages selected, as they stand in a sentence: "page 280", "pages 3–5, 9".
ocr-pages-selection = { $count ->
   *[other] { $pages }ページ
}
ocr-pages-all = すべてのページ
ocr-pages-pdf = PDFのテキスト
ocr-pages-pdf-hint = これらのページはPDFがもつテキストを使います。テキストのないページは、それでも読み取ります。
ocr-pages-read = Tesseractで読み取る
ocr-pages-read-hint = これらのページは、どんなテキストがあっても、ページの画像から読み取り直します。
ocr-pages-decide = テキストの質で決める
ocr-pages-decide-hint = ページごとに：テキストとして読めるテキストは使い、読めないテキストと、テキストのないページは読み取ります。

# The mark in the corner of a page in the strip, saying what it gets.
ocr-strip-source-pdf = PDF
ocr-strip-source-read = 読取
ocr-strip-source-pdf-hint = PDFがもつテキストを使います。
ocr-strip-source-read-hint = Tesseractで読み取ります。
ocr-strip-poor = このページのテキストは、テキストとして読めません。
# The band over a stretch of pages read alike: its languages, the resolution where it is not 300, the layout where it is told, and black and white.
ocr-strip-band-none = 英語（言語を選んでいないとき）
ocr-strip-band-dpi = { $dpi } dpi
# Black and white, in short.
ocr-strip-band-contrast = 白黒
ocr-strip-band-hint = { $count ->
    [1] { $from }ページ：{ $said }
   *[other] { $from }–{ $to }ページ：{ $said }
}

# The summary of a reading, as the dialog opens: what the file is, said in parts joined by commas.
ocr-summary-pages = { $pages }ページ
ocr-summary-scanned = { $dpi } dpiでスキャン
ocr-summary-no-text = { $pages ->
    [1] テキストなし
   *[other] どのページにもテキストなし
}
ocr-summary-text-all = { $pages ->
    [1] テキストあり
   *[other] すべてのページにテキストあり
}
ocr-summary-text-some = うち{ $with }ページにテキストあり
ocr-summary-poor = そのうち{ $poor }ページはテキストとして読めない
ocr-summary-poor-all = ただしテキストとして読めない
# Over the choice of what every page takes.
ocr-summary-whole = 各ページのテキストの取り方
ocr-summary-mixed = ページごとに選ばれています。ここで選ぶと、またすべてのページに適用されます。
# Under the reading settings, where no page is to be read with Tesseract.
ocr-summary-idle = Tesseractで読み取るページに適用されます。今はそのようなページはありません。
ocr-summary-pages-open = ページを見て試す…
ocr-summary-picture-open = 試す…
ocr-summary-back = 概要に戻る

## The settings in plain words, stage 1: the Fraktur models named by the languages they were trained on.

# Tesseract's Fraktur model, among the languages of the text: named for the type it reads, then for the language it was trained on.
ocr-language-fraktur-german = フラクトゥール（亀の子文字）、ドイツ語
# Glaukopis's own Fraktur model: Tesseract's, taught æ, ø and å on Norwegian books; it reads Danish as well.
ocr-language-fraktur-norwegian = フラクトゥール（亀の子文字）、ノルウェー語とデンマーク語
# Under the languages of the text, where a model of Gothic type is installed and neither Norwegian nor Danish is chosen.
ocr-languages-fraktur-hint = 亀の子文字で組まれた本（1900年ごろより前のノルウェー、デンマーク、スウェーデン、ドイツの本に多い）は、言語にかかわらず「フラクトゥール（亀の子文字）、ドイツ語」で読み取ります。最初に、または単独で選んでください。このモデルはæ、ø、åを認識できません。ノルウェー語とデンマーク語の本は、これらを認識できる「フラクトゥール（亀の子文字）、ノルウェー語とデンマーク語」で読み取ります。
# The same, where Norwegian or Danish is chosen.
ocr-languages-fraktur-hint-dan = 亀の子文字で組まれたノルウェー語とデンマーク語の本（1900年ごろより前には多かった）は、ほかにどの言語を選んでいても「フラクトゥール（亀の子文字）、ノルウェー語とデンマーク語」で読み取ります。最初に、または単独で選んでください。このモデルはæ、ø、åを認識できますが、ドイツ語のモデルはできません。
