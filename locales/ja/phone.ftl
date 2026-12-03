# The page of the phone, in English: the few words that are its own. The
# rest are those of Snippets, the settings, the synchronization and the
# editor. See locales/README.md.

# The arrow at the head of a snippet and of the settings.
phone-back = 戻る
# The button at the head of a snippet that opens what more can be done with it.
phone-more = その他
# The line over the snippets: what was written here has not reached the server, which cannot be reached now.
phone-waiting = ここに保たれ、サーバーに接続でき次第送られます
# The line over the snippets: the synchronization says something is wrong; pressed, it opens the settings, which say what.
phone-problem = 同期に問題があります
# In the row at the foot of the list, and in the row over the keyboard of a snippet: the camera, which makes an image snippet of each photograph taken.
phone-photograph = 撮影
# The button of the row over the keyboard that opens the system's picker of pictures, and makes an image snippet of each picture chosen, beside the snippet. The name of the message stays from when it took files too.
phone-picture-or-file = 画像
# Said under the heading that some files could not be taken in, of a file chosen that is larger than a snippet takes; $most is a number of megabytes.
phone-file-too-large = { $name }が{ $most } MBを超えています
# Under the name of a stack in the list: how many snippets it holds, those in the stacks in it too.
phone-stack-count = { $count ->
   *[other] { $count }件のスニペット
}
# Said in the place of a stack that holds nothing.
phone-stack-empty = このスタックには何もありません
# In the menu of a snippet: opens the sheet of the stacks of its folder, to put it in one. The title of that sheet too.
phone-stack-put = スタックに入れる
# In the sheet of the stacks, where the snippet lies in one: takes it out, loose in its folder.
phone-stack-take-out = スタックから出す
# Said in the sheet of the stacks where its folder has none.
phone-stack-none = このフォルダーにスタックはありません
# Said under the heading that some files could not be taken in, of a file chosen that is no picture: a snippet is a text or a picture, and a phone has no Files to put it in. $name is the file's name.
phone-not-a-picture = { $name }は画像ではありません。ここに追加できるのは画像だけです。
# Said when pictures have been put beside a snippet, with Show to go to them; $count is how many.
phone-pictures-added = { $count ->
    [1] 画像を追加しました
   *[other] { $count }枚の画像を追加しました
}
# Over the lines that say where a snippet came from, one for each of its sources.
phone-from = 出典
# Over the lines that say what else is known of a snippet.
phone-about = 詳細
# Before the name of a source in the lines under From: what the source is.
phone-from-web = ウェブページ
phone-from-reference = 文献
phone-from-file = ファイル
phone-from-words = 言葉
phone-from-element = プロジェクト
# Before a value in the lines under About.
phone-about-collected = 集めた日時
phone-about-way = 集め方
phone-about-program = プログラム
phone-about-device = デバイス
phone-about-writer = 書き手
phone-about-app = アプリ
phone-about-caption = キャプション
# The value of How: the way a snippet came.
phone-way-written = 書いた
phone-way-pasted = 貼り付けた
phone-way-file = ファイル
phone-way-selection = ページの選択部分
phone-way-area = ページの一部
phone-way-image = ページの画像
phone-way-page = ページ
phone-way-window = スニペットのウィンドウ
phone-way-shared = アプリから共有
phone-way-camera = 撮影
phone-way-read = ファイルで読み取り
phone-way-import = インポート
# Over the choices in the filter that narrow the snippets to a kind: text or image.
phone-kind = 種別
phone-kind-text = テキスト
phone-kind-image = 画像
# In the settings, under Snippets, the name of the choice of the folder that receives what comes from outside, as a snippet shared from another app does.
phone-receives = 外部からのスニペットの入れ先
# In the settings, under Snippets, the name of the field for what the names of snippets that are given none begin with.
phone-prefix = 名前の先頭
# Under that field, a name as one made now would be; $name is the name.
phone-prefix-example = 例：{ $name }
# The row at the foot of the list of snippets, of the ways to catch something: its name, read out by a screen reader.
phone-ways = 新しいスニペット
# In that row: an empty text snippet to write in, with the keyboard up.
phone-write = 書く
# The camera screen: the round button that takes a photograph, read out by a screen reader.
phone-camera-shutter = 写真を撮る
# The camera screen: how many photographs have been taken since it was opened.
phone-camera-count = { $count ->
   *[other] { $count }枚の写真
}
# The camera screen: the last photograph taken, shown small; pressed, it is shown whole, to be deleted. Read out by a screen reader.
phone-camera-last = 最後の写真
# The camera screen, where the camera of the app cannot be used: the button that opens the phone's own camera app instead.
phone-camera-system = カメラを開く
# Said where a photograph could not be taken on the camera screen; what went wrong follows.
phone-camera-not-taken = 写真を撮影できませんでした
# In the settings, the heading of what is done with photographs before they are kept: photographs taken in the app, chosen, or shared from another app.
phone-photographs = 写真
# The choice under it: photographs are kept as the camera made them.
phone-photographs-as-they-are = そのまま
# The choice under it: photographs are kept made smaller, as JPEG files of the size and quality set under it.
phone-photographs-smaller = 縮小
# Under Smaller: the field for how many pixels the longest side of a photograph made smaller is.
phone-photographs-longest = 長辺（ピクセル）
# Under Smaller: the field for the quality of the JPEG file, 1 to 100.
phone-photographs-quality = 品質（1～100）
# Under Smaller: that the photograph as it came is not kept beside the smaller one.
phone-photographs-not-kept = 縮小した写真だけが保存されます。撮影したままの写真は残りません。

## The app that collects (stage 6 of the plan of a general writing program).

# The title of the first place: what was collected on the phone.
phone-collected-title = 集めたもの
phone-new-snippet = 新しいスニペット
# Pictures or other files chosen in the system's picker, collected as one thing.
phone-collect-files = 画像またはファイル
phone-file-not-collected = ファイルは集められませんでした
phone-text-not-sent = テキストは送られませんでした
# Said under the buttons where the phone is in no home of synchronization.
phone-collected-no-home = 設定で電話がコンピューターに参加するまで、何も送られません。
phone-collected-kept = ここで集めたものは、コンピューターのスニペットに送られ、ここにも残ります。
phone-collected-not-kept = ここで集めたものは、コンピューターのスニペットに送られ、送信後は電話から消えます。
# The mark on something collected that has not yet gone to the server.
phone-collected-unsent = 未送信
phone-collected-none = まだ何も集めていません
phone-collected-delete = 削除
phone-collected-delete-title = 電話から削除しますか？
phone-collected-delete-sent = 送信済みで、コンピューターのスニペットには残ります。
phone-collected-delete-unsent = 送信されていないため、コンピューターには届きません。
phone-collected-not-deleted = 削除できませんでした
# The setting of whether what was collected stays on the phone once it is sent.
phone-keep = 集めたものをこの電話に残す
phone-keep-on = 電話に残す
phone-keep-off = 送信後に削除
