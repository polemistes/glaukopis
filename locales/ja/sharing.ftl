# Sharing a document through a server, and joining one that is shared.

## Before the document is shared

sharing-share-title = このプロジェクトを共有
sharing-lead = 共有すると、ほかの人がサーバーを通じて、同時にこのプロジェクトで一緒に作業できます。プロジェクトはこのコンピューターにも残り、サーバーなしでも作業できます。
sharing-server = サーバー
sharing-unreachable = サーバーに接続できませんでした。
sharing-unencrypted = このサーバーへ送られるものは、途中で暗号化されません。信頼できるネットワークで使ってください。
sharing-password = サーバーのパスワード
sharing-password-hint = このサーバーでプロジェクトを共有する人に求められます。招待される人には必要ありません。
sharing-your-name = 表示名
sharing-your-name-hint = プロジェクトを共有する相手に表示されます。
sharing-share = 共有
sharing-sharing = 共有しています…
sharing-share-failed = プロジェクトを共有できませんでした。

## While it is shared

sharing-shared-title = 共有プロジェクト
# Under the title: the server the document is shared through.
sharing-through = { $server }経由
sharing-connected = 接続済み。書いたものはすぐにほかの人に届きます。
sharing-connecting = 接続中…
sharing-offline = サーバーに接続できません。書いたものはここに保たれ、接続でき次第送られます。
sharing-too-large = サーバーが最新の変更を受け付けません。それを加えると、プロジェクトがサーバーの保てる大きさを超えるためです。変更はここに保たれています。サーバーの管理者は、より大きなプロジェクトを許可できます。
# Said in the sharing window, and once in a dialog when it is found, where someone else has written in a shared document with a later version of Glaukopis than this one, in a form of the texts this one does not know. "Then" is when Glaukopis has been updated.
sharing-later = このプロジェクトには、より新しいバージョンのGlaukopisで書き込まれた内容があります。ほかの人と作業を続けるにはGlaukopisを更新してください。書いたものはここに保たれ、更新後に送られます。
# The title of the dialog that says sharing-later.
sharing-later-title = より新しいバージョンで書き込まれました
# Whether the sources of the elements, what is known of them and what the pictures say of themselves go to the others (record 0148).
sharing-whence = 出どころを含める
sharing-whence-on-title = 出どころを含めますか？
sharing-whence-on = 各要素の出どころと、それについてわかっていることが、ほかの人に表示されます。
sharing-whence-on-confirm = 含める
sharing-whence-off-title = 出どころを除外しますか？
sharing-whence-off = プロジェクトから取り除かれ、このコンピューターに保管されます。すでにほかの人が受け取ったものは取り戻されません。
sharing-whence-off-confirm = 除外

## Invitations

sharing-invite = 招待
sharing-code-label = 招待コード
sharing-copy = 招待をコピー
sharing-copied-button = コピーしました
# "join" is the name of the button that joins a shared document, in italics;
# "expires" says for whom and how long the code is good: sharing-for-one and those below it.
sharing-invite-hint = 招待する人に送ってください。その人が{ $join }を選び、サーバーとコードを入力します。このコードは{ $expires }です。
sharing-make-code = 招待コードを作る
sharing-make-another = 別のコードを作る
sharing-options = オプション
sharing-fewer-options = オプションを隠す
sharing-for = 対象
sharing-one-person = 1人
sharing-several-people = 複数人
sharing-good-for = 有効期間
sharing-a-day = 1日
sharing-a-week = 1週間
sharing-a-month = 1か月
sharing-until-withdrawn = 取り消すまで
sharing-withdraw = 取り消す
# What is said of a code that was made before, in a list with a dot between:
# "made yesterday · for one person · 6 days left · used once". $when: as `ago` writes it.
sharing-made = 作成：{ $when }
sharing-codes-once = コードは作ったときに一度だけ表示されます。サーバーは、そのコードを見分けるのに必要なこと以外は保存しません。もう一度送るには、新しいコードを作ってください。
sharing-for-several = 複数人用
sharing-for-one = 1人用
sharing-for-more = あと{ $count }人まで
sharing-hours-left = 残り{ $count }時間
sharing-days-left = 残り{ $count }日
sharing-used = { $count }回使用
# The invitation that is copied, to be sent to the one invited: three lines,
# of which this is the first. "join" is the name of the button that joins a shared document.
sharing-invitation = Glaukopisで「{ $project }」に参加してください：「{ $join }」を選び、次を入力します
sharing-invitation-server = サーバー：{ $server }
sharing-invitation-code = コード：{ $code }
sharing-copied = 招待をコピーしました
sharing-copied-detail = 招待する人へのメッセージに貼り付けてください。
sharing-invite-failed = 招待を作れませんでした
sharing-copy-failed = 招待をコピーできませんでした
sharing-withdraw-failed = 招待を取り消せませんでした

## Who has the document

sharing-who = プロジェクトを持っている人
sharing-list-unreachable = 一覧はサーバーにありますが、サーバーに接続できません。
# The owner, when it is not you; only the first letter is shown, in a circle.
sharing-owner = 所有者
sharing-the-owner = 共有している人
sharing-you = { $name }（自分）
sharing-here = 今ここにいる
sharing-not-here = 今はいない
# "ago" is how long ago it was: "3 hours ago", "yesterday".
sharing-last-here = 最後にいた：{ $ago }
sharing-remove-member = { $name }を外す
sharing-none-joined = まだ誰も参加していません。
sharing-remove-title = { $name }を外しますか？
sharing-remove-message = { $name }はプロジェクトを今のまま持ち続けますが、これ以降に書かれたものは届かなくなります。
sharing-remove-failed = { $name }を外せませんでした
# What the others see you called, when you have not given a name.
sharing-name-owner = 所有者
sharing-name-member = 共同作業者
# The others who have the document open, shown by their initials.
sharing-present = 今ここに：{ $names }
sharing-is-here = { $name }がここにいます

## Ending the sharing

sharing-stop = 共有をやめる
sharing-stop-title = このプロジェクトの共有をやめますか？
sharing-stop-message = プロジェクトはサーバーから削除されます。自分も共有相手も、それぞれ今のままのプロジェクトを持ち続けます。
sharing-stopped = プロジェクトはもう共有されていません
sharing-leave = 退出
sharing-leave-project = プロジェクトから退出
sharing-leave-title = このプロジェクトから退出しますか？
sharing-leave-message = プロジェクトは今のまま手元に残ります。これ以降、ほかの人が書いたものは届かず、自分が書いたものもほかの人に届きません。
sharing-left = プロジェクトから退出しました
sharing-untold-title = サーバーに知らせることができませんでした
# "error" is what went wrong, as it was told.
sharing-untold-message = { $error }それでも、このコンピューターでは共有を終えられます。その場合、サーバーに知らせることができるまで、プロジェクトはサーバーに残ります。
sharing-end-here = ここで終える
sharing-keep = 共有を続ける
sharing-end-failed = 共有を終えられませんでした

## Joining a shared document

sharing-join-title = 共有プロジェクトに参加
sharing-join-about = 送られてきたサーバーとコードで
sharing-code = コード
sharing-your-name-join-hint = プロジェクトのほかの人に表示されます。
sharing-join = 参加
sharing-joining = 参加しています…
sharing-failed = うまくいきませんでした。
