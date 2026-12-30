# Timelines: when elements are, and a document seen along an axis of time.

timeline-title = タイムライン
timeline-view = タイムライン
timeline-settings = タイムライン
timeline-axis = 軸
timeline-axis-dates = 日付
timeline-axis-units = 独自の単位
timeline-dates-hint = 年。必要ならBCを付けます：431 BC、c. 480 BCE、1453-05、1453-05-29、5th century BC。日本語の書き方（紀元前431年など）はまだ読み取れません。
timeline-unit = 単位の呼び名
timeline-units-hint = 時期は単位の数で書きます：12 年、3 日、または単に12。負の数も使えます。
timeline-lanes = レーン
timeline-lanes-given = 選ぶまでは、表示中の要素の子要素がそれぞれレーンになります。レーンには、その枝の中で時期が記されたものが入ります。レーンの要素自体に時期が記されていれば、それがレーンの期間です。
timeline-lanes-chosen = 選んだレーン。テキストの順に並びます。
timeline-lanes-reset = 表示中の要素の子要素ごとに戻す
timeline-one-lane = 一つのレーン
timeline-each-child = { $count ->
    [1] 子要素をレーンに
   *[other] 子要素{ $count }個をそれぞれレーンに
}
timeline-no-branches = 表示中の要素の下にはまだ何もありません。
timeline-lanes-by-kind = 種類ごとのレーン
timeline-lanes-by-kind-hint = ある種類の要素を、それぞれ一つのレーンに：人物ごと、場所ごとに。
timeline-each-of-kind = それぞれをレーンに
timeline-chronology = 年表をマップに追加
timeline-chronology-title = 年表
timeline-chronology-when = 時期
timeline-chronology-what = 事柄
timeline-chronology-made = マップに年表を追加しました
timeline-elsewhere = マップのほかの場所
timeline-elsewhere-chosen = レーンは選ばれています。どのレーンにも入らないものはここに入ります。押すとレーンを選び直せます。
timeline-ordered = 順序のみ、日付なし
timeline-unplaced = 要素{ $count }個を配置できませんでした：
timeline-contradiction = 記された位置に置くことができません
# Dragging what is placed, and placing what is not.
timeline-moving = ドラッグで移動
timeline-without = 時期のない要素
timeline-waiting-hint = まだ時期が記されていません。押して時期を記すか、レーンに沿ってドラッグして配置します
timeline-unknown = 配置されていないもの、または読み取れない時期を参照しています

## Saying when an element is
when-clear = 時期を消す
when-kind = 時点か期間か
when-point = 時点
when-span = 期間
when-when = いつ
when-start = 開始
when-end = 終了
when-at = 時期を書く
when-after = ある要素の後
when-before = ある要素の前
when-between = 二つの要素のあいだ
when-during = ある要素の期間中
when-time = 時期
when-unread = これは時期として読み取れません。
when-after-what = どの要素の後
when-before-what = どの要素の前
when-during-what = どの要素の期間中
when-choose = 要素を選択…
when-approx = おおよそ
# A margin either side of a written time, drawn fading away both ways from it.
when-margin = 前後の幅
when-margin-unread = これは時間の長さとして読み取れません。
when-hint-dates = 年、日付、月、世紀、年代を読み取ります。必要ならBCかBCEを付け、書き方は英語のとおりです（May 1453、5th century BC、the 1920s、c. 480）。1年は、その年全体を表します。
when-hint-units = 時期はタイムラインの単位の数です。単位はレーンの下で設定します。「12 年」と「12」は同じです。
when-bc = BC
# $month: 1 to 12; $year: as written.
when-month-of = { $year }、{ $month }月
# How a placement is said beside the element: "after the quarrel, before the embassy";
# $name is the name of the element it is placed by.
when-said-after-name = { $name }以後
when-said-before-name = { $name }以前
when-said-during-name = { $name }の期間中
when-said-to = ～
when-said-approx = 約

## Fewer words, stage 2 (agent "chrome"): the words of the menus.

when-stamp = 時期を記す…
# The title of the dialog that says when an element is.
when-stamp-title = 時期
timeline-empty-stamp = 時期が記されたものはまだありません。要素のメニューで「時期を記す…」を選んでください。
