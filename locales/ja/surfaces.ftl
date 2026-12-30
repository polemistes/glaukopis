# The surfaces as things of their own: their rows in the list at the left,
# making, naming and deleting one, and what is said where one cannot be shown.
# What is seen and done on a surface is in surface.ftl.
# See locales/README.md.

# The row that holds the surfaces, first in the list at the left.
surfaces-title = キャンバス
surfaces-new = 新しいキャンバス
# The field in which a surface is named, in its row.
surfaces-name = キャンバスの名前
surfaces-list-unreadable = キャンバスを読み込めませんでした
surfaces-make-failed = キャンバスを作れませんでした
surfaces-rename-failed = キャンバスの名前を変更できませんでした

## Deleting a surface, and bringing it back

surfaces-delete-message = キャンバスはGlaukopisのごみ箱に移され、そこから復元できます。カードのコピー元の文書には影響しません。
surfaces-delete-confirm = キャンバスを削除
surfaces-delete-failed = キャンバスを削除できませんでした
# In the menu of the row Surfaces: opens the list of those deleted.
surfaces-deleted = { $count ->
   *[other] 削除したキャンバス{ $count }件
}
surfaces-trash-title = 削除したキャンバス
surfaces-restored = 「{ $name }」をキャンバスに戻しました
surfaces-restore-failed = キャンバスを復元できませんでした
surfaces-not-in-trash = キャンバスはもうごみ箱にありません。
surfaces-purge-message = 削除すると、キャンバスの上にあるものは二度と復元できません。
surfaces-purge-failed = キャンバスを削除できませんでした

## Showing a surface

surfaces-unreadable = キャンバスを開けませんでした
surfaces-later = このキャンバスは、より新しいバージョンのGlaukopisで書かれています。開くにはGlaukopisを更新してください。
