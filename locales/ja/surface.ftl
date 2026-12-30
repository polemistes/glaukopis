## A surface of cards (the plan of the Inbox and surfaces, stage 2): copies of documents and of their elements, laid out as cards that expand.

surface-show-all = すべてを表示

# In the middle of a surface on which nothing lies yet.
surface-drag-here = 一覧から文書や要素をここにドラッグしてください。
# The arrow in the head of a card, and the menu of a card: it shows all of its text and the cards of what is under it, or only how it begins.
surface-expand = 展開する
surface-collapse = 折りたたむ
# Said of the number in the head of a card: how many elements stand under the one it shows, at every depth.
surface-holds = { $count ->
   *[other] 下に要素{ $count }個
}
# Puts what is chosen under a new element, whose name is written at once.
surface-gather = まとめる
# Takes the copy off the surface, with what is under it. Nothing happens to the document it was copied from.
surface-remove = キャンバスから外す
# A new document is made of the thing on the surface, which stays there.
# In the menu of a document and of an element: the surfaces by name are under it.
surface-copy-to = キャンバスにコピー
surface-save-document = 文書として保存
surface-saved-document = 文書「{ $name }」として保存しました
surface-not-saved = 文書として保存できませんでした。
# What was dragged onto the surface could not be copied there.
surface-not-taken = キャンバスに置けませんでした。
