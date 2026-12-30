# What the core says of a part of the screen cut (glaukopis --cut, record 0164), in English.
# See locales/README.md.

# The screen was read, and what came could not be read as a picture.
core-cut-unread = 画面の画像を読み取れませんでした
# The rectangle marked held nothing of the screen.
core-cut-empty = 画面のどの部分も選択されませんでした
# The title of the small window that says the screen could not be read.
core-cut-title = Glaukopisの画面切り取り
# A Wayland desktop that gives no program its screen: it has no piece of the screenshot portal, and grim is not there or cannot read it. $desktop is the desktop's name as the session gives it, or none.
core-cut-no-way = このデスクトップでは画面を読み取れません{ $desktop ->
        [none] {""}
       *[other] （{ $desktop }）
    }。必要なのは、デスクトップのスクリーンショットポータルの部品（xdg-desktop-portal-gnome、-kde、-wlr、-hyprlandなど）か、画面の読み取りを許すデスクトップでのgrimというプログラムです。
# Started outside a desktop: neither Wayland nor X11 is named.
core-cut-no-session = 画面を読み取れません：Glaukopisがデスクトップ上で起動されていません。
# The system was asked for the screen and refused, or failed; $reason is what it said.
core-cut-failed = 画面を読み取れませんでした：{ $reason }
# Of macOS: screencapture gave nothing, as where Screen Recording is not allowed for Glaukopis.
core-cut-not-allowed = 画面を読み取れませんでした。macOSでは、システム設定の「プライバシーとセキュリティ」で、Glaukopisに画面収録を許可する必要があります。
# What the portal answered when it ended the asking otherwise than with a picture.
core-cut-portal-ended = デスクトップが画像を返さずに要求を終了しました
