# 画像庫について、中核が言うこと。
# locales/README.md を参照。

core-pictures-not-a-picture = ファイルは使える種類の画像ではありません：PNG、JPEG、SVG、GIF、WebP、TIFF、BMP
core-pictures-unreadable = 画像を読み込めませんでした：{ $error }
core-pictures-not-as-asked = 届いたのは求めた画像ではありません
core-pictures-too-large = 画像が{ $most } MBを超えています。画像の大きさは{ $most } MBまでです
core-pictures-not-whole = 画像が完全には届きませんでした
# 「見つかりません：」の後に示す。
core-pictures-the-picture = 画像
# 名前なしで届いた画像を、ファイルの拡張子の前で呼ぶ名前：「画像.png」。
core-pictures-unnamed = 画像

# 簡単な画像の編集（docs/plans/a-simple-image-editor.md）。
# コピーの名前の拡張子の前に入れる：「plate (編集済み).jpg」「plate (編集済み 2).jpg」。
core-pictures-edited = 編集済み
# 同じく：「plate (縮小).jpg」。
core-pictures-smaller = 縮小
# Likewise, of a copy without what the image says of itself, where and when
# it was taken and with what: "plate (without details).jpg".
core-pictures-without-details = 情報削除済み
core-pictures-not-editable = 描画（SVG）にはピクセルがないため、編集できません
core-pictures-nothing-changed = 何も変更されていません

# An image split in two (docs/plans/pictures-as-they-are-and-the-pages-of-a-scan.md, stage 4).
# Put before the ending of a half's name: "plate (left).jpg", "plate (right).jpg".
core-pictures-left = 左
core-pictures-right = 右
core-pictures-split-too-narrow = 画像の幅が狭すぎて、分割できません

# Many images at once: their folds looked for, and the images split (stage 5 of the same plan).
core-pictures-batch-stopped = 画像の処理を中止しました。
core-pictures-batch-time = 画像の処理が許される時間を超えたため、中止しました。画像が壊れているか、読み取れない作り方をされているのかもしれません。
core-pictures-batch-memory = 画像の処理が許されるメモリを超えたため、中止しました。画像が壊れているか、読み取れない作り方をされているのかもしれません。
core-pictures-batch-failed = 画像の処理ができませんでした：{ $message }
core-pictures-batch-not-started = 画像の処理ができませんでした。そのためのプロセスを開始できませんでした：{ $message }
