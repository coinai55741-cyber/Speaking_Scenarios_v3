/* 我要吃早餐：看桌上的食物，用客語說出名稱；五題，最後一題要說出兩樣。
   題目、判定、星星照 demo_v2/breakfast */
GAMES.breakfast=(()=>{
  const FOODS=[{w:"飯",p:"fan",c:"白飯",f:"rice"},{w:"卵包",p:"lonˋ bauˊ",c:"荷包蛋",f:"egg"},{w:"蘿蔔粄",p:"loˇ ped banˋ",c:"蘿蔔糕",f:"radish-cake"},
    {w:"豬肉包仔",p:"zuˊ ngiugˋ bauˊ eˋ",c:"豬肉包",f:"pork-bun"},{w:"豆乳",p:"teu nen",c:"豆漿",f:"soy-milk"},{w:"麵包",p:"mien bauˊ",c:"麵包",f:"bread"},{w:"牛乳",p:"ngiuˇ nen",c:"牛奶",f:"milk"}];
  const Q=[["飯"],["卵包"],["蘿蔔粄"],["豆乳"],["麵包","牛乳"]].map(a=>a.map(w=>FOODS.find(f=>f.w===w)));
  let m,at,star,missed,fails,fin,mic,mine="",solved,down,run=0;
  const q=()=>Q[at];
  const later=(fn,ms)=>{const r=run;setTimeout(()=>{if(r===run&&state.inModule&&quiz.def===m)fn()},ms)};
  const say=(h,cls="")=>{const p=$("#bf-say");p.className="ls-say "+cls;p.innerHTML=h};
  const words=py=>q().map(f=>`<p><b>${f.w}</b>${py?`<small>${f.p}</small>`:""}</p>`).join("");

  function build(def){
    m=def;
    $("#module-root").innerHTML=`
    <section id="module-screen" class="story g-listen g-bf">
      ${GAMES.head(m)}
      <div class="mod-body">
        <div class="scene-wrap">${stageHTML(m)}</div>
        <div class="mod-controls bf-card">
          <div class="bf-top"><p class="bf-ask" id="bf-ask"></p><div class="bf-stars" id="bf-stars" aria-label="答題星星"></div></div>
          <p class="ls-say" id="bf-say" aria-live="polite"></p>
          <div class="bf-pad">
            <button class="mod-btn slant-sm" id="bf-peek" aria-pressed="false">提示</button>
            <button class="mod-btn slant-sm" id="bf-words">單字</button>
            <button class="mod-btn slant-sm g-mic" id="bf-mic"></button>
            <button class="mod-btn slant-sm" id="bf-mine" disabled>${icon("volume")}<span>聽自己唸</span></button>
            <button class="mod-btn slant-sm" id="bf-retry">重唸</button>
          </div>
          <div class="bf-foot"><button class="bf-skip" id="bf-skip">跳過這題</button><button class="mod-btn slant-sm go" id="bf-next" disabled>下一題</button></div>
        </div>
      </div>
      <div class="bf-book" id="bf-book" hidden><div class="bf-page"><h3>早餐單字<button class="slant-sm" id="bf-close">關閉</button></h3>
        <div class="bf-list">${FOODS.map(f=>`<div><img src="${BF(f.f)}" alt=""><b>${f.w}</b><small>${f.c}</small><i>${f.p}</i></div>`).join("")}</div></div></div>
      <div class="g-over" id="g-over" hidden></div>
    </section>
    <div id="settle"></div>`;
    $("#mod-leave").addEventListener("click",leaveModule);
    $("#bf-peek").addEventListener("click",()=>{sClick();peek(!$("#bf-peek").classList.contains("on"))});
    $("#bf-mine").addEventListener("click",()=>{if(mine&&!mic.busy())playVoice(mine)});
    $("#bf-retry").addEventListener("click",()=>{sClick();show(true)});
    $("#bf-skip").addEventListener("click",()=>{sClick();next()});
    $("#bf-next").addEventListener("click",()=>{sClick();next()});
    const book=on=>{sClick();$("#bf-book").hidden=!on;if(on)$("#bf-close").focus({preventScroll:true})};
    $("#bf-words").addEventListener("click",()=>{if(!mic.busy())book(true)});
    $("#bf-close").addEventListener("click",()=>book(false));
    $("#bf-book").addEventListener("click",e=>{if(e.target.id==="bf-book")book(false)});
    mic=HakkaSpeak.mic($("#bf-mic"),{idle:"換你說",stop:"說完了",
      target:()=>({parts:q().map(f=>({text:f.w,pinyin:f.p}))}),
      onState:(k,t)=>{if(k==="live")return;$("#mod-bubble").innerHTML=`<b>${m.say}</b>`;meSay(k==="rec"?'<span class="st-wave"><i></i><i></i><i></i><i></i><i></i></span>':ST_DOTS);
        say(k==="rec"?"錄音中，說完再按一次。":k==="judging"?"辨識中⋯⋯":t)},onResult:result});
    begin();
  }
  function begin(){at=0;star=new Set();missed=new Set();fin=new Set();fails={};$("#g-over").hidden=true;show()}
  function stars(){$("#bf-stars").innerHTML=Q.map((_,i)=>starSVG(star.has(i))).join("")}
  function dropMine(){if(mine)URL.revokeObjectURL(mine);mine="";$("#bf-mine").disabled=true}
  function peek(on){const b=$("#bf-peek");b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);b.textContent=on?"收起提示":"提示";
    hintCloud(on?{w:q().map(f=>f.w).join("、"),py:q().map(f=>f.p).join("、")}:null)}
  function show(again){
    run++;mic.abort();stopVoice();dropMine();solved=false;if(!again)down=false;
    $("#mod-qcount").textContent=`第 ${at+1} 題 / ${Q.length}`;
    $("#module-screen").classList.remove("solved");
    $("#mod-bubble").innerHTML=`<b>${m.say}</b>`;meSay(ST_DOTS);
    if(!again)tableTop({},{imgs:q().map(f=>BF(f.f))});
    $("#bf-ask").textContent=q().length>1?"看圖片，說出這兩樣食物的名稱。":"看圖片，說出食物名稱。";
    const n=$("#bf-next");n.disabled=true;n.textContent=Q.some((_,i)=>i>at&&!fin.has(i))?"下一題":"完成測驗";$("#bf-skip").disabled=false;
    say(down?HakkaSpeak.DOWN:"",down?"bad":"");peek(false);stars();
  }
  function result(r){
    if(r.wav){dropMine();mine=URL.createObjectURL(r.wav);$("#bf-mine").disabled=false}
    meSay(ST_DOTS);
    if(r.down){down=true;say(HakkaSpeak.DOWN,"bad");$("#bf-next").disabled=true;return} /* 服務暫停時這題不算，可以先跳過 */
    if(r.silent){say("沒有聽清楚聲音，請再唸一次。");return}
    down=false;$("#bf-skip").disabled=false;
    if(!r.pass){
      sBad(true);missed.add(at);fails[at]=(fails[at]||0)+1;
      if(r.partial)meSay(q().map((f,i)=>`<p><b>${r.okParts[i]?f.w:"⋯⋯"}</b></p>`).join(""));
      $("#mod-bubble").innerHTML="<b>再試一次！</b>";
      const more=fails[at]>=3;if(more)fin.add(at);
      say((r.partial?"還少了一樣喔！":r.unheard?"沒有聽清楚，請再唸一次。":"發音還不太一樣，再試一次。")+(more?"<br>這題先到這裡，可以按「下一題」繼續，也可以再唸一次。":""),"bad");
      $("#bf-next").disabled=!more;
      return;
    }
    const before=missed.has(at),had=star.has(at);
    if(!before)star.add(at);
    solved=true;fin.add(at);sGood(true);stars();peek(false);$("#module-screen").classList.add("solved");
    $("#mod-bubble").innerHTML="<b>唸對了！</b>";meSay(words(true));
    const fl=$("#food-layer");fl.classList.remove("pop","cheer");void fl.offsetWidth;fl.classList.add("cheer");
    if(!before&&!had)$("#bf-stars").children[at].classList.add("got");
    say(q().length>1?"答對了！這兩樣就是句子裡的食物。":before?"答對了！":"答對了！得到一顆星星。","good");
    const n=$("#bf-next");n.disabled=false;later(()=>n.focus({preventScroll:true}),60);
  }
  /* 跳過的題目留著，最後要回來答完才能點燈；唸對，或試過三次，都算答完 */
  function next(){const k=Q.findIndex((_,i)=>i>at&&!fin.has(i));if(k<0)over();else{at=k;show()}}
  function over(){
    run++;mic.abort();stopVoice();dropMine();sFanfare();
    const n=star.size,all=n===Q.length,skip=Q.length-fin.size;
    quiz.correct=n;quiz.total=Q.length;quiz.scores=Q.map((_,i)=>star.has(i)?100:0);
    GAMES.over(m,{rec:[n,Q.length],title:skip?"還沒答完喔！":all?"恭喜你完成第 1 課「𠊎好食个東西」！":"完成第 1 課！",big:`${n} 顆星`,
      text:skip?`還有 ${skip} 題跳過了，全部答完才能點亮燈籠。`:all?"看懂食物圖片・選出生詞・認得拼音・完成第 1 課測驗":`你拿到 ${n} 顆星，可繼續挑戰滿星喔！`,
      stats:`<div class="bf-end${skip?" lock":""}"><img src="assets/breakfast/medal.webp" alt="完成測驗獎牌"><div>${Q.map((_,i)=>starSVG(star.has(i))).join("")}</div></div>`,
      todo:skip?["回去答完",()=>{at=-1;$("#g-over").hidden=true;next()}]:null,btns:[["再玩一次",begin]]});
  }
  return {build,stop(){run++;mic?.abort();mic=null;if(mine)URL.revokeObjectURL(mine);mine=""}};
})();
