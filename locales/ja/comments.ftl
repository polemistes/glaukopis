# Comments: threads of notes on an element, or on a passage of its text, at the side of a document.

comments-title = コメント
comments-between = マップとコメントの境
comments-comment-on = コメント…
comments-comment = コメント
comments-write = コメントを書いてください。Enterで送信、Shift+Enterで改行します。
# $name: the element the comment is on.
comments-on = 「{ $name }」へのコメント
comments-answer = 返信…
comments-which = 表示するコメント
comments-open = { $count ->
    [0] 未解決
   *[other] 未解決（{ $count }）
}
comments-settled = { $count ->
    [0] 解決済み
   *[other] 解決済み（{ $count }）
}
comments-all = すべて
comments-none = コメントはまだありません
comments-none-detail = テキストを選択してCtrl+Alt+Cを押すか、要素のメニューから「コメント…」を選んでください。コメントが本文の一部になることはありません。
comments-none-of-these = 該当するものはありません。
comments-settle = スレッドを解決する
comments-reopen = スレッドを再開する
comments-edit = 編集
comments-edited = 編集済み
comments-someone = 誰か
comments-note-deleted = このメモは削除されました
comments-passage-gone = この箇所はもうテキストにありません。削除されたか、切り取られて別の所に貼り付けられました。
# On an element in the diagram, and in the margin of the text.
comments-element-hint = 押すと要素に移動し、二度押すと要素に書き込めます
comments-mark = { $count ->
   *[other] 未解決のコメント{ $count }件
}
comments-show-cards = すべてのコメントを要素の下に表示する
comments-mark-hint = { $count ->
   *[other] 未解決のコメント{ $count }件：押すと要素の下に表示、もう一度押すと隠します
}
