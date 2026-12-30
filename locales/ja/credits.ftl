# The credits of Glaukopis: what it is built on and comes with, with their
# licences, in the window that a button in the About section of the
# settings opens. The names of the projects and their licences are not
# translated: they are in src/lib/settings/credits.ts.

credits-button = クレジットとライセンス…
credits-title = クレジットとライセンス
credits-own-licence = GlaukopisはGNU General Public Licenseバージョン3またはそれ以降（GPL-3.0-or-later）のもとで配布されるフリーソフトウェアです。以下のプロジェクトの成果を、それぞれのライセンスに従って使って作られています。
# Before the authors of a project, where its licence asks for them to be named.
credits-by = 作者：{ $who }
# What a name stands for, when it is a link: "Opens { $url }".
credits-open = { $url }を開きます

## The groups

credits-group-built-on = 土台となるもの
credits-group-copied = 取り入れたコード
credits-group-fonts = フォント
credits-group-data = スタイル、辞書、その他のデータ
credits-group-programs = 連携するプログラム（インストールされている場合）
credits-group-icons = アイコン
credits-group-owl = フクロウ
credits-group-lookup = 文献の照会先
credits-lookup-about = DOIはdoi.org、Crossref、DataCiteで、書籍はK10plus、ノルウェーの大学図書館、ドイツ国立図書館（Deutsche Nationalbibliothek）、米国議会図書館（Library of Congress）の目録で、プレプリントはarXivで、医学文献はPubMedで照会します。送られるのは、照会に入力したものだけです。

## What each is to Glaukopis

credits-what-tauri = アプリケーションの枠組み。ウィンドウと、インターフェースとそれ以外の部分をつなぐ仕組み。
credits-what-tauri-plugins = ファイルやフォルダーを選ぶウィンドウ、ファイルやアドレスをほかのプログラムで開く機能、そしてGlaukopisをもう一度起動したときの新しいウィンドウ。
credits-what-webkitgtk = Linuxでインターフェースを表示するWebエンジン。Glaukopisではなく、システムの一部です。
credits-what-gtk = Linuxでウィンドウとページに何が起きたかを、ログのために知らせます。
credits-what-zbus = Linuxで、ファイルを開くプログラムを選ぶシステムのウィンドウと、デスクトップのポータルを通した画面の読み取りを担います。
credits-what-x11-dl = LinuxのX11で、画面の一部を切り取るために画面を読み取ります。
credits-what-core-graphics = macOSで、画面の一部を切り取るために、ディスプレイの位置を調べます。
credits-what-core-foundation = macOSで、画面の一部を切り取るために、画面上のウィンドウを読み取ります。
credits-what-svelte = インターフェースはこれで書かれています。
credits-what-prosemirror = テキストのエディター。
credits-what-yjs = 文書を保持し、変更を元に戻したり、変更したそばからほかの人と共有したりできるようにします。
credits-what-y-prosemirror = テキストのエディターを、文書が保持するものとつなぎます。
credits-what-y-protocols = 共有の文書への変更を、サーバーとやり取りする仕組み。
credits-what-lib0 = Yjsを作っている小さな道具。インターフェースがサーバーに送るものを書くのにも使います。
credits-what-yrs = Glaukopisに付属するサーバーで、共有の文書を保持します。
credits-what-fractional-indexing = 何人かが同時に動かしても、要素と部分の順序を保ちます。
credits-what-fluent-js = インターフェースの文言を、すべての言語で。
credits-what-fluent-rs = 中核の文言を、すべての言語で。独自の文言の確認も。
credits-what-pluralrules = 各言語で、数に合う語の形を決めます。
credits-what-unic-langid = 言語の名前を読み取ります。
credits-what-sys-locale = システムの言語を調べます。
credits-what-typst = 文字をそのフォントで描き、数式を組みます。
credits-what-krilla = PDFファイルを書き出します。
credits-what-comemo = Typstが計算した結果を覚えておき、ページをすばやく組み直せるようにします。
credits-what-moxcms = 文書の色を印刷機のインキに変換します。
# The licence asks for the words about the Independent JPEG Group as they stand.
credits-what-jpeg-encoder = 写真を印刷機のインキで書き出します。This software is based in part on the work of the Independent JPEG Group.
credits-what-hayro = PDFファイルのページを描画します。テキストを読み取るためと、表示するため。また、PDFを小さくするとき、その画像を読み取ります。
credits-what-fax = PDFファイルを小さくするために、白黒の画像をファクスの形式で書き込みます。
credits-what-lopdf = PDFファイルを読み書きします。PDFがもつテキストのためと、スキャン画像に重ねるテキストのため。
credits-what-flate2 = PDFファイルが圧縮してもっているものを、上限までだけ展開します。小さなファイルがメモリーを使い果たさないように。
credits-what-pdf-text-part = PDFファイルのフォントと文字の対応表を読み取ります。Glaukopisに取り入れたpdf-extractのコードのため。
credits-what-image = 画像を読み書きします。
credits-what-rusqlite = Zoteroのデータベースを読み、その文献をインポートします。
credits-what-sqlite = Zoteroが文献を保存しているデータベース。rusqliteを通して読みます。WindowsとmacOSでは組み込み、Linuxではシステムのもの。
credits-what-roxmltree = XMLを読みます：引用スタイル、Wordファイル、目録から送られてくるもの。
credits-what-zip = Wordファイル、OpenDocumentファイル、ファイルとしての文書、言語パッケージを読み書きします。
credits-what-calamine = 表計算ファイルを読みます。表を取り込むため。
credits-what-kamadak-exif = 写真がいつどこで撮られたかを読み取ります。
credits-what-img-parts = 画像のファイルが自分について記している情報を取り除きます。匿名にした文書のため。
credits-what-onenote-parser = OneNote独自のファイルを読み、そこからノートを取り込みます。
credits-what-typed-path = OneNoteのファイルを読むものに、ファイルのパスを渡します。
credits-what-encoding-rs = 古いファイルが使う文字コードのテキストを読みます。
credits-what-spellbook = Hunspellの辞書でスペルをチェックします。
credits-what-icu = 文字の種類を見分けます。語を見つけたり、行をどこで折り返せるかを調べたりするのに使います。
credits-what-unicode-segmentation = テキストの単語を区切り、ハイフンで分割できるようにします。
credits-what-hypher = 多くの言語について、単語をどこで分割できるかを示します。
credits-what-ttf-parser = フォントに書かれている、そのフォント自身の情報を読み取ります。
credits-what-resvg = SVG画像を描き、その輪郭を見つけます。
credits-what-unicode-normalization = 発音区別符号の付いた文字を一つの形にそろえ、検索や比較ができるようにします。
credits-what-strsim = 二つの名前やタイトルがどれだけ似ているか。重複を見つけるため。
credits-what-ureq = 文献を照会するサービスや、言語パッケージのサーバーと通信します。
credits-what-sha2 = ファイルを中身で見分け、Evernoteから取り込んだノートのファイルを見つけます。
credits-what-base64 = 画像やファイルをテキストとして運びます。
credits-what-serde = GlaukopisのデータをJSONとして読み書きします。
credits-what-uuid = 保存するすべてのものに、固有の名前を付けます。
credits-what-time = 日付と時刻。
credits-what-tempfile = 隣に置いたファイルを通して、ファイルを安全に書き込みます。
credits-what-tracing = アプリケーションの動作のログ。
credits-what-thiserror = Glaukopisに付属するサーバーのエラー。
credits-what-tokio = 文書の共有のため、Glaukopisに付属するサーバーを動かします。
credits-what-axum = Glaukopisに付属するサーバーに接続してくる相手に応答します。
credits-what-futures = サーバーが受け取るものと送るものを、届くそばから扱います。
credits-what-clap = Glaukopisに付属するサーバーが、どのような指定で起動されたかを読み取ります。
credits-what-getrandom = Glaukopisに付属するサーバーのトークンと招待コードを作ります。
credits-what-libc = LinuxとmacOSで、別プロセスで行うPDFの読み取りを、時間とメモリーの上限の中に収めます。
credits-what-windows-sys = Windowsで、別プロセスで行うPDFの読み取りを、時間とメモリーの上限の中に収めます。また、画面の一部を切り取るために画面を読み取ります。
credits-what-pdf-extract = PDFファイルのテキストを読み取ります。pdf-textとしてGlaukopisに取り入れ、グリフの名前がわかるように変更しました。
credits-what-literata = インターフェース内のテキストのフォント。文書のページでも使えます。
credits-what-inter = インターフェースのフォント。文書のページでも使えます。
credits-what-stix = インターフェース内の数式のフォント。文書の数式でも使えます。
credits-what-font = 文書のページのためのフォント。
credits-what-font-widths = 文書のページのためのフォント。文字の幅が一字ごとにTimes New Roman、Arial、Courier Newと同じです。
credits-what-font-formulas = 文書の数式のフォント。
credits-what-foxit = PDFの標準14フォントの代わりになるフォント。PDFファイルを描画するときと、PDFの画像を組むときに使います。
credits-what-colord-profiles = 印刷機のプロファイル。それぞれがどのように印刷するかを示します。
credits-what-csl-styles = Glaukopisに付属する引用スタイルと、リポジトリから取得するスタイル。
credits-what-csl-locales = 各言語での引用の語：「ページ」「章」など。
credits-what-hyphenation-grc = 古代ギリシャ語の単語を行末のどこで分割できるか。
credits-what-hyphenation-ro = ルーマニア語の単語を行末のどこで分割できるか。
credits-what-ordboka = Glaukopisに付属する、ノルウェー語（ブークモールとニーノシュク）の辞書の語。
credits-what-ordbank = ノルウェー語の辞書の語の活用形と、BokmålsordbokaとNynorskordbokaにない語。
credits-what-spell-norwegian = ノルウェー語の辞書の規則。
credits-what-spelling-en-us = アメリカ英語の辞書。言語パッケージのサーバーから。
credits-what-spelling-en-gb = イギリス英語の辞書。言語パッケージのサーバーから。
credits-what-spelling-sv = スウェーデン語の辞書。言語パッケージのサーバーから。
credits-what-spelling-da = デンマーク語の辞書。言語パッケージのサーバーから。
credits-what-spelling-de = ドイツ語の辞書。言語パッケージのサーバーから。
credits-what-spelling-fr = フランス語の辞書。言語パッケージのサーバーから。
credits-what-spelling-it = イタリア語の辞書。言語パッケージのサーバーから。
credits-what-tessdata = Tesseractが各言語を読み取るためのデータ。言語パッケージのサーバーから。
credits-what-pandoc = Wordなどの形式のファイルを取り込み、Word、OpenDocument、LaTeX、HTML、EPUBの文書を作成します。
credits-what-tesseract = スキャンや画像のテキストを読み取ります。
credits-what-poppler = ほかの方法では描画できないPDFファイルのページを、テキストを読み取るために描画します。
credits-what-latex = 文書から作ったLaTeXを、LuaLaTeX、XeLaTeX、pdfLaTeXでPDFファイルにします。
credits-what-lucide = インターフェースのアイコン。
credits-what-feather = Lucideのアイコンの一部は、Featherのアイコンをもとに描かれています。
credits-name-owl = Glaukopisのフクロウ
credits-what-owl = Glaukopisのマークとアイコン：アテナのフクロウ。アテナイのテトラドラクマ銀貨の写真をもとに、Robert Emil Bergeが描いたもの。この絵を使う人は、描いた人として彼の名を、もとにしたものの出典としてClassical Numismatic Group, Inc.（http://www.cngcoins.com）を挙げてください。
credits-what-owl-photo = フクロウのもとになった写真：紀元前454–404年のアテナイのテトラドラクマ銀貨。Classical Numismatic Group, Inc.（http://www.cngcoins.com）による。
