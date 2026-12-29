/**
 * Google Analytics 4：來上客客庄（v3）專用，和 demo_v2 是兩個分開的資源。
 * v2 走 GTM 容器送到「來上客實驗室」；v3 不用 GTM，直接送到「來上客客庄 v3」。
 *
 * 不送資料的情況（避免內部測試灌水）：本機開發、網址帶 ?dev。這時 track() 只在 console 印出 [track]。
 *
 * 使用者是中小學生：拒絕所有廣告相關儲存與個人化，只保留統計。
 * 不要送出姓名、學號、Email、學生打的文字、錄音辨識結果、許願池內容等個人資料。
 *
 * 每一頁 trackPage(path, title) → page_view
 *   /street 街道、/place/<地點> 選關、/play/<關卡>[/<第幾小關>]、/play/<關卡>/result 成績、
 *   /play/<關卡>/lantern 點燈、/panel/<面板>[/<分頁>]
 * 事件（每個都會自動帶 page）：
 *   ui_click         {label, target}   ← 本檔自動記錄每個點選，含內嵌的連鎖任務和分級測驗
 *   ui_change        {label, target}   ← 拉霸、下拉選單（不記選了什麼值）
 *   lesson_start / lesson_part / lesson_result / lesson_complete {lesson, ...}
 *   answer_result    {lesson, question, result: "correct" | "wrong" | "done"}
 *   street_interact  {kind, label}     treasure_found {item}
 *   select_accent {accent}  wish_submit {topic}  vote_submit {item_count}  mic_denied {reason}
 *   go_to_platform   {destination, placement, lesson?}  ← 點到來上客 12basic 連結（最重要的轉換指標）
 */
(function () {
  var MEASUREMENT_ID = "G-4ZPH7PR4G3";

  var page = "/street", sentPage = "", pageTitle = "街道", pageTimer = 0;

  var host = location.hostname;
  var enabled = !(host === "localhost" || host === "127.0.0.1" || host === "[::1]")
    && !/[?&]dev(=|&|$)/.test(location.search);

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  /* 換頁：同一瞬間連續換的只記最後一頁；有事件要送時先把這一頁送出去 */
  function flushPage() {
    clearTimeout(pageTimer);
    if (page === sentPage) return;
    sentPage = page;
    var info = { page_title: pageTitle + "｜來上客實驗室", page_location: location.origin + page };
    if (enabled) { gtag("set", info); gtag("event", "page_view", { page_title: info.page_title, page_location: info.page_location, page: page }); }
    else if (window.console) console.debug("[track]", "page_view", { page: page, title: info.page_title });
  }
  window.trackPage = function (path, title) {
    page = "/" + path; pageTitle = title;
    clearTimeout(pageTimer);
    pageTimer = setTimeout(flushPage, 250);
  };

  /* 學習事件：參數只收字串、數字、布林，字串截到 100 字，避免誤送長文字 */
  window.track = function (name, params) {
    try {
      flushPage();
      var clean = { page: page };
      if (params) {
        for (var k in params) {
          var v = params[k];
          if (v === undefined || v === null || v === "") continue;
          if (typeof v === "string") clean[k] = v.slice(0, 100);
          else if (typeof v === "number" || typeof v === "boolean") clean[k] = v;
        }
      }
      if (enabled) gtag("event", name, clean);
      else if (window.console) console.debug("[track]", name, clean);
    } catch (e) {}
  };

  /* 麥克風被拒或不支援：包住 getUserMedia，自動記錄 mic_denied */
  function watchMic(win) { try {
    var md = win.navigator.mediaDevices;
    if (md && md.getUserMedia) {
      var original = md.getUserMedia.bind(md);
      md.getUserMedia = function (constraints) {
        var p = original(constraints);
        if (constraints && constraints.audio) {
          p.catch(function (err) {
            window.track("mic_denied", { reason: (err && err.name) || "error" });
          });
        }
        return p;
      };
    }
  } catch (e) {} }

  /* 每個點選都記一筆 ui_click {label, target}。
     只記按鈕上原本印的字；輸入框的內容、客語鍵盤打的字、玩家名字一律不記 */
  var CONTROL = "button,a[href],input,select,textarea,summary,label,[role=button],[role=tab],[role=radio],[role=option],[role=menuitem]";
  var KEYBOARD = ".hkb,.hakka-floating-kb";
  function short(s) { return String(s || "").replace(/\s+/g, " ").trim().slice(0, 40); }
  function clickLabel(el, exact) {
    if (el.matches("textarea,select,input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit])"))
      return "輸入框 " + short(el.id || el.name || el.type);
    var img = el.querySelector && el.querySelector("img[alt]:not([alt=''])");
    var text = short(el.getAttribute("aria-label") || (exact && el.innerText) || el.title || el.alt || el.getAttribute("data-name")
      || (el.matches("input") && ((el.labels && el.labels[0] && el.labels[0].innerText) || el.value)) || (img && img.alt));
    return hideName(text) || "（圖示）" + short(el.id || (typeof el.className === "string" ? el.className.split(" ")[0] : "") || el.tagName.toLowerCase());
  }
  function watchClicks(win) {
    var doc = win.document;
    if (win.__clicksWatched) return;
    win.__clicksWatched = true;
    doc.addEventListener("click", function (e) {
      try {
        var t = e.target;
        if (!t || !t.closest) return;
        if (t.closest(KEYBOARD)) { window.track("ui_click", { label: "客語鍵盤", target: "keyboard" }); return; }
        var el = t.closest(CONTROL), exact = Boolean(el);
        /* 點文字標籤時，瀏覽器會再補一次勾選框的點擊，只記那一次 */
        if (el && el.tagName === "LABEL") { if (el.control) return; }
        if (!el) {
          /* 不是按鈕但可以點的圖、字卡：游標是手指的那一塊 */
          if (win.getComputedStyle(t).cursor !== "pointer") return;
          el = t;
          while (el.parentElement && win.getComputedStyle(el.parentElement).cursor === "pointer") el = el.parentElement;
        }
        if (el.disabled) return;
        var cls = typeof el.className === "string" ? el.className.split(" ")[0] : "";
        window.track("ui_click", { label: clickLabel(el, exact), target: short(el.id || cls || el.tagName.toLowerCase()) });
      } catch (err) {}
    }, true);
    doc.addEventListener("change", function (e) {
      var el = e.target;
      if (el && el.matches && el.matches("select,input[type=range]"))
        window.track("ui_change", { label: short(el.getAttribute("aria-label") || el.id || el.name), target: short(el.id || el.name) });
    }, true);
  }
  function hideName(text) {
    var el = document.getElementById("player-name"), name = el && el.textContent.trim();
    return name ? text.split(name).join("玩家名字") : text;
  }
  watchMic(window); watchClicks(window);
  /* 內嵌的連鎖任務、分級測驗是另一個頁面，打開後接上同一套記錄 */
  window.trackFrame = function (frame) {
    try {
      var win = frame.contentWindow;
      win.track = window.track;
      watchMic(win); watchClicks(win);
    } catch (e) {}
  };

  /* 選腔調：設定裡的 [data-dialect] 自動記錄 */
  document.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest && e.target.closest("[data-dialect]");
    if (btn && !btn.disabled) window.track("select_accent", { accent: btn.getAttribute("data-dialect") });
  }, true);

  /* 導流到來上客（12basic）：全站自動記錄 go_to_platform，並在連結加上 UTM，
     讓來上客那邊的 GA 也看得出是從這個遊戲站導過去的 */
  var PLATFORM_HOST = "12basic.hakka.gov.tw";
  function tagPlatformLinks() {
    var links = document.querySelectorAll('a[href*="' + PLATFORM_HOST + '"]');
    for (var i = 0; i < links.length; i++) {
      try {
        var u = new URL(links[i].href);
        if (u.hostname !== PLATFORM_HOST || u.searchParams.has("utm_source")) continue;
        u.searchParams.set("utm_source", "laishangke_lab");
        u.searchParams.set("utm_medium", "village_v3");
        u.searchParams.set("utm_campaign", "v3");
        links[i].href = u.toString();
      } catch (e) {}
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tagPlatformLinks);
  else tagPlatformLinks();
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    try {
      var u = new URL(a.href);
      if (u.hostname === PLATFORM_HOST) {
        window.track("go_to_platform", {
          destination: u.pathname,
          placement: a.getAttribute("data-placement") || "",
          lesson: a.getAttribute("data-lesson") || ""
        });
      }
    } catch (e2) {}
  }, true);

  if (!enabled) return;

  window.gtag = gtag;
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted"
  });
  gtag("set", {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });
  /* 開站那一筆 page_view 由 Google 代碼自己送，這裡先把它標成街道，不再另外送，才不會算兩次 */
  sentPage = page;
  gtag("set", { page_title: pageTitle + "｜來上客實驗室", page_location: location.origin + page + location.search });
  gtag("js", new Date());

  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + MEASUREMENT_ID;
  document.head.appendChild(s);
})();
