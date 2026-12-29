/* 許願池與成就。寫進 v3 自己的試算表，欄位格式和 demo_v2 相同；票選項目照 v3 現有的關卡 */
const WISH_URL="https://script.google.com/macros/s/AKfycbwoP8DXPIUCqsMxI_nLIQgQiq9jermtIhl-bhakyTVrbcTQTxthbCVoHvm8aNhyF4xi/exec";
const WISH_TOPICS={
  "飲食":"例如：我想學習台灣經典小吃的客語！",
  "家庭":"例如：我想學怎麼用客語跟阿公阿婆聊天、問候家人。",
  "校園":"例如：我想知道上課、交作業、跟同學借東西的客語怎麼說。",
  "交通":"例如：我想練習搭公車、問路、買車票時會用到的客語。",
  "節慶":"例如：我想學過年、元宵、桐花祭祝福語和活動用語。",
  "自然":"例如：我想學山、河流、天氣、昆蟲和植物的客語說法。",
  "其他":"例如：化妝用品的客語怎麼說呢？我想用客語拍美妝短影音～"
};
/* [試算表用的大類, 顯示名稱, [[項目, [子項目]]]] */
const VOTE_GROUPS=[
  ["基礎學習","基礎內容",[["口說詞彙卡",["客語互動場景","戶外教學趣","拼音磚","課文朗誦"]],["聽音辨字"],["我要吃早餐"],["字磚拼拼樂"]]],
  ["課堂互動測驗","課堂互動測驗",[["客庄廣播電台"],["繪本朗讀"],["網路世界"],["巷口帶路"]]],
  ["客語認證模擬評分","客語認證模擬評分",[["分級測驗"]]],
  ["情境遊戲","情境遊戲",[["休假日"],["你家在哪"],["連鎖生活任務",["動物園連鎖","客家美食點餐","校外教學打包","搭車與街頭問路","健康中心求助","今日天氣與出門穿搭"]]]],
  ["收藏冊","收藏冊",[["卡片裝飾"],["稱號"]]]
];
/* 沒玩過也看得懂：[圖, 怎麼玩, 可以先去玩的關卡（「collect:分頁」＝打開收藏冊）] */
const VOTE_INFO={
  "客語互動場景":["scene","玩捉迷藏、逛果子攤、看醫生，邊玩邊跟著唸客語。","scene"],
  "戶外教學趣":["outing","跟同學去看公廳，聽完客語，自己說一次。","outing"],
  "拼音磚":["pinyin","電影字幕不見了，聽聲音把客語拼音補回去。","pinyin"],
  "課文朗誦":["reading","走進錄音室，把課文一句一句唸成錄音帶。","reading"],
  "聽音辨字":["listen","聽一個詞，把客語字寫在明信片上寄出去。","listen1"],
  "我要吃早餐":["breakfast","阿婆問你想吃什麼，看圖說出早餐的名字。","breakfast"],
  "字磚拼拼樂":["tiles","聽到詞語，把散掉的字磚拼回去。","tiles"],
  "客庄廣播電台":["radio","廣播斷訊了，把缺掉的拼音放回去修好它。","radio"],
  "網路世界":["internet","看圖片，用一句話說出他們在做什麼。","internet"],
  "巷口帶路":["guide","走讀客家庄，一站一站用客語介紹給同學。","guide"],
  "繪本朗讀":["story","挑一本繪本，大聲唸故事給大家聽。","story"],
  "分級測驗":["test","模擬客語認證的口說考試，看看自己拿幾分。","leveltest"],
  "休假日":["holiday","約朋友打球，再看圖說說發生了什麼事。","holiday"],
  "你家在哪":["wherehome","打電話問朋友怎麼走，找到他家。","wherehome"],
  "動物園連鎖":["zoo","買票、驗票、問路，一路逛到展區。","chain"],
  "客家美食點餐":["food","跟頭家點菜，說說想怎麼煮，最後結帳。","chain"],
  "校外教學打包":["pack","整理背包，把要帶的東西準備好。","chain"],
  "搭車與街頭問路":["bus","問公車路線，確認站牌和方向。","chain"],
  "健康中心求助":["health","說出哪裡不舒服，聽護理師怎麼說。","chain"],
  "今日天氣與出門穿搭":["weather","看看今天的天氣，選適合的衣服。","chain"],
  "卡片裝飾":["cardwear","用燈籠跟阿明伯換裝飾，把角色卡打扮成自己的樣子。","collect:"],
  "稱號":["title","過關拿經驗就會升級，換上新的稱號。","collect:badge"]
};
/* 勾到一半先去玩，回來還在；收合和展開的樣子也記著 */
const voteDraft=new Set(),voteFold=new Map();
let wishDraft={};
const FIRST_GIFT={wish:10,vote:5},DAILY_GIFT=2;

/* ===== 街道上的水池 ===== */
const poolArt=new Image();poolArt.src="assets/template-preview/deco-wishpool.webp";
function drawPool(c,time){
  const {x,y,h}=POOL;
  if(!poolArt.complete||!poolArt.naturalWidth)return;
  const w=h*poolArt.naturalWidth/poolArt.naturalHeight,r=state.night?190:140;
  c.save();c.translate(x,y-h*.28);c.scale(1,.55);
  const g=c.createRadialGradient(0,0,10,0,0,r);
  g.addColorStop(0,`rgba(255,236,140,${(state.night?.75:.5)+Math.sin(time/700)*.12})`);g.addColorStop(1,"rgba(255,236,140,0)");
  c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.restore();
  c.drawImage(state.night?poolArt:streetSprite(poolArt,"brightness(.94)"),x-w/2,y+10-h,w,h);
  /* 往上飄的光點 */
  for(let i=0;i<7;i++){
    const p=(time/2600+i/7)%1,px=x+Math.sin(i*2.4)*w*.27+Math.sin(time/500+i)*5,py=y-h*.26-p*78;
    c.globalAlpha=Math.sin(Math.PI*p);c.fillStyle="#fff3a6";
    c.beginPath();c.moveTo(px,py-7);c.quadraticCurveTo(px,py,px+7,py);c.quadraticCurveTo(px,py,px,py+7);c.quadraticCurveTo(px,py,px-7,py);c.quadraticCurveTo(px,py,px,py-7);c.fill();
  }
  c.globalAlpha=1;
  /* 字寫在木牌上 */
  c.font='900 25px "Noto Sans TC",sans-serif';c.textAlign="center";c.textBaseline="middle";
  c.lineWidth=5;c.lineJoin="round";c.strokeStyle="#ffe7b0";c.strokeText("許願池",x-w*.03,y+10-h*.735);
  c.fillStyle="#5a2508";c.fillText("許願池",x-w*.03,y+10-h*.735);
}

/* ===== 面板 ===== */
let wishTab="wish";
const today=()=>{const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
const giftOf=kind=>!state.wish[kind]?FIRST_GIFT[kind]:state.wish.day!==today()?DAILY_GIFT:0;
/* 燈籠提示：這次送出可以拿多少、下次什麼時候再拿 */
function giftText(gift){
  const wish=wishTab==="wish",more=giftOf(wish?"vote":"wish");
  if(!state.wish[wishTab])return `第一次${wish?"許願":"票選"}，送你 <b>${gift}</b> 盞可用燈籠和一個成就。<br>之後每天給一次意見，再送 <b>${DAILY_GIFT}</b> 盞。`;
  if(gift)return `今天第一次送出，送你 <b>${gift}</b> 盞可用燈籠。<br>許願或票選都可以，每天送一次。`;
  return more?`這裡今天的燈籠拿過了。<br>去「${wish?"票選":"許願"}」還能再拿 <b>${more}</b> 盞喔。`:`今天的燈籠拿過了，明天再來可以拿 <b>${DAILY_GIFT}</b> 盞。<br>還是可以繼續寫喔。`;
}
function renderWish(body){
  trackPage("panel/wish/"+wishTab,wishTab==="wish"?"許願池・許願":"許願池・票選");
  const gift=giftOf(wishTab),wish=wishTab==="wish";
  body.innerHTML=`
    <div class="sub-tabs" role="tablist">
      <button role="tab" class="slant-sm" data-wt="wish" aria-selected="${wish}">許願</button>
      <button role="tab" class="slant-sm" data-wt="vote" aria-selected="${!wish}">票選遊戲</button>
    </div>
    <p class="wi-gift">${icon("lantern")}<span>${giftText(gift)}</span></p>
    <p class="wi-use">※僅提供「來上客」未來數位內容設計之參考，不另作其它用途</p>
    <form class="wi-form" id="wi-form" novalidate>
      ${wish?`
      <label class="wi-text"><span>我想學的主題${MUST}</span><select name="topic" required><option value="">請選擇</option>${Object.keys(WISH_TOPICS).map(t=>`<option>${t}</option>`).join("")}</select></label>
      <label class="wi-text"><span>補充說明${MUST}</span><textarea name="sentence" maxlength="200" rows="4" required placeholder="${WISH_TOPICS["其他"]}"></textarea><small class="wi-note"><span>至少 ${WISH_MIN} 個字，請不要寫姓名、學校或聯絡方式。</span><span><output id="wi-count">0</output> / 200</span></small></label>
      <fieldset><legend>我是${MUST}</legend><div class="wi-chips wi-role">${["學生","老師","家長","一般民眾"].map(t=>`<label><input type="radio" name="role" value="${t}"><span>${t}</span></label>`).join("")}</div></fieldset>`
      :`<p class="wi-lead">你喜歡哪些遊戲內容？可以選很多個。沒玩過的，可以先去玩玩看再回來投。</p>
      <div class="vt">${VOTE_GROUPS.map(([cat,name,items],g)=>{const open=voteFold.get("g"+g)??true;return `<section class="vt-group">
        <h3><button type="button" class="vt-head" data-fold="g${g}" aria-expanded="${open}"><b>${g+1}. ${name}</b><i>${foldText(open)}</i></button></h3>
        <div class="vt-list"${open?"":" hidden"}>${items.some(i=>!i[1])?`<div class="wi-cards">${items.filter(i=>!i[1]).map(([t])=>voteCard(g,t)).join("")}</div>`:""}
        ${items.filter(i=>i[1]).map(([t,subs])=>`<div class="wi-sub"><div class="wi-subhead"><b>${t}</b><div class="wi-chips"><label>${voteInput(g,t,"")}<span>這 ${subs.length} 個都要</span></label></div></div><div class="wi-cards">${subs.map(x=>voteCard(g,t,x)).join("")}</div></div>`).join("")}</div></section>`}).join("")}</div>`}
      <p class="wi-msg" id="wi-msg" role="alert"></p>
      <div class="wi-bar${wish?"":" stick"}"><button class="gbtn gbtn-red slant-sm" id="wi-send">${sendLabel()}</button></div>
    </form>
    <div class="wi-foot"><p>匿名許願，給新任務一點靈感！</p><button type="button" id="wi-privacy">隱私權說明</button></div>`;
  body.querySelectorAll("[data-wt]").forEach(b=>b.addEventListener("click",()=>{sClick();wishTab=b.dataset.wt;renderWish(body);body.scrollTop=0}));
  const form=$("#wi-form"),text=form.sentence;
  if(wish){
    form.topic.value=wishDraft.topic||"";text.value=wishDraft.sentence||"";$("#wi-count").textContent=text.value.length;
    text.placeholder=WISH_TOPICS[form.topic.value]||WISH_TOPICS["其他"];
    if(wishDraft.role)form.querySelector(`[value="${wishDraft.role}"]`).checked=true;
    form.addEventListener("input",()=>{wishDraft=Object.fromEntries(new FormData(form))});
  }
  $("#wi-privacy").addEventListener("click",()=>{sClick();docFrom="wish";openPanel("privacy")});
  form.addEventListener("keydown",e=>e.stopPropagation());
  text?.addEventListener("input",()=>$("#wi-count").textContent=text.value.length);
  form.addEventListener("change",e=>{
    $("#wi-msg").textContent="";
    if(e.target.name==="topic")text.placeholder=WISH_TOPICS[e.target.value]||WISH_TOPICS["其他"];
    if(e.target.name==="vote"){
      /* 「都要」和底下的小項一起勾 */
      const sub=e.target.closest(".wi-sub");
      if(sub){
        const all=sub.querySelector('[data-s=""]'),each=[...sub.querySelectorAll('[data-s]:not([data-s=""])')];
        if(e.target===all)each.forEach(i=>i.checked=all.checked);else all.checked=each.every(i=>i.checked);
      }
      voteDraft.clear();form.querySelectorAll('[name="vote"]:checked').forEach(i=>voteDraft.add(i.value));
      $("#wi-send").textContent=sendLabel();
    }
  });
  form.addEventListener("submit",e=>{e.preventDefault();sendWish(form)});
  form.querySelectorAll("[data-fold]").forEach(b=>{
    b.addEventListener("click",()=>{
      const open=b.getAttribute("aria-expanded")!=="true",list=b.closest("section").querySelector(".vt-list");
      sClick();voteFold.set(b.dataset.fold,open);b.setAttribute("aria-expanded",open);list.hidden=!open;b.querySelector("i").textContent=foldText(open);
    });
  });
  placeGirl();
  form.querySelectorAll("[data-try]").forEach(b=>b.addEventListener("click",()=>{
    const [to,tab]=b.dataset.try.split(":");sClick();
    if(to==="collect"){openPanel("collect");if(tab)$(`[data-ct="${tab}"]`).click();return}
    const from=backFrom("wish");closePanel();enterModule(to,from);
  }));
}
const voteInput=(g,item,sub)=>{const v=[g,item,sub].join("|");return `<input type="checkbox" name="vote" value="${v}" data-g="${g}" data-i="${item}" data-s="${sub}"${voteDraft.has(v)?" checked":""}>`};
const MUST='<em class="wi-must" aria-hidden="true">*</em>',foldText=open=>open?"收合":"展開";
function voteCard(g,item,sub=""){
  const name=sub||item,[img,how,mod]=VOTE_INFO[name];
  return `<div class="wi-card"><label>${voteInput(g,item,sub)}<img src="assets/wish/${img}.webp" alt="" width="640" height="360" loading="lazy"><b>${name}</b><span>${how}</span></label>${mod?`<button type="button" data-try="${mod}" aria-label="${mod.startsWith("collect")?"打開收藏冊看看":"先去玩玩看"}：${name}">${mod.startsWith("collect")?"去看看":"先玩玩看"}</button>`:""}</div>`;
}
/* 拿大聲公的女孩：站在燈籠提示後面，往下捲就讓開 */
function placeGirl(){
  const body=$("#panel-body"),gift=body?.querySelector(".wi-gift");
  let girl=$("#wi-girl");
  if(!gift){girl?.remove();return}
  if(!girl){
    girl=document.createElement("img");girl.id="wi-girl";girl.src="assets/wish/girl.webp";girl.alt="";
    $("#panel").append(girl);
    body.addEventListener("scroll",()=>girl.classList.toggle("away",body.scrollTop>12),{passive:true});
  }
  const narrow=matchMedia("(max-width:760px),(max-height:560px)").matches,box=$("#panel").getBoundingClientRect(),r=gift.getBoundingClientRect(),scale=box.height/$("#panel").offsetHeight||1;
  girl.style.top=((narrow?r.top:r.bottom)-box.top)/scale+body.scrollTop-$("#panel").clientTop-(narrow?0:3)+"px";
  girl.classList.toggle("away",body.scrollTop>12);
}
addEventListener("resize",()=>{if($("#wi-girl"))placeGirl()});
/* 幾個遊戲：「都要」不另外算 */
/* 擋掉湊字數的願望：標點、空白、表情符號不算字。回傳要給玩家看的話，沒問題就回傳空字串 */
const WISH_MIN=10,WISH_KINDS=5;
const wishWords=t=>String(t).normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu,"");
function wishProblem(sentence){
  const words=wishWords(sentence),chars=[...words];
  if(chars.length<WISH_MIN)return `再多寫一點，至少 ${WISH_MIN} 個字喔。`;
  if(new Set(chars).size<WISH_KINDS)return "這句好像重複了，換句話說說看吧。";
  let sent=[];
  try{sent=JSON.parse(localStorage.getItem("hakkaParticipationResponses")||"[]")}catch{}
  return Array.isArray(sent)&&sent.some(r=>r?.type==="wish"&&wishWords(r.payload?.sentence??"")===words)?"這個願望收過了，寫個新的吧。":"";
}
const sendLabel=()=>{
  if(wishTab==="wish")return "送出願望";
  const n=[...voteDraft].filter(v=>{const [g,item,sub]=v.split("|");return sub||!VOTE_GROUPS[g][2].find(x=>x[0]===item)[1]}).length;
  return n?`送出我的票（選了 ${n} 個）`:"送出我的票";
};

/* 票選寫進試算表的摘要和分欄，格式和 demo_v2 相同 */
function votePayload(picked){
  const rows=picked.map(i=>{
    const [cat,,items]=VOTE_GROUPS[i.dataset.g];
    return [cat,i.dataset.i,i.dataset.s||(items.find(x=>x[0]===i.dataset.i)[1]?"（整類）":"")];
  });
  const by=new Map();
  rows.forEach(([cat,item,sub])=>{
    if(!by.has(cat))by.set(cat,new Map());
    const items=by.get(cat);if(!items.has(item))items.set(item,[]);
    if(sub&&sub!=="（整類）")items.get(item).push(sub);
  });
  const votes=[...by].map(([cat,items])=>`【${cat}】`+[...items].map(([item,subs])=>subs.length?`${item}（${subs.join("、")}）`:item).join("、")).join("\n");
  return {formType:"vote",votes,voteItems:JSON.stringify(rows)};
}
async function sendWish(form){
  const kind=wishTab,msg=$("#wi-msg"),btn=$("#wi-send");
  let data;
  if(kind==="wish"){
    const f=new FormData(form),v=k=>String(f.get(k)||"").trim();
    data={formType:"wish",topic:v("topic"),sentence:v("sentence"),role:v("role")};
    const miss=[["topic","我想學的主題"],["sentence","補充說明"],["role","我是"]].filter(([k])=>!data[k]);
    if(miss.length){sBad();msg.textContent="還沒填："+miss.map(x=>x[1]).join("、");form.querySelector(`[name="${miss[0][0]}"]`).focus();return}
    const poor=wishProblem(data.sentence);
    if(poor){sBad();msg.textContent=poor;form.sentence.focus();return}
  }else{
    const picked=[...form.querySelectorAll('[name="vote"]:checked')];
    if(!picked.length){sBad();msg.textContent="先選至少一個喜歡的內容喔。";return}
    data=votePayload(picked);
  }
  btn.disabled=true;btn.textContent="送出中…";
  try{
    await fetch(WISH_URL,{method:"POST",mode:"no-cors",body:new URLSearchParams(data),signal:AbortSignal.timeout(20000)});
  }catch{
    if(!btn.isConnected)return;
    sBad();msg.textContent="現在送不出去，看一下網路，再按一次送出。";
    btn.disabled=false;btn.textContent=sendLabel();return;
  }
  /* 和 demo_v2 一樣只留在自己的瀏覽器 */
  try{
    const key="hakkaParticipationResponses",saved=JSON.parse(localStorage.getItem(key)||"[]");
    saved.push({type:kind,payload:data,createdAt:new Date().toISOString()});
    localStorage.setItem(key,JSON.stringify(saved.slice(-60)));
  }catch{}
  if(kind==="wish")track("wish_submit",{topic:data.topic});
  else track("vote_submit",{item_count:JSON.parse(data.voteItems).length});
  if(kind==="vote")voteDraft.clear();else wishDraft={};
  const gift=giftOf(kind);
  state.wish[kind]=true;
  if(gift){state.bank+=gift;state.wish.day=today()}
  const got=newBadges();
  refreshHUD(true);saveProgress();sFanfare();
  if(!btn.isConnected){toast(gift?`收到了！可用燈籠 +${gift}`:"收到了，謝謝你！");return}
  const other=kind==="wish"?"vote":"wish",body=$("#panel-body");
  body.innerHTML=`<div class="wi-done"><img src="assets/template-preview/deco-wishpool.webp" alt="">
    <h3>${kind==="wish"?"收到你的願望了！":"收到你的票了！"}</h3>
    <p>我們會整理大家的想法，當作之後新增關卡的參考。</p>
    ${gift||got.length?`<div class="wi-got">${gift?`<span>${icon("lantern")}可用燈籠 <b>+${gift}</b></span>`:""}${got.map(b=>`<span>${icon("star")}成就 <b>${b.name}</b></span>`).join("")}</div>`:""}
    <div class="wi-btns"><button class="gbtn slant-sm" id="wi-other">${other==="vote"?"也去票選遊戲":"也去許個願"}</button><button class="gbtn gbtn-red slant-sm" id="wi-close">回街道</button></div></div>`;
  body.scrollTop=0;placeGirl();
  $("#wi-other").addEventListener("click",()=>{sClick();wishTab=other;renderWish(body)});
  $("#wi-close").addEventListener("click",()=>{sClick();closePanel()});
}

/* ===== 成就 ===== */
const BADGES=[
  {id:"wish",name:"許下心願",how:"在許願池許一個願",ic:"wish",ok:()=>!!state.wish.wish},
  {id:"vote",name:"投下一票",how:"在許願池票選喜歡的遊戲",ic:"check",ok:()=>!!state.wish.vote},
  {id:"lamp1",name:"點亮第一盞燈",how:"完成任何一關",ic:"lantern",ok:()=>state.done.size>0},
  {id:"lampall",name:"全庄燈火通明",how:`點亮全部 ${TOTAL_LIT} 盞燈籠`,ic:"spark",ok:()=>state.lit>=TOTAL_LIT}
];
/* 剛達成、還沒說過的成就 */
function newBadges(){
  const list=BADGES.filter(b=>b.ok()&&!state.badges.has(b.id));
  list.forEach(b=>state.badges.add(b.id));
  if(list.length)saveProgress();
  return list;
}
function checkBadges(){
  const got=newBadges();
  if(got.length)toast(`拿到成就「${got.map(b=>b.name).join("」「")}」！在收藏冊看得到喔。`);
}
const collectTabs=(on="")=>`<div class="sub-tabs" role="tablist">${[["","收藏"],["badge",`成就 ${BADGES.filter(b=>b.ok()).length} / ${BADGES.length}`],["record","練習紀錄"]]
  .map(([id,t])=>`<button role="tab" class="slant-sm" data-ct="${id}" aria-selected="${on===id}">${t}</button>`).join("")}</div>`;
function bindCollectTabs(body){
  body.querySelectorAll("[data-ct]").forEach(b=>b.addEventListener("click",()=>{sClick();renderCollect(body,b.dataset.ct);body.scrollTop=0}));
}
function renderBadges(body){
  const now=levelOf(state.xp);
  body.innerHTML=collectTabs("badge")+`<h3 class="lv-h">等級稱號<small>現在的經驗 ${state.xp}</small>${infoBtn("level","等級")}</h3>
  <ol class="lv-list">${LEVELS.map(([xp,t],i)=>`<li class="${i+1<now?"ok":i+1===now?"now":""}"><i>Lv.${i+1}</i><b>${t}</b><small>${i+1===now?"現在的稱號":i+1<now?"拿過了":`經驗 ${xp}`}</small></li>`).join("")}</ol>
  <h3 class="lv-h">成就</h3><div class="badge-grid">${BADGES.map(b=>`<div class="badge-card${b.ok()?" ok":""}"><i>${icon(b.ic)}</i><b>${b.name}</b><span>${b.ok()?"拿到了":b.how}</span></div>`).join("")}</div>`;
  bindInfo(body);
  bindCollectTabs(body);
}
