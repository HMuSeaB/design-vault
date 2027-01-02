(() => {
  "use strict";

  const STORAGE_KEY = "dv-lang";
  const SUPPORTED = ["zh", "ja", "en"];

  const UI = {
    zh: {
      htmlLang: "zh-CN",
      titleSuffix: " - Design Vault 演示",
      gallery: "图库首页",
      copyTop: "复制提示词",
      copyBottom: "复制 AI 提示词",
      copied: "已复制 ✓",
      componentsHeading: "本风格组件对照",
      detailsSummary: "共享底盘 — 使用本风格 Token 渲染的 Hero、控件、卡片与参数表",
      chassisHeading: "共享底盘套色预览 — 并非本风格专属版式",
      notifications: " 通知开关",
      textInputLabel: "文本输入",
      textInputPlaceholder: "输入内容试试",
      cardsHeading: "卡片示例",
      tokensHeading: "使用的设计 Token",
      adjustHeading: "参数调节",
      reset: "重置",
      speedLabel: "速度",
      backLink: "← 返回图库首页",
      sourcePrefix: "来源：",
      footerOwn: "本风格专属部分：顶部的招牌演示区（版式类风格则为整页骨架）。共享部分：上方的 Hero、控件与卡片，方便不同风格逐项对照 Token。",
      footerGen: '本演示页由 <code>scripts/generate_demos.py</code> 根据该风格 <code>DESIGN.md</code> Token 生成，全站演示页共用同一对照组件。',
      tokensNote: (slug) => `所有 Token 均来自 <code>styles/${slug}/DESIGN.md</code>；文件未定义的项采用共享中性回退值，不在此列出。`,
      card1Title: (d) => `卡片圆角 ${d.cardRadius || ""}`,
      card1Body: (d) => `卡片底色 ${d.card || ""}，文字 ${d.textOnCard || ""}，直接取自本风格 DESIGN.md。`,
      card2Title: (d) => `强调色 ${d.accent || ""}`,
      card2Body: (d) => `主按钮与强调标签使用此色，其上文字色为 ${d.textOnAccent || ""}。`,
      card3Title: (d) => `间距 ${d.gap || ""}`,
      card3Body: (d) => `网格间距 ${d.gap || ""}、卡片内边距 ${d.cardPadding || ""}、标签字号 ${d.labelSize || ""}。所有演示页共享同一结构，按各自 Token 着色。`,
      pills: {
        "gradient-poster": "渐变海报",
        "color-system": "配色系统",
        "motion": "动效",
        "layout": "版式",
        "collection": "合集",
        "style": "风格",
        "tool": "工具",
        "technique": "技法",
        "light+dark": "浅色+深色",
        "light": "浅色",
        "dark": "深色",
        "Tier S": "S 级",
        "Tier A": "A 级",
        "Tier B": "B 级"
      },
      clocksPrefix: "独立时钟："
    },
    ja: {
      htmlLang: "ja",
      titleSuffix: " - Design Vault デモ",
      gallery: "ギャラリー",
      copyTop: "プロンプトをコピー",
      copyBottom: "AI 用プロンプトをコピー",
      copied: "コピー済 ✓",
      componentsHeading: "このスタイルのコンポーネント",
      detailsSummary: "共通シャーシ — このスタイルのトークンで描画したヒーロー・部品・カード",
      chassisHeading: "共通シャーシの再配色 — このスタイル固有のレイアウトではありません",
      notifications: " 通知",
      textInputLabel: "テキスト入力",
      textInputPlaceholder: "テキストを入力",
      cardsHeading: "カード",
      tokensHeading: "使用トークン",
      adjustHeading: "パラメータ調整",
      reset: "リセット",
      speedLabel: "再生速度",
      backLink: "← ギャラリーへ戻る",
      sourcePrefix: "出典：",
      footerOwn: "このスタイル固有の部分：上部の代表ブロック（layout 系はページ骨格全体）。共通部分：比較用のヒーロー・部品・カード群。",
      footerGen: 'このデモは <code>scripts/generate_demos.py</code> が <code>DESIGN.md</code> のトークンから自動生成しました。全ページ共通の比較部品を使用しています。',
      tokensNote: (slug) => `トークンは <code>styles/${slug}/DESIGN.md</code> 由来です。未定義項目は共通の中立フォールバックを使用し、ここには列挙しません。`,
      card1Title: (d) => `カード角丸 ${d.cardRadius || ""}`,
      card1Body: (d) => `カード背景 ${d.card || ""}、文字 ${d.textOnCard || ""}。このスタイルの DESIGN.md から直接取得。`,
      card2Title: (d) => `アクセント ${d.accent || ""}`,
      card2Body: (d) => `主ボタンと強調ピルに使用。上の文字色は ${d.textOnAccent || ""}。`,
      card3Title: (d) => `余白 ${d.gap || ""}`,
      card3Body: (d) => `グリッド間隔 ${d.gap || ""}、カード余白 ${d.cardPadding || ""}、ラベル ${d.labelSize || ""}。全デモ共通構造を各トークンで描画。`,
      pills: {
        "gradient-poster": "グラデポスター",
        "color-system": "カラーシステム",
        "motion": "モーション",
        "layout": "レイアウト",
        "collection": "コレクション",
        "style": "スタイル",
        "tool": "ツール",
        "technique": "テクニック",
        "light+dark": "ライト+ダーク",
        "light": "ライト",
        "dark": "ダーク",
        "Tier S": "Tier S",
        "Tier A": "Tier A",
        "Tier B": "Tier B"
      },
      clocksPrefix: "独立クロック: "
    },
    en: {
      htmlLang: "en",
      titleSuffix: " - Design Vault demo",
      gallery: "Gallery",
      copyTop: "Copy prompt",
      copyBottom: "Copy prompt for AI",
      copied: "Copied",
      clocksPrefix: "Clocks: "
    }
  };

  const MO_LABELS = {
    "シーソー": { zh: "跷跷板", en: "Seesaw" },
    "つまみ": { zh: "旋钮", en: "Knob" },
    "キャンディー": { zh: "糖果", en: "Candy" },
    "あめちゃん": { zh: "糖果", en: "Candy" },
    "ボトル": { zh: "玻璃瓶", en: "Bottle" },
    "びん": { zh: "玻璃瓶", en: "Bottle" },
    "歯車": { zh: "齿轮", en: "Gears" },
    "伸ばす": { zh: "伸缩", en: "Stretch" },
    "伸縮": { zh: "伸缩", en: "Stretch" },
    "スポットライト": { zh: "聚光灯", en: "Spotlight" },
    "飾り": { zh: "挂饰", en: "Ornaments" },
    "タグ": { zh: "吊牌", en: "Tag" },
    "磁石": { zh: "磁铁", en: "Magnets" },
    "窓": { zh: "窗扇", en: "Window" },
    "入れ替え": { zh: "互换", en: "Swap" },
    "ドット風ハート": { zh: "像素爱心", en: "Pixel Heart" },
    "リボン": { zh: "丝带", en: "Ribbon" },
    "ホーム": { zh: "主页", en: "Home" },
    "ダウン・アップロード": { zh: "下载·上传", en: "Down / Up" },
    "上下": { zh: "上下", en: "Down / Up" },
    "PC・スマホ": { zh: "电脑·手机", en: "PC ↔ Phone" },
    "電池": { zh: "电池", en: "Battery" },
    "キキーッ": { zh: "吱嘎", en: "Screech" },
    "コロコロ": { zh: "骨碌碌", en: "Roll" },
    "ポヨンポヨン": { zh: "弹呀弹", en: "Boing Boing" },
    "ポヨン": { zh: "噗呦", en: "Boing" },
    "ピヨ〜ン": { zh: "拉长", en: "Stretch" },
    "ぁみぁみ": { zh: "百叶网", en: "Weave" },
    "ピョーン": { zh: "弹出", en: "Pop" },
    "ガタンゴトン": { zh: "哗啦坍塌", en: "Clatter" },
    "カキカキ": { zh: "涂涂画画", en: "Scribble" },
    "カランカラン": { zh: "叮当摇摆", en: "Clang" },
    "ペラペラ": { zh: "哗哗翻页", en: "Flip" },
    "ピョンピョン": { zh: "蹦蹦跳跳", en: "Hop Hop" },
    "ガチャン": { zh: "咣当", en: "Crash" },
    "カチッ": { zh: "咔哒", en: "Click" },
    "むにゅ": { zh: "软绵绵", en: "Squish" },
    "カランコロン": { zh: "骨碌翻滚", en: "Tumble" },
    "よいしょよいしょ": { zh: "嘿咻嘿咻", en: "Heave-Ho" },
    "にゃんにゃん": { zh: "喵喵探头", en: "Meow" },
    "ぽちょん": { zh: "扑通", en: "Plop" },
    "ニョキッ": { zh: "冒芽", en: "Sprout" },
    "ぐにょん": { zh: "软弹", en: "Squish" },
    "ぐにゃ": { zh: "软晃", en: "Wobble" },
    "もじ": { zh: "文字", en: "Text" },
    "インジケーター": { zh: "指示器", en: "Indicator" },
    "command": { zh: "命令键", en: "Command" },
    "プレス": { zh: "按压", en: "Press" },
    "折りたたみ": { zh: "折叠", en: "Fold" },
    "ブロック": { zh: "方块", en: "Blocks" },
    "タブ": { zh: "标签页", en: "Tabs" },
    "アイコン": { zh: "图标", en: "Icons" },
    "ページネーション": { zh: "分页", en: "Pagination" },
    "個数": { zh: "数量", en: "Quantity" },
    "表示形式": { zh: "视图切换", en: "View Mode" },
    "フォロー": { zh: "关注", en: "Follow" },
    "ライト・ダークモード": { zh: "浅色·深色模式", en: "Light / Dark" },
    "カウンター": { zh: "计数器", en: "Counter" },
    "通知バッジ": { zh: "通知角标", en: "Badge" },
    "現在位置": { zh: "当前位置", en: "Current" },
    "整列": { zh: "对齐", en: "Align" },
    "おしゃべり": { zh: "聊天气泡", en: "Chat" },
    "交代": { zh: "互换", en: "Swap" },
    "巻き物": { zh: "卷轴", en: "Scroll" },
    "もちもち": { zh: "软糯", en: "Mochi" },
    "アナログスティック": { zh: "摇杆", en: "Analog Stick" },
    "分裂": { zh: "分裂", en: "Split" },
    "ドスン": { zh: "咚地落地", en: "Thud" },
    "折れ線グラフ": { zh: "折线图", en: "Line Chart" },
    "ボタン": { zh: "按钮", en: "Button" },
    "ぽよぽよ": { zh: "弹弹", en: "Bouncy" },
    "読み込み中": { zh: "加载中", en: "Loading" },
    "ホバー": { zh: "悬停", en: "Hover" },
    "楽しい": { zh: "开心", en: "Fun" },
    "ぽよん": { zh: "弹跳", en: "Boing" },
    "元気ー？": { zh: "还好吗？", en: "Doing OK?" },
    "明日は": { zh: "明天呢", en: "Tomorrow" },
    "リスト": { zh: "列表", en: "List" },
    "カテゴリ": { zh: "分类", en: "Category" },
    "プログレス": { zh: "进度", en: "Progress" },
    "リンク": { zh: "链接", en: "Link" },
    "入れ替え": { zh: "互换", en: "Swap" },
    "矢印": { zh: "箭头", en: "Arrows" },
    "トグル": { zh: "开关", en: "Toggle" },
    "検索": { zh: "搜索", en: "Search" },
    "ラジオ": { zh: "单选", en: "Radio" },
    "メニュー": { zh: "菜单", en: "Menu" },
    "ニュートン": { zh: "牛顿摆", en: "Newton's cradle" },
    "ヘッドホン": { zh: "耳机", en: "Headphones" },
    "回転": { zh: "旋转", en: "Rotating" },
    "ドット": { zh: "圆点", en: "Dots" },
    "メッセージ": { zh: "消息", en: "Message" },
    "LOAD": { zh: "加载", en: "LOAD" },
    "いいね": { zh: "点赞", en: "Like" },
    "ツールチップ": { zh: "提示气泡", en: "Tooltip" },
    "タイトル": { zh: "标题", en: "Title" },
    "スライダー": { zh: "滑块", en: "Slider" },
    "入力切替": { zh: "输入切换", en: "Input switch" },
    "ローラー": { zh: "滚筒", en: "Roller" },
    "ボックス": { zh: "盒子", en: "Box" },
    "鍵": { zh: "锁", en: "Lock" },
    "カルーセル": { zh: "轮播", en: "Carousel" },
    "スイッチ": { zh: "开关", en: "Switch" },
    "アコーディオン": { zh: "手风琴", en: "Accordion" },
    "カウンター": { zh: "计数器", en: "Counter" },
    "ドック": { zh: "程序坞", en: "Dock" },
    "ドア": { zh: "门", en: "Door" },
    "キューブ": { zh: "立方体", en: "Cubes" },
    "パネル": { zh: "面板", en: "Panel" },
    "柱": { zh: "立柱", en: "Pillar" },
    "カード": { zh: "卡片", en: "Cards" },
    "クロスフェード": { zh: "交叉淡入淡出", en: "Crossfade" },
    "カプセル": { zh: "胶囊", en: "Capsule" },
    "シール": { zh: "贴纸", en: "Sticker" },
    "ボール": { zh: "小球", en: "Ball" },
    "しっぽ": { zh: "尾巴", en: "Tail" },
    "囲み": { zh: "方框", en: "Frame" },
    "ビル": { zh: "大楼", en: "Building" },
    "メール": { zh: "邮件", en: "Mail" },
    "フリップ": { zh: "翻页牌", en: "Flip Board" },
    "車": { zh: "汽车", en: "Car" },
    "影": { zh: "影子", en: "Shadow" },
    "月と太陽": { zh: "月亮与太阳", en: "Moon and Sun" },
    "信号": { zh: "信号灯", en: "Traffic lights" },
    "カウントダウン": { zh: "倒计时", en: "Countdown" },
    "ページ": { zh: "翻页", en: "Pages" },
    "友達": { zh: "好友", en: "Friends" },
    "シート": { zh: "操作表", en: "Action sheet" },
    "スキャン": { zh: "扫描", en: "Scan" },
    "スロット": { zh: "插槽", en: "Slot" },
    "はらう": { zh: "扫除", en: "Sweep Away" },
    "あつまる": { zh: "聚拢", en: "Gather" },
    "ソート": { zh: "排序", en: "Sort" },
    "再生/停止": { zh: "播放 / 暂停", en: "Play / Pause" },
    "チャック": { zh: "拉链", en: "Zipper" },
    "ケーキ": { zh: "蛋糕", en: "Cake" },
    "ティッシュ": { zh: "纸巾", en: "Tissue" },
    "階段": { zh: "台阶", en: "Steps" },
    "ミルク": { zh: "牛奶", en: "Milk" },
    "折り紙": { zh: "折纸", en: "Paper Fold" },
    "充電": { zh: "充电", en: "Charging" },
    "マイク": { zh: "话筒", en: "Mic" },
    "カーテン": { zh: "窗帘", en: "Curtain" },
    "鍋": { zh: "锅", en: "Pot" },
    "蛇口": { zh: "水龙头", en: "Faucet" },
    "懐中電灯": { zh: "手电筒", en: "Flashlight" },
    "引き戸": { zh: "拉门", en: "Sliding door" },
    "本": { zh: "书本", en: "Book" },
    "箱": { zh: "盒子", en: "Box" },
    "カーソル": { zh: "光标", en: "Cursors" },
    "公転": { zh: "公转", en: "Orbit" },
    "リング": { zh: "圆环", en: "Ring" },
    "スナップ": { zh: "拼合", en: "Snap" },
    "乾杯": { zh: "干杯", en: "Cheers" },
    "ダウンロード": { zh: "下载", en: "Download" },
    "ピクチャーインピクチャー": { zh: "画中画", en: "Picture in Picture" },
    "拡大縮小": { zh: "放大缩小", en: "Expand / Shrink" },
    "閉じる": { zh: "关闭", en: "Close" },
    "パズル": { zh: "拼图", en: "Puzzle" },
    "ツールバー": { zh: "工具栏", en: "Toolbar" },
    "十字キー": { zh: "方向键", en: "D-pad" },
    "シェア": { zh: "分享", en: "Share" },
    "リロード": { zh: "刷新", en: "Reload" },
    "テンキー": { zh: "小键盘", en: "Keypad" },
    "起動": { zh: "启动", en: "Launch" },
    "レイアウト": { zh: "布局", en: "Layout" },
    "ブラインド": { zh: "百叶窗", en: "Blinds" },
    "フォーカス": { zh: "焦点", en: "Focus" },
    "だらん": { zh: "瘫软", en: "Flop" },
    "キラキラ": { zh: "亮闪闪", en: "Sparkle" },
    "がっかり": { zh: "失落", en: "Disappointed" },
    "足跡": { zh: "爪印", en: "Paw Prints" }
  };

  const DEMO_META = {
    "tamaken-01-blue-pink-navy": {
      zh: {
        mood: "静谧蓝底点缀樱粉高光",
        sigTitle: "招牌展示：Tamaken 01 渐变海报标本",
        sigNote: "严格使用三段色标（#FFCEE3 → #678EC9 → #262277）与印刷微颗粒质感；右侧演示与 Flexoki #FFFCF0 暖纸及最深色标按钮的实战配对。"
      },
      ja: {
        mood: "静かな青にピンクのハイライトを添えた配色",
        sigTitle: "代表作：Tamaken 01 グラデーションポスター標本",
        sigNote: "3 ストップ配色（#FFCEE3 → #678EC9 → #262277）と紙グレイン、Flexoki #FFFCF0 紙面・最深色ボタンの実用ペアリング。"
      }
    },
    "tamaken-02-sunset-navy": {
      zh: {
        mood: "近黑深海军蓝之上的暖日落渐变",
        sigTitle: "招牌展示：Tamaken 02 渐变海报标本",
        sigNote: "严格使用三段色标（#FFE28D → #FAC1A8 → #13193D）与印刷微颗粒质感；右侧演示与 Flexoki #FFFCF0 暖纸及最深色标按钮的实战配对。"
      },
      ja: {
        mood: "濃紺ベースに広がる暖かな夕焼けグラデーション",
        sigTitle: "代表作：Tamaken 02 グラデーションポスター標本",
        sigNote: "3 ストップ配色（#FFE28D → #FAC1A8 → #13193D）と紙グレイン、Flexoki #FFFCF0 紙面・最深色ボタンの実用ペアリング。"
      }
    },
    "tamaken-03-teal-pink": {
      zh: {
        mood: "清透青绿搭配柔粉高光",
        sigTitle: "招牌展示：Tamaken 03 渐变海报标本",
        sigNote: "严格使用三段色标（#F9D2E4 → #67C9B5 → #007E79）与印刷微颗粒质感；右侧演示与 Flexoki #FFFCF0 暖纸及最深色标按钮的实战配对。"
      },
      ja: {
        mood: "爽やかなティールにピンクの差し色",
        sigTitle: "代表作：Tamaken 03 グラデーションポスター標本",
        sigNote: "3 ストップ配色（#F9D2E4 → #67C9B5 → #007E79）と紙グレイン、Flexoki #FFFCF0 紙面・最深色ボタンの実用ペアリング。"
      }
    },
    "tamaken-04-cyan-yellow": {
      zh: {
        mood: "明快青色搭配晴朗明黄高光",
        sigTitle: "招牌展示：Tamaken 04 渐变海报标本",
        sigNote: "严格使用三段色标（#FFE28D → #21A7CF → #D4FEFA）与印刷微颗粒质感；右侧演示与 Flexoki #FFFCF0 暖纸及最深色标按钮的实战配对。"
      },
      ja: {
        mood: "鮮やかなシアンに陽気なイエロー",
        sigTitle: "代表作：Tamaken 04 グラデーションポスター標本",
        sigNote: "3 ストップ配色（#FFE28D → #21A7CF → #D4FEFA）と紙グレイン、Flexoki #FFFCF0 紙面・最深色ボタンの実用ペアリング。"
      }
    },
    "tamaken-05-deep-green-pink": {
      zh: {
        mood: "深邃森林绿配奶油与粉红点缀",
        sigTitle: "招牌展示：Tamaken 05 渐变海报标本",
        sigNote: "严格使用三段色标（#FEDFCB → #106816 → #FCC2EB）与印刷微颗粒质感；右侧演示与 Flexoki #FFFCF0 暖纸及最深色标按钮的实战配对。"
      },
      ja: {
        mood: "深緑にクリームとピンクのアクセント",
        sigTitle: "代表作：Tamaken 05 グラデーションポスター標本",
        sigNote: "3 ストップ配色（#FEDFCB → #106816 → #FCC2EB）と紙グレイン、Flexoki #FFFCF0 紙面・最深色ボタンの実用ペアリング。"
      }
    },
    "tamaken-06-deep-purple-pink": {
      zh: {
        mood: "深紫色基底配奶油与粉红高光",
        sigTitle: "招牌展示：Tamaken 06 渐变海报标本",
        sigNote: "严格使用三段色标（#FEDFCB → #391A77 → #FCC2EB）与印刷微颗粒质感；右侧演示与 Flexoki #FFFCF0 暖纸及最深色标按钮的实战配对。"
      },
      ja: {
        mood: "ディープパープルにクリームとピンク",
        sigTitle: "代表作：Tamaken 06 グラデーションポスター標本",
        sigNote: "3 ストップ配色（#FEDFCB → #391A77 → #FCC2EB）と紙グレイン、Flexoki #FFFCF0 紙面・最深色ボタンの実用ペアリング。"
      }
    },
    "flexoki-paper": {
      zh: {
        mood: "暖纸质感、克制沉静、拒绝 AI 蓝紫渐变",
        sigTitle: "招牌展示：Flexoki 暖纸与语义油墨工作台",
        sigNote: "全程零纯白 #FFFFFF：支持暖纸（#FFFCF0 / #F2F0E5）与深墨（#100F0F / #1C1B1A）双态切换；点击任意 8 组油墨色块，高亮其在正文、代码与状态栏中的唯一职责并复制色值。"
      },
      ja: {
        mood: "温かみのある紙面、静謐で AI 紫グラデ不使用",
        sigTitle: "代表作：Flexoki 暖紙と機能インクのワークベンチ",
        sigNote: "純白 #FFFFFF 不使用。暖紙（#FFFCF0）と深墨（#100F0F）の切替、8 色のセマンティックインクの役割ハイライトと色コードコピーに対応。"
      }
    },
    "gouache": {
      zh: { mood: "水粉厚涂画室：调色器、软体颜料管与胶带撕揭" },
      ja: { mood: "ガッシュ厚塗りのアトリエ：混色・絵の具チューブ・テープ剥がし" }
    },
    "guanmo-ui-moments-04": {
      zh: {
        mood: "纯黑极简、物理弹性与克制微交互",
        sigTitle: "招牌展示：第 04 辑 24 组微交互",
        sigNote: "移植自原作者开源仓库（guanmo-ai/ui-moments，MIT）：下载环、纸飞机、滑动确认、书签、清单、弹力线、多米诺、果冻方块、里程表、径向菜单、吸附网格、翘板开关、绽放开关、水滴融合、棘轮旋钮、鹅卵石评分、波纹垫、叶形标签、铃铛开关、墨迹开关、波形进度、潮汐进度、磁吸网格、硬币翻转。"
      },
      ja: {
        mood: "モノクローム黒・弾性・物理的なミニマル表現",
        sigTitle: "代表作：エピソード 04 の 24 種マイクロインタラクション",
        sigNote: "原作者リポジトリ（guanmo-ai/ui-moments, MIT）より移植した 24 種の微細モーション群です。"
      }
    },
    "guanmo-ui-moments-05": {
      zh: {
        mood: "纯黑基底上的重力、光影与微形变",
        sigTitle: "招牌展示：第 05 辑 17 组微交互",
        sigNote: "移植自原作者开源仓库（guanmo-ai/ui-moments，MIT）：拉绳台灯、磁吸网格、色相轨道、呼吸球、长按确认、硬币翻转、波纹垫、绽放开关、果冻弹性、标签输入、下拉刷新、复制按钮、方案选择器、刻度滑块、代码抖动、强度计与步骤轨。"
      },
      ja: {
        mood: "モノクローム黒・重力・光と影・微細な変形",
        sigTitle: "代表作：エピソード 05 の 17 種マイクロインタラクション",
        sigNote: "原作者リポジトリ（guanmo-ai/ui-moments, MIT）より移植した 17 種の物理・発光 UI です。"
      }
    },
    "yu1dot-elastic-ui": {
      zh: {
        mood: "黑白双色、适度弹性与玩具感微交互",
        sigTitle: "招牌展示：8 组弹性控件",
        sigNote: "按原帖 20 秒视频逐帧复现的 8 组弹性控件（下载/上传、摇杆、液态指示器、双态按钮、信号灯、浏览器标签页、当前位置日期、两步单选框）。支持 A/B 双页视差滑动或全览，直接点击或拖拽体验体积守恒挤压与单次过冲回弹。"
      },
      ja: {
        mood: "白黒ベース・心地よい弾力・玩具のような UI",
        sigTitle: "代表作：8 つの弾性コンポーネント",
        sigNote: "投稿動画の 8 コンポーネントをフレーム計測に基づき再現（DL/UL、スティック、液状インジケーター、ボタン、信号機ボタン、タブ、現在位置、ラジオボタン）。A/B ページ切替・全表示に対応し、クリックやドラッグで程よい弾力を体感できます。"
      }
    },
    "yu1dot-like-button": {
      zh: {
        mood: "亮黄色画报、6 枚彩色点赞按钮与代码海报",
        sigTitle: "招牌展示：点赞按钮海报",
        sigNote: "整张作品就是一张黄色海报：代码窗口、6 枚彩色拇指点赞按钮与吉祥物。点击任意拇指触发点赞。"
      },
      ja: {
        mood: "鮮やかな黄色・6 色のいいねボタン・コードポスター",
        sigTitle: "代表作：ポスターとしてのいいねボタン",
        sigNote: "黄色の背景にコードウィンドウと 6 色のサムズアップ、マスコット。親指を押して反応を確認できます。"
      }
    },
    "yu1dot-moving-ui": {
      zh: {
        mood: "单色灰阅读器，恰到好处的柔缓动态",
        sigTitle: "招牌展示：分寸恰当的动态阅读器",
        sigNote: "两只手绘线条兔子开场，灰色阅读器里汉堡变叉、快捷键页、右侧设置面板（标签在上、控件在下），滑杆从 10 秒拖到 20 秒；结尾深灰胶囊浮在阅读器中央，从不被按压。"
      },
      ja: {
        mood: "モノクログレーのデッキリーダー・心地よいモーション",
        sigTitle: "代表作：ちょうどよく動くデッキリーダー",
        sigNote: "手描きのうさぎ2匹から始まり、グレーのデッキリーダーでハンバーガーがバツに変わり、ショートカットページと右の設定パネル（ラベル上・操作下）、スライダーは10秒から20秒へ。最後にダークグレーのピルがデッキ中央に浮かび、押されることはありません。"
      }
    },
    "yu1dot-character-ui": {
      zh: {
        mood: "暖棕色调，一只猫住进 8 个控件里",
        sigTitle: "招牌展示：角色即控件",
        sigNote: "一只棕色小猫就是 8 个控件本身：它是进度条滑块（尺蠖式爬行两次后跳回起点，轨道上没有任何数字）、印章与开关；两页卡片在 9 秒循环里横向滑动，加载时小猫在左下角等待。"
      },
      ja: {
        mood: "ウォームブラウン・猫が8つの操作部品に棲む UI",
        sigTitle: "代表作：キャラクターが操作部品そのもの",
        sigNote: "茶色の猫そのものが8つの操作部品：プログレスバーのつまみ（尺取り虫のように2回進み、跳ね戻る。軌道上に数字なし）、スタンプ、スイッチ。2ページが9秒ループで横にスライドし、読み込み中は猫が左下で待っています。"
      }
    },
    "yu1dot-ui-transitions": {
      zh: {
        mood: "单色蓝调，同一图标原位变形",
        sigTitle: "招牌展示：图标的原位变形",
        sigNote: "两组各 4 个控件原位变形、从不硬切：计数、开关、设备、布局，命令、菜单、消息、指示器；指示器的点从左侧落入、从右侧跳出，药丸随点数呼吸；两组整体向左滑动切换。"
      },
      ja: {
        mood: "ブルーモノクローム・同じアイコンがその場で変形",
        sigTitle: "代表作：アイコン同士のモーフィング",
        sigNote: "4つずつ2グループの部品がその場でモーフィングし、差し替えなし。インジケーターのドットは左から落ち、右から跳び出し、ピルは数に合わせて伸縮。グループは全体で左へスライドして切り替わります。"
      }
    },
    "yu1dot-expressive-ui": {
      zh: {
        mood: "黑白线性图标配一抹粉红爱心，用动效传递情绪",
        sigTitle: "招牌展示：作为情绪的动效",
        sigNote: "喜欢是一颗逐渐注满的爱心与漂浮升起的小心心——每种情绪对应一种动态，唯独「喜欢」使用粉色。"
      },
      ja: {
        mood: "白黒アイコンにピンクのハートひとつ・感情としてのモーション",
        sigTitle: "代表作：感情を表すモーション",
        sigNote: "「好き」は満たされるハートと舞い上がる小ハート。ピンクは恋愛表現だけに割り当てられています。"
      }
    },
    "yu1dot-press-mechanisms": {
      zh: {
        mood: "黑白极简控件，每一次按压都有机械反馈",
        sigTitle: "招牌展示：一按即动的 12 枚机制",
        sigNote: "复现原帖全部 12 枚控件：计数器、关注、标签切换、十字方向键、弹出菜单、下拉选择、分页器、前进后退、视图切换、拨动开关、悬停卡片与搜索框。每次按压只触发一种变化：滑动、滚动、展开或伸长，没有通用挤压。"
      },
      ja: {
        mood: "白黒コントロール・押すたびに楽しい反応",
        sigTitle: "代表作：押して反応する 12 のギミック",
        sigNote: "投稿の12部品すべてを実装。押すたびにひとつの変化だけ：スライド、ロール、展開、伸長。汎用的な押し潰しはありません。"
      }
    },
    "yu1dot-character-animations": {
      zh: {
        mood: "亮黄色代码海报与随之起舞的 Twemoji 小生物",
        sigTitle: "招牌展示：起舞的小生物海报",
        sigNote: "5 则帖子、5 张代码海报：亮黄底色、展示精确 CSS 的代码窗与随节奏舞动的角色；水母条目按原集收录说明标注。"
      },
      ja: {
        mood: "黄色のコードポスターと踊る Twemoji キャラクター",
        sigTitle: "代表作：踊る生き物たちのポスター",
        sigNote: "5 つの投稿を 5 枚のコードポスターとして再現。正確な CSS と踊るキャラクターが並びます。"
      }
    },
    "yu1dot-ultra-css-animation": {
      zh: {
        mood: "纯白编辑器：左侧图层树、居中实时预览与底部时间线",
        sigTitle: "招牌展示：微缩版 Ultra CSS Animation 编辑器",
        sigNote: "左侧默认是图层树（代码是第二个标签页），中央 comimi 标志分阶段入场，右侧检查器，底部双模式时间线；代码与检查器只作静态展示，不可实时编辑，导出按钮也从未被点过。"
      },
      ja: {
        mood: "白いエディタ・左レイヤーツリー・中央プレビュー・下タイムライン",
        sigTitle: "代表作：Ultra CSS Animation エディタ縮図",
        sigNote: "左ペインはコードではなくレイヤーツリーが既定。中央で comimi ロゴが段階的に登場し、右インスペクターと下の2モードタイムライン。コードやインスペクターは静的表示で、ライブ編集はなく、書き出しボタンも押されたことはありません。"
      }
    },
    "yu1dot-keyframes": {
      zh: {
        mood: "浅灰背景下的 4 种关键帧时间分布对照",
        sigTitle: "招牌展示：4 种关键帧排布的手感对比",
        sigNote: "同一个小球、相同的移动距离，仅改变关键帧停靠点位置，动画体感便截然不同。点击任意轨道重播。"
      },
      ja: {
        mood: "ライトグレー・4 通りのキーフレーム配分を体感",
        sigTitle: "代表作：4 つのキーフレーム配置の比較",
        sigNote: "同じボール・同じ移動距離でも、ストップ位置を変えるだけで手触りが一変します。各トラックで再再生可能。"
      }
    },
    "yu1dot-repo-2025-02-25": {
      zh: {
        mood: "标题卡片 4 种擦除转场：滑入、遮罩、箭头、色块",
        sigTitle: "招牌展示：标题卡转场四连",
        sigNote: "出自作者实验仓库的 4 种标题卡片转场：滑动、遮罩、箭头与色块拼接。"
      },
      ja: {
        mood: "タイトルカードのワイプ 4 種：スライド・マスク・矢印・ブロック",
        sigTitle: "代表作：タイトルカードトランジション",
        sigNote: "作者プレイグラウンドリポジトリ収録の 4 種ワイプ（スライド・マスク・矢印・ブロック）。"
      }
    },
    "yu1dot-repo-2025-03-11": {
      zh: {
        mood: "5 枚极简 SVG + CSS 加载动画图标",
        sigTitle: "招牌展示：5 组加载图标",
        sigNote: "原封移植自作者 5 宫格的 SVG + CSS 加载动画合集。"
      },
      ja: {
        mood: "5 つの SVG ローディングアイコン",
        sigTitle: "代表作：5 種のローディングアイコン",
        sigNote: "作者の 5 パネルグリッド構成そのままに移植した SVG + CSS ローダー集。"
      }
    },
    "yu1dot-repo-2026-04-17": {
      zh: {
        mood: "弹出、翻页、滚球与急刹 4 组 1 秒小动效",
        sigTitle: "招牌展示：弹出、翻页、滚球、急刹",
        sigNote: "出自作者实验仓库的 4 枚彩色方块 1 秒短片。"
      },
      ja: {
        mood: "ポップアウト・ページめくり・転がる玉・急ブレーキ",
        sigTitle: "代表作：飛び出し・めくり・玉転がり・急ブレーキ",
        sigNote: "カラフルな正方形の上で展開する 1 秒のショートギャグ 4 本。"
      }
    },
    "yu1dot-repo-2026-04-18": {
      zh: {
        mood: "积木堆叠、多米诺倾倒、散落与弹出",
        sigTitle: "招牌展示：积木、多米诺、磕碰与弹出",
        sigNote: "出自作者实验仓库的 4 组玩具感堆叠与倾倒动画。"
      },
      ja: {
        mood: "積み木・ドミノ・ガタッ・ポップアウト",
        sigTitle: "代表作：積み木・ドミノ・倒壊・飛び出し",
        sigNote: "おもちゃのように積んで倒れる 4 つのモーション集。"
      }
    },
    "yu1dot-repo-2026-04-22": {
      zh: {
        mood: "百叶、幕帘、涂刷与穿线 4 组单色擦除转场",
        sigTitle: "招牌展示：百叶、幕帘、刷漆与丝线",
        sigNote: "出自作者实验仓库的单色灰 4 组擦除转场。"
      },
      ja: {
        mood: "シャッター・カーテン・ペイント・スレッド",
        sigTitle: "代表作：シャッター・カーテン・塗装・糸",
        sigNote: "モノクログレーで構成された 4 種のワイプトランジション。"
      }
    },
    "yu1dot-repo-2026-04-25": {
      zh: {
        mood: "滚动、震颤、互换与涟漪 4 组微物体动效",
        sigTitle: "招牌展示：滚动、摇晃、交换与涟漪",
        sigNote: "出自作者实验仓库的单色灰 4 组小物件微动效。"
      },
      ja: {
        mood: "スクロール・ガタガタ・スワップ・リップル",
        sigTitle: "代表作：スクロール・揺れ・入替・波紋",
        sigNote: "モノクログレーの小さなオブジェクトモーション 4 種。"
      }
    },
    "yu1dot-repo-2026-04-29": {
      zh: {
        mood: "涂鸦、翻转、折叠与跳跃 4 组线框动作",
        sigTitle: "招牌展示：涂鸦、翻转、折叠与跳跃",
        sigNote: "出自作者实验仓库的单色灰 4 组线条与方块动效。"
      },
      ja: {
        mood: "落書き・裏返し・折りたたみ・ホップ",
        sigTitle: "代表作：落書き・反転・折り畳み・ホップ",
        sigNote: "モノクログレーの線とブロックのモーション 4 種。"
      }
    },
    "yu1dot-repo-2026-05-02": {
      zh: {
        mood: "缩放、俯冲、下载+柱状图与旋转",
        sigTitle: "招牌展示：缩放、俯冲、下载图表与旋转",
        sigNote: "出自作者实验仓库的单色灰 4 组图标动画。"
      },
      ja: {
        mood: "ズーム・ダイブ・ダウンロード+棒グラフ・回転",
        sigTitle: "代表作：拡大・ダイブ・DLグラフ・回転",
        sigNote: "モノクログレーのアイコンモーション 4 種。"
      }
    },
    "yu1dot-repo-2026-05-14": {
      zh: {
        mood: "抽纸、幕帘、翻转与耳机 4 组日常物件动效",
        sigTitle: "招牌展示：抽纸、幕帘、翻转与耳机",
        sigNote: "出自作者实验仓库的单色灰 4 组日常小物件动画。"
      },
      ja: {
        mood: "ティッシュ・カーテン・反転・ヘッドホン",
        sigTitle: "代表作：ティッシュ・カーテン・反転・ヘッドホン",
        sigNote: "日常のモチーフを使ったモノクログレーのモーション 4 種。"
      }
    },
    "yu1dot-repo-2026-06-07": {
      zh: {
        mood: "3 组 #FE587A 粉红爱心点赞动画",
        sigTitle: "招牌展示：点赞动画 1–3",
        sigNote: "采用作者标志性粉红 #FE587A 的 3 组心形点赞动画。"
      },
      ja: {
        mood: "ピンクのハートで描くいいねアニメーション 1-3",
        sigTitle: "代表作：いいねアニメーション 1-3",
        sigNote: "作者定番のピンク #FE587A を用いたハートいいね演出 3 種。"
      }
    },
    "yu1dot-repo-2026-06-08": {
      zh: {
        mood: "粉红与金色点缀的 3 组书签收藏动画",
        sigTitle: "招牌展示：书签动画 1–3",
        sigNote: "采用作者粉红 #E6508B 的 3 组书签收藏动画。"
      },
      ja: {
        mood: "ピンクとゴールドのブックマークアニメーション 1-3",
        sigTitle: "代表作：ブックマークアニメーション 1-3",
        sigNote: "作者定番のピンク #E6508B を用いたブックマーク演出 3 種。"
      }
    },
    "yu1dot-repo-2026-06-09": {
      zh: {
        mood: "两组纯内联 SVG 漫步小猫动画",
        sigTitle: "招牌展示：漫步小猫 1–2",
        sigNote: "两组纯内联 SVG 行走小猫；第二只猫头顶的小花以 Emoji 近似呈现。"
      },
      ja: {
        mood: "インライン SVG で歩く猫 1-2",
        sigTitle: "代表作：歩く猫 1-2",
        sigNote: "インライン SVG による 2 匹の歩行猫アニメーション。"
      }
    },
    "yu1dot-net-day-night": {
      zh: {
        mood: "纯白世界、醒目的 MOTION 字体与可点击软团；入夜后小憩入眠",
        sigTitle: "招牌展示：昼夜同一场景、同一角色",
        sigNote: "白昼在白场中跃动、入夜在月坑下沉睡的 Mochi 小团子。轻触 Mochi 让它蹦跳，拨动日月开关切换昼夜。全原创实现，灵感取自 yuidot.net。"
      },
      ja: {
        mood: "白い世界・大きな MOTION タイポ・夜は同じ場所で眠る世界",
        sigTitle: "代表作：昼と夜、ひとつの場面・ひとつのキャラ",
        sigNote: "昼は白い野原で跳ね、夜は月の下で眠るモチ。タップで跳ね、トグルで昼夜が切り替わります。"
      }
    },
    "sakuga-set": {
      zh: {
        mood: "作画系动漫风格 UI 控件，挤压飞溅与漫画拟声词",
        sigTitle: "招牌展示：作画风交互控件（12 枚）",
        sigNote: "会像动画一样反应的 12 枚日常控件：弹簧挤压过冲、手绘烟雾/冲击波/水花/斩击特效与漫画拟声词，移植自 finktheartist/sakuga-vfx（MIT）。"
      },
      ja: {
        mood: "アニメ作画風 UI コントロール・スクワッシュ＆エフェクト",
        sigTitle: "代表作：作画コントロール（12 種）",
        sigNote: "バネの潰れ・オーバーシュート、煙・閃光・水しぶき・斬撃エフェクトと擬音レタリングを備えた 12 部品（finktheartist/sakuga-vfx, MIT）。"
      }
    },
    "candy-wheel": {
      zh: {
        mood: "糖果半透塑料掌上播放器、200pt 旋转拨盘与 5 套外壳配色",
        sigTitle: "招牌展示：Candy Wheel 旋转拨盘",
        sigNote: "一枚 200pt 滚轮环包办全部导航：沿圆环拖动（或使用侧键）切换曲目，按中央键播放/暂停，下方 5 枚色板切换外壳色彩。"
      },
      ja: {
        mood: "キャンディプラスチック製プレーヤー・クリックホイール・5 色シェル",
        sigTitle: "代表作：Candy Wheel クリックホイール",
        sigNote: "200pt のホイールをなぞって選曲し中央で再生/停止。5 つのスウォッチで本体色を切り替えられます。"
      }
    },
    "spearmint-arc": {
      zh: {
        mood: "深夜制琴师工作台、可拖拽音分指针与薄荷绿刻度弧",
        sigTitle: "招牌展示：Spearmint 音分表盘",
        sigNote: "80 度弧线由 9 段灰格构成，覆盖 −20 到 +20 音分。拖动指针所在刻度即亮起薄荷绿，点击 Tune 归零回正。"
      },
      ja: {
        mood: "夜のギター工房・ドラッグ可能な針ゲージ・ミント色の弧",
        sigTitle: "代表作：Spearmint セントゲージ",
        sigNote: "−20〜+20 セントを刻む 9 セグメントの弧。針をドラッグすると該当区間がミントに点灯し、Tune で中央へ戻ります。"
      }
    },
    "stompbox-gig": {
      zh: {
        mood: "奶油新闻纸演出海报与可旋转旋钮的效果器踏板",
        sigTitle: "招牌展示：Stompbox 效果器踏板",
        sigNote: "上下拖拽黑色旋钮可使白色指针在 −135° 至 +135° 间旋转；踩下金属脚钉点亮 LED，音箱表头随数值点亮。"
      },
      ja: {
        mood: "クリーム色のライブポスター・つまみが回るエフェクターペダル",
        sigTitle: "代表作：Stompbox ペダル",
        sigNote: "ノブを上下ドラッグすると −135°〜+135° で回転。フットスイッチで LED が点灯し、アンプメーターが連動します。"
      }
    },
    "butter-hatch": {
      zh: {
        mood: "黄油奶油纸手账本、波浪下划线、歪斜贴纸与黑猫",
        sigTitle: "招牌展示：黄油手账本",
        sigNote: "钢笔线框、波浪底线、斜贴胶带与黑猫插画；下方 6 枚色块切换画框底色（鼠尾草、陶土、暮色、李紫、麦秆、橄榄）。"
      },
      ja: {
        mood: "バタークリーム紙の手帳・波線・傾いたステッカーと黒猫",
        sigTitle: "代表作：バター手帳",
        sigNote: "ペン線、波線アンダーライン、斜めのシールと黒猫。6 つのスウォッチでプレート背景を切り替えられます。"
      }
    },
    "ember-ribbon": {
      zh: {
        mood: "暗室中的炽热余烬正弦丝带与 1pt 纯白波峰",
        sigTitle: "招牌展示：熔金余烬丝带",
        sigNote: "6–7 道正弦丝带按紫→品红→珊瑚→橙→金渐变分布并带发光柔焦与 1pt 亮白波峰。点击选中丝带（转为金色），拖动滑钮刷动相位。"
      },
      ja: {
        mood: "暗い部屋に浮かぶ溶岩正弦リボンと 1pt の白クレスト",
        sigTitle: "代表作：モルテンリボン",
        sigNote: "紫→マゼンタ→コーラル→橙→金の 6〜7 本の正弦帯。タップで選択、ノブをドラッグして位相を操作できます。"
      }
    },
    "mint-clover": {
      zh: {
        mood: "暗室柔绿微光、30pt 厚圆角薄荷绿进度环",
        sigTitle: "招牌展示：薄荷四叶草进度环",
        sigNote: "30pt 粗圆角薄荷绿圆环。沿环拖动填充进度或点击中央 + 号打卡；点按日期条即可记录并长出嫩芽。"
      },
      ja: {
        mood: "暗室・柔らかな緑光・太いミント色の進捗リング",
        sigTitle: "代表作：ミント進捗リング",
        sigNote: "30pt ストロークの進捗リングをドラッグ、または中央の + でチェックイン。日付タップで芽が伸びます。"
      }
    },
    "dust-slant": {
      zh: {
        mood: "黑色计时板上的赛道日海报与 96pt 骨白色 START 圆盘",
        sigTitle: "招牌展示：Dust Slant 赛道海报",
        sigNote: "斜向速度线、45%/70%/100% 透明度的三重品红跑者、压缩黑体斜体大写与硬朗橙红错位阴影。按下 96pt START 圆盘即刻开跑。"
      },
      ja: {
        mood: "黒タイムボード上のレースポスターと骨白 START ディスク",
        sigTitle: "代表作：Dust Slant ポスター",
        sigNote: "斜線スピードラインと 3 段階の不透明度で描かれたランナー。96pt の START ディスクを押すと走り出します。"
      }
    },
    "daybreak-collage": {
      zh: {
        mood: "静谧白室中的错落裱框拼贴与黎明渐变大字",
        sigTitle: "招牌展示：晨曦拼贴墙",
        sigNote: "倾斜 2–7°、白卡纸裱框与柔和投影的错落封面，搭配只作用于文字填充的黎明渐变短句；拨动开关可反转房间明暗。"
      },
      ja: {
        mood: "静かな白い部屋・マット紙の重なりと夜明けグラデ文字",
        sigTitle: "代表作：デイブレイクコラージュ",
        sigNote: "2〜7° 傾いたマット紙のカバー群と、文字塗り専用の夜明けグラデーション。トグルで部屋の明暗が反転します。"
      }
    },
    "yu1dot-page-shell": {
      zh: { mood: "黑白极简作品集骨架，纯白留白上的 0.4em 细体标题" },
      ja: { mood: "白黒のミニマル骨格・白い余白に浮かぶ 0.4em 極細見出し" }
    },
    "yu1dot-card-grid": {
      zh: { mood: "无边框发丝线作品卡片、10% 黑纱与图底渐隐标题" },
      ja: { mood: "ヘアライン作品カード・10% ヴェール・画像下端のキャプション" }
    },
    "yu1dot-motion-index": {
      zh: { mood: "820px 栏内方形预览、深色胶囊标签与数字分页器" },
      ja: { mood: "820px カラム内の正方形プレビュー・黒ピルタグ・番号ページャ" }
    },
    "yu1dot-tips-grid": {
      zh: { mood: "教程网格、裸露方形演示块与下方深灰标题" },
      ja: { mood: "チュートリアルグリッド・正方形デモと濃いグレーのキャプション" }
    },
    "yu1dot-archive-list": {
      zh: { mood: "720px 单栏归档流、每条配 16:9 宽屏卡片与置顶日期" },
      ja: { mood: "720px シングルカラム・1 件 1 枚のワイド枠と日付表記" }
    },
    "yu1dot-banner-wall": {
      zh: { mood: "16px 紧凑间距的可点击 1200×630 横幅墙" },
      ja: { mood: "16px ガターで並ぶ 1200×630 バナーウォール" }
    },
    "yu1dot-pill-title": {
      zh: { mood: "透明文字、胶囊色块自左向右扫过并伴有发丝边框绘制" },
      ja: { mood: "透明文字の背後にピルが滑り込み、ヘアラインが描画される見出し" }
    },
    "yu1dot-link-list": {
      zh: { mood: "1200:630 链接卡片，以出处标签代替普通 Tag，搭配弹跳标题" },
      ja: { mood: "タグの代わりに出典ラベルを添えた 1200:630 リンクカード群" }
    },
    "yu1dot-title-reveals": {
      zh: { mood: "并列实测的 4 种章节标题入场揭晓方式" },
      ja: { mood: "実測した 4 種のセクション見出しリビール比較" }
    },
    "twoclipping-ui-morph": {
      zh: {
        mood: "单个几何形状在 120 BPM 节拍网格上历经 11 种 UI 形态变形",
        sigTitle: "招牌展示：单形状 · 11 态 · 120 BPM",
        sigNote: "按 0.5s 节拍网格自动循环播放（28 拍一周期）。点击任意步骤即可跳转，暂停可冻结当前帧，或点击图形步进一拍。"
      },
      ja: {
        mood: "120 BPM のビート上で 11 の UI 状態へ変形し続ける単一シェイプ",
        sigTitle: "代表作：単一シェイプ・11 状態・120 BPM",
        sigNote: "0.5 秒ビート（全 28 拍ループ）で自動再生。ステップ選択や一時停止、クリックでの 1 拍送りが可能です。"
      }
    },
    "chocolatecake-text-patterns": {
      zh: {
        mood: "化作情绪与天气的文字动效：喜怒哀乐、过去与未来、雨过天晴、晕染表现",
        sigTitle: "招牌展示：化作情绪与天气的文字",
        sigNote: "选自作者 2018 年 ChocolateCake 作品集的 4 组文字动效：喜怒哀楽、過去と未来、雨のち晴れ、滲ませるような表現。"
      },
      ja: {
        mood: "感情と天気を描く文字モーション：喜怒哀楽・過去と未来・雨のち晴れ・滲む表現",
        sigTitle: "代表作：感情と天気の文字パターン",
        sigNote: "2018 年 ChocolateCake コレクション収録の 4 つの文字モーション作品。"
      }
    },
    "chocolatecake-physics": {
      zh: {
        mood: "坠落、弹跳、漂浮：球落、弹跃、气泡、粒子与圆波",
        sigTitle: "招牌展示：坠落、弹跳与漂浮",
        sigNote: "选自 2018 作品集的 6 组物理小玩具：fall-ball、bound、bubble、particle、circle-wave、circle-bubbles。"
      },
      ja: {
        mood: "落下・跳躍・浮遊：ボール・バウンド・泡・粒子・円波",
        sigTitle: "代表作：落下・弾み・浮遊トイ",
        sigNote: "2018 年コレクションから 6 つの物理モーションを収録。"
      }
    },
    "chocolatecake-color-kit": {
      zh: {
        mood: "完整彩色 UI 套件：目录、加载、弹窗、个人页、成员、表单与好友请求",
        sigTitle: "招牌展示：2018 完整彩色 UI 套件",
        sigNote: "还原自作者 2018 年 color-kit 系列的 7 组组件，保留原始配色、时序与状态机。点击加载卡片可重播，弹窗/表单/个人页/好友请求均可交互。"
      },
      ja: {
        mood: "カラー UI キット一式：カタログ・ロード・モーダル・プロフィール等",
        sigTitle: "代表作：2018 カラー UI キット",
        sigNote: "color-kit シリーズの 7 コンポーネントを元の配色・タイミング・状態遷移で再構築。操作可能なインタラクティブ版です。"
      }
    },
    "chocolatecake-motion-misc": {
      zh: {
        mood: "2018 年创作的 19 组精致短小单体动效",
        sigTitle: "招牌展示：19 组趣味小动效",
        sigNote: "选自 2018 作品集的 19 组短篇单体动效，从字母掉落到拟声词震颤。"
      },
      ja: {
        mood: "2018 年に制作された 19 の小品モーション集",
        sigTitle: "代表作：19 のスモールモーション",
        sigNote: "文字の落下から擬音の揺れまで、2018 年の単発モーション 19 本を収録。"
      }
    },
    "yu1dot-motions-40": {
      zh: {
        mood: "天蓝底色 640×640 舞台上的 6 个独立时钟玩具",
        sigTitle: "招牌展示：天蓝 640×640 舞台六组玩具",
        sigNote: "每个格子按交错的独立 setInterval 时钟重挂载，结合 60%/40% 关键帧过冲。点击任意格子立即重播。"
      },
      ja: {
        mood: "水色 640×640 ステージの 6 つの独立時計トイ",
        sigTitle: "代表作：水色 640×640 ステージの 6 トイ",
        sigNote: "各セルが独立した setInterval 時計と 60%/40% オーバーシュートで駆動。クリックで即座に再再生します。"
      }
    },
    "yu1dot-motions-41": {
      zh: {
        mood: "薰衣草紫基底上的 6 组悬吊、摆动与磨砂透视机关",
        sigTitle: "招牌展示：薰衣草紫磨砂玻璃与悬吊玩具",
        sigNote: "采用独立重挂载时钟、18px 针孔支点、perspective(600px) 3D 双扇窗及 backdrop-filter: blur(5px–10px) 磨砂层次。"
      },
      ja: {
        mood: "ラベンダー色のすりガラス＆吊り下げ 6 トイ",
        sigTitle: "代表作：ラベンダーすりガラスと揺れる 6 トイ",
        sigNote: "独立再マウント時計、18px ピンホール支点、3D 開き窓、backdrop-filter ぼかし層で構成。"
      }
    },
    "yu1dot-motions-32": {
      zh: {
        mood: "灰白单色小猫加载界面，8.8 秒四幕叙事循环",
        sigTitle: "招牌展示：8.8 秒四幕单色加载故事",
        sigNote: "640×640 舞台内绝对定位 264×211px 卡片，配合 translateZ(0) 圆角裁剪与 0.2s / 2.2s / 4.2s / 6.2s / 8.2s 五段进度节拍。"
      },
      ja: {
        mood: "モノクロ猫の 8.8 秒・4 幕ローディング物語",
        sigTitle: "代表作：8.8 秒 4 幕のモノクロロード物語",
        sigNote: "640×640 ステージ上に 264×211px カードを配置し、translateZ(0) 角丸クリップと 5 拍子の進捗で構成。"
      }
    },
    "yu1dot-motions-42": {
      zh: {
        mood: "樱粉柔睡风 640×640：挂旗、四门储物柜、爱心、丝带、灯笼与玻璃瓶",
        sigTitle: "招牌展示：樱粉 640×640 舞台与四门储物柜",
        sigNote: "全格仅 4 个标注文字（挂饰、像素爱心、丝带、玻璃瓶）；16.2 秒四门储物柜使用 0.15s 背面换色欺骗手法。"
      },
      ja: {
        mood: "ピンクで少し眠そうな 640×640：飾り・4 扉ロッカー・リボン・びん",
        sigTitle: "代表作：ブラッシュピンク 640×640 と 4 扉ロッカー",
        sigNote: "ラベルは 4 セルのみ（飾り・ドット風ハート・リボン・びん）。16.2 秒ロッカーは 0.15s 裏面スワップを使用。"
      }
    },
    "yu1dot-motions-82": {
      zh: {
        mood: "6px 黑白线性图标在原位执行形态变换，每格双变体",
        sigTitle: "招牌展示：2×2 单色线性变形 CSS 图标",
        sigNote: "纯 6px CSS 线条配合半圆端盖支点 center calc(100% - 3px) 与 101 点 linear() 蓄力过冲弹簧曲线。"
      },
      ja: {
        mood: "白黒 6px ラインアイコンがその場で変形・各セル 2 バリアント",
        sigTitle: "代表作：モノクロ 2×2 モーフィング CSS ラインアイコン",
        sigNote: "6px CSS ラインと端キャップ支点 center calc(100% - 3px)、101 点 linear() バネ曲線で変形します。"
      }
    },
    "yu1dot-heart-bookmark": {
      zh: {
        mood: "白底 6 张樱粉圆角卡片：上排 3 种爱心点赞爆发，下排 3 种顶边书签收纳动效",
        sigTitle: "招牌展示：3×2 爱心与书签微交互",
        sigNote: "640×640 纯白舞台上的 6 张淡粉圆角卡——上排彩球波纹 / 气球飘心 / 十字聚能闪星允许溢出边界，下排三色叠落 / 弧形刀光 / 左窜右入严格裁切在卡内。点击任意卡片切换或重播。"
      },
      ja: {
        mood: "白背景の桜ピンク角丸カード 6 枚：上段ハート 3 種、下段上端アンカーのブックマーク 3 種",
        sigTitle: "代表作：3×2 ハート＆ブックマーク・マイクロインタラクション",
        sigNote: "640×640 白ステージ上の 6 枚の淡ピンクカード。上段はカード外へ弾けるハート 3 種、下段はカード内で完結するブックマーク 3 種。各カードをクリックで切替・再生できます。"
      }
    },
    "yu1dot-hybrid-atelier": {
      zh: {
        mood: "12 枚老/新机关真联动策展控制台：融合实体搅拌缸彩墨灌色、三档材质切换、液体双开关自举控制与机械+水滴双系拟音",
        sigTitle: "旗舰展示：yu1dot 奇妙混搭策展控制台",
        sigNote: "把老六个重物理机关、新六个流体过渡与水粉 Pigment Mixer 拧成真实可操作的策展台：搜索过滤、FLIP 视图、耦合翻页与实时搅拌灌色一气呵成。"
      },
      ja: {
        mood: "新旧 12 機構が連動するキュレーション・コンソール：顔料ミキサー着色、3 種の質感切替、液体トグル自給制御、機械＋水滴効果音",
        sigTitle: "フラッグシップ：yu1dot ハイブリッド・アトリエ",
        sigNote: "クラシック 6 重物理機構と新 6 流体コントロール、さらに Pigment Mixer を 1 つの実用コンソールへ統合。検索・FLIP 切替・連動ページャがリアルタイムに連携します。"
      }
    },
    "yu1dot-classic-six": {
      zh: {
        mood: "6 个 2026-12-14 重物理黑白机关：拱门灌色分页、2× 拉弓前后键、液体双开关、天降压垫与真支点洗牌加减钮、6px 握柄搜索框、三层叠卡砸落计数器",
        sigTitle: "招牌展示：模板 1 老六个重物理机关工作台",
        sigNote: "严格对照 60fps 特写像素曲线精磨，支持亮/暗色、Expressive / Calm 双档阻尼、0.25x 慢放与 Web Audio 机械拟音。"
      },
      ja: {
        mood: "2026-12-14 重物理モノクロ UI 6 種：アーチ充填ページャ、2× 弓引きナビ、液体トグル、真支点シャッフル加減、6px 検索変形、3 段スラムカウンター",
        sigTitle: "代表作：テンプレート 1・クラシック 6 物理機構ラボ",
        sigNote: "60fps 接写ピクセル計測に基づく物理バネ実装。ライト/ダーク、Expressive / Calm 切替、0.25x スロー再生、効果音に対応。"
      }
    },
    "yu1dot-new-six": {
      zh: {
        mood: "6 个极简黑白交互控件，支持原作高能过渡 / 克制微动双主题与三拍圆弧关注横扫",
        sigTitle: "招牌展示：模板 3 六控件双风格实验室",
        sigNote: "支持亮/暗色与 Expressive / Calm 双手感切换，第 5 个关注按钮采用左圆蓄力放大 → 95ms 停顿 → 向右铺满反色三拍节奏。"
      },
      ja: {
        mood: "モノクロ 6 種の UI コントロール（Expressive / Calm 双テーマと 3 拍フォロー展開）",
        sigTitle: "代表作：テンプレート 3・6 コントロール実験場",
        sigNote: "ライト/ダークと Expressive / Calm 切替に対応。5 番目のフォローボタンは円形拡大 → 95ms 溜め → 右方向塗りつぶしの 3 拍リズム。"
      }
    },
    "nokoto-ui-kit": {
      zh: {
        mood: "燕尾竖丝带、20px 色点胶囊、3 色点对话气泡与 90px 速览圆钮四件套",
        sigTitle: "招牌展示：designnokoto 4-Kit 和风微件",
        sigNote: "提炼自 designnokoto.com 的四组代表性画廊微机关，无第三方素材拷贝，纯原位 CSS/SVG 重建。"
      },
      ja: {
        mood: "燕尾縦リボン、20px カラー点カプセル、3色ドット吹き出し、90px クイックルックの4点セット",
        sigTitle: "代表作：designnokoto 4-Kit ギャラリー部品",
        sigNote: "designnokoto.com から抽出した4つの特徴的なギャラリー部品を、純粋な CSS/SVG で再構成。"
      }
    },
    "nokoto-furukawa": {
      zh: {
        mood: "20px 灰点阵纸底、纵走工程时钟与单一工业明黄指针",
        sigTitle: "招牌展示：Furukawa 点阵与工业明黄实验室",
        sigNote: "克制白底加 20px 点阵与唯一高对比明黄 #FABE00，体现传统制造业官网的秩序感。"
      },
      ja: {
        mood: "20px ドットグリッド、縦書きエンジニアリング時計と一点の工業イエロー",
        sigTitle: "代表作：Furukawa ドットグリッド構成",
        sigNote: "白地と 20px ドット、一点の #FABE00 イエローで製造業サイトの端正な秩序を再現。"
      }
    },
    "nokoto-chilldspot": {
      zh: {
        mood: "深蓝夜空上散落的奶油色线描图章，悬停时其余图章退让降透",
        sigTitle: "招牌展示：chilldspot 夜空图章场",
        sigNote: "通过归一化坐标散排与 :has() 兄弟退让，在不设传统顶栏的前提下稳住视觉焦点。"
      },
      ja: {
        mood: "紺色の夜空に散らばるクリーム線画スタンプ、ホバー時に周囲が退く構成",
        sigTitle: "代表作：chilldspot スタンプフィールド",
        sigNote: "正規化座標と :has() による周囲減光で、自由配置でも視線の焦点を保ちます。"
      }
    },
    "nokoto-daitai-ya": {
      zh: {
        mood: "4.34vw 标本方格网格、竖排明朝标题与高饱和青柠植物卡片带",
        sigTitle: "招牌展示：Daitai-ya 标本方格版式",
        sigNote: "以单一 --grid 变量统领底纹与留白，再由一条高饱和青柠横带压住结构重心。"
      },
      ja: {
        mood: "4.34vw 標本方眼グリッド、縦書き明朝タイトルとライム色の帯",
        sigTitle: "代表作：Daitai-ya 標本グリッド",
        sigNote: "単一の --grid 変数で方眼と余白を統一し、高彩度ライム帯で重心を引き締めます。"
      }
    },
    "nokoto-umi-design": {
      zh: {
        mood: "归一化滚动进度 --p 驱动从晴空海平线潜入海底光束与海岸的全程景深",
        sigTitle: "招牌展示：umi.design 滚动潜海舞台",
        sigNote: "不依赖 WebGL，仅以单一 --p（0→1）驱动 sticky 舞台中的多层视差与光影过渡。"
      },
      ja: {
        mood: "正規化スクロール進度 --p で空・水平線から海中光条まで潜る多層ステージ",
        sigTitle: "代表作：umi.design スクロール潜海演出",
        sigNote: "WebGL を使わず、単一の CSS 変数 --p（0→1）で sticky 舞台の奥行きを統合制御します。"
      }
    },
    "gouache-micro-icons": {
      zh: {
        mood: "2×2 水粉暖纸舞台：厚涂飞沫心、三色厚涂书签、蘸墨甩笔触与三拍颜料胶囊",
        sigTitle: "招牌展示：2×2 Gouache 水粉画室微交互",
        sigNote: "640×640 暖水粉纸舞台上的 4 枚原创画室微交互——融合 Gouache 空色/暖黄/珊瑚厚涂配色与蓄力停顿、顶边裁切、三拍圆弧铺满节奏。自动循环，点击可重播或暂停手动切换。"
      },
      ja: {
        mood: "2×2 ガッシュ暖紙ステージ：飛沫ハート・三色リボン・筆ディップ・3 拍顔料ピル",
        sigTitle: "代表作：2×2 ガッシュアトリエ・マイクロインタラクション",
        sigNote: "640×640 の温かなガッシュ紙ステージ上の 4 つのオリジナル微細モーション。自動ループ、クリックで再生・一時停止で手動切替に対応。"
      }
    },
    "stompbox-tactile-2x2": {
      zh: {
        mood: "2×2 奶油新闻纸机械踏板舞台：金属拨片开关、6 档磁吸旋钮、铝壳踩踏钮与阻尼 VU 电平表",
        sigTitle: "招牌展示：2×2 Stompbox 机械单块踏板",
        sigNote: "纯色粗黑描边与硬阴影工业风，4 枚真实机械手感控件自带零依赖 Web Audio 咔哒音效。点击任意踏板拨动、拧档、踩踏或打表。"
      },
      ja: {
        mood: "2×2 クリーム新聞紙の機械ペダル：トグル・6 段ノブ・フットスイッチ・VU メーター",
        sigTitle: "代表作：2×2 Stompbox 機械ペダル・マイクロインタラクション",
        sigNote: "フラットインクとハードシャドウの工業ペダル 4 種。Web Audio による機械クリック音付き。各ペダルをクリックして操作できます。"
      }
    },
    "gouache-atelier-toys": {
      zh: {
        mood: "2×2 水粉画室物理玩具：火漆印章压印、调色刀刮厚涂、滴管吸吐混色与水粉纸角折页",
        sigTitle: "招牌展示：2×2 Gouache 画室物理玩具",
        sigNote: "640×640 暖水粉纸舞台上的 4 枚物理质感画室小玩具，自带柔和画室微音效。自动循环，点击可重播或暂停手动切换。"
      },
      ja: {
        mood: "2×2 ガッシュアトリエ物理トイ：シーリングスタンプ・ペインティングナイフ・スポイト混色・紙角折り返し",
        sigTitle: "代表作：2×2 ガッシュアトリエ物理トイ",
        sigNote: "640×640 暖紙ステージ上の 4 つの物理アトリエトイ。柔らかな効果音付き、クリックで再生・一時停止で手動切替できます。"
      }
    },
    "gouache-ui-kit-2x2": {
      zh: {
        mood: "8 枚水粉实用业务控件：厚涂滑块、颜料开关、落款确认、折角置顶、分段选择、步进器、圆弧多选标签与复制钮",
        sigTitle: "招牌展示：Gouache 8 件套实用业务控件",
        sigNote: "直连 ui-micro-controls.core 生产包（#51–#58），支持真实拖拽、键盘调节、事件回调与一键复制独立代码直接落地项目。"
      },
      ja: {
        mood: "実用ガッシュ UI 部品 8 種：スライダー・スイッチ・落款ボタン・紙角カード・タブ・ステッパー・チップ・コピー",
        sigTitle: "代表作：ガッシュ実用 UI 部品 8 種キット",
        sigNote: "ui-micro-controls.core（#51–#58）直結。ドラッグ・キーボード操作・コードコピーにそのまま対応。"
      }
    },
    "yu1dot-motions-39": {
      zh: {
        mood: "樱粉字母翻转摇摆、指示环、命令键变形、压印机、折带与积木",
        sigTitle: "招牌展示：樱粉 640×640 舞台与翻转字母、命令键及压印机",
        sigNote: "依据第 2 页实时卡片观察重建的循环动效（节奏为目测估算，非原作者代码）。点击任意格子即可重播。"
      },
      ja: {
        mood: "ピンク文字の反転揺れ・インジケーター・コマンド変形・プレス・折り帯・ブロック",
        sigTitle: "代表作：ピンク 640×640 ステージ（文字反転・コマンド変形・プレス）",
        sigNote: "2 ページ目の実カード観察に基づく再現ループ（タイミングは目測推定）。各セルをクリックで再生。"
      }
    },
    "yu1dot-motions-50": {
      zh: {
        mood: "樱粉小方块跳台阶、折线图绘制、胶囊按键、LOAD 胶囊与倾斜卡片",
        sigTitle: "招牌展示：樱粉 640×640 舞台与跳台方块、折线图及倾斜卡片",
        sigNote: "依据第 2 页实时卡片观察重建的循环动效（节奏为目测估算，非原作者代码）。点击任意格子即可重播。"
      },
      ja: {
        mood: "ピンク四角の台飛び・折れ線グラフ描画・ピル押下・LOAD・傾くカード",
        sigTitle: "代表作：ピンク 640×640 ステージ（台飛び四角・グラフ描画・傾きカード）",
        sigNote: "2 ページ目の実カード観察に基づく再現ループ（タイミングは目測推定）。各セルをクリックで再生。"
      }
    },
    "yu1dot-motions-49": {
      zh: {
        mood: "气泡弹出、胶囊互换、圆点卷轴、麻糬挤压、摇杆与分裂圆点",
        sigTitle: "招牌展示：樱粉 640×640 舞台与聊天气泡、互换胶囊及滚动卷轴",
        sigNote: "依据第 2 页实时卡片观察重建的循环动效（节奏为目测估算，非原作者代码）。点击任意格子即可重播。"
      },
      ja: {
        mood: "吹き出しポップ・ピル入替・巻物ロール・もち潰れ・スティック・分裂ドット",
        sigTitle: "代表作：ピンク 640×640 ステージ（吹き出し・ピル入替・巻物ロール）",
        sigNote: "2 ページ目の実カード観察に基づく再現ループ（タイミングは目測推定）。各セルをクリックで再生。"
      }
    },
    "yu1dot-motions-51": {
      zh: {
        mood: "印章杆拼出问候、翻滚方块揭晓大字、弹跳气泡与交替对话",
        sigTitle: "招牌展示：樱粉 640×640 舞台与印章杆、翻滚方块及聊天气泡",
        sigNote: "依据第 2 页实时卡片观察重建的循环动效（前两格无固定标签，文字本身即动效）。点击任意格子即可重播。"
      },
      ja: {
        mood: "スタンプ棒の挨拶・転がる四角の大文字演出・跳ねる吹き出し・交互チャット",
        sigTitle: "代表作：ピンク 640×640 ステージ（スタンプ棒・転がり四角・吹き出し）",
        sigNote: "2 ページ目の実カード観察に基づく再現ループ（先頭 2 セルは文字そのものがモーション）。クリックで再生。"
      }
    },
    "yu1dot-motions-27": {
      zh: {
        mood: "灰白单色几何小猫：探头、伸爪、计数、发芽、挤压与摇摆",
        sigTitle: "招牌展示：灰白 640×640 舞台原创几何小猫六连动",
        sigNote: "依据第 2 页实时卡片观察重建的循环动效；小猫均为原创几何造型，不搬运原作者画稿。点击任意格子即可重播。"
      },
      ja: {
        mood: "グレー単色の幾何学猫：ひょっこり・肉球・カウント・発芽・潰れ揺れ",
        sigTitle: "代表作：グレー 640×640 ステージのオリジナル幾何学猫 6 種",
        sigNote: "2 ページ目の実カード観察に基づく再現ループ。猫はオリジナル幾何学図形で構成しています。"
      }
    },
    "yu1dot-motions-26": {
      zh: {
        mood: "灰球碰撞、开关滑动、减号挤压、胶囊翻滚、圆点爬行与铃铛摇摆",
        sigTitle: "招牌展示：灰白 640×640 舞台与碰撞球、开关、翻滚胶囊及摇摆铃铛",
        sigNote: "依据第 2 页实时卡片观察重建的循环动效（节奏为目测估算，非原作者代码）。点击任意格子即可重播。"
      },
      ja: {
        mood: "グレー球の衝突・トグル・マイナス潰れ・転がりカプセル・這うドット・揺れるベル",
        sigTitle: "代表作：グレー 640×640 ステージ（衝突球・トグル・カプセル・ベル）",
        sigNote: "2 ページ目の実カード観察に基づく再現ループ（タイミングは目測推定）。各セルをクリックで再生。"
      }
    },
    "yu1dot-motions-24": {
      zh: {
        mood: "灰门滑动、半暗圆球滚动、大球弹跳、软团挤压、长条拉伸与百叶窗网格",
        sigTitle: "招牌展示：灰白 640×640 舞台与滑门、半暗滚球及百叶窗网格",
        sigNote: "依据第 2 页实时卡片观察重建的循环动效（节奏为目测估算，非原作者代码）。点击任意格子即可重播。"
      },
      ja: {
        mood: "スライド扉・半暗球ロール・弾む大球・絞られる塊・伸びるバー・ブラインド格子",
        sigTitle: "代表作：グレー 640×640 ステージ（スライド扉・半暗ロール・ブラインド）",
        sigNote: "2 ページ目の実カード観察に基づく再現ループ（タイミングは目測推定）。各セルをクリックで再生。"
      }
    },
    "yu1dot-motions-25": {
      zh: {
        mood: "灰色图形散落、砖块堆叠坍塌、涂鸦生长、吊牌摇摆与 D 到 C 翻页",
        sigTitle: "招牌展示：灰白 640×640 舞台与散落图形、堆砖坍塌及翻页动效",
        sigNote: "依据第 2 页实时卡片观察重建的循环动效（与原卡一致，有三格在循环部分时段留白）。点击任意格子即可重播。"
      },
      ja: {
        mood: "図形の散乱・ブロック積上げ崩落・落書き成長・揺れるタグ・ページめくり",
        sigTitle: "代表作：グレー 640×640 ステージ（図形散乱・ブロック崩落・ページめくり）",
        sigNote: "2 ページ目の実カード観察に基づく再現ループ（原本どおり 3 セルに余白区間あり）。クリックで再生。"
      }
    },
    "yu1dot-motions-43": {
      zh: {
        mood: "灰白 UI 控件动效卡：标签栏、图标、分页、计数器、列表/网格与关注按钮",
        sigTitle: "招牌展示：灰白 640×640 舞台与标签、分页、计数器及关注按钮",
        sigNote: "与 press-mechanisms、elastic-ui 同源的控件集，以 motions 卡片形式循环演示。点击任意格子即可重播。"
      },
      ja: {
        mood: "グレー UI コントロールカード：タブ・アイコン・ページネーション・カウンター・フォロー",
        sigTitle: "代表作：グレー 640×640 ステージ（タブ・ページネーション・カウンター・フォロー）",
        sigNote: "press-mechanisms / elastic-ui と同系の UI パーツを motions カード形式でループ再生。"
      }
    },
    "yu1dot-motions-47": {
      zh: {
        mood: "灰白 UI 控件动效卡：浏览器标签、深浅切换、计数器、角标、日期与对齐",
        sigTitle: "招牌展示：灰白 640×640 舞台与浏览器标签、深浅翻转、角标及日期",
        sigNote: "与 press-mechanisms、elastic-ui 同源的控件集，以 motions 卡片形式循环演示。点击任意格子即可重播。"
      },
      ja: {
        mood: "グレー UI コントロールカード：ブラウザタブ・明暗切替・カウンター・バッジ・日付・整列",
        sigTitle: "代表作：グレー 640×640 ステージ（ブラウザタブ・明暗反転・バッジ・日付）",
        sigNote: "press-mechanisms / elastic-ui と同系の UI パーツを motions カード形式でループ再生。"
      }
    },
    "yu1dot-motions-48": {
      zh: {
        mood: "灰色 UI 基础控件六格卡：列表滑动、下拉选择、三步进度、关注切换、链接、加减互换",
        sigTitle: "灰色 UI 基础 · 六格循环",
        sigNote: "第 3 页实时卡片观察：纯 CSS 重建，时间均为目测估计，非作者原代码。"
      },
      ja: {
        mood: "グレーのUI基本パーツ6マスカード：リストスライド、セレクトボックス、プログレス、フォロートグル、リンク、プラスマイナス入れ替え",
        sigTitle: "グレーUI基本 · 6マスループ",
        sigNote: "ページ3のライブカード観察：純CSSで再現、タイミングは目測の推定で作者のコードではない。"
      }
    },
    "yu1dot-motions-45": {
      zh: {
        mood: "灰白 UI 基础卡：分页、箭头、开关、搜索、单选与三点菜单（红色删除项）",
        sigTitle: "招牌展示：灰白 640×640 舞台与分页、开关、搜索及三点菜单",
        sigNote: "第 3 页实时卡片观察的再现循环，时间为目测估计，非作者代码。点击任意格子即可重播。"
      },
      ja: {
        mood: "グレー UI ベーシックカード：ページネーション・矢印・トグル・検索・ラジオ・3点メニュー（赤い削除）",
        sigTitle: "代表作：グレー 640×640 ステージ（ページネーション・トグル・検索・メニュー）",
        sigNote: "第 3 ページの実カード観察に基づく再現ループ（タイミングは目測）。クリックで再生。"
      }
    },
    "yu1dot-motions-44": {
      zh: {
        mood: "灰白小动效卡：牛顿摆、耳机音符、旋转方块、往返圆点、消息圆点与 LOAD",
        sigTitle: "招牌展示：灰白 640×640 舞台与牛顿摆、耳机、旋转方块及 LOAD",
        sigNote: "第 3 页实时卡片观察的再现循环，时间为目测估计，非作者代码。点击任意格子即可重播。"
      },
      ja: {
        mood: "グレー小モーションカード：ニュートンクレードル・ヘッドホン・回転する四角・ドット・LOAD",
        sigTitle: "代表作：グレー 640×640 ステージ（ニュートン・ヘッドホン・回転・LOAD）",
        sigNote: "第 3 ページの実カード観察に基づく再現ループ（タイミングは目測）。クリックで再生。"
      }
    },
    "yu1dot-motions-52": {
      zh: {
        mood: "灰色 UI 基础控件动效卡：点赞/点踩胶囊、提示气泡、标题滚动、滑块、太阳图标、输入切换",
        sigTitle: "Motions 52",
        sigNote: "第 3 页实时卡片观察：六个灰色基础控件各自循环，时间为目测估计，非作者代码。"
      },
      ja: {
        mood: "グレーの UI 基礎コントロール集：いいね、ツールチップ、タイトル、スライダー、太陽アイコン、入力切替",
        sigTitle: "Motions 52",
        sigNote: "第 3 ページのライブカード観察：6 つのグレーの基礎コントロールがそれぞれループ、タイミングは目測の推定で、作者のコードではない。"
      }
    },
    "yu1dot-motions-62": {
      zh: {
        mood: "灰色 UI 与物件动效卡：油漆滚筒、伸展箭头、十字盒、搜索展开、耳机摇摆与挂锁",
        sigTitle: "招牌展示：灰白 640×640 舞台与滚筒刷漆、伸展箭头、十字盒及挂锁",
        sigNote: "依据第 3 页实时卡片观察重建的循环动效（节奏为目测估算，非原作者代码）。点击任意格子即可重播。"
      },
      ja: {
        mood: "グレー UI とオブジェクトのモーションカード：ローラー・矢印・十字ボックス・検索・ヘッドホン・鍵",
        sigTitle: "代表作：グレー 640×640 ステージ（ローラー・矢印・十字ボックス・鍵）",
        sigNote: "3 ページ目の実カード観察に基づく再現ループ（タイミングは目測推定）。各セルをクリックで再生。"
      }
    },
    "yu1dot-motions-63": {
      zh: {
        mood: "灰白 UI 控件动效卡：书本翻页轮播、分页、开关、手风琴、翻牌计数器与程序坞",
        sigTitle: "招牌展示：灰白 640×640 舞台与书本轮播、开关、手风琴及程序坞",
        sigNote: "依据第 3 页实时卡片观察重建的循环动效（节奏为目测估算，非原作者代码）。点击任意格子即可重播。"
      },
      ja: {
        mood: "グレー UI コントロールカード：本めくりカルーセル・ページネーション・スイッチ・アコーディオン・カウンター・ドック",
        sigTitle: "代表作：グレー 640×640 ステージ（本めくり・スイッチ・アコーディオン・ドック）",
        sigNote: "第 3 ページの実カード観察に基づく再現ループ（タイミングは目測推定）。各セルをクリックで再生。"
      }
    },
    "yu1dot-motions-64": {
      zh: {
        mood: "灰白 3D 与过渡动效卡：旋转门、立方体、梯形面板、立柱、翻牌与交叉淡入淡出",
        sigTitle: "招牌展示：灰白 640×640 舞台与旋转门、立方体、梯形面板、立柱、翻牌与交叉淡入淡出",
        sigNote: "第 3 页实时卡片观察的再现：门绕铰链转约 90 度、立方体 3D 旋转、梯形面板弹出、立柱伸缩、卡片翻转、A/B 交叉淡入淡出。点击任意格子即可重播。"
      },
      ja: {
        mood: "グレー 3D・トランジションカード：ドア回転、キューブ、台形パネル、柱、カード反転、クロスフェード",
        sigTitle: "代表作：グレー 640×640 ステージ（ドア・キューブ・パネル・柱・カード・クロスフェード）",
        sigNote: "第 3 ページのライブカード観察からの再現：ドアがヒンジで約 90 度回転、キューブの 3D 回転、台形パネルの飛び出し、柱の伸縮、カードの反転、A/B クロスフェード。"
      }
    },
    "yu1dot-motions-65": {
      zh: {
        mood: "灰色物理感动效卡：标签滑动、胶囊断开、贴纸揭角、小球穿杆、尾巴摇摆、方框描 A",
        sigTitle: "Motions 65",
        sigNote: "第 3 页实时卡片观察：六个灰色物理感小动效各自循环，时间为目测估计，非作者代码。"
      },
      ja: {
        mood: "グレーの物理感モーション集：タブスライド、カプセル分離、シール剥がし、ボールと棒、しっぽ、囲み",
        sigTitle: "Motions 65",
        sigNote: "第 3 ページのライブカード観察：6 つのグレーの物理感モーションがそれぞれループ、タイミングは目測の推定で、作者のコードではない。"
      }
    },
    "yu1dot-motions-67": {
      zh: {
        mood: "灰白场景动效卡：亮窗的楼、信封、翻页牌、开过的车、跟着的影子与月亮太阳",
        sigTitle: "招牌展示：灰白 640×640 舞台与亮窗楼、信封、翻页牌、车、影子与月亮太阳",
        sigNote: "第 3 页实时卡片观察的再现循环，时间均为目测估计。车那格大部分时间是空的，等约 8 秒车才开过——这段空等就是原作的一部分。点击任意格子即可重播。"
      },
      ja: {
        mood: "グレー情景カード：窓の灯るビル・メール・フリップボード・車・影・月と太陽",
        sigTitle: "代表作：グレー 640×640 ステージ（ビルの窓・メール・フリップ・車・影・月と太陽）",
        sigNote: "3 ページ目の実カード観察に基づく再現ループ。車のセルは約 10 秒サイクルの大半が空白で、最後に車が横切る。"
      }
    },
    "yu1dot-motions-68": {
      zh: {
        mood: "第 3 页唯一带彩色的一张卡：红绿灯按钮、3-2-1 倒计时、翻页卡片、互关好友、上滑操作表与进度条",
        sigTitle: "招牌展示：彩色 640×640 舞台与红绿灯按钮、倒计时及互关头像",
        sigNote: "依据第 3 页实时卡片观察重建的循环动效，是整页唯一带彩色的一张卡。点击任意格子即可重播。"
      },
      ja: {
        mood: "3 ページ目で唯一カラフルなカード：信号ボタン・カウントダウン 3-2-1・ページ・相互フォロー・シート・プログレス",
        sigTitle: "代表作：カラフル 640×640 ステージ（信号ボタン・カウントダウン・フォロー）",
        sigNote: "3 ページ目の実カード観察に基づく再現ループ、ページ内で唯一のカラフルな作品。クリックで再生。"
      }
    },
    "yu1dot-motions-69": {
      zh: {
        mood: "灰色动效基础六格卡：扫描条、药丸指示、插槽、扫除、倾斜胶囊、聚拢成列",
        sigTitle: "灰色动效基础 · 六格循环",
        sigNote: "第 4 页实时卡片观察：纯 CSS 重建，时间均为目测估计，非作者原代码。点击任意格子可重播该格。"
      },
      ja: {
        mood: "グレーのモーション基本6マスカード：スキャンバー、ピルインジケーター、スロット、掃き出し、傾くカプセル、集まる列",
        sigTitle: "グレーモーション基本 · 6マスループ",
        sigNote: "ページ4のライブカード観察：純CSSで再現、タイミングは目測の推定で作者のコードではない。マスをクリックすると再生し直す。"
      }
    },
    "yu1dot-motions-76": {
      zh: {
        mood: "灰色 UI 基础控件四格卡：关注切换、排序切换、手风琴展开、播放暂停变形，角落有 yui. 签名与探头小猫",
        sigTitle: "灰色 UI 基础 · 四格循环",
        sigNote: "第 4 页实时卡片观察：纯 CSS 重建，时间均为目测估计，非作者原代码。点击任一格子可重播。"
      },
      ja: {
        mood: "グレーのUI基本パーツ4マスカード：フォロートグル、ソート、アコーディオン、再生/停止モーフ、yui.サインと覗く猫つき",
        sigTitle: "グレーUI基本 · 4マスループ",
        sigNote: "ページ4のライブカード観察：純CSSで再現、タイミングは目測の推定で作者のコードではない。各セルをクリックで再生。"
      }
    },
    "yu1dot-motions-60": {
      zh: {
        mood: "灰色日常小物件六格卡：拉链、折叠条、蛋糕切片、胶囊里的圆点、纸巾盒、台阶小球",
        sigTitle: "灰色日常小物件 · 六格循环",
        sigNote: "第 4 页实时卡片观察：纯 CSS 重建，时间均为目测估计，非作者原代码。点击任意格子即可重播。"
      },
      ja: {
        mood: "グレーの日常小物6マスカード：チャック、折りたたみ、ケーキ、ドット、ティッシュ、階段",
        sigTitle: "グレー日常小物 · 6マスループ",
        sigNote: "ページ4のライブカード観察：純CSSで再現、タイミングは目測の推定で作者のコードではない。クリックで再生。"
      }
    },
    "yu1dot-motions-59": {
      zh: {
        mood: "灰色物件动效六格卡：牛奶倒入杯中、方块翻转互换、纸牌扇形展开、纸张对折、插头充电、话筒声波",
        sigTitle: "灰色物件 · 六格循环",
        sigNote: "第 4 页实时卡片观察：纯 CSS 重建，时间均为目测估计，非作者原代码。点击任意格子即可重播。"
      },
      ja: {
        mood: "グレーのモノ6マスカード：ミルクを注ぐ、ブロック反転、カード扇形、紙折り、充電、マイク音波",
        sigTitle: "グレー物体 · 6マスループ",
        sigNote: "ページ4のライブカード観察：純CSSで再現、タイミングは目測の推定で作者のコードではない。クリックで1マス再生。"
      }
    },
    "yu1dot-motions-58": {
      zh: {
        mood: "灰色日常瞬间六格卡：窗帘后的猫、沸腾的锅盖、水龙头、撕贴纸、手电筒光束、拉门后的睡猫",
        sigTitle: "灰色日常瞬间 · 六格循环",
        sigNote: "第 4 页实时卡片观察：纯 CSS 重建，时间均为目测估计，非作者原代码。点击任意格子可重播。"
      },
      ja: {
        mood: "グレーの日常の瞬間6マスカード：カーテンの後ろの猫、沸騰する鍋のふた、蛇口、シール剥がし、懐中電灯の光、引き戸の後ろの眠る猫",
        sigTitle: "グレーの日常の瞬間 · 6マスループ",
        sigNote: "ページ4のライブカード観察：純CSSで再現、タイミングは目測の推定で作者のコードではない。マスをクリックすると再生し直します。"
      }
    },
    "yu1dot-motions-57": {
      zh: {
        mood: "灰色物体动效六格卡：书页翻动、盒盖滑开、光标汇聚、双圆公转、横条入环、方块拼合",
        sigTitle: "灰色物体动效 · 六格循环",
        sigNote: "第 4 页实时卡片观察：纯 CSS 重建，时间均为目测估计，非作者原代码。点击任意格子即可重播。"
      },
      ja: {
        mood: "グレーの物体モーション6マスカード：本のページめくり、箱の蓋、カーソル集合、2円の公転、バーとリング、ブロックのスナップ",
        sigTitle: "グレー物体モーション · 6マスループ",
        sigNote: "ページ4のライブカード観察：純CSSで再現、タイミングは目測の推定で作者のコードではない。マスをクリックすると再生し直す。"
      }
    },
    "yu1dot-motions-55": {
      zh: {
        mood: "灰色图标变形六格卡：干杯、下载、画中画、放大缩小、关闭、拼图",
        sigTitle: "灰色图标变形 · 六格循环",
        sigNote: "第 4 页实时卡片观察：纯 CSS 重建，时间均为目测估计，非作者原代码。点击任意格子可重播该格。"
      },
      ja: {
        mood: "グレーのアイコンモーフ6マスカード：乾杯、ダウンロード、ピクチャーインピクチャー、拡大縮小、閉じる、パズル",
        sigTitle: "グレーアイコンモーフ · 6マスループ",
        sigNote: "ページ4のライブカード観察：純CSSで再現、タイミングは目測の推定で作者のコードではない。マスをクリックすると再生し直す。"
      }
    },
    "yu1dot-motions-53": {
      zh: {
        mood: "模拟 UI 交互六格卡：工具栏展开、方向键依次点亮、分享按钮滑动、悬停箭头、旋转刷新、小键盘点亮",
        sigTitle: "模拟 UI 交互 · 六格循环",
        sigNote: "第 4 页实时卡片观察：纯 CSS 重建，时间均为目测估计，非作者原代码。点击任意格子即可重播。"
      },
      ja: {
        mood: "疑似UIインタラクション6マスカード：ツールバー展開、十字キー順次点灯、シェアボタン滑走、ホバー矢印、リロード回転、テンキー点灯",
        sigTitle: "疑似UIインタラクション · 6マスループ",
        sigNote: "ページ4のライブカード観察：純CSSで再現、タイミングは目測の推定で作者のコードではない。セルをクリックすると再生。"
      }
    },
    "yu1dot-motions-56": {
      zh: {
        mood: "灰色动效六格卡：应用启动、布局切换、百叶窗、卡片扇形展开、胶囊弹跳、焦点框扫过 A、B、C",
        sigTitle: "灰色动效 · 六格循环",
        sigNote: "第 4 页实时卡片观察：纯 CSS 重建，时间均为目测估计，非作者原代码。点击可重播单个格子。注意：布局切换格的内部细节未被观察到，仅以空白卡片的形态变化示意。"
      },
      ja: {
        mood: "グレーのモーション6マスカード：アプリ起動、レイアウト切替、ブラインド、カード扇形展開、カプセル跳ね、フォーカス枠がA・B・Cを巡る",
        sigTitle: "グレーモーション · 6マスループ",
        sigNote: "ページ4のライブカード観察：純CSSで再現、タイミングは目測の推定で作者のコードではない。クリックで1マスだけ再生し直せる。注意：レイアウト切替マスの内部は観察できなかったため、白いカードの形の変化だけで示している。"
      }
    },
    "yu1dot-motions-28": {
      zh: {
        mood: "灰色手绘小猫五格卡：蹦跳、瘫软、星星眼、×眼、爪印",
        sigTitle: "灰色手绘小猫 · 五格循环",
        sigNote: "第 4 页实时卡片观察：纯 CSS 重建，时间均为目测估计，非作者原代码；点击任意格子即可重播。"
      },
      ja: {
        mood: "グレーの手描き猫5マスカード：跳ねる、だらん、星目、バツ目、足跡",
        sigTitle: "グレーの手描き猫 · 5マスループ",
        sigNote: "ページ4のライブカード観察：純CSSで再現、タイミングは目測の推定で作者のコードではない。クリックでそのマスを再生。"
      }
    },
    "returnsgd-liquid-fusion": {
      zh: {
        mood: "SVG 粘连滤镜桥梁、主胶囊与状态球分离及弹簧进度",
        sigTitle: "招牌展示：Liquid Fusion — 液态融合",
        sigNote: "主胶囊与次级状态球，从一个整体变成两个关联对象。先拉出细桥，再分离。"
      },
      ja: {
        mood: "Goo フィルターの橋渡し、カプセルと状態球の分離、バネ進捗",
        sigTitle: "代表作：Liquid Fusion — リキッド融合",
        sigNote: "メインカプセルと状態球が細い橋を引いて分離・結合する流体インタラクション。"
      },
      en: {
        mood: "goo filter bridge, capsule and state ball, spring progress",
        sigTitle: "Signature: Liquid Fusion",
        sigNote: "A primary capsule and state ball separate from one whole into two linked objects via a goo bridge."
      }
    },
    "returnsgd-rubber-slider": {
      zh: {
        mood: "速度驱动气泡倾斜、越界橡皮筋拉伸，数值始终钳位",
        sigTitle: "招牌展示：Rubber Slider — 橡皮筋滑块",
        sigNote: "速度决定气泡倾斜，越界距离决定拉伸，数据始终留在有效区间。"
      },
      ja: {
        mood: "速度に応じた傾き、境界外の伸縮、値は常にクランプ保持",
        sigTitle: "代表作：Rubber Slider — ラバースライダー",
        sigNote: "ドラッグ速度でバブルが傾き、端を超えるとゴムのように伸びつつ値は安全範囲に留まります。"
      },
      en: {
        mood: "velocity tilts the bubble, overflow stretches, value stays clamped",
        sigTitle: "Signature: Rubber Slider",
        sigNote: "Drag velocity tilts the bubble while boundary overflow stretches the track with values clamped."
      }
    },
    "returnsgd-magnetic-button": {
      zh: {
        mood: "近距引力场驱动按钮与文字视差位移，点击位置始终可预期",
        sigTitle: "招牌展示：Magnetic Button — 磁吸视差按钮",
        sigNote: "引力只发生在附近，按钮与文字分层移动，点击位置仍然可预期。"
      },
      ja: {
        mood: "近傍限定の引力、ボタンと文字の視差移動、予測可能なクリック領域",
        sigTitle: "代表作：Magnetic Button — 磁気パララックスボタン",
        sigNote: "引力圏内のみでボタン本体とラベルが視差追従し、クリック位置の予測性を損ないません。"
      },
      en: {
        mood: "gravity only nearby, button and text move in parallax",
        sigTitle: "Signature: Magnetic Button",
        sigNote: "Nearby attraction shifts the button and label in parallax while keeping the hit target predictable."
      }
    },
    "returnsgd-gaussian-dock": {
      zh: {
        mood: "高斯衰减放大曲线，相邻图标协同形成连续波形",
        sigTitle: "招牌展示：Gaussian Dock — 高斯 Dock",
        sigNote: "邻近图标一起参与变化，整条工具栏形成一条连续的放大曲线。"
      },
      ja: {
        mood: "ガウス減衰カーブで隣接アイコンが連動する連続拡大ドック",
        sigTitle: "代表作：Gaussian Dock — ガウシアン Dock",
        sigNote: "隣り合うアイコンがひとつの波を共有し、滑らかな拡大カーブを描きます。"
      },
      en: {
        mood: "gaussian falloff, neighbours share one wave",
        sigTitle: "Signature: Gaussian Dock",
        sigNote: "Neighbouring icons share one continuous Gaussian magnification wave across the toolbar."
      }
    },
    "returnsgd-slide-archive": {
      zh: {
        mood: "拖动即预览、越过 40% 阈值松手提交归档、撤回即恢复行高",
        sigTitle: "招牌展示：Slide to Archive — 滑动张力锁定与折叠",
        sigNote: "拖动是预览，释放才提交；归档之后，下一行接续原来的空间。"
      },
      ja: {
        mood: "ドラッグでプレビュー、閾値越えで確定し行を折り畳み、Undo で復元",
        sigTitle: "代表作：Slide to Archive — スライドアーカイブ",
        sigNote: "ドラッグ中はプレビュー、離すと確定。アーカイブ後は次の行が元の空間を引き継ぎます。"
      },
      en: {
        mood: "drag is preview, release commits, undo restores",
        sigTitle: "Signature: Slide to Archive",
        sigNote: "Dragging previews tension, release commits past the 40% threshold, and undo restores collapsed rows."
      }
    },
    "returnsgd-titanium-card": {
      zh: {
        mood: "单一指针坐标驱动黑钛卡面 3D 倾角、镜面高光与景深层次",
        sigTitle: "招牌展示：Titanium Card — 黑钛 3D 反光卡片",
        sigNote: "同一指针坐标，驱动卡面倾角、镜面高光与内部的深度层次。"
      },
      ja: {
        mood: "単一ポインタ座標が傾き・光沢・内部の奥行きを同時に駆動",
        sigTitle: "代表作：Titanium Card — チタニウム 3D カード",
        sigNote: "ひとつのポインタ座標からカード傾き・反射グレア・内部レイヤーの奥行きを算出します。"
      },
      en: {
        mood: "one pointer drives tilt, glare, and depth",
        sigTitle: "Signature: Titanium Card",
        sigNote: "A single pointer coordinate drives card tilt, specular glare cap, and layered internal depth."
      }
    },
    "panache-iris": {
      zh: {
        mood: "紫藤花种子色、暖白纸面与新艺术金波浪分隔线",
        sigTitle: "招牌展示：Panache Iris — 鸢尾",
        sigNote: "紫藤色调手写工坊：象牙白纸面、一道金波浪分隔线，种子色克制地只落在小元素上。"
      },
      ja: {
        mood: "藤色シード、象牙色の紙面、アール・ヌーヴォーの波罫線",
        sigTitle: "代表作：Panache Iris — 菖蒲",
        sigNote: "藤色の手書き工房。象牙紙と金色の波罫線を備え、シード色は見出しや花など小要素に留めます。"
      },
      en: {
        mood: "Art Nouveau workbench in wisteria, ivory paper, gold wave divider",
        sigTitle: "Signature: Panache Iris",
        sigNote: "Art Nouveau workbench in wisteria: ivory paper, one wave divider, seed on small elements only."
      }
    },
    "panache-celadon": {
      zh: {
        mood: "深青瓷种子色配暖白纸面，安静沉稳的手写工坊",
        sigTitle: "招牌展示：Panache Celadon — 青瓷",
        sigNote: "同款象牙纸面换上深青瓷种子色：色板只改变整体温度，纸面与结构纹丝不动。"
      },
      ja: {
        mood: "深い青磁色シードと暖かな紙面、静穏な手書き工房",
        sigTitle: "代表作：Panache Celadon — 青磁",
        sigNote: "同じ象牙紙に青磁シードを適用。配置は動かさず、色相だけで紙面の温度を切り替えます。"
      },
      en: {
        mood: "deep green celadon seed, warm paper, quiet workbench",
        sigTitle: "Signature: Panache Celadon",
        sigNote: "Deep green seed on the same ivory paper: the palette changes the temperature, nothing else moves."
      }
    },
    "panache-coral-rose": {
      zh: {
        mood: "烟粉玫瑰种子色配暖白纸面，柔和温润的珊瑚工坊",
        sigTitle: "招牌展示：Panache Coral Rose — 珊瑚玫瑰",
        sigNote: "同款象牙纸面换上干玫瑰种子色：温润柔和，依然只有一道波浪与一朵五瓣花。"
      },
      ja: {
        mood: "くすみローズのシードと暖かな紙面、柔らかな珊瑚工房",
        sigTitle: "代表作：Panache Coral Rose — 珊瑚薔薇",
        sigNote: "同じ象牙紙にコーラルローズを適用。波罫線ひとつと花ひとつだけの節度を保ちます。"
      },
      en: {
        mood: "dusty rose seed, warm paper, soft coral workbench",
        sigTitle: "Signature: Panache Coral Rose",
        sigNote: "Dusty rose seed on the same ivory paper: warm and soft, still one wave and one blossom."
      }
    },
    "panache-paper-ink": {
      zh: {
        mood: "横线、方格与点阵纸模板，带微抖与浓淡变化的墨迹系统",
        sigTitle: "招牌展示：Panache Paper and Ink — 纸与墨",
        sigNote: "四种纸模板、四组墨参数与三模板同句对照：纸定节奏，墨跟纸走。"
      },
      ja: {
        mood: "罫線・方眼・ドット紙テンプレートと揺らぎのあるインク表現",
        sigTitle: "代表作：Panache Paper and Ink — 紙と墨",
        sigNote: "4種の用紙と4つのインク数値、3種の並置見本。紙がリズムを決め、墨がそれに従います。"
      },
      en: {
        mood: "ruled, grid or dot paper, ink with wobble and depth",
        sigTitle: "Signature: Panache Paper and Ink",
        sigNote: "Four paper templates, four ink parameters, and a three-paper specimen row: paper sets the rhythm."
      }
    },
    "jonychen-grass-welcome": {
      zh: {
        mood: "手绘草地，Welcome 由浅色稀疏草叶露出，安静的 onboarding 卡片",
        sigTitle: "招牌展示：grass Welcome onboarding — 草地 Welcome",
        sigNote: "JonyChen95 开口兔 onboarding 的原创重建：Welcome 不是贴字，是浅色稀疏草叶露出的字形；划过草地，草沿光标方向倒伏回弹。打开自动拨一遍，点草地重播。"
      },
      ja: {
        mood: "手描きの草原、淡くまばらな草の葉で浮かぶ Welcome、静かなオンボーディングカード",
        sigTitle: "代表作：grass Welcome onboarding — 草原ウェルカム",
        sigNote: "JonyChen95 のオンボーディングの再構築：Welcome は貼り文字ではなく、淡くまばらな草の葉で浮かぶ字形。草原をなでると葉が倒れて跳ね返ります。"
      },
      en: {
        mood: "hand-drawn grass field, Welcome revealed by pale sparse blades, quiet onboarding card",
        sigTitle: "Signature: grass Welcome onboarding",
        sigNote: "An original rebuild of JonyChen95's onboarding: Welcome is not printed text but pale sparse blades; brush the field and the grass bends and springs back."
      }
    },
    "mindful-214-autumn-rust": {
      zh: { mood: "锈叶、雨与阴天，暖锈色对撞雾蓝灰" },
      ja: { mood: "錆びた葉、雨と曇り空、暖かい錆色と霧の青灰" }
    }
  };

  function getLang() {
    try {
      const q = new URLSearchParams(window.location.search).get("lang");
      if (q && SUPPORTED.includes(q)) return q;
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED.includes(saved)) return saved;
    } catch (_) {}
    return "zh";
  }

  let currentLang = getLang();

  function cacheOrig(el, isHtml) {
    if (!el) return "";
    if (isHtml) {
      if (typeof el.dataset.dvOrigHtml === "undefined") {
        el.dataset.dvOrigHtml = el.innerHTML;
      }
      return el.dataset.dvOrigHtml;
    }
    if (typeof el.dataset.dvOrig === "undefined") {
      el.dataset.dvOrig = el.textContent;
    }
    return el.dataset.dvOrig;
  }

  function applyLang(lang) {
    if (!SUPPORTED.includes(lang)) return;
    currentLang = lang;
    const t = UI[lang];
    const body = document.body;
    const d = body ? body.dataset : {};
    const slug = d.slug || "";
    const name = d.name || document.title;

    document.documentElement.lang = t.htmlLang;
    document.title = name + t.titleSuffix;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (_) {}

    const langBox = document.getElementById("dvLang");
    const langIdx = SUPPORTED.indexOf(lang);
    if (langBox && langIdx >= 0) langBox.style.setProperty("--lang-idx", String(langIdx));
    document.querySelectorAll("#dvLang [data-lang]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-lang") === lang));
    });

    const gal = document.querySelector(".dv-gallery-link");
    if (gal) {
      cacheOrig(gal, false);
      gal.textContent = t.gallery;
    }

    const topBtn = document.getElementById("copyBtnTop");
    if (topBtn && !topBtn.dataset.copied) {
      cacheOrig(topBtn, false);
      topBtn.textContent = t.copyTop;
    }
    const copyBtn = document.getElementById("copyBtn");
    if (copyBtn && !copyBtn.dataset.copied) {
      cacheOrig(copyBtn, false);
      copyBtn.textContent = t.copyBottom;
    }

    // Hero mood + signature title & note
    const meta = DEMO_META[slug];
    const heroP = document.querySelector(".hero > p");
    if (heroP) {
      const orig = cacheOrig(heroP, false);
      heroP.textContent = (meta && meta[lang] && meta[lang].mood) ? meta[lang].mood : orig;
    }

    const sigHero = document.querySelector(".sig-hero");
    if (sigHero) {
      const sigH2 = sigHero.querySelector(":scope > h2");
      if (sigH2) {
        const orig = cacheOrig(sigH2, false);
        sigH2.textContent = (meta && meta[lang] && meta[lang].sigTitle) ? meta[lang].sigTitle : orig;
      }
      const sigP = sigHero.querySelector(":scope > p");
      if (sigP) {
        const orig = cacheOrig(sigP, false);
        sigP.textContent = (meta && meta[lang] && meta[lang].sigNote) ? meta[lang].sigNote : orig;
      }
    }

    // Motion grid labels (.mo-label) and .mo-stage-meta
    document.querySelectorAll(".mo-label").forEach((lbl) => {
      const orig = cacheOrig(lbl, false).trim();
      const entry = MO_LABELS[orig];
      if (!entry) return;
      lbl.textContent = lang === "ja" ? orig : (entry[lang] || orig);
    });
    document.querySelectorAll(".mo-stage-meta > span").forEach((sp) => {
      const orig = cacheOrig(sp, false);
      if (orig.startsWith("Clocks:")) {
        sp.textContent = t.clocksPrefix + orig.slice("Clocks:".length).trimStart();
      } else if (orig.startsWith("8.8s story & clocks:")) {
        const rest = orig.slice("8.8s story & clocks:".length).trimStart();
        sp.textContent = lang === "zh" ? `8.8s 故事与独立时钟：${rest}` : lang === "ja" ? `8.8s 物語＆時計: ${rest}` : orig;
      } else if (orig.startsWith("101-pt linear() & clocks:")) {
        const rest = orig.slice("101-pt linear() & clocks:".length).trimStart();
        sp.textContent = lang === "zh" ? `101 点 linear() 与独立时钟：${rest}` : lang === "ja" ? `101 点 linear()＆時計: ${rest}` : orig;
      }
    });

    // Shared headings & details summary
    document.querySelectorAll("h2").forEach((h2) => {
      const orig = cacheOrig(h2, false).trim();
      if (orig === "Components in this style") {
        h2.textContent = lang === "en" ? orig : t.componentsHeading;
      } else if (orig.startsWith("Shared chassis, restyled")) {
        h2.textContent = lang === "en" ? orig : t.chassisHeading;
      } else if (orig === "Cards") {
        h2.textContent = lang === "en" ? orig : t.cardsHeading;
      } else if (orig === "Tokens used") {
        h2.textContent = lang === "en" ? orig : t.tokensHeading;
      } else if (orig === "Adjust" && h2.closest(".sig-params")) {
        h2.textContent = lang === "en" ? orig : t.adjustHeading;
      }
    });

    const summary = document.querySelector("details > summary");
    if (summary) {
      const orig = cacheOrig(summary, false);
      summary.textContent = lang === "en" ? orig : t.detailsSummary;
    }

    // Controls block
    const controls = document.querySelector(".controls");
    if (controls) {
      const firstSpan = controls.querySelector(":scope > span:first-child");
      if (firstSpan) {
        Array.from(firstSpan.childNodes).forEach((node) => {
          if (node.nodeType === 3 && node.textContent.trim()) {
            if (typeof firstSpan.dataset.dvOrigNotif === "undefined") {
              firstSpan.dataset.dvOrigNotif = node.textContent;
            }
            node.textContent = lang === "en" ? firstSpan.dataset.dvOrigNotif : t.notifications;
          }
        });
      }
      const inputLbl = controls.querySelector('label[for="demo-input"]');
      if (inputLbl) {
        const orig = cacheOrig(inputLbl, false);
        inputLbl.textContent = lang === "en" ? orig : t.textInputLabel;
      }
      const inputEl = document.getElementById("demo-input");
      if (inputEl) {
        if (typeof inputEl.dataset.dvOrigPh === "undefined") {
          inputEl.dataset.dvOrigPh = inputEl.getAttribute("placeholder") || "";
        }
        inputEl.setAttribute("placeholder", lang === "en" ? inputEl.dataset.dvOrigPh : t.textInputPlaceholder);
      }
      controls.querySelectorAll(".pills .pill").forEach((pill) => {
        const orig = cacheOrig(pill, false).trim();
        pill.textContent = (lang !== "en" && t.pills && t.pills[orig]) ? t.pills[orig] : orig;
      });
    }

    // 3 comparison cards
    const cards = document.querySelectorAll(".cards .card");
    if (cards.length >= 3) {
      const specs = [
        [t.card1Title, t.card1Body],
        [t.card2Title, t.card2Body],
        [t.card3Title, t.card3Body]
      ];
      cards.forEach((card, idx) => {
        if (!specs[idx]) return;
        const h3 = card.querySelector("h3");
        const p = card.querySelector("p");
        if (h3) {
          const orig = cacheOrig(h3, false);
          h3.textContent = lang === "en" ? orig : specs[idx][0](d);
        }
        if (p) {
          const orig = cacheOrig(p, false);
          p.textContent = lang === "en" ? orig : specs[idx][1](d);
        }
      });
    }

    // Tokens note
    const tokensP = document.querySelector(".tokens > p");
    if (tokensP) {
      const orig = cacheOrig(tokensP, true);
      tokensP.innerHTML = lang === "en" ? orig : t.tokensNote(slug);
    }

    // .sig-params adjust block
    const PARAM_LABELS = {
      "Speed": { zh: "速度", ja: "再生速度" },
      "Duration": { zh: "时长", ja: "時間" },
      "Logo duration": { zh: "标志时长", ja: "ロゴ時間" },
      "Download Ring speed": { zh: "下载环速度", ja: "DLリング速度" },
      "Breath Orb duration": { zh: "呼吸球周期", ja: "呼吸オーブ周期" },
      "Breath Orb size": { zh: "呼吸球尺寸", ja: "呼吸オーブサイズ" },
      "Hue Orbit hue": { zh: "色相环色相", ja: "色相オービット色相" },
      "Hue Orbit size": { zh: "色相环尺寸", ja: "色相オービットサイズ" },
      "Fish speed": { zh: "小鱼速度", ja: "魚速度" },
      "Shrimp speed": { zh: "小虾速度", ja: "エビ速度" },
      "Gag speed": { zh: "滑稽动作速度", ja: "ギャグ速度" },
      "Rhythm speed": { zh: "节拍速度", ja: "リズム速度" },
      "Jellyfish speed": { zh: "水母速度", ja: "クラゲ速度" }
    };
    document.querySelectorAll(".sig-params").forEach((sp) => {
      const resetBtn = sp.querySelector("[data-reset]");
      if (resetBtn) {
        const orig = cacheOrig(resetBtn, false);
        resetBtn.textContent = lang === "en" ? orig : t.reset;
      }
      sp.querySelectorAll("label").forEach((lbl) => {
        const firstText = lbl.firstChild;
        if (firstText && firstText.nodeType === 3) {
          if (typeof lbl.dataset.dvOrigLbl === "undefined") {
            lbl.dataset.dvOrigLbl = firstText.textContent;
          }
          const origTxt = lbl.dataset.dvOrigLbl.trim();
          const mapped = PARAM_LABELS[origTxt] && PARAM_LABELS[origTxt][lang];
          firstText.textContent = lang === "en" ? lbl.dataset.dvOrigLbl : (mapped ? mapped + " " : lbl.dataset.dvOrigLbl);
        }
      });
    });

    // Component-level inline i18n attributes (data-i18n-zh / data-i18n-ja / data-i18n-en)
    document.querySelectorAll("[data-i18n-zh], [data-i18n-ja], [data-i18n-en]").forEach((el) => {
      const orig = cacheOrig(el, false);
      const val = el.getAttribute("data-i18n-" + lang);
      el.textContent = val != null ? val : orig;
    });

    // Footer paragraphs
    document.querySelectorAll("footer > p").forEach((fp) => {
      const origHtml = cacheOrig(fp, true);
      if (origHtml.includes("What is the style's own:")) {
        fp.innerHTML = lang === "en" ? origHtml : t.footerOwn;
      } else if (origHtml.includes("Demo generated by")) {
        fp.innerHTML = lang === "en" ? origHtml : t.footerGen;
      } else if (origHtml.includes("Back to the gallery")) {
        const backA = fp.querySelector('a[href="../index.html"]');
        if (backA) {
          const origA = cacheOrig(backA, false);
          backA.textContent = lang === "en" ? origA : t.backLink;
        }
      } else if (origHtml.startsWith("Source:")) {
        const firstText = fp.firstChild;
        if (firstText && firstText.nodeType === 3) {
          if (typeof fp.dataset.dvOrigPrefix === "undefined") {
            fp.dataset.dvOrigPrefix = "Source: ";
          }
          const rest = firstText.textContent.replace(/^(Source:|来源：|出典：)\s*/, "");
          firstText.textContent = (lang === "en" ? fp.dataset.dvOrigPrefix : t.sourcePrefix) + rest;
        }
      }
    });
  }

  window.__dvCopyText = function (kind) {
    const t = UI[currentLang] || UI.zh;
    if (kind === "copied") return t.copied;
    if (kind === "top") return t.copyTop;
    return t.copyBottom;
  };

  document.querySelectorAll("#dvLang [data-lang]").forEach((btn) => {
    btn.addEventListener("click", () => applyLang(btn.getAttribute("data-lang")));
  });

  applyLang(currentLang);
})();
