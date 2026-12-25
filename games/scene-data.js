/* 客語互動場景：三個小遊戲的詞語、拼音、示範音和場景圖，從 demo_v2/classroom-stage-1 抽出 */
const SCENE_DATA=[
 {
  "les": "1年上 第6課",
  "title": "囥人尋",
  "words": [
   {
    "k": "喊",
    "p": "hemˊ",
    "c": "叫",
    "u": "16753_6a3c2afbd46f83316c5a93785933221b"
   },
   {
    "k": "搞",
    "p": "gauˋ",
    "c": "玩耍",
    "u": "16325_82f9b7120cc7233d31227f8eefa53f54"
   },
   {
    "k": "囥人尋",
    "p": "kon nginˇ qimˇ",
    "c": "捉迷藏",
    "u": "16354_52c0476ab16f64e2db7fdd356768b50b"
   },
   {
    "k": "這位",
    "p": "iaˋ vi",
    "c": "這裡",
    "u": "16421_d5890f36e465b8aae7ffe774a5fe380b"
   },
   {
    "k": "恬恬",
    "p": "diamˊ diamˊ",
    "c": "安靜、不出聲",
    "u": "16704_c2d2197a578f1ac1cda31adac10f9e88"
   },
   {
    "k": "跈",
    "p": "tenˇ",
    "c": "跟隨",
    "u": "16387_7c587d135442c89d128788d106ddf2e9"
   },
   {
    "k": "仰會",
    "p": "ngiongˋ voi",
    "c": "怎麼會",
    "u": "16730_6394d18d705f19864452eedc65e8d028"
   }
  ],
  "svg": "<image href=\"assets/scene/a44a523a76a0.webp\" x=\"0\" y=\"0\" width=\"800\" height=\"460\" preserveAspectRatio=\"xMidYMid slice\"/><rect width=\"800\" height=\"460\" fill=\"#3A2A18\" opacity=\"0\"/><g id=\"sn-lamps\"></g><g class=\"spot\" data-spot=\"0\" tabindex=\"0\" role=\"button\" aria-label=\"大樹\"><ellipse class=\"glow\" cx=\"134\" cy=\"398\" rx=\"92\" ry=\"22\" fill=\"#FDFBF5\"/><image href=\"assets/scene/f602d21c0f7f.webp\" x=\"16\" y=\"176\" width=\"236\" height=\"236\" preserveAspectRatio=\"xMidYMax meet\"/><g class=\"tag\"><rect x=\"101\" y=\"414\" width=\"66\" height=\"22\" rx=\"11\" fill=\"#20242B\" opacity=\".78\"/><text x=\"134\" y=\"429\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#FDFBF5\">大樹</text></g><rect class=\"hit\" x=\"22\" y=\"176\" width=\"224\" height=\"260\"/></g><g class=\"spot\" data-spot=\"1\" tabindex=\"0\" role=\"button\" aria-label=\"柴堆\"><ellipse class=\"glow\" cx=\"316\" cy=\"398\" rx=\"74\" ry=\"19\" fill=\"#FDFBF5\"/><image href=\"assets/scene/efae2efd7b2d.webp\" x=\"248\" y=\"291\" width=\"136\" height=\"136\" preserveAspectRatio=\"xMidYMax meet\"/><g class=\"tag\"><rect x=\"283\" y=\"414\" width=\"66\" height=\"22\" rx=\"11\" fill=\"#20242B\" opacity=\".78\"/><text x=\"316\" y=\"429\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#FDFBF5\">柴堆</text></g><rect class=\"hit\" x=\"246\" y=\"302\" width=\"140\" height=\"134\"/></g><g class=\"spot\" data-spot=\"2\" tabindex=\"0\" role=\"button\" aria-label=\"水缸\"><ellipse class=\"glow\" cx=\"496\" cy=\"398\" rx=\"54\" ry=\"16\" fill=\"#FDFBF5\"/><image href=\"assets/scene/9e602a3cac42.webp\" x=\"453\" y=\"325\" width=\"86\" height=\"83\" preserveAspectRatio=\"xMidYMax meet\"/><g class=\"tag\"><rect x=\"463\" y=\"414\" width=\"66\" height=\"22\" rx=\"11\" fill=\"#20242B\" opacity=\".78\"/><text x=\"496\" y=\"429\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#FDFBF5\">水缸</text></g><rect class=\"hit\" x=\"444\" y=\"322\" width=\"104\" height=\"114\"/></g><g class=\"spot\" data-spot=\"3\" tabindex=\"0\" role=\"button\" aria-label=\"稻草堆\"><ellipse class=\"glow\" cx=\"642\" cy=\"398\" rx=\"90\" ry=\"21\" fill=\"#FDFBF5\"/><image href=\"assets/scene/b99d7e3f6c63.webp\" x=\"553\" y=\"248\" width=\"178\" height=\"176\" preserveAspectRatio=\"xMidYMax meet\"/><g class=\"tag\"><rect x=\"609\" y=\"414\" width=\"66\" height=\"22\" rx=\"11\" fill=\"#20242B\" opacity=\".78\"/><text x=\"642\" y=\"429\" text-anchor=\"middle\" font-size=\"13\" font-weight=\"700\" fill=\"#FDFBF5\">稻草堆</text></g><rect class=\"hit\" x=\"554\" y=\"258\" width=\"176\" height=\"178\"/></g><path id=\"sn-trail\" d=\"\" fill=\"none\" stroke=\"#FDFBF5\" stroke-width=\"3\"stroke-dasharray=\"7 9\" stroke-linecap=\"round\" opacity=\"0\"/><g id=\"sn-me\" opacity=\"0\"><ellipse cx=\"0\" cy=\"424\" rx=\"30\" ry=\"8\" fill=\"#20242B\" opacity=\".18\"/><image href=\"assets/scene/85dbf230c1f7.webp\" x=\"-42\" y=\"306\" width=\"85\" height=\"118\" preserveAspectRatio=\"xMidYMax meet\"/></g><g id=\"sn-seeker\" transform=\"translate(752,0)\"><ellipse cx=\"0\" cy=\"426\" rx=\"30\" ry=\"8\" fill=\"#20242B\" opacity=\".18\"/><image id=\"sn-seekerImg\" href=\"assets/scene/8077ce9a4d1f.webp\" x=\"-45\" y=\"306\" width=\"91\" height=\"120\" preserveAspectRatio=\"xMidYMax meet\"/><g id=\"sn-callHint\" opacity=\"0\"><circle cx=\"0\" cy=\"280\" r=\"18\" fill=\"#FDFBF5\" stroke=\"#C0392B\" stroke-width=\"3\"/><text x=\"0\" y=\"287\" text-anchor=\"middle\" font-size=\"19\" font-weight=\"900\" fill=\"#C0392B\">!</text></g><rect x=\"-46\" y=\"260\" width=\"92\" height=\"170\" fill=\"transparent\"/></g><g id=\"sn-hen\" opacity=\"0\"><ellipse cx=\"0\" cy=\"0\" rx=\"14\" ry=\"4\" fill=\"#20242B\" opacity=\".16\"/><image href=\"assets/scene/9b3d0a79bd11.webp\" x=\"-19\" y=\"-36\" width=\"38\" height=\"36\" preserveAspectRatio=\"xMidYMax meet\"/><rect x=\"-26\" y=\"-42\" width=\"52\" height=\"48\" fill=\"transparent\"/></g>"
 },
 {
  "les": "1年下 第1課",
  "title": "果子攤",
  "words": [
   {
    "k": "果子",
    "p": "goˋ ziiˋ",
    "c": "水果",
    "u": "19742_fc50bbe0c90b2dccc7b4dd72ca3ec50f"
   },
   {
    "k": "頭家",
    "p": "teuˇ gaˊ",
    "c": "老闆",
    "u": "20114_bce4d992ca34cb57d5f585a6308f3b34"
   },
   {
    "k": "弓蕉",
    "p": "giungˊ zeuˊ",
    "c": "香蕉",
    "u": "19773_d95c2b6d4e94d9294dca3278c7a104be"
   },
   {
    "k": "葡萄",
    "p": "puˇ toˇ",
    "c": "葡萄",
    "u": "19805_cb415ae104cdd56c9f2243be12728604"
   },
   {
    "k": "西瓜",
    "p": "xiˊ guaˊ",
    "c": "西瓜",
    "u": "19834_e68dc03789a91a3f6e9c22e975677de2"
   },
   {
    "k": "黃梨",
    "p": "vongˇ liˇ",
    "c": "鳳梨",
    "u": "20177_755d3bd8df12a4cc50c52521051161eb"
   },
   {
    "k": "味緒",
    "p": "mi xi",
    "c": "味道",
    "u": "19715_4ce8a5a551a496177a99ab8ac2e35368"
   },
   {
    "k": "有兜仔",
    "p": "iuˊ deuˊ eˋ",
    "c": "有些",
    "u": "20147_6cda01362690b0ffd1f4cf530eb6b328"
   }
  ],
  "svg": "<image href=\"assets/scene/6e9fc36bab63.webp\" x=\"0\" y=\"0\" width=\"800\" height=\"460\" preserveAspectRatio=\"xMidYMid slice\"/><g id=\"sn-signBoard\"><image href=\"assets/scene/c351af8bcd4f.webp\" x=\"196\" y=\"60\" width=\"408\" height=\"134\" preserveAspectRatio=\"xMidYMid meet\"/><text x=\"400\" y=\"140\" text-anchor=\"middle\" font-size=\"34\" font-weight=\"900\" fill=\"#5A3A1E\" letter-spacing=\"7\">果子攤</text></g><g id=\"sn-lamps\"></g><image href=\"assets/scene/bd938c0b19ae.webp\" x=\"48\" y=\"278\" width=\"704\" height=\"82\" preserveAspectRatio=\"none\"/><g id=\"sn-boss\"><ellipse cx=\"662\" cy=\"292\" rx=\"34\" ry=\"8\" fill=\"#20242B\" opacity=\".14\"/><image href=\"assets/scene/25f54f12cb03.webp\" x=\"604\" y=\"146\" width=\"116\" height=\"150\" preserveAspectRatio=\"xMidYMax meet\"/><g id=\"sn-bossBang\" style=\"display:none\"><circle cx=\"662\" cy=\"120\" r=\"17\" fill=\"#FDFBF5\" stroke=\"#C0392B\" stroke-width=\"3\"/><text x=\"662\" y=\"127\" text-anchor=\"middle\" font-size=\"19\" font-weight=\"900\" fill=\"#C0392B\">!</text></g><rect x=\"602\" y=\"100\" width=\"120\" height=\"198\" fill=\"transparent\"/></g><g id=\"sn-kid\"><ellipse cx=\"96\" cy=\"422\" rx=\"44\" ry=\"11\" fill=\"#20242B\" opacity=\".16\"/><g id=\"sn-eyeN\" class=\"fade\"><image href=\"assets/scene/26992275393e.webp\" x=\"12\" y=\"212\" width=\"168\" height=\"212\" preserveAspectRatio=\"xMidYMax meet\"/></g><g id=\"sn-eyeSweet\" class=\"fade\" opacity=\"0\"><image href=\"assets/scene/0946d22b2b3b.webp\" x=\"18\" y=\"212\" width=\"156\" height=\"212\" preserveAspectRatio=\"xMidYMax meet\"/></g><g id=\"sn-eyeSour\" class=\"fade\" opacity=\"0\"><image href=\"assets/scene/39b4b985b693.webp\" x=\"18\" y=\"212\" width=\"156\" height=\"212\" preserveAspectRatio=\"xMidYMax meet\"/></g></g><g class=\"fruit\" id=\"sn-f0\" data-k=\"弓蕉\" data-taste=\"甜\" data-hx=\"200\" data-hy=\"262\" transform=\"translate(200,262)\"><rect class=\"hit\" x=\"-56\" y=\"-40\" width=\"112\" height=\"86\"/><g class=\"art\"><ellipse class=\"ring\" cx=\"0\" cy=\"38\" rx=\"60\" ry=\"21\" fill=\"#FDFBF5\"/><image href=\"assets/scene/e4954c751a52.webp\" x=\"-48\" y=\"-32\" width=\"96\" height=\"64\" preserveAspectRatio=\"xMidYMax meet\"/><g class=\"tick\"><circle cx=\"44\" cy=\"-40\" r=\"11\" fill=\"#4A7A5E\"/><path d=\"M39 -40 l4 4 l7 -8\" stroke=\"#FDFBF5\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/></g></g></g><g class=\"fruit\" id=\"sn-f1\" data-k=\"葡萄\" data-taste=\"甜\" data-hx=\"330\" data-hy=\"258\" transform=\"translate(330,258)\"><rect class=\"hit\" x=\"-50\" y=\"-46\" width=\"100\" height=\"94\"/><g class=\"art\"><ellipse class=\"ring\" cx=\"0\" cy=\"53\" rx=\"53\" ry=\"19\" fill=\"#FDFBF5\"/><image href=\"assets/scene/82a57b0fa7ec.webp\" x=\"-43\" y=\"-47\" width=\"86\" height=\"94\" preserveAspectRatio=\"xMidYMax meet\"/><g class=\"tick\"><circle cx=\"39\" cy=\"-55\" r=\"11\" fill=\"#4A7A5E\"/><path d=\"M34 -55 l4 4 l7 -8\" stroke=\"#FDFBF5\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/></g></g></g><g class=\"fruit\" id=\"sn-f2\" data-k=\"西瓜\" data-taste=\"甜\" data-hx=\"455\" data-hy=\"254\" transform=\"translate(455,254)\"><rect class=\"hit\" x=\"-52\" y=\"-50\" width=\"104\" height=\"102\"/><g class=\"art\"><ellipse class=\"ring\" cx=\"0\" cy=\"51\" rx=\"57\" ry=\"20\" fill=\"#FDFBF5\"/><image href=\"assets/scene/f58fb6d4abc1.webp\" x=\"-46\" y=\"-45\" width=\"92\" height=\"90\" preserveAspectRatio=\"xMidYMax meet\"/><g class=\"tick\"><circle cx=\"42\" cy=\"-53\" r=\"11\" fill=\"#4A7A5E\"/><path d=\"M37 -53 l4 4 l7 -8\" stroke=\"#FDFBF5\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/></g></g></g><g class=\"fruit\" id=\"sn-f3\" data-k=\"黃梨\" data-taste=\"酸\" data-hx=\"575\" data-hy=\"250\" transform=\"translate(575,250)\"><rect class=\"hit\" x=\"-44\" y=\"-70\" width=\"88\" height=\"122\"/><g class=\"art\"><ellipse class=\"ring\" cx=\"0\" cy=\"61\" rx=\"50\" ry=\"18\" fill=\"#FDFBF5\"/><image href=\"assets/scene/dce76f642954.webp\" x=\"-40\" y=\"-55\" width=\"80\" height=\"110\" preserveAspectRatio=\"xMidYMax meet\"/><g class=\"tick\"><circle cx=\"36\" cy=\"-63\" r=\"11\" fill=\"#4A7A5E\"/><path d=\"M31 -63 l4 4 l7 -8\" stroke=\"#FDFBF5\" stroke-width=\"3\" fill=\"none\" stroke-linecap=\"round\"/></g></g></g><g class=\"basket\" id=\"sn-bSweet\" data-taste=\"甜\"><ellipse class=\"bk\" cx=\"240\" cy=\"428\" rx=\"70\" ry=\"14\" fill=\"#FDFBF5\" opacity=\"0\"/><image href=\"assets/scene/706601ed2a76.webp\" x=\"172\" y=\"356\" width=\"136\" height=\"86\" preserveAspectRatio=\"xMidYMax meet\"/><rect x=\"170\" y=\"354\" width=\"140\" height=\"92\" fill=\"transparent\"/></g><g class=\"basket\" id=\"sn-bSour\" data-taste=\"酸\"><ellipse class=\"bk\" cx=\"560\" cy=\"428\" rx=\"70\" ry=\"14\" fill=\"#FDFBF5\" opacity=\"0\"/><image href=\"assets/scene/2ea764c22a67.webp\" x=\"492\" y=\"356\" width=\"136\" height=\"86\" preserveAspectRatio=\"xMidYMax meet\"/><rect x=\"490\" y=\"354\" width=\"140\" height=\"92\" fill=\"transparent\"/></g>"
 },
 {
  "les": "2年上 第6課",
  "title": "注射",
  "words": [
   {
    "k": "注射",
    "p": "zu sa",
    "c": "打針",
    "u": "16907_25866dc7041d5951e0ee4856460086ff"
   },
   {
    "k": "叼著",
    "p": "diauˊ doˋ",
    "c": "叮到",
    "u": "16937_afc3fc000a768034b54fcbce36905f1b"
   },
   {
    "k": "當",
    "p": "dongˊ",
    "c": "很…",
    "u": "16843_439b635a6bc940232bdb6237b5d71cb6"
   },
   {
    "k": "驚",
    "p": "giangˊ",
    "c": "害怕",
    "u": "16875_6cf7bb17ac6841f67208b3e806d8aec9"
   },
   {
    "k": "毋好",
    "p": "mˇ hoˋ",
    "c": "不可以、不要",
    "u": "17434_d835a6dbbbf6afd4f0292cc0589ddce1"
   },
   {
    "k": "停動",
    "p": "tinˊ tungˊ",
    "c": "動",
    "u": "17465_d71ad17de150491bf79c0af5823824bd"
   },
   {
    "k": "毋使",
    "p": "mˇ siiˋ",
    "c": "不必、不用",
    "u": "17502_1a609cc11db9d8be575d771f8c2a0a9b"
   },
   {
    "k": "毋驚",
    "p": "mˇ giangˊ",
    "c": "不怕",
    "u": "17405_340b6898677d409ab00b3bd2a9d7630a"
   },
   {
    "k": "天光日",
    "p": "tienˊ gongˊ ngidˋ",
    "c": "明天",
    "u": "17345_e9857263cb95bd3084aa736809d45110"
   },
   {
    "k": "共樣",
    "p": "kiung iong",
    "c": "一樣",
    "u": "17377_6e5067dd2e7fc9396b56e768d8c3edb9"
   }
  ],
  "svg": "<image href=\"assets/scene/0c637801277c.webp\" x=\"0\" y=\"0\" width=\"800\" height=\"460\" preserveAspectRatio=\"xMidYMid slice\"/><g id=\"sn-lamps\"></g><g id=\"sn-kid\"><ellipse cx=\"300\" cy=\"436\" rx=\"64\" ry=\"13\" fill=\"#20242B\" opacity=\".14\"/><g id=\"sn-eyeNormal\" class=\"fade\"><image href=\"assets/scene/a7fb91507a4e.webp\" x=\"218\" y=\"218\" width=\"164\" height=\"220\" preserveAspectRatio=\"xMidYMax meet\"/></g><g id=\"sn-eyeScared\" class=\"fade\" opacity=\"0\"><image href=\"assets/scene/fcdc4149c85b.webp\" x=\"218\" y=\"206\" width=\"165\" height=\"232\" preserveAspectRatio=\"xMidYMax meet\"/></g><g id=\"sn-eyeHappy\" class=\"fade\" opacity=\"0\"><image href=\"assets/scene/d4ed227252c2.webp\" x=\"218\" y=\"206\" width=\"165\" height=\"232\" preserveAspectRatio=\"xMidYMax meet\"/></g><path id=\"sn-browL\" class=\"fade\" d=\"M0 0\" opacity=\"0\"/><path id=\"sn-browR\" class=\"fade\" d=\"M0 0\" opacity=\"0\"/><g id=\"sn-mNormal\" class=\"fade\"></g><g id=\"sn-mScared\" class=\"fade\" opacity=\"0\"></g><g id=\"sn-mHappy\" class=\"fade\" opacity=\"0\"></g><g id=\"sn-sweat\" class=\"fade\" opacity=\"0\"></g><g id=\"sn-blush\" class=\"fade\" opacity=\"0\"></g><g id=\"sn-arm\"><ellipse id=\"sn-armGlow\" cx=\"316\" cy=\"316\" rx=\"42\" ry=\"34\" fill=\"#FDFBF5\"/><circle id=\"sn-bump\" cx=\"320\" cy=\"312\" r=\"0\" fill=\"#C0392B\" opacity=\".8\"/><circle id=\"sn-shot\" cx=\"326\" cy=\"322\" r=\"0\" fill=\"#C0392B\" opacity=\".8\"/><rect id=\"sn-armTarget\" x=\"268\" y=\"280\" width=\"94\" height=\"74\"/></g><g id=\"sn-thumb\" class=\"fade\" opacity=\"0\"><image href=\"assets/scene/a2a05b531e74.webp\" x=\"178\" y=\"236\" width=\"58\" height=\"60\" preserveAspectRatio=\"xMidYMid meet\"/></g></g><g id=\"sn-doc\" transform=\"translate(506,0)\"><ellipse cx=\"0\" cy=\"436\" rx=\"64\" ry=\"13\" fill=\"#20242B\" opacity=\".14\"/><image href=\"assets/scene/2f60c7d69615.webp\" x=\"-114\" y=\"122\" width=\"227\" height=\"316\" preserveAspectRatio=\"xMidYMax meet\"/><g id=\"sn-syringe\" class=\"fade\" opacity=\"0\" transform=\"translate(-46,282)\"><image href=\"assets/scene/e5f5f96cda41.webp\" x=\"0\" y=\"14\" width=\"124\" height=\"38\" transform=\"scale(-1,1)\" preserveAspectRatio=\"xMidYMid meet\"/></g></g><g id=\"sn-mozzy\" class=\"fade\" opacity=\"0\"><rect class=\"hit\" x=\"-30\" y=\"-28\" width=\"62\" height=\"54\"/><g class=\"art\"><image href=\"assets/scene/e98eaeb1a4ea.webp\" x=\"-26\" y=\"-24\" width=\"52\" height=\"52\" preserveAspectRatio=\"xMidYMid meet\"/></g></g><g id=\"sn-cal\" class=\"fade\" opacity=\"0\" transform=\"translate(626,196)\"><image href=\"assets/scene/88d22c71a896.webp\" x=\"-78\" y=\"-63\" width=\"156\" height=\"126\" preserveAspectRatio=\"xMidYMid meet\"/></g>"
 }
];
