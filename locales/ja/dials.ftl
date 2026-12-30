# The fields by which the settings of the pages are said, in the panel beside
# them: a colour, a font, a length, which sides a border has. What each setting
# is called is in adjust.ftl. Few words, and those of a typographer.
# See locales/README.md.

## What can be less and more: a small minus and a plus beside it.

# The buttons, told to those who cannot see them; $of is what is made less: "Size, less".
dials-less = { $of }：減らす
dials-more = { $of }：増やす
dials-percent = { $percent }%
# The direction of a shading.
dials-degrees = { $degrees }°

## The names by which a document has its colours and its fonts. They stand where
## one is chosen, and before what each of them is.

# The colour or the font of the running text.
dials-name-text = 本文
dials-name-heading = 見出し
# The font of what is written by programmers.
dials-name-code = コード
dials-name-formula = 数式
# The colour that stands out from that of the text.
dials-name-accent = アクセント
# A light colour, for what stands behind words.
dials-name-pale = 淡色
# Nearly black, for the words of a magazine.
dials-name-ink = 濃色
# The colour of what is said beside the text, as a caption and a date.
dials-name-soft = 補助テキスト
dials-name-grey = グレー
dials-name-white = 白
# The colour of the whole of a cover.
dials-name-ground = 背景
# Colours that are seen through, over an image and behind words: a dark one, and a light.
dials-name-shade = 暗いオーバーレイ
dials-name-veil = 明るいオーバーレイ
# The font without serifs, and that of a title.
dials-name-sans = サンセリフ
dials-name-title = タイトル
# A field in which the writer gives a colour, a font or a level of the document a name.
dials-name = 名前
# A small button at the end of a line: what stands on it is taken out of the list.
dials-remove = { $name }を外す

## A colour. The plain ones are named in ui.ftl.

dials-white = 白
# Before a field with the number of a colour, "#3f7174".
dials-colour-number = カラーコード
# Opens the chooser of colours of the computer.
dials-colour-other = その他の色…
# Four small fields, C, M, Y and K: the colour as it is mixed of printing inks, in per cent. Told to those who cannot see them.
dials-inks = インキ
dials-ink-cyan = シアン
dials-ink-magenta = マゼンタ
dials-ink-yellow = イエロー
dials-ink-black = ブラック
# How much the colour covers of what is behind it, in per cent.
dials-shows = 不透明度
dials-colour-add = 色を追加
# A special ink: an ink of its own that the printer mixes, such as a Pantone colour or gold, written by its name as the printer has it ("PANTONE 185 C"). Elsewhere it is shown as the colour chosen above it.
dials-special = 特色
# In the field of the name of a special ink, where the colour is none.
dials-special-none = なし
# How much of the special ink is laid, in per cent: less looks lighter.
dials-special-amount = 濃度
# How the colour is printed where it meets what is under it. Three to choose from:
dials-printed = オーバープリント
dials-printed-usual = 通常どおり
# printed on top of what is under it, so that both are seen where they meet;
dials-printed-over = 重ねて印刷
# or what is under it is left unprinted where it stands.
dials-printed-out = ノックアウト
# Told when the pointer rests on "Overprint".
dials-printed-about = 重ねて印刷：下にあるものの上に印刷し、重なったところでは両方が見えます。ノックアウト：下にあるものは、重なったところでは印刷されません。通常は、黒は重ねて印刷し、ほかの色はノックアウトにします。
# Three to choose from: a colour alone, a shading that goes straight from one colour to another,
dials-shade-none = 単色
dials-shade-linear = 線形
# and one that goes from the middle outwards.
dials-shade-round = 円形
# A ground may be an image too, which is asked for as this is chosen.
dials-image = 画像…
# One whose file has no name.
dials-image-unnamed = 画像
# How it fits what it is behind: it fills that and is cut, or all of it is seen.
dials-image-fit = 収め方
dials-image-fill = いっぱいに広げる
dials-image-whole = 画像全体
# The colours of a shading, in a row.
dials-shade-colours = グラデーションの色
dials-shade-add = グラデーションに色を追加
dials-shade-remove = グラデーションから色を外す
# Which way a shading goes, in degrees.
dials-shade-angle = 方向
# Where in a shading one of its colours stands, in per cent of the way.
dials-shade-place = 位置
# The colours of a shading are as far from each other as each other.
dials-shade-place-none = 均等

## A font.

# A field in which a part of the name of a font is written.
dials-font-find = フォントを探す
dials-font-not-found = 該当するフォントはありません
dials-font-add = フォントを追加
dials-font-add-script = 文字体系用のフォントを追加
dials-font-gone = フォントがこのコンピューターにありません
# The same, with the font $font that the pages have in its place.
dials-font-instead = フォントがこのコンピューターにありません：代わりに{ $font }を使います
# The headings of the list of fonts: those that come with the program, those whose files the document carries, and the others.
dials-fonts-glaukopis = Glaukopis
dials-fonts-document = この文書
dials-fonts-computer = このコンピューター

# How heavy the letters of a font are, from the lightest.
dials-weight-100 = シン
dials-weight-200 = エクストラライト
dials-weight-300 = ライト
dials-weight-400 = レギュラー
dials-weight-500 = ミディアム
dials-weight-600 = セミボールド
dials-weight-700 = ボールド
dials-weight-800 = エクストラボールド
dials-weight-900 = ブラック

## The other forms that a font has of its letters, each with a box to tick.

dials-forms-none = このフォントにほかの字形はありません
# A set of forms that the font has no name for, by its number.
dials-form-set = デザインのセット{ $number }
# Another form of one letter, or of a few, that the font has no name for.
dials-form-letter = 異体字{ $number }
dials-form-swsh = スワッシュ字形
# Swashes where the letters beside have room for them.
dials-form-cswh = 前後関係によるスワッシュ
dials-form-salt = 代替の字形
# Capitals drawn for titles in large sizes.
dials-form-titl = タイトル用の大文字
# As the long s.
dials-form-hist = 歴史的字形
# So that nought is not taken for the letter O.
dials-form-zero = スラッシュ付きゼロ
dials-form-frac = 分数
# With the line between the numbers level, and not slanted.
dials-form-afrc = 横線の分数
# The raised letters of 1st and 2nd.
dials-form-ordn = 上付き序数
dials-form-sups = 上付き
dials-form-subs = 下付き
# The lowered figures of H2O.
dials-form-sinf = 科学用の下付き数字
# Hyphens, brackets and the like that are as high as capitals.
dials-form-case = 大文字に合わせた字形
dials-form-cpsp = 大文字の字間を広げる
dials-form-c2sc = 大文字をスモールキャピタルに
# Smaller than small capitals.
dials-form-pcap = プチキャピタル
dials-form-c2pc = 大文字をプチキャピタルに
# Letters of one height, capitals and small letters mixed.
dials-form-unic = ユニケース
dials-form-ornm = 装飾文字
# Letters and figures in circles and the like.
dials-form-nalt = 囲み文字と囲み数字

## Which lines there are.

# The sides of a border. The last two are where a line of text begins and where it ends.
dials-side-top = 上
dials-side-bottom = 下
dials-side-start = 左
dials-side-end = 右
# The lines of a table: at its top,
dials-line-top = 上端
# under the rows at its head,
dials-line-head = 見出し行の下
# at its foot,
dials-line-foot = 下端
# between its rows, and between its columns,
dials-line-rows = 行の間
dials-line-columns = 列の間
# and at its left and right side.
dials-line-sides = 左右

# What a line looks like.
dials-dash-whole = 実線
dials-dash-dashed = 破線
dials-dash-dotted = 点線
# A line with strokes and gaps of other lengths than those offered.
dials-dash-own = カスタム
# Before a field with how long the strokes of a line are and the gaps between them, in points: "3 2".
dials-dash-lengths = 破線のパターン

## Tabs: places in a line, at a distance from its start, that the tab key goes to.

dials-tab = タブ
dials-tab-add = タブを追加
dials-tab-remove = タブを外す
# How far from the start of the line a tab is.
dials-tab-at = 位置
# In place of a length: the tab is where the line ends.
dials-tab-end = 行末
dials-tab-align = 揃え
# What follows begins at the tab, has its middle there, or ends there.
dials-tab-start = 左
dials-tab-middle = 中央
dials-tab-align-end = 右
# Before a small field: what fills the way to the tab, as the dots in a table of contents.
dials-tab-fill = リーダー
# A box to tick: the tab takes no heed of the indent at the end of the lines, and may stand past it.
dials-tab-past = 右インデントを無視

## A sign before a paragraph, or how something is numbered: "•", "1.", "Chapter I".

# Before a field in which any is written.
dials-sign-own = カスタム

## The columns of a page, as parts of each other.

dials-column = 段{ $number }
dials-widths-alike = 等しい幅

## What a box or an image is cut to.

dials-shape-square = 長方形
dials-shape-round = 楕円
dials-shape-diamond = ひし形
dials-shape-triangle = 三角形
dials-shape-slant-start = 左を斜めに
dials-shape-slant-end = 右を斜めに
# It goes through points of its own.
dials-shape-own = 独自の形

## Which designs the pages have, one after another.

dials-page = { $number }ページ
# The last in the list, for the page of this number and all that follow.
dials-pages-from = { $number }ページ以降
# A page that comes after all that repeat, whatever number it gets.
dials-page-after = その後のページ
dials-page-add = ページを追加
