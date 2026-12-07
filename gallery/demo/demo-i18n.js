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
    "明日は": { zh: "明天呢", en: "Tomorrow" }
  };

  const DEMO_META = {
    "tamaken-01-blue-pink-navy": {
      zh: { mood: "静谧蓝底点缀樱粉高光" },
      ja: { mood: "静かな青にピンクのハイライトを添えた配色" }
    },
    "tamaken-02-sunset-navy": {
      zh: { mood: "近黑深海军蓝之上的暖日落渐变" },
      ja: { mood: "濃紺ベースに広がる暖かな夕焼けグラデーション" }
    },
    "tamaken-03-teal-pink": {
      zh: { mood: "清透青绿搭配柔粉高光" },
      ja: { mood: "爽やかなティールにピンクの差し色" }
    },
    "tamaken-04-cyan-yellow": {
      zh: { mood: "明快青色搭配晴朗明黄高光" },
      ja: { mood: "鮮やかなシアンに陽気なイエロー" }
    },
    "tamaken-05-deep-green-pink": {
      zh: { mood: "深邃森林绿配奶油与粉红点缀" },
      ja: { mood: "深緑にクリームとピンクのアクセント" }
    },
    "tamaken-06-deep-purple-pink": {
      zh: { mood: "深紫色基底配奶油与粉红高光" },
      ja: { mood: "ディープパープルにクリームとピンク" }
    },
    "flexoki-paper": {
      zh: { mood: "暖纸质感、克制沉静、拒绝 AI 蓝紫渐变" },
      ja: { mood: "温かみのある紙面、静謐で AI 紫グラデ不使用" }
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
