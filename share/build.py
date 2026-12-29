"""產生每一關的分享頁（LINE、FB 貼連結時顯示名稱、說明、截圖）。改完文字後在 demo_v3 執行：python -X utf8 share/build.py
/outing 由 vercel.json 轉到 share/outing.html：分享程式讀到這裡的說明，真人打開會馬上進到 /#outing。"""
import html,os
SITE="https://speaking-scenarios-v3.vercel.app/"   # 換正式網址時改這裡，也要改 index.html 的 og 網址
GAMES={
"scene":("客語互動場景","玩囥人尋、果子攤、注射三個小遊戲，邊玩邊跟著唸客語。適合 1–2 年級。"),
"breakfast":("我要吃早餐","看圖片，用客語說出早餐的名稱，共 5 題。適合 1 年級。"),
"outing":("戶外教學趣","聽客語、看圖片，再對著麥克風說說看，共 5 題。適合 2–3 年級。"),
"listen1":("聽音辨字 1","聽錄音，把聽到的詞用客語正字寫上明信片。適合 3 年級。"),
"tiles":("字磚拼拼樂","聽客語詞，把字磚排成正確的順序，幫圖畫塗上顏色。適合 3–4 年級。"),
"listen2":("聽音辨字 2","聽錄音，把聽到的詞用客語正字寫上明信片。適合 4 年級。"),
"pinyin":("拼音磚","字幕的拼音不見了！聽錄音拼出客語拼音，再開口唸出來。適合 5–6 年級。"),
"radio":("客庄廣播電台","廣播訊號中斷了！聽錄音，把缺少的拼音補回去。適合 5–6 年級。"),
"story":("繪本朗讀","翻開繪本，用客語大聲朗讀，也能聽聽自己的錄音。適合 4–6 年級。"),
"wherehome":("你家在哪","打電話問朋友家在哪裡，聽回答選出交通方式。適合國小高年級。"),
"holiday":("休假日","陪阿明過休假日，看圖用客語說一說發生了什麼事。適合國中。"),
"chain":("連鎖生活任務","逛動物園、搭車問路、上健康中心，用客語完成 6 個生活任務。適合國中。"),
"internet":("網路世界","看圖用客語說出你對網路世界的想法，共 8 題。適合國中。"),
"guide":("巷口帶路","走進客庄巷弄，用客語完成 10 項口說任務。適合高中。"),
"reading":("課文朗誦","先聽示範，再照著課文一句一句用客語朗讀。適合準備客語認證。"),
"leveltest":("分級測驗","模擬客語能力認證的口說測驗，共 11 題，約 15 分鐘。"),
}
here=os.path.dirname(os.path.abspath(__file__))
for i,(name,desc) in GAMES.items():
    t=html.escape(name+"｜來上客實驗室");d=html.escape(desc);img=f"{SITE}assets/share/{i}.jpg?v=3"   # 換圖時把版本號加 1，LINE、FB 才會重抓
    open(f"{here}/{i}.html","w",encoding="utf-8",newline="\n").write(f'''<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t}</title>
<meta name="description" content="{d}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="來上客實驗室">
<meta property="og:locale" content="zh_TW">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">
<meta property="og:url" content="{SITE}{i}">
<meta property="og:image" content="{img}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{html.escape(name)}的遊戲畫面">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="/assets/favicon.svg">
<style>body{{margin:0;height:100vh;background:#ffd900}}</style>
<script>location.replace("./"+location.search+"#{i}")</script>
</head>
<body><noscript><a href="./#{i}">{t}</a><p>{d}</p></noscript></body>
</html>
''')
print(len(GAMES),"頁")
