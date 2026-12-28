/* 繪本朗讀〈𠊎中意讀書〉：選繪本 → 朗讀 → 先聽自己 → 送出 → 四項評語與逐字比對 → 三段都讀完看回顧。
   步驟、文字比對、評語門檻照 demo_v2/reading.js。圖：Wiehan de Jager／African Storybook，CC BY 4.0 */
GAMES.story=(()=>{
  const A="assets/story/",LINK="https://12basic.hakka.gov.tw/self_study/reading/1?dialect_id=1",FAR=n=>`https://dn9mvjhbyvvpc.cloudfront.net/self_study/reading/${n}/image/0.png`;
  const BOOKS=[
    {t:"𠊎中意讀書",pic:A+"01.jpg",d:"主角喜歡讀書，想找一個人聽故事。家人都在做什麼呢？陪主角找找看，將故事分成三段大聲朗讀出來。",open:true},
    {t:"紅色个球仔",pic:FAR(2),d:"大大的球去哪裡了？大聲地朗讀繪本，幫主角看看球最後去哪裡了。"},
    {t:"啊！有黃蚻",pic:FAR(14),d:"有蟑螂！用腳踩，用拖鞋，怎麼打也打不到，最後......。快來大聲地朗讀繪本，把蟑螂給抓住吧！"}
  ];
  const P=[
    {t:"故事開始",pg:[1,2,3,4],pic:"01.jpg",lines:["𠊎中意讀書。","𠊎做得讀分麼人聽呢？","老妹在該睡目。","𠊎做得讀分麼人聽呢？"]},
    {t:"找找家人",pg:[5,6,7],pic:"05.jpg",lines:["阿姆同阿婆都在該無閒。","𠊎做得讀分麼人聽呢？","阿爸摎阿公乜在該無閒。"]},
    {t:"讀給你聽",pg:[8],pic:"08.jpg",lines:["𠊎做得讀分麼人聽呢？ 𠊎做得讀分你聽啊！"]}
  ];
  const PHASE={ready:"準備朗讀",requesting:"開啟麥克風",recording:"正在朗讀",stopping:"整理錄音",preview:"聽聽自己",submitting:"正在送出",feedback:"本段完成"};
  const blank=()=>({blob:null,url:"",text:"",pending:null,done:false,sec:0});
  let m,ans=P.map(blank),at=0,phase="ready",stream=null,rec=null,asr=null,timer=0,t0=0,ctrl=null,run=0,sure=0;
  const busy=()=>["requesting","recording","stopping","submitting"].includes(phase);
  const punct=c=>/[\s\p{P}\p{S}]/u.test(c);
  const tell=t=>{$("#sy-say").textContent=t};
  const wipe=k=>{if(ans[k].url)URL.revokeObjectURL(ans[k].url);ans[k]=blank()};

  /* 最長共同子序列比對，標點和換行保留 */
  function align(lines,text){
    const rows=lines.map(l=>[...l].map(c=>({c,p:punct(c),hit:false}))),A=rows.flat().filter(x=>!x.p),B=[...String(text||"").normalize("NFC")].filter(c=>!punct(c)),n=A.length,k=B.length;
    const D=Array.from({length:n+1},()=>new Uint16Array(k+1));
    for(let i=1;i<=n;i++)for(let j=1;j<=k;j++)D[i][j]=A[i-1].c===B[j-1]?D[i-1][j-1]+1:Math.max(D[i-1][j],D[i][j-1]);
    let i=n,j=k,ok=0;
    while(i&&j){if(A[i-1].c===B[j-1]){A[i-1].hit=true;ok++;i--;j--}else if(D[i-1][j]>=D[i][j-1])i--;else j--}
    return {rows,ok,n,same:ok===n&&n===k};
  }
  const marked=r=>r.rows.map(l=>`<p>${l.map(x=>`<span class="${x.p?"":x.hit?"hit":"miss"}">${x.c}</span>`).join("")}</p>`).join("");
  function rate(k){
    const a=ans[k],r=align(P[k].lines,a.text),x=r.n?r.ok/r.n:0,per=a.sec/r.n;
    const flu=a.sec?x>=.8&&per>=.35&&per<=1.25?"流暢自然":x>=.6&&per<=2?"再順一點會更好":"多加練習":x>=.8?"流暢自然":x>=.6?"再順一點會更好":"多加練習";
    return {r,x,items:[["完整度",`${r.ok} / ${r.n}`],["發音",x>=.9?"極佳":x>=.75?"不錯":x>=.5?"尚可":"再加油"],["流暢度",flu],["音量",a.blob||a.text?"很清楚":"未檢測到"]],
      sub:x>=.85&&flu==="流暢自然"?"太棒了，你讀得非常標準流暢！":x>=.65?"繼續加油，你讀得不錯喔！":x>=.45?"讀得很努力，再多練習幾次會更好！":"多聽幾次客語發音，再挑戰一次喔！"};
  }
  const stickers=v=>`<div class="sy-rate">${v.items.map(([k,t],i)=>`<div style="--i:${i}"><small>${k}</small><b>${t}</b></div>`).join("")}</div>`;

  function build(def){
    m=def;P.forEach(p=>{new Image().src=A+p.pic});
    $("#module-root").innerHTML=`
    <section id="module-screen" class="story g-story">
      <img class="ou-bg" src="assets/template-preview/scene-reading-bg.webp" alt="">
      ${GAMES.head(m)}
      <div class="sy-shelf" id="sy-shelf">
        <h3><span>選擇繪本</span></h3>
        <div class="sy-books">${BOOKS.map((b,i)=>`<button class="sy-cover" data-i="${i}" ${b.open?"":"disabled"}><i><img src="${b.pic}" alt="〈${b.t}〉教材插圖"></i><small>繪本篇章 ${i+1}</small><b>${b.t}</b><p>${b.d}</p><em class="slant-sm">${b.open?"開始":"還沒開放"}</em></button>`).join("")}</div>
      </div>
      <div class="sy-play" id="sy-play" hidden>
        <nav class="sy-tabs" id="sy-tabs" aria-label="朗讀段落"></nav>
        <div class="sy-book" id="sy-book">
          <div class="sy-left"><img id="sy-pic" alt=""><p id="sy-cap"></p><div id="sy-stick"></div></div>
          <div class="sy-right"><h3><small id="sy-no"></small><b id="sy-t"></b><span class="slant-sm" id="sy-phase"></span></h3><div class="sy-text" id="sy-text"></div><p class="sy-got" id="sy-got" hidden></p></div>
        </div>
        <div class="sy-dock">
          <img src="${npcPortraitUrl(NPC_SPRITE[m.npc])}" alt="${plateName(NPC_LINES[m.npc].name)}">
          <p id="sy-say" role="status" aria-live="polite"></p>
          <div class="sy-btns">
            <button class="mod-btn slant-sm g-mic" id="sy-rec"></button>
            <button class="mod-btn slant-sm" id="st-play" hidden>${icon("volume")}<span>聽我的朗讀</span></button>
            <button class="mod-btn slant-sm" id="sy-re" hidden>重新朗讀</button>
            <button class="mod-btn slant-sm go" id="sy-send" hidden>送出朗讀</button>
            <button class="mod-btn slant-sm" id="sy-cancel" hidden>取消送出</button>
            <button class="mod-btn slant-sm go" id="sy-next" hidden></button>
          </div>
        </div>
      </div>
      <p class="sy-credit">教材與插圖：來上客〈𠊎中意讀書〉・Letta Machoga／StoryWeaver・Wiehan de Jager，<a href="https://creativecommons.org/licenses/by/4.0/deed.zh-hant" target="_blank" rel="noopener">CC BY 4.0</a></p>
      <div class="g-over" id="g-over" hidden></div>
    </section>
    <div id="settle"></div>`;
    $("#mod-leave").addEventListener("click",leaveModule);
    $$(".sy-cover img").forEach(x=>x.addEventListener("error",()=>{x.hidden=true}));
    $(".sy-cover").addEventListener("click",()=>{sFanfare();$("#sy-shelf").hidden=true;$("#sy-play").hidden=false;at=0;page()});
    $("#sy-rec").addEventListener("click",()=>phase==="recording"?finish():begin());
    $("#st-play").addEventListener("click",()=>voice?stopVoice():playVoice(ans[at].url));
    $("#sy-send").addEventListener("click",submit);
    $("#sy-cancel").addEventListener("click",()=>{const c=ctrl;ctrl=null;c?.abort();set("preview","已取消送出，錄音還在，可以重聽或再送一次。")});
    $("#sy-re").addEventListener("click",()=>{
      if(busy())return;sClick();
      /* 已經送出過的段落，要再按一次才清掉 */
      if(ans[at].done&&!sure){sure=1;$("#sy-re").textContent="確定重讀";tell("要清除這一段的錄音，重新朗讀嗎？其他段落會保留。再按一次就清除。");return}
      stopVoice();wipe(at);page();
    });
    $("#sy-next").addEventListener("click",()=>{if(!ans[at].done)return;sClick();if(at<P.length-1){at++;page()}else over()});
    shelf();
  }
  function shelf(){
    run++;quiet();ans.forEach((_,k)=>wipe(k));at=0;phase="ready";
    $("#g-over").hidden=true;$("#sy-play").hidden=true;$("#sy-shelf").hidden=false;$("#mod-qcount").textContent="";
  }
  /* 停掉錄音、辨識、上傳 */
  function quiet(){
    clearInterval(timer);stopVoice();const c=ctrl;ctrl=null;c?.abort();asr?.abort();asr=null;
    if(rec&&rec.state!=="inactive"){rec.onstop=null;rec.stop()}rec=null;
    if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;muteBgm(false)}
  }
  function page(){
    run++;stopVoice();sure=0;
    const p=P[at],a=ans[at],b=$("#sy-book");
    b.classList.remove("flip");void b.offsetWidth;b.classList.add("flip");
    $("#sy-pic").src=A+p.pic;$("#sy-pic").alt=`〈𠊎中意讀書〉第 ${p.pg[0]} 頁插圖`;
    $("#sy-cap").textContent=`本段取自教材第 ${p.pg.join("、")} 頁`;
    $("#mod-qcount").textContent=$("#sy-no").textContent=`第 ${at+1} 段／共 ${P.length} 段`;$("#sy-t").textContent=p.t;
    if(a.done)feedback();
    else{$("#sy-text").innerHTML=p.lines.map(l=>`<p>${l}</p>`).join("");$("#sy-text").classList.remove("judged");$("#sy-got").hidden=true;$("#sy-stick").innerHTML=""}
    set(a.done?"feedback":a.url?"preview":"ready",a.done?"已保留這段的朗讀與結果。":a.url?"已錄好，可以先聽聽看，再送出朗讀。":"準備好再開始，不用急。請用客語，把這段故事讀出來。");
  }
  function set(next,msg){
    phase=next;const show=(id,on)=>{$("#"+id).hidden=!on},r=$("#sy-rec");
    $("#sy-phase").textContent=PHASE[next];$("#module-screen").dataset.phase=next;
    r.hidden=!["ready","requesting","recording","stopping"].includes(next);r.disabled=["requesting","stopping"].includes(next);
    r.innerHTML=icon("mic")+`<span>${{recording:"完成朗讀",requesting:"正在開啟麥克風⋯",stopping:"整理錄音⋯"}[next]||"開始朗讀"}</span>`;r.classList.toggle("on",next==="recording");
    show("st-play",!!ans[at].url&&["preview","submitting","feedback"].includes(next));
    show("sy-re",["preview","feedback"].includes(next));$("#sy-re").textContent="重新朗讀";sure=0;
    show("sy-send",next==="preview");show("sy-cancel",next==="submitting");show("sy-next",next==="feedback");$("#sy-next").textContent=at===P.length-1?"完成任務":"下一段";
    const first=ans.findIndex(a=>!a.done);
    $("#sy-tabs").innerHTML=P.map((p,i)=>`<button class="${i===at?"on":""}${ans[i].done?" ok":""}" data-i="${i}" ${busy()||first!==-1&&i>first?"disabled":""} ${i===at?'aria-current="step"':""}><i>${ans[i].done?"✓":i+1}</i>${p.t}</button>`).join("");
    $$("#sy-tabs button").forEach(b=>b.addEventListener("click",()=>{if(busy()||+b.dataset.i===at)return;sClick();at=+b.dataset.i;page()}));
    if(msg)tell(msg);
  }
  async function begin(){
    if(phase!=="ready")return;
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){tell("目前無法錄音，請用支援麥克風的瀏覽器，並透過安全連線開啟本頁。");return}
    stopVoice();set("requesting","請允許使用麥克風。");
    const my=++run,k=at;
    try{
      const s=await navigator.mediaDevices.getUserMedia({audio:true});
      if(my!==run){s.getTracks().forEach(t=>t.stop());return}
      stream=s;muteBgm(true);
      const a=ans[k]=blank();
      a.pending=new Promise(ok=>{asr=HakkaASR.listen(s,got=>ok(got||""))});
      const mime=["audio/webm;codecs=opus","audio/mp4","audio/ogg;codecs=opus"].find(t=>MediaRecorder.isTypeSupported(t)),chunks=[];
      const r=rec=new MediaRecorder(s,mime?{mimeType:mime}:undefined);
      r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
      r.onerror=()=>{if(my!==run)return;quiet();set("ready","錄音中斷了，請重新朗讀。")};
      r.onstop=()=>{
        if(my!==run)return;
        clearInterval(timer);s.getTracks().forEach(t=>t.stop());stream=null;rec=null;muteBgm(false);
        const blob=new Blob(chunks,{type:r.mimeType||mime||"audio/webm"});
        if(!blob.size){asr?.abort();set("ready","沒有收到錄音，請確認麥克風後再試一次。");return}
        Object.assign(a,{blob,url:URL.createObjectURL(blob),sec:Math.max(1,Math.round((Date.now()-t0)/1000))});
        set("preview","已錄好，可以先聽聽看，再送出朗讀。");$("#sy-send").focus({preventScroll:true});
      };
      r.start();t0=Date.now();set("recording","照自己的速度朗讀，讀完按「完成朗讀」。");
      timer=setInterval(()=>{if(Date.now()-t0>=180000)finish()},500);
    }catch(e){
      if(my!==run)return;quiet();
      set("ready",e.name==="NotAllowedError"?"麥克風尚未開啟。請允許麥克風權限，再按「開始朗讀」。":"無法使用麥克風，請確認已連接，且沒有被其他程式占用。");
    }
  }
  function finish(){
    if(phase!=="recording"||rec?.state!=="recording")return;
    clearInterval(timer);set("stopping","正在整理你的錄音⋯");asr?.stop();rec.stop();
  }
  /* 先用邊錄邊辨識的文字；沒有的話改送整段錄音去辨識 */
  async function submit(){
    const a=ans[at],my=run;
    if(phase!=="preview"||!a.blob)return;
    stopVoice();sClick();set("submitting","正在整理你的朗讀結果，請稍等。");
    const calm=HakkaSpeak.wait(t=>{if(my===run&&phase==="submitting")set("submitting",t)});
    const c=ctrl=new AbortController(),t=setTimeout(()=>c.abort(),120000),gone=()=>my!==run||ctrl!==c;
    try{
      let text=await Promise.race([a.pending,new Promise(ok=>c.signal.addEventListener("abort",()=>ok("")))]);
      if(gone())return;
      if(!text){
        const f=new FormData(),ext=a.blob.type.includes("mp4")?"m4a":a.blob.type.includes("ogg")?"ogg":"webm";
        f.append("audio",a.blob,`reading-${at+1}.${ext}`);
        Object.entries({provider_id:"hakka_api_hak",provider:"hakka_api",language:"hak",dialect:"sixian",recognizer:"hakka-sixian",scene_id:"reading-1",recognition_mode:"file"}).forEach(([k,v])=>f.append(k,v));
        const res=await fetch(HakkaSpeak.API+"speech/recognize",{method:"POST",body:f,signal:c.signal});
        if(!res.ok)throw new Error("service");
        const d=await res.json(),v=d.text??d.result??d.transcript??d.data?.text??d.data;
        if(gone())return;
        text=(Array.isArray(v)?v.join(""):typeof v==="string"?v:"").trim();
        if(d.error||d.ok===false||!text||text.length>4000)throw new Error("empty");
      }
      a.text=text;a.done=true;sGood("done");feedback(true);set("feedback",at===P.length-1?"本段朗讀已送出，可以聽聽自己的聲音。":"你已經讀完整段短文！可以聽聽自己的聲音。");
      $("#sy-next").focus({preventScroll:true});
    }catch(e){
      if(gone())return;
      /* 服務連不上：鎖住這段，錄音保留，等恢復再送出 */
      set("preview",e.message==="empty"?"這次沒有取得辨識結果，錄音還在。請稍後重新送出，或重新朗讀。":"客語辨識服務暫停中，不是你唸錯喔。錄音還在，等服務恢復再送出就好，也可以先去玩別關。");
    }finally{calm();clearTimeout(t);if(ctrl===c)ctrl=null}
  }
  function feedback(fresh){
    const v=rate(at),box=$("#sy-text");
    box.innerHTML=marked(v.r);box.classList.add("judged");box.classList.toggle("fresh",!!fresh);
    $("#sy-stick").innerHTML=stickers(v);
    $("#sy-got").hidden=false;$("#sy-got").innerHTML=`<b>${v.sub}</b>${v.r.same?"辨識文字與本段課文一致。聽聽自己的朗讀，再繼續下一段。":"綠色是讀對的字，紅色是沒辨識到的字。重聽自己的朗讀，再讀一次試試吧！"}<small></small>`;
    $("#sy-got small").textContent="辨識文字："+ans[at].text;
  }
  function over(){
    if(!ans.every(a=>a.done))return;
    run++;stopVoice();sFanfare();
    const V=P.map((_,k)=>rate(k));
    quiz.total=P.length;quiz.correct=V.filter(v=>v.x>=.5).length;quiz.scores=V.map(v=>Math.round(v.x*100));
    /* 先看整體，再比三段：每段先看讀對幾個字，其他評語放小一點 */
    const low=V.reduce((b,v,k)=>v.x<V[b].x?k:b,0),sum=V.reduce((a,v)=>[a[0]+v.r.ok,a[1]+v.r.n],[0,0]),great=V.every(v=>v.x>=.95);
    GAMES.over(m,{rec:sum,title:"謝謝你，讀故事給我聽！",
      big:`<img class="sy-medal" src="assets/breakfast/medal.webp" alt="朗讀任務完成獎牌"><span class="sy-total"><small>三段一共讀對</small><b>${sum[0]}</b><i>/ ${sum[1]} 字</i></span>`,
      text:great?"三段都讀得很完整，真厲害！":`「${P[low].t}」這段最值得再練一次。`,
      stats:`<div class="sy-sum">${V.map((v,k)=>`<article class="${!great&&k===low?"low":""}"><h4><i>${k+1}</i>${P[k].t}</h4>
        <div class="sy-big"><b>${v.r.ok}</b><span>/ ${v.r.n} 字</span></div><div class="sy-bar"><u style="width:${Math.round(v.x*100)}%"></u></div>
        <dl>${v.items.slice(1).map(([a,t])=>`<div><dt>${a}</dt><dd>${t}</dd></div>`).join("")}</dl>
        <button class="mod-btn slant-sm" data-k="${k}">${icon("volume")}<span>重聽這段</span></button>
        <details><summary>看哪些字要再練</summary><div class="sy-text judged">${marked(v.r)}</div></details></article>`).join("")}</div><p class="sy-keep">錄音只保留在這次開啟的頁面，離開後就會清除。　<a href="${LINK}" target="_blank" rel="noopener">檢視繪本</a></p>`,
      btns:[["再讀一次",()=>{ans.forEach((_,k)=>wipe(k));at=0;$("#g-over").hidden=true;page()}],["回繪本選單",shelf]]});
    $$(".sy-sum [data-k]").forEach(b=>b.addEventListener("click",()=>playVoice(ans[+b.dataset.k].url)));
  }
  return {build,stop(){run++;if($("#sy-rec"))phase="ready";quiet();ans.forEach((_,k)=>wipe(k))}};
})();
