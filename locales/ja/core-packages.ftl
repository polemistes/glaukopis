# What the core says of languages of spelling and of OCR that are imported
# (ADR 0032). See locales/README.md.

# $message is what was wrong with it.
core-packages-manifest = パッケージのマニフェストを読み込めません：{ $message }
# $file is the name of the file; $message what was wrong with it.
core-packages-not-zip = 「{ $file }」をzipファイルとして読み込めません：{ $message }
core-packages-too-large = 「{ $file }」は言語パッケージとしては大きすぎます。
core-packages-nothing = 選んだものの中に、スペルチェックの辞書（.affと.dicのファイル）もTesseractのデータ（.traineddataファイル）もありません。
# $name is the name a package would give its files.
core-packages-bad-name = 「{ $name }」は言語の名前にできません。名前は英字、数字、_、-からなり、nb_NOやnorのように言語で始まります。
core-packages-empty = 「{ $file }」は空です。
# $url is the address; $status the number the server answered with.
core-packages-fetch-status = { $url }を取得できませんでした。サーバーの応答は{ $status }でした。
# $server is the address of the server, or the folder.
core-packages-index = { $server }が提供するものを読み込めません：{ $message }
core-packages-checksum = 「{ $file }」は、サーバーが示したものと一致しません。何もインポートしていません。あとでもう一度試してください。
# What the site says is the newest version of Glaukopis (record 0099). $server is its address.
core-packages-version = { $server }が示す最新バージョンの情報を読み込めません：{ $message }
