# The synchronization between the writer's devices, computers and phones, in
# English: its section in the settings, and what is told when a document was
# written in on two devices apart. See locales/README.md.

sync-title = 同期
sync-about = 文書、文献、ファイル、設定をデバイス間で同期します。
# Under the heading on a device that takes the Inbox only, a phone.
sync-about-inbox = ここのインボックスは、コンピューターのものと同じになります。

## Before it is on.

sync-server = サーバー
sync-computer-name = このデバイスの名前
# The choice between the two ways of beginning, as a screen reader names it.
sync-how = このデバイスの始め方
sync-how-start = ここから始める
sync-how-join = コードで参加
sync-password = サーバーのパスワード
sync-code = コード
sync-start = 同期を開始
sync-starting = 開始しています…
sync-join = 参加
sync-joining = 参加しています…
sync-unreachable = サーバーに接続できませんでした。

## While it is on.

sync-working = 同期しています…
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-last = 最終同期：{ $when }
sync-never = まだ同期していません
sync-offline = サーバーに接続できません。ここで書いたものは保たれ、接続でき次第送られます。
sync-refused = このデバイスでの同期は停止しました
sync-now = 今すぐ同期
sync-computers = デバイス
sync-this-computer = { $name }（このデバイス）
# $when is how long ago, as "just now", "3 minutes ago" or "12 March".
sync-seen = 最終接続：{ $when }
sync-computers-unread = サーバーにデバイスの一覧を問い合わせられませんでした。
sync-add = デバイスを追加…
# $join is the name of the choice the other device makes, shown in italics; $until is a time of day.
sync-code-hint = もう一方のデバイスの設定の「同期」で{ $join }を選び、このコードを入力します。コードは1回だけ使え、{ $until }まで有効です。
sync-code-failed = コードを作れませんでした。
sync-rename-title = デバイスの名前を変更
sync-remove-title = 「{ $name }」を外しますか？
sync-remove-message = 以後は同期されません。そのデバイスにあるものは、そこに残ります。
# $why is what went wrong, a sentence of its own.
sync-remove-failed = 「{ $name }」を外せませんでした。{ $why }
sync-stop = このデバイスでの同期をやめる
sync-stop-title = このデバイスでの同期をやめますか？
sync-stop-message = このデバイスにあるものは、そのままここに残ります。ほかのデバイスで書いたものはここに届かなくなり、ここで書いたものもほかのデバイスに送られなくなります。
sync-stop-message-alone = このデバイスにあるものは、そのままここに残ります。同期しているのはこのデバイスだけなので、サーバーには何も残りません。
# Where the device that stops is the last, and takes the Inbox only, a phone: what the server keeps of the rest goes too.
sync-stop-message-alone-inbox = インボックスはここにそのまま残ります。同期しているのはこのデバイスだけなので、サーバーには何も残りません。ほかの文書、文献、ファイルはこのデバイスにありません：サーバーに保存されているそれらは削除されます。
sync-stop-confirm = 同期をやめる
sync-stop-failed = 同期をやめられませんでした

## What the server takes, as it says.
# A size the server takes, in megabytes (MB) and gigabytes (GB) of 1024 megabytes; $size is a number written in the way of the language.
sync-size-megabytes = { $size } MB
sync-size-gigabytes = { $size } GB
# Under the server's address. $file, $files and $document are sizes such as "50 MB": the most one file may hold, all files together, and one document's text and history.
sync-limits-devices = デバイス間：ファイル1個は{ $file }まで、ファイル全体で{ $files }まで、文書1件は{ $document }まで。
# Under the line above, of the same server, for documents shared with others through it.
sync-limits-shared = 共有の文書：ファイル1個は{ $file }まで、文書のファイル全体で{ $files }まで、テキストと履歴は{ $document }まで。
# Under the address of another server that documents are shared through.
sync-limits-documents = ファイル1個は{ $file }まで、文書のファイル全体で{ $files }まで、テキストと履歴は{ $document }まで。
# A heading over the other servers that documents are shared through, each with what it takes.
sync-shared-servers = 共有の文書のサーバー

## Written apart.

sync-apart = 「{ $name }」は、2台のデバイスが互いにつながっていないあいだに、それぞれで書き込まれました。
sync-apart-show = 変更を表示
sync-apart-no-history = この文書の履歴は保存されていないため、変更を表示できません。以前の状態の文書は、以前のバージョンの中にあります。
sync-apart-earlier = 以前のバージョン
# The moment the review of such a document goes from, as the review names it: Since “the devices met”.
sync-apart-moment = デバイスがつながった時点
