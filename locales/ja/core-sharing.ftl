# What the core says of sharing documents through a server, in English.
# See locales/README.md.

## The address of a server, as it was typed.

core-sharing-enter-address = サーバーのアドレスを入力してください。
core-sharing-no-spaces = サーバーのアドレスにスペースは含まれません。
# The scheme is what was typed before "://".
core-sharing-scheme = サーバーにはhttpかhttpsで接続します。「{ $scheme }」では接続できません。
core-sharing-not-an-address = サーバーのアドレスではないようです。
core-sharing-no-server = { $host }にGlaukopisのサーバーはありません。アドレスを教えてくれた人に確認してください。
core-sharing-no-answer-behind = { $host }はありますが、その先のサーバーが応答しません
core-sharing-newer = サーバーがこのバージョンのGlaukopisより新しいため、使うにはGlaukopisを更新する必要があります。

## What the server refuses, by its kind.

core-sharing-no-room = この文書はもうサーバーにありません。
core-sharing-not-admitted = サーバーはこの文書のコピーをもう受け付けません。
core-sharing-not-owner = これができるのは所有者だけです。
core-sharing-bad-code = コードが無効です。打ち間違い、使用済み、取り消し、期限切れのいずれかです。
core-sharing-exists = この文書はすでにサーバーにあります。
core-sharing-full = サーバーに保存できる文書の数が上限に達しています。
core-sharing-password-asked = このサーバーで文書を共有するにはパスワードが必要です。
core-sharing-password-wrong = サーバーが求めるパスワードと違います。
core-sharing-too-many = ここからの試行が多すぎます。10分後にもう一度試してください。
core-sharing-no-file = サーバーにその画像はありません。
core-sharing-server-error = { $host }がエラーを返しました。

## What the server says in its own words, which are English, where the
## application knows them.

core-sharing-no-name = 文書に名前がありません。
core-sharing-bad-id = 文書のIDがサーバーで使えるものではありません。
core-sharing-many-invitations = 未使用の招待がすでに50件あります。いくつか取り消してください。
core-sharing-no-collaborator = そのような共同作業者はいません。
core-sharing-not-whole = ファイルが完全には届きませんでした。
core-sharing-bad-file-name = ファイルの名前は、その中身のSHA-256です：0から9またはaからfの64文字。
core-sharing-not-as-named = 送られたものは、その名前が示すものではありません。SHA-256が違います。
# The most is in the server's words: "25 MB".
core-sharing-file-too-large = ファイルがこのサーバーで受け付ける大きさを超えています。一つのファイルは{ $most }までです。
core-sharing-project-full = ファイルを置く余地がありません。このサーバーでは、一つの文書のファイルは合わせて{ $most }までです。

## What the server refuses of the synchronization of a writer's own
## devices, which it keeps together as what it calls a home.

core-sharing-no-home = サーバーには、これらのデバイスが同期するものがもうありません。
# The texts of a document, the snippets or the library use something this version does not know.
core-sharing-later = ほかのデバイスで、より新しいバージョンのGlaukopisによって書き込まれたものがあります。同期するには、このデバイスのGlaukopisを更新してください。
core-sharing-home-not-admitted = サーバーはこのデバイスをもう受け付けません。同期するデバイスから外された可能性があります。
core-sharing-home-full = サーバーが同期できる書き手の数は、設定された上限までです。
core-sharing-many-computers = すでに16台のデバイスが同期されていて、これが上限です。先に1台を外してください。
core-sharing-many-codes = 未使用のコードがすでに5件あります。1件を取り消してください。
core-sharing-no-computer = 同期しているデバイスの中に、そのようなデバイスはありません。
core-sharing-no-computer-name = デバイスに名前がありません。
core-sharing-bad-kind = 文書の種類は、1文字から16文字の小文字です。
core-sharing-bad-document = 文書のIDがサーバーで使えるものではありません。
core-sharing-many-documents = これらのデバイスの文書は、サーバーが保てる数に達しています。
core-sharing-not-an-exchange = サーバーは送られたものを読み取れませんでした。
core-sharing-unreadable-change = 送られた変更を読み取れませんでした。
core-sharing-document-too-large = 文書、文献、またはファイルが、このサーバーの保存できる大きさを超えます。
# The most is in the server's words: "10 GB".
core-sharing-home-files-full = ファイルを置く余地がありません。このサーバーでは、同期するファイルは合わせて{ $most }までです。

## The pictures of the figures, which are sent and fetched one by one.

core-sharing-picture-too-large = { $host }はこれほど大きな画像を受け付けません。
core-sharing-picture-larger = ある画像が{ $host }で受け付ける大きさ（{ $most }MBまで）を超えているため、ほかの人に届きません。
core-sharing-picture-not-sent = 画像を送れませんでした：{ $error }。
core-sharing-picture-says = メタデータを含む画像は送られませんでした：{ $name }。
core-sharing-picture-not-fetched = 画像を取得できませんでした：{ $error }。
# The server gave a picture whose content is not what its name says: damaged on the way or where the server keeps it.
core-sharing-picture-not-as-listed = { $host }から受け取ったファイルが、一覧にあったものと違います。途中で、または保存されている場所で壊れました。
# The fonts that a document has with it. $name: the name of the file.
core-sharing-font-larger = フォント「{ $name }」は{ $host }が受け付ける大きさ（{ $most } MBまで）を超えているため、ほかの人には届きません。
core-sharing-font-not-sent = フォント「{ $name }」を送れませんでした：{ $error }。
core-sharing-font-not-fetched = フォント「{ $name }」を取得できませんでした：{ $error }。

## Publishing and joining.

core-sharing-shared-already = この文書はすでに共有されています。
core-sharing-own-code = このコードは、このコンピューターから共有している「{ $name }」のものです。すでに手元にあります。
