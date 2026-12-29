/* 拼音磚（老戲院修字幕）：看客語字、聽錄音，用拼音鍵盤把字幕補回來，拼對字幕變亮，再開口唸，唸對畫面才清楚、電影繼續放。
   步驟、題目、判定照 demo_v2/classroom-stage-3.html */
GAMES.pinyin=(()=>{
  const ABC=[..."abcdefghijklmnopqstuvxz"],TONE=["ˋ","ˇ","ˊ"],KEY={2:"ˊ",6:"ˊ",3:"ˇ",4:"ˋ"}; /* 6 是注音鍵盤的二聲位置，和客語鍵盤一致 */
  const norm=s=>s.replace(/\s+/g," ").trim();
  let m,li,list,at,typed,stage,wrong,right,mic,run=0,shown=new Set(); /* shown：已經修好的畫面 */
  const q=()=>list[at];
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
  const later=(fn,ms)=>{const r=run;setTimeout(()=>{if(r===run&&state.inModule&&quiz.def===m)fn()},ms)};
  const say=(h,cls="")=>{const p=$("#pn-say");p.className="ls-say "+cls;p.innerHTML=h};

  function build(def){
    m=def;li=0;
    const key=(t,cls,d=t)=>`<button class="pn-k ${cls}" data-t="${d}">${t}</button>`;
    $("#module-root").innerHTML=`
    <section id="module-screen" class="story g-listen g-pin g-cine">
      <img class="ou-bg" src="assets/template-preview/scene-cinema-bg.webp" alt="">
      ${GAMES.head(m)}
      <div class="ls-tabs" id="ls-tabs" role="group" aria-label="選課"></div>
      <div class="ci-body">
        <div class="ci-show">
          <div class="ci-screen"><div class="ci-pic"><img id="ci-pic" alt=""><span class="ci-tag" id="ci-tag"></span></div>
            <div class="ci-sub"><p><b id="pn-w"></b><span id="pn-c"></span></p>
              <div class="pn-slot" id="pn-slot" aria-live="polite"></div><p class="ci-hint" id="ci-hint" hidden></p></div></div>
          <div class="ci-film" id="ci-film" aria-hidden="true"></div>
        </div>
        <div class="ci-panel">
          <h3 id="ci-h">把字幕的拼音補回來</h3>
          <div class="ci-top"><button class="mod-btn slant-sm" id="pn-again">${icon("volume")}<span>再聽一次</span></button>
            <button class="mod-btn slant-sm" id="pn-peek" aria-pressed="false">看提示</button>
            <button class="mod-btn slant-sm ls-skip" id="pn-skip">跳過這題</button></div>
          <p class="ls-say" id="pn-say" aria-live="polite"></p>
          <div class="pn-kb" id="pn-kb">
            <div class="pn-abc">${ABC.map(c=>key(c,"")).join("")}</div>
            <div class="pn-tone">${TONE.map(c=>key(c,"tone")).join("")}${key("空白","fn"," ")}${key("退格","fn","back")}${key("清除","fn","clear")}</div>
          </div>
          <div class="ls-btns">
            <button class="mod-btn slant-sm g-mic" id="pn-mic"></button>
            <button class="mod-btn slant-sm ls-next" id="pn-next" hidden>下一題</button>
          </div>
        </div>
      </div>
      <div class="g-over" id="g-over" hidden></div>
    </section>
    <div id="settle"></div>`;
    $("#mod-leave").addEventListener("click",leaveModule);
    $("#pn-again").addEventListener("click",()=>{if(!mic.busy())playVoice(VF+q().u)});
    $("#pn-peek").addEventListener("click",()=>{sClick();peek(!$("#pn-peek").classList.contains("on"))});
    $$("#pn-kb button").forEach(b=>b.addEventListener("click",()=>press(b.dataset.t)));
    $("#pn-next").addEventListener("click",()=>{sClick();go()});
    $("#pn-skip").addEventListener("click",()=>{sClick();go()});
    mic=HakkaSpeak.mic($("#pn-mic"),{target:()=>({text:q().w,pinyin:q().p}),
      onState:(k,t)=>say(k==="rec"?"聆聽中⋯⋯唸完請點「送出」":k==="judging"?"評分中⋯⋯":t),onResult:result});
    document.removeEventListener("keydown",onKey);document.addEventListener("keydown",onKey);
    start();
  }
  function start(){
    list=shuffle(PINYIN_DATA[li].w);at=0;right=0;shown=new Set();
    list.forEach(w=>{new Image().src="assets/pinyin/"+w.f});
    $("#g-over").hidden=true;
    $("#ls-tabs").innerHTML=PINYIN_DATA.map((L,i)=>{const [a,b]=L.g.split(" ");return `<button class="slant-sm${i===li?" on":""}" data-i="${i}" aria-pressed="${i===li}"><small>${b}</small>${a}</button>`}).join("");
    $$("#ls-tabs button").forEach(b=>b.addEventListener("click",()=>{sClick();li=+b.dataset.i;start()}));
    markParts(m,li);show();
  }
  function peek(on){
    const b=$("#pn-peek");b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);b.textContent=on?"隱藏提示":"看提示";
    const h=$("#ci-hint");h.hidden=!on;h.textContent=on?q().p:"";
  }
  /* 底下的電影膠卷：修好一段，就多一格彩色畫面 */
  function film(){
    $("#ci-film").innerHTML=list.map((w,i)=>`<i class="${shown.has(i)?"ok":i<at?"skip":""}${i===at?" now":""}">${shown.has(i)?`<img src="assets/pinyin/${w.f}" alt="">`:i+1}</i>`).join("");
  }
  function show(){
    run++;mic.abort();stopVoice();typed="";stage="spell";wrong=0;
    $("#mod-qcount").textContent=`第 ${at+1} 題 / ${list.length}　答對 ${right}`;
    film();$("#ci-pic").src="assets/pinyin/"+q().f;$("#ci-tag").textContent="字幕不見了";$("#ci-h").textContent="把字幕的拼音補回來";
    const s=$("#module-screen");s.classList.remove("solved","spelled");
    $("#pn-w").textContent=q().w;$("#pn-c").textContent=q().c;
    $("#pn-next").hidden=true;$("#pn-next").textContent=at+1<list.length?"下一題":"看成績";$("#pn-skip").disabled=false;
    peek(false);render();
    later(()=>{if(!voice)playVoice(VF+q().u)},at?300:800);
  }
  function press(t){
    if(stage!=="spell")return;
    if(t==="back")typed=[...typed].slice(0,-1).join("");else if(t==="clear")typed="";else typed+=t;
    beep(t==="back"||t==="clear"?300:420+typed.length*18,.05,"triangle",.05);render(true);
  }
  function onKey(e){
    if(!state.inModule||quiz.def!==m||stage!=="spell"||!$("#g-over")?.hidden||e.ctrlKey||e.altKey||e.metaKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
    /* 注音輸入法開著時收到的是 Process 或注音符號，改看實際按了哪一顆鍵 */
    const ime=(e.key==="Process"||/[\u3100-\u312f]/.test(e.key))&&/^(?:Key|Digit)(\w)$/.exec(e.code);
    const k=ime?ime[1].toLowerCase():e.key.length===1?e.key.toLowerCase():e.key,t=ABC.includes(k)?k:KEY[k]||(TONE.includes(k)?k:k===" "?" ":k==="Backspace"?"back":"");
    if(!t)return;
    e.preventDefault();e.stopPropagation();
    const b=$$("#pn-kb button").find(x=>x.dataset.t===t);b?.classList.add("hit");setTimeout(()=>b?.classList.remove("hit"),110);
    press(t);
  }
  function render(typing){
    const s=$("#pn-slot"),t=norm(typed),goal=norm(q().p);
    s.className="pn-slot"+(typed?"":" empty");
    if(!typed){s.textContent="拼音不見了";say("聽錄音，用鍵盤拼出客語拼音。");return}
    s.innerHTML=typed.split(/(\s+)/).filter(Boolean).map(x=>/^\s/.test(x)?"<i></i>":`<b>${x}</b>`).join("");
    if(t===goal){
      stage="say";s.classList.add("ok");sGood();stopVoice();
      $("#module-screen").classList.add("spelled");$("#ci-tag").textContent="字幕修好了，唸出來就能繼續放映";$("#ci-h").textContent="照著字幕唸出來";
      say("拼對了，接下來開口唸看看！點「開始唸」，唸完再點「送出」。","good");
    }else if(goal.startsWith(t))say("");
    else{s.classList.add("bad");if(typing)sBad();say("這裡拼錯囉，點「退格」試試看","bad")}
  }
  function result(r){
    if(stage!=="say")return;
    if(r.down){say(HakkaSpeak.DOWN,"bad");$("#pn-next").hidden=true;return} /* 服務暫停時這題不算，可以先跳過 */
    $("#pn-skip").disabled=false;
    if(r.silent){say("沒聽到聲音，請靠近麥克風再唸一次。");return}
    if(r.pass){passed();return}
    sBad(true);wrong++;
    say("還差一點點，按「再聽一次」跟著唸看看。"+(wrong>=3?"<br>這題先到這裡，可以按「下一題」繼續，也可以再唸一次。":""),"bad");
    if(wrong>=3)$("#pn-next").hidden=false;
  }
  function passed(){
    stage="done";right++;sGood(true);peek(false);
    $("#module-screen").classList.add("solved");
    $("#mod-qcount").textContent=`第 ${at+1} 題 / ${list.length}　答對 ${right}`;
    say(`唸對了：${q().w}`,"good");
    shown.add(at);film();$("#ci-tag").textContent="";$("#ci-h").textContent="電影繼續放映！";
    const n=$("#pn-next");n.hidden=false;later(()=>n.focus({preventScroll:true}),60);
  }
  function go(){at++;at<list.length?show():over()}
  function over(){
    run++;mic.abort();stopVoice();stage="over";sFanfare();
    const n=list.length;
    quiz.correct=right;quiz.total=n;quiz.scores=list.map((_,i)=>i<right?100:0);
    GAMES.over(m,{rec:[right,n],title:`${PINYIN_DATA[li].g} 完成！`,big:`${right} / ${n}`,text:right===n?"字幕全部修好，電影放完了！":`修好 ${right} 段字幕，剩下的可以再玩一次。`,
      part:{i:li,names:PINYIN_DATA.map(x=>x.g),ok:right>=Math.ceil(n*.6),need:"通過六成",go:i=>{li=i;start()}},btns:[["再玩一次",start]]});
  }
  return {build,stop(){run++;mic?.abort();stage="over";document.removeEventListener("keydown",onKey)}};
})();
