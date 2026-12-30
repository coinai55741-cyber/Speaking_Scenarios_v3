/* ===== 進度碼：把進度變成一串文字，貼到另一台裝置就能接著玩 =====
   HK1-內容-檢查碼。內容是排好順序的陣列轉成 base64url；檢查碼用來抓少貼、貼錯，不是加密。
   不經過伺服器，也不包含許願池寫過的內容。 */
/* 這兩份清單的順序就是進度碼的格式：只能往後加，不能改順序或刪除 */
const CODE_MODULES=["scene","breakfast","outing","listen1","tiles","listen2","pinyin","radio","story","wherehome","holiday","chain","internet","guide","reading","leveltest"];
const CODE_MASCOTS=["firefly","bird","skink","lion"];
const CODE_PLACES=()=>["草地裡",...HIDING_PLACES.map(p=>p.name+"後面")];
const isFoundPlace=(id,place)=>[...LOST_ITEMS.map(i=>i.id),SECRET_ID].includes(id)&&CODE_PLACES().includes(place);

const codeSum=text=>{let h=0x811c9dc5;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),0x01000193);return (h>>>0).toString(36).padStart(7,"0")};
const idx=has=>CODE_MODULES.flatMap((id,i)=>has(id)?[i]:[]);
function makeProgressCode(){
  const s=state,p=[
    playerName.textContent.trim(),+(hero==="girl"),dialect.id,s.bank,s.xp,s.plays,+s.night,
    idx(id=>s.done.has(id)),idx(id=>s.spoken.has(id)),idx(id=>s.wordCards.has(id)),
    CODE_MASCOTS.map(id=>MASCOT_TALK[id].flatMap((t,i)=>s.heard.has(id+":"+t.q)?[i]:[])),
    [...s.owned],SHOP.filter(wearing).map(it=>it.id),
    idx(id=>s.parts[id]?.length).map(i=>[i,...s.parts[CODE_MODULES[i]]]),
    [+!!s.wish.wish,+!!s.wish.vote,s.wish.day||""],[...s.badges],
    LANTERNS.flatMap((l,i)=>l.lit?[i]:[]),[...treasures.found],
    idx(id=>s.records[id]).map(i=>{const r=s.records[CODE_MODULES[i]];return [i,r.n,r.at,Object.entries(r.b).map(([k,v])=>[+k,...v])]})
  ];
  let bin="";new TextEncoder().encode(JSON.stringify(p)).forEach(b=>bin+=String.fromCharCode(b));
  const text=btoa(bin).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  return `HK1-${text}-${codeSum(text)}`;
}
/* 解不開就丟出要給玩家看的說明；成功回傳和存檔同樣格式的資料，再由 loadProgress 逐項檢查 */
function readProgressCode(input){
  const text=input.replace(/[\s\u200b-\u200d\ufeff]/g,""),hit=text.match(/HK1-([\w-]+)-([0-9a-z]{7})(?![\w-])/);
  if(!text)throw "";
  if(!hit)throw text.includes("HK1-")?"這串進度碼不完整，回原本那台再複製一次吧。":"這不是進度碼。進度碼的開頭是 HK1-。";
  if(codeSum(hit[1])!==hit[2])throw "這串進度碼少了字或被改過，回原本那台再複製一次吧。";
  try{
    const bin=atob(hit[1].replace(/-/g,"+").replace(/_/g,"/")),p=JSON.parse(new TextDecoder().decode(Uint8Array.from(bin,c=>c.charCodeAt(0))));
    const [name,girl,dia,bank,xp,plays,night,done,spoken,words,heard,owned,worn,parts,wish,badges,lanterns,found,records]=p,ids=l=>l.map(i=>CODE_MODULES[i]);
    const equipped={};
    SHOP.filter(it=>worn.includes(it.id)).forEach(it=>{if(isBg(it))equipped.bg=it.id;else equipped[equipKey(it)]=true});
    const lit=ids(done).filter(DEF).length;
    return {name:String(name).trim().slice(0,12),hero:girl?"girl":"boy",dialect:String(dia),lit,cards:ids(words).filter(DEF).length,
      data:{bank,xp,plays,night:!!night,done:ids(done),spoken:ids(spoken),wordCards:ids(words),
        heard:CODE_MASCOTS.flatMap((id,k)=>(heard[k]||[]).filter(i=>MASCOT_TALK[id][i]).map(i=>id+":"+MASCOT_TALK[id][i].q)),
        owned,equipped,parts:Object.fromEntries(parts.map(([i,...v])=>[CODE_MODULES[i],v])),
        wish:{wish:!!wish[0],vote:!!wish[1],day:wish[2]},badges,lanterns,found,
        records:Object.fromEntries(records.map(([i,n,at,b])=>[CODE_MODULES[i],{n,at,b:Object.fromEntries(b.map(([k,...v])=>[k,v]))}]))}};
  }catch{throw "這串進度碼讀不出來，回原本那台再複製一次吧。"}
}
function useProgress(got){
  hideTreasures();
  playerName.textContent=got.name||newPlayerName();
  try{localStorage.setItem(PLAYER_NAME_KEY,playerName.textContent)}catch{}
  setHero(got.hero);setDialect(got.dialect);
  loadProgress(got.data);
}

function codeBox(btn,label,html){
  $("#code-box")?.remove();
  const d=document.createElement("dialog");d.id="code-box";d.setAttribute("aria-label",label);
  d.innerHTML=`<button class="cs-x" aria-label="關閉">${icon("x")}</button><h3>${label}</h3>${html}`;
  document.body.appendChild(d);
  d.querySelector(".cs-x").addEventListener("click",()=>{sClick();d.close()});
  ["keydown","keyup"].forEach(t=>d.addEventListener(t,e=>e.stopPropagation()));
  d.addEventListener("close",()=>{d.remove();if(btn.isConnected)btn.focus({preventScroll:true})});
  return d;
}
/* 警語：設定頁和街道上的 i 共用 */
const SAVE_NOTE=`<p><b>自動儲存</b>進度只存在這台裝置的這個瀏覽器，換電腦、換瀏覽器或清掉瀏覽資料就會不見喔。</p>
        <p><b>用 iPhone 或 iPad 玩</b>太久沒回來玩，Safari 可能會自動清掉進度。關閉遊戲前，記得按「複製進度碼」，貼到備忘錄備用，存到的就是最新進度喔！進度不見了，貼回來就能接著玩。之後又玩了，也要重新複製一次，更新進度碼存起來，舊的不會自動更新。</p>`;
bindInfo($(".keys-hint"));
/* 手機點街道不會有 click，所以按下去的時候就收起說明格子 */
$("#stage").addEventListener("pointerdown",()=>{$("#info-tip")?.classList.remove("show");infoTipBtn=null},true);
document.addEventListener("click",e=>{
  const b=e.target.closest("#info-tip [data-code]");if(!b)return;
  hideInfoTip();(b.dataset.code==="copy"?openCodeCopy:openCodePaste)($("#save-info"));
});
function openCodeCopy(btn){
  sClick();
  const code=makeProgressCode(),d=codeBox(btn,"複製進度碼",`<p>複製後傳給自己，到另一台的「設定」按「貼上進度碼」，就能接著玩。</p>
    <textarea readonly rows="5" aria-label="進度碼"></textarea>
    <div class="cs-btns"><button class="cb-main">複製</button></div>
    <p class="cs-msg" role="status">裡面有你的角色名字和進度，只傳給自己就好。</p>`);
  const box=d.querySelector("textarea"),say=t=>d.querySelector(".cs-msg").textContent=t;
  box.value=code;box.addEventListener("focus",()=>box.select());
  d.querySelector(".cb-main").addEventListener("click",async()=>{
    let ok=false;
    try{await navigator.clipboard.writeText(code);ok=true}catch{box.focus();box.select();try{ok=document.execCommand("copy")}catch{}}
    if(ok){sGood();say("複製好了！傳給自己，再到另一台貼上。")}else{sBad();say("這個瀏覽器不能自動複製，請長按上面的文字，全選後複製。")}
  });
  d.showModal();d.querySelector(".cb-main").focus();
}
function openCodePaste(btn){
  sClick();
  const d=codeBox(btn,"貼上進度碼",`<p>把另一台複製的進度碼貼在這裡。</p>
    <textarea rows="4" aria-label="進度碼" placeholder="HK1-……" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>
    <p class="cs-msg" role="status"></p>
    <div class="cb-swap" hidden><div><small>這台現在的進度</small><b></b><span></span></div><i aria-hidden="true">→</i><div class="new"><small>換成</small><b></b><span></span></div></div>
    <div class="cs-btns"><button class="cb-main" disabled>換成這份進度</button></div>`);
  const box=d.querySelector("textarea"),msg=d.querySelector(".cs-msg"),swap=d.querySelector(".cb-swap"),go=d.querySelector(".cb-main");
  const fill=(el,name,xp,lit,cards)=>{el.querySelector("b").textContent=name;el.querySelector("span").textContent=`Lv.${levelOf(xp)}・燈籠 ${lit} / ${TOTAL_LIT}・詞卡 ${cards} 張`};
  let got=null;
  const check=()=>{
    got=null;let text="";
    try{got=readProgressCode(box.value)}catch(e){text=typeof e==="string"?e:"這串進度碼讀不出來，回原本那台再複製一次吧。"}
    if(got){
      const [now,next]=swap.querySelectorAll("div");
      fill(now,playerName.textContent,state.xp,state.lit,state.wordCards.size);
      fill(next,got.name,Number.isFinite(got.data.xp)?got.data.xp:0,got.lit,got.cards);
      text="換了以後，這台現在的進度會被蓋掉，救不回來喔。";
    }
    msg.textContent=text;msg.classList.toggle("bad",!got&&!!text);swap.hidden=!got;go.disabled=!got;
  };
  box.addEventListener("input",check);
  go.addEventListener("click",()=>{
    if(!got)return;
    useProgress(got);d.close();closePanel();sFanfare();
    toast(`進度換好了，歡迎回來，${playerName.textContent}！`);
  });
  d.showModal();box.focus();
}
