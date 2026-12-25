/* 聽音辨字：聽錄音，用客語鍵盤打出客語正字。步驟、題目、判定照 demo_v2/basic-listening.html */
GAMES.listen=(()=>{
  const RARE=["𤐰"]; /* 一般輸入法打不出來的字，另外給一顆鈕 */
  const clean=t=>String(t||"").replace(/\s+/g,"");
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
  let m,lessons,li,list,at,right,tries,done,kb,run=0;
  const q=()=>list[at];
  const later=(fn,ms)=>{const r=run;setTimeout(()=>{if(r===run&&state.inModule&&quiz.def===m)fn()},ms)};

  function build(def){
    m=def;li=0;
    lessons=LISTEN_DATA.filter(L=>L.g.startsWith(m.gradeKey)).map(L=>({...L,w:L.w.map(w=>({w:w.w,zh:w.zh,au:VF+w.au+".mp3",pic:"assets/listen/"+w.pic}))}));
    $("#module-root").innerHTML=`
    <section id="module-screen" class="story g-listen">
      ${GAMES.head(m)}
      <div class="mod-progress" id="mod-progress"></div>
      <div class="ls-tabs" id="ls-tabs" role="group" aria-label="選課"></div>
      <div class="mod-body">
        <div class="scene-wrap">${stageHTML(m)}</div>
        <div class="mod-controls">
          <div class="st-name slant-sm">${plateName(NPC_LINES[m.npc].name)}</div>
          <p class="ls-say" id="ls-say" aria-live="polite"></p>
          <div class="ls-ask">
            <input id="ls-inp" type="text" maxlength="12" placeholder="輸入客語正字" aria-label="輸入客語正字" autocomplete="off" autocapitalize="off" spellcheck="false">
            <button class="mod-btn slant-sm" id="ls-kb" aria-expanded="false">${icon("keyboard")}<span>客語鍵盤</span></button>
            <button class="mod-btn slant-sm ls-send" id="ls-send">送出</button>
          </div>
          <div class="ls-rare" id="ls-rare"></div>
          <div class="ls-btns">
            <button class="mod-btn slant-sm" id="ls-peek">按住看提示</button>
            <button class="mod-btn slant-sm" id="ls-again">${icon("volume")}<span>再聽一次</span></button>
            <button class="mod-btn slant-sm ls-skip" id="ls-skip">跳過這題</button>
            <button class="mod-btn slant-sm ls-next" id="ls-next" hidden>下一題</button>
          </div>
        </div>
      </div>
      <div class="g-over" id="g-over" hidden></div>
    </section>
    <div id="settle"></div>`;
    $("#mod-leave").addEventListener("click",leaveModule);
    const inp=$("#ls-inp"),peek=$("#ls-peek");
    kb=HakkaKB.mount($("#module-screen"),inp,$("#ls-kb"));
    $("#ls-send").addEventListener("click",submit);
    $("#ls-again").addEventListener("click",()=>playVoice(q().au));
    $("#ls-skip").addEventListener("click",skip);
    $("#ls-next").addEventListener("click",()=>{sClick();at++;at>=list.length?over():show()});
    inp.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Enter"&&!e.isComposing)submit()});
    inp.addEventListener("keyup",e=>e.stopPropagation());
    inp.addEventListener("input",()=>{
      if(done)return;
      meSay(inp.value?"<b></b>":ST_DOTS);
      if(inp.value)$("#me-bubble b").textContent=inp.value; /* 打到一半的字先出現在小客的泡泡裡 */
    });
    inp.addEventListener("paste",e=>{e.preventDefault();say("不可直接貼上喔 —— 自己輸入才能練習拼字。")});
    /* 提示：按住才看得到客語字，放手就收起來 */
    const on=e=>{e.preventDefault();if(!done){hintCloud({mode:"zh",zh:q().w});peek.classList.add("on")}};
    const off=()=>{if(peek.classList.contains("on")){hintCloud(null);peek.classList.remove("on")}};
    peek.addEventListener("pointerdown",on);
    ["pointerup","pointerleave","pointercancel","blur"].forEach(t=>peek.addEventListener(t,off));
    peek.addEventListener("contextmenu",e=>e.preventDefault());
    peek.addEventListener("keydown",e=>{if(e.key===" "||e.key==="Enter")on(e)});
    peek.addEventListener("keyup",e=>{if(e.key===" "||e.key==="Enter")off()});
    start();
  }
  function start(){
    list=shuffle(lessons[li].w);at=0;right=0;
    list.forEach(w=>{new Image().src=w.pic});
    $("#g-over").hidden=true;
    $("#ls-tabs").innerHTML=lessons.map((L,i)=>`<button class="slant-sm${i===li?" on":""}" data-i="${i}" aria-pressed="${i===li}"><small>${L.g}</small>${L.n}</button>`).join("");
    $$("#ls-tabs button").forEach(b=>b.addEventListener("click",()=>{sClick();li=+b.dataset.i;start()}));
    show();
  }
  const say=(t,cls)=>{const p=$("#ls-say");p.className="ls-say"+(cls?" "+cls:"");p.textContent=t};
  function show(){
    run++;done=false;tries=0;stopVoice();
    $("#mod-qcount").textContent=`第 ${at+1} 題 / ${list.length}　答對 ${right}`;
    $("#mod-progress").innerHTML=list.map((_,i)=>`<i class="${i<at?"done":i===at?"now":""}"></i>`).join("");
    const inp=$("#ls-inp");inp.value="";inp.disabled=false;inp.className="";
    $("#module-screen").classList.remove("solved");
    $("#ls-next").hidden=true;$("#ls-next").textContent=at+1<list.length?"下一題":"看成績";
    say("聽錄音，輸入客語正字。不會打客語漢字，就點「客語鍵盤」用拼音查字。");
    $("#mod-bubble").innerHTML=`<b>${m.say}</b>`;$("#mod-bubble").className="st-bubble st-npc-say";
    meSay(ST_DOTS);hintCloud(null);kb.reset();
    tableTop(m,q(),false);
    const need=RARE.filter(c=>q().w.includes(c)),box=$("#ls-rare");
    box.innerHTML=need.length?`<span>快捷難字：</span>`+need.map(c=>`<button class="slant-sm">${c}</button>`).join(""):"";
    box.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{inp.value+=b.textContent;inp.dispatchEvent(new Event("input"));inp.focus()}));
    later(()=>{if(!voice)playVoice(q().au)},at===0?700:240);
    if(!matchMedia("(pointer:coarse)").matches)later(()=>{if(!done)inp.focus()},320);
  }
  function submit(){
    if(done)return;
    const inp=$("#ls-inp"),ans=clean(inp.value);
    if(!ans){say("請先輸入客語正字再送出。");return}
    if(ans!==clean(q().w)){
      tries++;sBad();
      inp.className="";void inp.offsetWidth;inp.className="bad";later(()=>{inp.className=""},450);
      say(tries>=3?"還是不對喔。再仔細聽一次 —— 也可以點「跳過這題」看答案。":"和錄音不太一樣喔。再聽一次試試看。","bad");
      return;
    }
    right++;sGood();
    say(tries?`答對了（共試了 ${tries+1} 次）`:"一次就答對了！","good");
    reveal();
    meSay(`<b>${q().w}</b><small>${q().zh}</small>`);
    later(()=>playVoice(q().au),420);
  }
  function skip(){
    if(done)return;
    sClick();stopVoice();
    say(`已跳過這題，正確答案是「${q().w}」。`);
    reveal();meSay("");
    $("#mod-bubble").innerHTML=`<b>${q().w}</b><small>${q().zh}</small>`;
  }
  /* 答對或跳過後，圖片才翻出來 */
  function reveal(){
    done=true;
    hintCloud(null);$("#ls-peek").classList.remove("on");
    $("#ls-inp").disabled=true;$("#ls-rare").innerHTML="";kb.close();
    $("#mod-qcount").textContent=`第 ${at+1} 題 / ${list.length}　答對 ${right}`;
    $("#module-screen").classList.add("solved");
    tableTop(m,q(),true);
    const n=$("#ls-next");n.hidden=false;later(()=>n.focus({preventScroll:true}),60);
  }
  function over(){
    run++;stopVoice();sFanfare();
    const L=lessons[li],next=li+1<lessons.length;
    quiz.correct=right;quiz.total=list.length;quiz.scores=list.map((_,i)=>i<right?100:0);
    GAMES.over(m,{title:`${L.g}　${L.n} 完成！`,big:`${right} / ${list.length}`,
      text:right===list.length?"全部都答對了！":"再多練習幾次就會更熟練囉。",
      btns:[["再練一次",start],next&&["下一課",()=>{li++;start()}]]});
  }
  return {build,stop(){run++}};
})();
