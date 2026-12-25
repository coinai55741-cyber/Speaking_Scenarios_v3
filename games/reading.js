/* 課文朗誦：聽示範、照課文唸、送出，唸到八成就點亮一盞燈籠。四課各 12 句。
   步驟、題目、判定照 demo_v2/classroom-stage-4.html */
GAMES.reading=(()=>{
  const PASS=.8;
  let m,li=0,at=0,passed=new Set(),mic=null,run=0,done=false;
  const L=()=>READING_DATA[li],q=()=>L().w[at];
  const later=(fn,ms)=>{const r=run;setTimeout(()=>{if(r===run&&state.inModule&&quiz.def===m)fn()},ms)};
  const plain=s=>s.replace(/[\[\]]/g,"");
  const demo=()=>{if(!mic?.busy())playVoice(READING_BASE+q().u)};

  function build(def){
    m=def;
    $("#module-root").innerHTML=`
    <section id="module-screen" class="story g-reading">
      <img class="ou-bg" src="assets/template-preview/scene-studio-bg.webp" alt="">
      ${GAMES.head(m)}
      <div class="ls-tabs" id="rg-tabs">${READING_DATA.map((l,i)=>`<button class="slant-sm" data-i="${i}">${l.g.split(" ")[0]}<b>${l.g.split(" ")[1]}</b></button>`).join("")}</div>
      <div class="rg-body">
        <div class="rg-lamps" id="rg-lamps"></div>
        <div class="rg-stage">
          <div class="rg-host"><span class="rg-air" id="rg-air">ON AIR</span><img src="${npcPortraitUrl(NPC_SPRITE[m.npc])}" alt="${plateName(NPC_LINES[m.npc].name)}"></div>
          <div class="rg-script">
            <h3>聽示範音檔，跟著朗讀這句<button class="mod-btn slant-sm" id="st-play">${icon("volume")}<span>再聽一次</span></button></h3>
            <div class="rg-line" id="rg-line"></div>
            <div class="rg-res" id="rg-res" aria-live="polite"><b></b><i><u></u></i><span></span></div>
          </div>
        </div>
        <div class="rg-dock">
          <button class="mod-btn slant-sm" id="rg-skip">跳過這句</button>
          <button class="mod-btn slant-sm g-mic" id="rg-mic"></button>
          <button class="mod-btn slant-sm go" id="rg-next">下一句</button>
        </div>
      </div>
      <div class="g-over" id="g-over" hidden></div>
    </section>
    <div id="settle"></div>`;
    $("#mod-leave").addEventListener("click",leaveModule);
    $$("#rg-tabs button").forEach(b=>b.addEventListener("click",()=>{sClick();li=+b.dataset.i;start()}));
    $("#st-play").addEventListener("click",()=>voice?stopVoice():demo());
    $("#rg-skip").addEventListener("click",()=>{sClick();step()});
    $("#rg-next").addEventListener("click",()=>{sClick();step()});
    mic=HakkaSpeak.mic($("#rg-mic"),{idle:"開始朗讀",stop:"送出",sec:25,target:()=>({text:plain(q().s),ratio:PASS}),
      onState:(k,t)=>{
        const s=$("#module-screen");s.classList.toggle("onair",k==="rec"||k==="live");
        if(k==="rec")res("","聆聽中⋯⋯唸完請點擊「送出」");else if(k==="judging")res("","評分中⋯⋯");else if(k==="slow")res("",t);else if(k==="denied")res("bad",t);
      },onResult:result});
    start();
  }
  function start(){at=0;passed=new Set();done=false;$("#g-over").hidden=true;show()}
  function lamps(pop){
    $("#rg-lamps").innerHTML=L().w.map((_,i)=>`<img src="assets/scene/${passed.has(i)?"4e590780c165":"d7f9050add90"}.webp" alt="" class="${passed.has(i)?"on":""}${i===at?" now":""}${i===pop?" pop":""}" style="--y:${(Math.sin((i+.5)/L().w.length*Math.PI)*12).toFixed(1)}px">`).join("");
    $("#mod-qcount").textContent=`第 ${at+1} / ${L().w.length} 句・過 ${passed.size}`;
  }
  function res(cls,t,rate){
    const r=$("#rg-res");r.className="rg-res "+cls+(rate===undefined?"":" bar");
    r.children[0].textContent=t;r.querySelector("u").style.width=(rate||0)+"%";r.children[2].textContent="";
  }
  function show(){
    run++;mic.abort();stopVoice();$("#module-screen").classList.remove("onair");
    $$("#rg-tabs button").forEach((b,i)=>b.classList.toggle("on",i===li));
    /* 句尾的逗號是朗讀斷句用的，不顯示；[生詞] 標出來 */
    const l=$("#rg-line");l.className="rg-line";void l.offsetWidth;l.classList.add("in");
    l.innerHTML=q().s.replace(/[，、]+$/,"").replace(/\[([^\]]+)\]/g,"<em>$1</em>");
    lock(false);$("#rg-next").textContent=at===L().w.length-1?"完成本課":"下一句";
    res("","點「開始朗讀」，照上方課文唸出後再點一次「送出」");lamps();later(demo,450);
  }
  function lock(on){$("#rg-next").disabled=$("#rg-skip").disabled=on}
  function result(r){
    $("#module-screen").classList.remove("onair");
    if(r.down){res("bad",HakkaSpeak.DOWN);lock(true);return} /* 照 v2：服務暫停時鎖住這句 */
    lock(false);
    if(r.silent){sBad();res("bad","沒聽到聲音，請再唸一次");return}
    let k=0;const hit=r.hit,word=new Set();
    /* 生詞底色保留，每個字標出有沒有唸到 */
    let inW=false;[...q().s].forEach(c=>{if(c==="[")inW=true;else if(c==="]")inW=false;else if(HakkaASR.CJK.test(c)){if(inW)word.add(k);k++}});
    k=0;const l=$("#rg-line");l.className="rg-line judged";
    l.innerHTML=[...plain(q().s).replace(/[，、]+$/,"")].map(c=>HakkaASR.CJK.test(c)?`<span class="${hit[k]?"hit":"miss"}${word.has(k)?" w":""}" style="--i:${k++}">${c}</span>`:c).join("");
    const pct=Math.round(r.ratio*100);
    res(r.pass?"good":"bad",r.pass?r.ok===r.n?"全部念對了，非常棒！":"通過了！":"還差一點點，再試試看！",pct);
    $("#rg-res span").textContent=`命中 ${r.ok} / ${r.n} 字　${pct}%`;
    if(r.pass){const neu=!passed.has(at);passed.add(at);lamps(neu?at:-1);sGood()}else sBad();
  }
  function step(){if(done)return;if(at<L().w.length-1){at++;show()}else over()}
  function over(){
    run++;done=true;mic.abort();stopVoice();sFanfare();
    const n=passed.size,t=L().w.length;
    quiz.correct=n;quiz.total=t;quiz.scores=L().w.map((_,i)=>passed.has(i)?100:0);
    GAMES.over(m,{title:"本課朗讀完成！",big:`${n} / ${t}`,text:`${L().g}　共通過 ${n} / ${t} 句${n===t?"，燈籠全亮了！":"，沒亮的燈籠可以再唸一次。"}`,
      btns:[["再唸一次",start],li<READING_DATA.length-1&&["下一課",()=>{li++;start()}]]});
  }
  return {build,stop(){run++;mic?.abort();mic=null}};
})();
