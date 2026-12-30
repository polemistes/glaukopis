# What the core says to the one who uses the application, in English.
# See locales/README.md.

## Errors, as they are shown after what was being done.

error-parse = { $path }を読み取れませんでした：{ $message }
error-not-found = 見つかりません：{ $what }

## The programs the application works with: Pandoc, Typst, Tesseract.

program-missing = { $program }がインストールされていないか、見つかりません
# A program that is there, but older than what Glaukopis needs.
program-too-old = インストールされているのは{ $program } { $version }です。Glaukopisには{ $program } { $least }以降が必要です。
program-failed = { $program }が失敗しました：{ $message }
# What a program that failed without a word is said to have done: the status is "exit status: 1".
program-ended = { $status }で終了しました
program-stopped = { $program }を停止しました。

## What was being done when the system said no, shown before what it said:
## "reading /home/…/library.bib: Permission denied".

io-reading = { $path }の読み込み
io-writing = { $path }の書き込み
io-creating = { $path }の作成
io-creating-directory-in = { $path }内でのフォルダーの作成
io-creating-temporary-in = { $path }内での一時ファイルの作成
io-creating-temporary = 一時フォルダーの作成
io-opening = { $path }を開く処理
io-removing = { $path }の削除
io-copying = { $path }のコピー
io-flushing = { $path }への書き込みの確定
io-replacing = { $path }の置き換え
io-backing-up = { $path }のバックアップ
io-setting-aside = { $path }の退避
io-storing = { $path }の保存
io-no-directory = { $path }には親フォルダーがありません
# $most is in megabytes.
io-too-large = { $path }は{ $most } MBを超えています。読み込めるのは{ $most } MBまでです
io-not-an-archive = { $path }はzipアーカイブではありません：{ $error }

## A file of the application's own that could not be read: it is set aside,
## under its name with the time added, and the application goes on without
## it. Shown at the foot of the window.

# $path is where the file was; $aside the name it has now, in the same folder; $cause what was wrong with it.
core-set-aside = { $path }を読み込めなかったため、同じフォルダーの{ $aside }に退避しました。Glaukopisはその内容なしで続けます。原因：{ $cause }

## The network.

network-timeout = { $host }から時間内に応答がありませんでした
network-host-not-found = { $host }が見つかりません。ネットワークに接続していますか？
network-unreachable = { $host }に接続できませんでした
network-nothing-there = { $host }のそのアドレスには何もありません
network-wait = { $host }から、しばらく待ってから再度問い合わせるよう求められました
network-status = { $host }がエラーを返しました（{ $status }）
# $most is in megabytes.
network-too-large = { $host }の応答が、Glaukopisが受け取れる量（{ $most } MB）を超えました
network-tls = { $host }と安全な接続を確立できませんでした。その証明書がこのデバイスで信頼されていないか、プロキシやファイアウォールなど、間にあるものが妨げている可能性があります
network-redirects = { $host }が、問い合わせをアドレスからアドレスへ転送した回数が多すぎます
network-stalled = { $host }からの応答が途中で止まりました
network-not-understood = { $host }の応答を理解できませんでした
# What else went wrong; what was said of it is in the log of the run.
network-failed = { $host }に問い合わせできませんでした。理由は実行ログにあります
# A way of asking, GET or POST, that the application does not use.
network-method = { $method }はここでは使わない要求方式です

## When the application is opened a second time.

core-in-use-title = Glaukopisはすでに開いています
core-in-use = Glaukopisはすでに開いていて、{ $path }で作業しています。互いの書いたものを上書きしないよう、そこで作業できるのは一度に一つだけです。開いている方で続けてください。

## When the application cannot start: its data cannot be made or read.

core-start-failed-title = Glaukopisを起動できませんでした
# What went wrong is given after the colon, as "creating /home/…/library: Permission denied".
core-start-failed = Glaukopisを起動できませんでした。原因：{ $error }
# Said after core-start-failed, where the log of the run could be written.
core-start-failed-log = 起きたことの詳細は、実行ログ（{ $log }）にあります

## When something goes wrong inside Glaukopis itself.

# What the program said of itself is given after the colon, in English.
core-worker-panicked = Glaukopisの内部で問題が起き、行っていた処理は中止されました：{ $message }。詳しくは実行ログにあります。

## The data folder chosen by the writer (docs/plans/the-data-folder-more-than-one-window-favourites-and-the-copied-space.md).

core-data-cannot-open-title = フォルダーを開けませんでした
core-data-cannot-open = Glaukopisはすべてを{ $path }に保存していますが、そこを開けませんでした：{ $error }
core-data-usual = 通常のフォルダーを使う
core-data-quit = 終了
core-data-move-failed = すべて{ $from }に残ります。{ $to }に移動できませんでした。{ $error }
# A file of the data folder that is not whole where it was copied to.
core-data-not-copied = { $path }は完全にはコピーされませんでした。
core-data-inside = { $to }が{ $from }の中にあるか、{ $from }が{ $to }の中にあります。

# Said in place of the window where the data folder was written by a later version than this one. Glaukopis then ends, with nothing changed.
core-data-later = データフォルダーは、より新しいバージョンのGlaukopisで書かれています。開くにはGlaukopisを更新してください。
