# The settings.

settings-title = 設定
settings-error-system = アプリケーションについての情報の一部を読み込めませんでした
settings-error-read = 設定を読み込めませんでした
settings-error-save = 設定を保存できませんでした
settings-error-fonts = このコンピューターのフォントを一覧にできませんでした
settings-error-templates = 文書種別を一覧にできませんでした
# A damaged file of settings was renamed and left beside where it was; $path is where it is now.
settings-set-aside = 設定を読み込めなかったため、{ $path }に退避しました。既定の設定を使います
settings-set-aside-person = 設定を読み込めなかったため、{ $path }に退避しました。既定の設定を使います。文書の履歴では、このデバイスは新しい人として扱われます

## Appearance

settings-appearance = 外観
settings-theme = 配色
settings-theme-system = システムに合わせる
settings-theme-light = ライト
settings-theme-dark = ダーク
# A theme of pastel colours, warm and soft.
settings-theme-mellow = やわらか
settings-theme-own = 独自
settings-own = 独自の配色
settings-own-paper = 紙
settings-own-ink = インク
settings-own-accent = アクセント
settings-own-gold = 第二のアクセント
settings-own-begin = もとにする配色
# The contrast of the ink and of the accent on the paper, as WCAG counts it; 4.5 and 3 are what reads well.
settings-own-weak = 読みにくい配色です。紙に対するコントラスト比は、インクが{ $ink }対1、アクセントが{ $accent }対1です。それぞれ4.5以上、3以上なら読みやすくなります。
settings-text-size = エディターの文字サイズ
settings-editor-font = エディターのフォント
settings-editor-font-default = インターフェースと同じ（Literata）
# How the text of a document shows how deep each element stands: on the screen only.
# How the text editor shows how deep each element stands: on the screen only.
settings-text-depth = 文書の構造
settings-text-depth-numbers = 番号
settings-text-depth-dots = 点
settings-text-depth-indent = 字下げ
# Whether the number a heading will print stands before its name in the text view and the diagram: the outline has it always.
settings-heading-numbers = 見出しの番号
settings-heading-numbers-printed = 文書に印字されるとおり
# Every box of the diagram numbered from the element in view, whatever the look prints (record 0083).
settings-heading-numbers-tree = すべての要素に
settings-heading-numbers-hidden = 非表示
settings-heading-numbers-text = テキストで
settings-heading-numbers-diagram = ダイアグラムで
settings-interface-size = インターフェースの大きさ
# A line of text in the size chosen, which shows the face of the letters; a
# line of Homer's Greek follows it.
# A sentence with every letter of the language's alphabet (a pangram), set in
# the size and the font chosen; where no good pangram is known, the alphabet.
settings-sample = いろはにほへと　ちりぬるを　わかよたれそ　つねならむ　うゐのおくやま　けふこえて　あさきゆめみし　ゑひもせす
# The three levels of the sample of the document structure, the sample sentence under the third.
settings-sample-heading = 見出し
settings-sample-subheading = 小見出し
settings-sample-third = 3番目のレベル

## New documents

settings-new-documents = 新しい文書

## You

settings-you = ユーザー情報
settings-first-name = 名
settings-last-name = 姓
settings-organization = 組織
settings-email = メールアドレス
settings-orcid = ORCID
settings-orcid-problem = ORCID iDは4桁の数字を4組並べたものです：0000-0002-1825-0097。
settings-contact-problem = アドレスとして正しくないようです。
# Whether one's mark of how far one has read in the chat of a shared document is shown to the others.
settings-chat-read = チャットで読んだところまでをほかの人に表示する
settings-chat-read-on = オン
settings-chat-read-off = オフ

## Programs: Pandoc and Typst

settings-programs = プログラム
settings-pandoc-need = 引用と数式、およびPDF以外のすべての書き出しに必要です。
settings-looking = 探しています…
# "need" is what the program is needed for: settings-pandoc-need.
settings-program-missing = 見つかりません。{ $need }システムのパッケージマネージャーでインストールするか、下で場所を指定してください。
settings-program-old = Glaukopisに必要なものより古いバージョンです。{ $least }以降が必要です。
# The program found is made for a newer macOS than this Mac has, and is not used. $least is a version of macOS: 14.8.
settings-program-needs-newer-system = 見つかった{ $program }にはmacOS { $least }以降が必要です。
# The field for the path to a program, and the title of the dialog that chooses it.
settings-program-where = { $program }の場所
settings-program-found-by-itself = 自動で検出
settings-look-again = もう一度探す
settings-error-programs = プログラムを探せませんでした

## About

settings-about = Glaukopisについて
settings-licence = GNU General Public Licenseバージョン3またはそれ以降のもとで配布されるフリーソフトウェアです。無保証です。
settings-data = データフォルダー
# Whether Glaukopis asks at its start, on Windows and macOS, whether a newer version is out (record 0099).
settings-new-versions = 新しいバージョンが出たら知らせる
settings-new-versions-on = オン
settings-new-versions-off = オフ
# $version is the newer version, such as 0.2.12.
settings-new-version-out = Glaukopis { $version }が公開されました。
# The button that opens the web page of the installers.
settings-download-page = ダウンロードページ

## Language

settings-language = 言語
settings-language-interface = インターフェース
settings-language-system = システムに合わせる（{ $language }）
settings-language-texts = 新しいテキストの言語
# The words of the language chosen for the interface could not be read; it stays in the one it was in.
settings-language-error-load = { $language }の文言を読み込めませんでした

## The log of the runs.

settings-logs = ログ

## The settings in plain words, stage 1: the defaults of new documents, and the look chips.

# Whether a new document opens in its diagram or in its text; the choices are the names of the two views.
settings-default-view = 新しい文書の既定の表示
settings-default-type = 既定の文書種別

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

settings-data-change = 変更…
settings-data-move = すべてを「{ $path }」に移動
settings-data-use = 「{ $path }」にあるものを使う
settings-data-use-note = 今「{ $path }」にあるものは、使われないままそこに残ります。
settings-data-not-empty = フォルダーが空ではありません。
settings-data-restart = Glaukopisを閉じて、もう一度起動します。
settings-data-move-button = 移動
settings-data-use-button = 使う
settings-data-copying = ファイルをコピーしています… { $done }/{ $count }
settings-data-failed = フォルダーを変更できませんでした

# The Inbox: what the names of documents made of what comes without a name begin with, what the images cut out are kept as, and Firefox told of the helper of the plugin (record 0102).
settings-inbox = インボックス
settings-inbox-prefix = 名前の先頭
# What the images Glaukopis cuts out of a page or a picture are kept as: PNG or JPEG, and for JPEG how good it is.
settings-inbox-images = 画像の形式
settings-inbox-quality = 品質

settings-firefox-set-up = Firefoxはセットアップ済みです
settings-firefox-not-set-up = Firefoxはセットアップされていません
settings-firefox-other = Firefoxは、別のGlaukopisのインストール用にセットアップされています
settings-firefox-set-up-button = セットアップ
settings-firefox-remove = 解除
settings-firefox-unread = Firefoxがセットアップ済みかどうかを調べられませんでした
settings-firefox-not-set-up-error = Firefoxをセットアップできませんでした
settings-firefox-not-removed = Firefoxのセットアップを解除できませんでした
