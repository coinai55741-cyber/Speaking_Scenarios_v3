/* AI 考官口說測驗：網路世界（8 題）、巷口帶路（10 題）共用。
   步驟照 demo_v2/networld 與 village-walk：開始挑戰 → 看圖想一想 → 錄音 → 再按一次送出 → 辨識＋AI 考官評分 → 講評 → 下一題 → 結算成績。
   服務暫停時停在題目頁、不給分數；題目可以翻頁略過，全部答完才能點燈 */
const examGame=C=>{
  const Q=EXAM_DATA[C.data],A=`assets/${C.data}/`,N=Q.length;
  const AI_DOWN=HakkaSpeak.AI_DOWN,SILENT="沒有聽清楚你的回答，請再錄一次。";
  let m,at=0,view="cover",st="idle",rec=[],lock=-1,tape=null,own=null,timer=0,sec=0,hint=false,run=0;
  const esc=t=>String(t??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
  const mmss=n=>`${String(n/60|0).padStart(2,"0")}:${String(n%60).padStart(2,"0")}`;
  const hush=()=>{own?.pause();own=null;$$(".ex-own.playing").forEach(b=>b.classList.remove("playing"))};
  const halt=()=>{run++;clearInterval(timer);tape?.abort();stopVoice();hush();st="idle"};
  const wipe=()=>{rec.forEach(r=>r?.url&&URL.revokeObjectURL(r.url));rec=Array(N).fill(null)};
  const note=(t,k="")=>{const n=$("#ex-note");if(n){n.textContent=t;n.className="ex-note "+k}};
  const count=()=>rec.filter(Boolean).length;
  const mean=()=>{const d=rec.filter(Boolean);return d.length?Math.round(d.reduce((s,r)=>s+r.score,0)/d.length):0};
  function listen(i,b){
    const same=b.classList.contains("playing");stopVoice();hush();if(same||!rec[i]?.url)return;
    own=new Audio(rec[i].url);b.classList.add("playing");own.onended=hush;own.play().catch(hush);
  }

  async function judge(q,text,dur){
    const c=new AbortController(),t=setTimeout(()=>c.abort(),29000); /* 後端會換模型重試，最久約 24 秒 */
    try{
      const r=await fetch(HakkaSpeak.API+"judge",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(C.prompt(q,text,dur)),signal:c.signal});
      if(r.ok){
        const d=await r.json(),n=d.score==null||d.score===""?NaN:Number(d.score);
        if(Number.isFinite(n))return {score:Math.min(100,Math.max(60,Math.round(n))),relevance:d.relevance||C.say[0],vocabulary:d.vocabulary||C.say[1],grammar:d.grammar||C.say[2],critique:d.critique||C.say[3],target:q.target||""} /* 示範只用題目自己的，不顯示 AI 編的客語 */;
      }
    }catch(e){console.warn("[AI 考官]",e.message)}finally{clearTimeout(t)}
    return null; /* 連不上就不給分數 */
  }

  function build(def){
    m=def;rec=Array(N).fill(null);
    $("#module-root").innerHTML=`
    <section id="module-screen" class="story g-exam ${C.cls}">
      <img class="ou-bg" src="assets/template-preview/${C.bg}" alt="">
      ${GAMES.head(m)}
      <div class="ex-start" id="ex-start">
        <img src="${A}cover.webp" alt="${m.name}">
        <div><h3>${C.title}</h3><p>${C.intro}</p><ul>${C.facts.map(f=>`<li>${f}</li>`).join("")}</ul><button class="mod-btn slant-sm go" id="ex-go">開始挑戰</button></div>
      </div>
      <div class="ex-play" id="ex-play" hidden>
        <figure class="ex-pic" id="ex-pic"><figcaption></figcaption><img alt=""><span class="ex-stamp"></span></figure>
        <div class="ex-side" id="ex-side"></div>
        <ol class="ex-trail" id="ex-trail" aria-label="挑戰進度"></ol>
      </div>
      <div class="g-over" id="g-over" hidden></div>
    </section>
    <div id="settle"></div>`;
    $("#mod-leave").addEventListener("click",leaveModule);
    $("#ex-go").addEventListener("click",()=>{sFanfare();go(0,"ask")});
    $("#ex-pic").addEventListener("click",e=>e.currentTarget.classList.toggle("zoom"));
    begin();
  }
  function begin(){halt();wipe();at=0;lock=-1;view="cover";$("#g-over").hidden=true;$("#ex-play").hidden=true;$("#ex-start").hidden=false;$("#mod-qcount").textContent=""}
  function go(i,v){
    halt();
    const moved=i!==at||view==="cover";at=i;view=v;hint=false;
    $("#ex-start").hidden=true;$("#ex-play").hidden=false;$("#g-over").hidden=true;
    const p=$("#ex-pic"),img=p.querySelector("img");
    img.src=`${A}q${at+1}${v==="ask"?"a":"b"}.webp`;img.alt=`第 ${at+1} 題情境圖：${Q[at].t}`;
    p.querySelector("figcaption").innerHTML=C.bar(at,m);
    p.className="ex-pic";void p.offsetWidth;p.classList.add(v==="done"?"cheer":moved?"in":"still");
    if(C.walk&&moved)playVoice(A+"walk.mp3");
    if(i+1<N)["a","b"].forEach(k=>{new Image().src=`${A}q${i+2}${k}.webp`});
    draw();
  }
  function trail(){
    $("#mod-qcount").textContent=C.points?`目前得分 ${count()*10} 分`:`第 ${at+1} 題 / ${N}`;
    $("#ex-trail").innerHTML=Q.map((q,i)=>`<li class="${rec[i]?"ok ":""}${i===at?"now":""}" title="${q.t}"><b>${rec[i]?"✓":i+1}</b></li>`).join("");
  }
  const head=q=>`<div class="ex-head"><small class="slant-sm">第 ${at+1} 題${q.kind?`・${q.kind}`:""}</small><b>${q.t}</b></div>`;
  function draw(){trail();view==="ask"?ask():done()}
  function ask(){
    const q=Q[at];
    $("#ex-side").innerHTML=`${head(q)}
      <div class="ex-q"><p>${q.q}</p>${q.tip?`<div class="ex-tip"><i>作答提示</i>${q.tip}</div>`:""}</div>
      ${q.hint?`<button class="mod-btn slant-sm ex-hint" id="ex-hint" aria-expanded="false">觀察提示</button><div class="ex-tip" id="ex-tip" hidden><i>觀察提示</i>${q.hint}</div>`:""}
      <div class="ex-rec"><button class="g-mic mod-btn slant-sm" id="ex-mic"></button><time id="ex-time">00:00</time></div>
      <p class="ex-note" id="ex-note" role="status" aria-live="polite"></p>
      ${C.flip?`<div class="ex-nav"><button class="mod-btn slant-sm" id="ex-prev">上一頁</button><button class="mod-btn slant-sm" id="ex-next">下一頁</button></div>`:""}`;
    $("#ex-mic").addEventListener("click",record);
    $("#ex-hint")?.addEventListener("click",()=>{sClick();hint=!hint;$("#ex-tip").hidden=!hint;$("#ex-hint").setAttribute("aria-expanded",hint)});
    $("#ex-prev")?.addEventListener("click",()=>{sClick();at?go(at-1,rec[at-1]?"done":"ask"):begin0()});
    $("#ex-next")?.addEventListener("click",()=>{sClick();rec[at]?go(at,"done"):next()});
    ui();note("想好後，按下麥克風開始說話。");
  }
  /* 回封面，不清掉已答的題目 */
  function begin0(){halt();view="cover";$("#ex-play").hidden=true;$("#ex-start").hidden=false;$("#mod-qcount").textContent=""}
  function ui(){
    const b=$("#ex-mic");if(!b)return;
    b.innerHTML=icon("mic")+`<span>${st==="rec"?"說完了，送出":st==="wait"?"評分中⋯⋯":C.recLabel}</span>`;
    b.classList.toggle("on",st==="rec");b.disabled=st==="wait";$("#ex-time").textContent=mmss(sec);$("#ex-pic").classList.toggle("rec",st==="rec");
    if($("#ex-hint")&&st==="rec"&&hint){hint=false;$("#ex-tip").hidden=true}
    if($("#ex-next"))$("#ex-next").disabled=st==="wait";
  }
  async function record(){
    if(st==="rec")return send();
    if(st!=="idle")return;
    halt();const r=run;st="wait";sec=0;ui();note("正在開啟麥克風⋯⋯");
    tape=tape||HakkaSpeak.tape();
    try{if(!await tape.start()||r!==run)return}
    catch(e){if(r===run){st="idle";ui();note("請允許瀏覽器使用麥克風後再試一次。","bad")}return}
    st="rec";ui();note("錄音中⋯⋯再按一次就會停止，並送出評分。","on");
    timer=setInterval(()=>{sec++;$("#ex-time").textContent=mmss(sec);if(sec>=60)send()},1000);
  }
  async function send(){
    if(st!=="rec")return;
    const r=run,q=Q[at],dur=Math.max(1,sec);clearInterval(timer);st="wait";ui();note("正在辨識你說的話，請稍候⋯⋯","on");
    const tell=t=>{if(r===run)note(t,"on")};
    let calm=HakkaSpeak.wait(tell);
    const x=await tape.stop();calm();if(r!==run){x?.url&&URL.revokeObjectURL(x.url);return}
    const text=x?(x.text===null?null:x.text.trim()):null;
    if(text){note("聽清楚了！AI 考官評分中，請稍候⋯⋯","on");calm=HakkaSpeak.wait(tell,"ai")}
    const res=text?await judge(q,text,dur):null;calm();
    if(r!==run){x?.url&&URL.revokeObjectURL(x.url);return}
    st="idle";
    if(!res){
      x?.url&&URL.revokeObjectURL(x.url);lock=text===""?-1:at;ui();sBad();
      note(text===null?HakkaSpeak.DOWN:text===""?SILENT:AI_DOWN,text===null?"bad":text===""?"warn":"ai");return;
    }
    if(rec[at]?.url)URL.revokeObjectURL(rec[at].url);
    lock=-1;rec[at]={...res,text,url:x.url,dur};
    go(at,"done");sGood("done");setTimeout(()=>beep(1568,.2,"triangle",.05),260);
  }
  function done(){
    const q=Q[at],r=rec[at],last=at===N-1||count()===N;
    $("#ex-pic .ex-stamp").innerHTML=C.points?"辨識成功<small>本題 +10 分</small>":"回答完成！";
    $("#ex-side").innerHTML=`${head(q)}
      <div class="ex-res${r.score>=80?"":" mid"}"><div class="ex-score"><small>AI 考官</small><b>${r.score}</b><i>分</i></div>
        <dl>${C.points?"":`<dt>你說的是</dt><dd class="said">${esc(r.text)}</dd>`}<dt>${C.criLabel}</dt><dd>${esc(r.critique)}</dd><dt>${C.tarLabel}</dt><dd class="tar">${esc(r.target)}</dd></dl>
        ${q.done&&r.score>=80?`<p class="ex-well">${q.done}</p>`:""}</div>
      <div class="ex-btns"><button class="mod-btn slant-sm ex-own" id="ex-own">${icon("volume")}<span>聽我的錄音</span></button><button class="mod-btn slant-sm" id="ex-redo">重新錄音</button>
        <button class="mod-btn slant-sm go" id="ex-ok">${last?C.finish:"下一題"}</button></div>`;
    $("#ex-own").addEventListener("click",e=>listen(at,e.currentTarget));
    $("#ex-redo").addEventListener("click",()=>{sClick();go(at,"ask")});
    $("#ex-ok").addEventListener("click",()=>{sClick();next()});
    $("#ex-ok").focus({preventScroll:true});
  }
  function next(){count()<N&&at<N-1?go(at+1,rec[at+1]?"done":"ask"):over()}
  function over(){
    halt();sFanfare();view="over";
    const n=count(),all=n===N;
    quiz.total=N;quiz.correct=n;quiz.scores=rec.map(r=>r?r.score:0);
    GAMES.over(m,{rec:[mean(),100],title:all?C.win:"測驗結算成績",big:`<img class="ou-badge${all?"":" lock"}" src="${A}badge.webp" alt="${C.badge}徽章${all?"":"（還沒解鎖）"}"><span class="ex-avg"><small>平均總分</small>${mean()}<i>/ 100</i></span>`,
      text:all?C.winText:`完成 ${n} / ${N} 題，全部答完才能點亮燈籠，拿到「${C.badge}」徽章。`,
      stats:`<div class="ex-list" tabindex="0" aria-label="每一題的成績">${Q.map((q,i)=>{const r=rec[i];return `<article class="${r?r.score>=80?"":"mid":"none"}"><h4><span>第 ${i+1} 題</span>${q.t}<em>${r?r.score+" 分":"未作答"}</em></h4><p>${q.q}</p>
        ${r?`${C.points?"":`<p class="said"><i>作答</i>${esc(r.text)}</p>`}<div class="ex-dims"><div><i>切題程度</i>${esc(r.relevance)}</div><div><i>${C.dims[0]}</i>${esc(r.vocabulary)}</div><div><i>${C.dims[1]}</i>${esc(r.grammar)}</div></div><p><i>總評</i>${esc(r.critique)}</p>`:""}
        <p class="tar"><i>示範</i>${esc(r?r.target:q.target)}</p>${r?`<button class="mod-btn slant-sm ex-own" data-i="${i}">${icon("volume")}<span>聽我的錄音（${r.dur} 秒）</span></button>`:""}</article>`}).join("")}</div>`,
      todo:all?null:[`回去答第 ${rec.findIndex(r=>!r)+1} 題`,()=>go(rec.findIndex(r=>!r),"ask")],btns:[["重新挑戰",begin]]});
    $$("#g-over .ex-own").forEach(b=>b.addEventListener("click",()=>listen(+b.dataset.i,b)));
  }
  return {build,stop(){halt();wipe();tape=null}};
};
/* 評分標準與回覆格式照 v2 */
const examPrompt=(intro,dims,score)=>(q,text,dur)=>({
  systemPrompt:`${intro[0]}
單元主題：${intro[1]}
題目名稱：${q.t}
測驗題目：${q.q}
作答要求：${q.rule}
標準示範：${q.target}

評分維度（滿分100分）：
${dims}

請輸出嚴格符合以下格式之 JSON 物件：
{
  "score": ${score},
  "relevance": "切題度具體評語（20-40字）",
  "vocabulary": "客語詞彙運用評語（20-40字）",
  "grammar": "語法完整度評語（20-40字）",
  "critique": "考官綜合點評，指出優點與待加強之處（40-70字）",
  "suggestedExpression": "標準道地客語示範講法"
}`,
  userPrompt:`學生作答語音轉譯文字：「${text}」（錄音時長約 ${dur} 秒）\n請依據轉譯內容進行客語評閱並回傳 JSON。`});

GAMES.networld=examGame({data:"networld",cls:"ex-net",bg:"scene-network-bg.webp",flip:true,recLabel:"開始回答",finish:"完成測驗",
  title:"口說辨識挑戰",intro:"用客語說出你的想法，完成 8 題口說挑戰！",facts:["共 8 題","使用客語回答","完成挑戰獲得徽章"],
  bar:(i,m)=>`<i></i><i></i><i></i><span>${m.name}／第 ${i+1} 題</span>`,criLabel:"考官講評",tarLabel:"客語示範金句",dims:["客語用詞道地度","語法流暢度"],
  say:["切合情境與題目要求。","客語詞彙運用適當。","語法通順完整。","作答切題，掌握客語口說表達重點。"],
  win:"恭喜完成！",badge:"網路素養小達人",winText:"你完成了「網路世界」口說辨識測驗！<br><b>善用網路・判讀資訊・尊重他人・保護個資</b>",
  prompt:examPrompt(["你是一位客家委員會「客語能力認證」口說測驗之專業資深評審委員。\n請嚴格依據國中口說情境測驗標準（四縣腔），針對學生的口語作答進行專業評分與講評。","國中第一課 網路世界"],
    "1. 切題度（35%）：是否符合情境與題目要求。\n2. 客語詞彙道地度（35%）：是否使用自然道地的客語詞彙。\n3. 語法流暢度（30%）：句型連貫性。",85)});
GAMES.walk=examGame({data:"walk",cls:"ex-walk",bg:"scene-hillview-bg.webp",points:true,walk:true,flip:true,recLabel:"開始錄音",finish:"完成挑戰",
  title:"客莊客巷學客語",intro:"走進客莊，用客語完成 10 項口說任務。",facts:["10 題口說任務","半開放＋開放口說","客語語音辨識"],
  bar:i=>`<span>客莊走讀・第 ${i+1} 站</span>`,criLabel:"走讀講評",tarLabel:"客莊示範金句",dims:["客莊詞彙道地度","語意流暢度"],
  say:["切合走讀情境與任務要求。","客語詞彙運用適當。","語意通順完整。","觀察仔細，客語表達自然通順！"],
  win:"恭喜完成客莊走讀！",badge:"客莊走讀達人",winText:"10 項客語口說任務全部完成<br>用客語說出觀察，也完成了一趟客莊文化探索。",
  prompt:examPrompt(["你是一位客家委員會「客語能力認證」口說測驗之專業資深評審委員。\n請依據情境式客莊走讀口說測驗標準（四縣腔），針對學生的口語表達進行專業評分與講評。","客莊走讀・巷口帶路"],
    "1. 切題度（35%）：是否符合走讀情境與任務要求。\n2. 客語詞彙道地度（35%）：是否使用自然道地的客莊生活詞彙。\n3. 語意完整度（30%）：句型流暢性與觀察表達。",88)});
