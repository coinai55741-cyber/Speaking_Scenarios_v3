/* 你家在哪：情境介紹 → 情境教學（19 句對話）→ 任務「怎麼來」：打電話、選朋友、唸問句、聽回答、寫下交通方式，四位朋友都問完。
   步驟、台詞、判定照 demo_v2/scene-game-1-2 */
GAMES.wherehome=(()=>{
  const A="assets/wherehome/",VO="https://d1b8el2rvgr6a8.cloudfront.net/ihakka/public/media/scene_game/1-2/四縣腔/1-2四縣腔-",DOWN=HakkaSpeak.DOWN;
  const FACE={"劉宗翰":"zonghan","鍾瑞容":"ruirong","彭秀伶":"xiuling","林玉琴":"yuqin","范小萍":"xiaoping"};
  const INTRO=["放學時大家正在討論等一下要去誰的家裡玩，每個人都很期待。","我們來看看最後決定去哪裡吧！"];
  const TALK=[
    ["鍾瑞容","你這兜盡後背決定愛去麼人个屋下呢？","你們最後決定要去誰家裡呢？","2-1-1"],
    ["劉宗翰","𠊎這兜決定放學以後愛去吾屋下尞。","我們決定放學要來我家玩。","2-1-2"],
    ["鍾瑞容","你屋下在哪位？","你家在哪裡？","2-1-3"],
    ["劉宗翰","在車頭附近仔。","在車站附近。","2-1-4"],
    ["鍾瑞容","麼个路？在幾多號？","什麼路？在幾號？","2-1-5"],
    ["劉宗翰","係中山路十二號","是中山路十二號。","2-1-6"],
    ["鍾瑞容","𠊎毋知愛仰仔去，到時節做得帶𠊎去無？","我不知道怎麼去，到時候能帶我去嗎？","2-1-7"],
    ["劉宗翰","當然做得！","當然可以！","2-1-8"],
    ["鍾瑞容","嗨！秀玲～","嗨！秀伶～","2-2-1"],
    ["彭秀伶","失禮，分大家等恁久。","抱歉讓大家久等了。","2-2-2"],
    ["鍾瑞容","毋使緊張，𠊎兜乜正到，你還好無？","別緊張，我們都剛到，你還好嗎？","2-2-3"],
    ["彭秀伶","𠊎無事情，只係對學校過來當遠當𤸁。","我沒事，只是從學校過來好遠好累。","2-2-4"],
    ["鍾瑞容","你仰仔過來个呢？","你怎麼過來的呢？","2-2-5"],
    ["彭秀伶","𠊎係行路來个。","我是走路來的。","2-2-6"],
    ["鍾瑞容","𠊎乜係行路過來个，行到𠊎氣急急仔。","我也是走路來的，真的很喘。","2-2-7"],
    ["彭秀伶","還有麼人係行路過來个？","還有誰是走路來的？","2-2-8"],
    ["鍾瑞容","劉宗翰乜係行路過來个。","劉宗翰也是走路來的。","2-2-9"],
    ["彭秀伶","哇，你兜行還遽，該恩俚遽遽落去吧。","哇，你們走路真快，那我們快進去吧。","2-2-10"],
    ["鍾瑞容","好。","好的。","2-2-11"]
  ];
  const ASK="你愛仰仔來吾屋下？",ASKZH="你要如何來我家？",TOKENS=["你","愛","仰仔","來","吾屋下","在哪","幾","哪央時","若个"];
  const FRIEND={"劉宗翰":["3-1-14","腳踏車"],"彭秀伶":["3-1-15","公車"],"林玉琴":["3-1-16","走路"],"范小萍":["3-1-17","走路"]};
  const RIDE={"腳踏車":"bike","公車":"bus","走路":"walk","火車":"train"},FLOW=["打電話","選朋友","唸問句","聽回答","寫下交通方式"],STAGE=["情境介紹","情境教學","任務遊戲"];
  let m,sg,li,zh,open,run=0,tape=null,ring=null;
  let st,who,got,url,err,hint,done,miss; /* 任務狀態 st：idle→call→ask→rec→wait→reply→ride */
  const later=(fn,ms)=>{const r=run;setTimeout(()=>{if(r===run&&state.inModule&&quiz.def===m)fn()},ms)};
  const snd=(f,loop)=>{const a=new Audio(A+f+".mp3");a.volume=Math.min(1,audio.sfx/100);a.loop=!!loop;a.play().catch(()=>{});return a};
  const hang=()=>{ring?.pause();ring=null};
  const clean=t=>String(t||"").replace(/[\s，,。？！?!、]/g,"");
  const face=(n,home)=>`${A}avatar-${FACE[n]}${home&&["鍾瑞容","彭秀伶"].includes(n)?"-home":""}.webp`;

  function build(def){
    m=def;sg=0;li=0;zh=open=true;
    [...TALL.map(f=>f+(HIGH.matches?"-tall":"")),"mission1-phone-transport-ui-safe-clean"].forEach(f=>{new Image().src=A+f+".webp"});
    $("#module-root").innerHTML=`
    <section id="module-screen" class="story g-where">
      <img class="wh-bg" id="wh-bg" alt="">
      ${GAMES.head(m)}
      <div class="ls-tabs" id="wh-tabs">${STAGE.map((s,i)=>`<button class="slant-sm" data-i="${i}">${s}</button>`).join("")}</div>
      <div id="wh-view"></div>
      <div class="g-over" id="g-over" hidden></div>
    </section>
    <div id="settle"></div>`;
    $("#mod-leave").addEventListener("click",leaveModule);
    $$("#wh-tabs button").forEach(b=>b.addEventListener("click",()=>{sClick();stage(+b.dataset.i)}));
    stage(0);
  }
  function stage(i){
    run++;halt();sg=i;li=0;$("#g-over").hidden=true;
    $$("#wh-tabs button").forEach((b,k)=>b.classList.toggle("on",k===i));markParts(m,-1);
    if(i===2){done=[];miss={};idle()}else scene();
  }
  function halt(){hang();stopVoice();tape?.abort();if(url)URL.revokeObjectURL(url);url=got=err="";hint=false}
  /* 介紹和教學的圖有兩種：寬螢幕用原圖，偏高的畫面用鏡頭拉遠的直式圖（-tall），轉向時跟著換 */
  const HIGH=matchMedia("(max-aspect-ratio:17/10)"),TALL=["intro-school-friends","teaching-house-arrival-v3"];let bgNow="";
  const bg=f=>{bgNow=f;const b=$("#wh-bg"),s=A+f+(HIGH.matches&&TALL.includes(f)?"-tall":"")+".webp";if(b.getAttribute("src")!==s){b.src=s;b.classList.remove("in");void b.offsetWidth;b.classList.add("in")}};
  HIGH.addEventListener("change",()=>{if(bgNow&&$("#wh-bg"))bg(bgNow)});

  /* ---- 介紹、教學：對話 ---- */
  function scene(){
    run++;stopVoice();$("#module-screen").dataset.st="talk";
    const t=sg===1?TALK[li]:null,home=sg===1&&li>=8;
    bg(home?"teaching-house-arrival-v3":"intro-school-friends");
    $("#mod-qcount").textContent=t?`第 ${li+1} / ${TALK.length} 句`:STAGE[0];
    $("#wh-view").innerHTML=t?`
      <div class="wh-dlg${t[0]==="鍾瑞容"?"":" r"}"><img src="${face(t[0],home)}" alt=""><b class="slant-sm">${t[0]}</b>
        <div class="wh-txt" ${open?"":"hidden"}><strong>${t[1]}</strong><p ${zh?"":"hidden"}>${t[2]}</p></div>
        <div class="wh-acts"><button class="mod-btn slant-sm" id="wh-fold">${open?"收合文字":"展開文字"}</button><button class="mod-btn slant-sm" id="wh-zh" aria-pressed="${zh}">中文</button><button class="mod-btn slant-sm" id="st-play">${icon("volume")}<span>播放</span></button><button class="mod-btn slant-sm go" id="wh-next">${li===TALK.length-1?"下一階段":"下一句"}</button></div>
      </div>`:`
      <div class="wh-dlg intro"><b class="slant-sm">情境介紹</b><div class="wh-txt">${INTRO.map(x=>`<strong>${x}</strong>`).join("")}</div><div class="wh-acts"><button class="mod-btn slant-sm go" id="wh-next">開始</button></div></div>`;
    $("#wh-next").addEventListener("click",()=>{sClick();if(!t){passPart(m,0);if(!GAMES.ready(m))stage(1)}else if(li<TALK.length-1){li++;scene()}else{passPart(m,1);if(!GAMES.ready(m))stage(2)}});
    if(!t)return;
    $("#wh-fold").addEventListener("click",()=>{sClick();open=!open;$(".wh-txt").hidden=!open;$("#wh-fold").textContent=open?"收合文字":"展開文字"});
    $("#wh-zh").addEventListener("click",()=>{sClick();zh=!zh;$(".wh-txt p").hidden=!zh;$("#wh-zh").setAttribute("aria-pressed",zh)});
    $("#st-play").addEventListener("click",()=>voice?stopVoice():playVoice(VO+t[3]+".wav"));
    later(()=>playVoice(VO+t[3]+".wav"),350);
  }

  /* ---- 任務：打電話問大家怎麼來 ---- */
  function idle(){run++;halt();st="idle";who="";mission()}
  function tip(){
    return {idle:"請先按「打電話」。",call:"請選一位朋友。",ask:"請按錄音鈕唸出問句，打電話給朋友。",rec:"錄音中，再按一次停止。",wait:"辨識中⋯⋯",reply:"正在播放朋友回答，請先聽完。",ride:`請幫${who}選交通方式。`}[st];
  }
  function mission(msg,bad){
    bg("mission1-phone-transport-ui-safe-clean");
    const step={idle:0,call:1,ask:2,rec:2,wait:2,reply:3,ride:4}[st],talk=!["idle","call"].includes(st),told=["reply","ride"].includes(st);
    $("#module-screen").dataset.st=st;$("#mod-qcount").textContent=`問到 ${done.length} / 4 位`;
    const mine=told?ASK:st==="rec"?got||"錄音中⋯⋯":st==="wait"?"辨識中⋯⋯":got||err||"點擊錄音鈕，唸出問句。";
    $("#wh-view").innerHTML=`
      <div class="wh-brief"><h3>怎麼來</h3><p>瑞容想先打電話問問大家的交通方式，在筆記本寫下大家的交通方式。</p><p>請打電話給大家，按錄音鈕唸出問句。</p></div>
      <div class="wh-phone">
        <ol class="wh-flow">${FLOW.map((f,i)=>`<li class="${i===step?"now":i<step?"ok":""}"><b>${i+1}</b>${f}</li>`).join("")}</ol>
        <div class="wh-pals">${Object.entries(FRIEND).map(([n,f])=>{const ok=done.includes(n);return `<button data-n="${n}" class="${n===who?"on":""}${ok?" ok":""}" ${ok||talk?"disabled":""}><img src="${face(n)}" alt=""><b>${n}</b>${ok?`<i><img src="${A}transport-${RIDE[f[1]]}.webp" alt="${f[1]}"></i>`:`<small>${n===who?"通話中":"待選"}</small>`}</button>`}).join("")}</div>
        <div class="wh-chat">${talk?`
          <div class="wh-msg me"><img src="${A}avatar-ruirong2.webp" alt="鍾瑞容"><p class="${!got&&!told?err?"err":"dim":""}"></p></div>
          ${told?`<div class="wh-msg you"><img src="${face(who)}" alt="${who}"><button class="wh-voice" id="st-play" aria-label="播放回答">${icon("volume")}<i></i><i></i><i></i><i></i><i></i><span>${who}的回答</span></button></div>`:""}`
          :`<div class="wh-dial"><button class="wh-call" id="wh-call"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.5 2.8.7A2 2 0 0 1 22 16.9Z"/></svg>${st==="call"?"撥號中⋯":"打電話"}</button></div>`}</div>
        <p class="wh-tip${bad?" bad":""}" role="status" aria-live="polite">${msg||tip()}</p>
        ${st==="ride"?`<div class="wh-ride"><h4>選擇交通方式<span>${who} 要怎麼來？</span></h4><div>${Object.entries(RIDE).map(([t,f])=>`<button data-t="${t}"><img src="${A}transport-${f}.webp" alt=""><b>${t}</b></button>`).join("")}</div></div>`
        :["ask","rec","wait"].includes(st)?`<div class="wh-btns"><button class="mod-btn slant-sm" id="wh-hint" ${st==="ask"?"":"disabled"}>提示</button><button class="mod-btn slant-sm g-mic${st==="rec"?" on":""}" id="wh-rec" ${st==="wait"?"disabled":""}>${icon("mic")}<span>${st==="rec"?"停止錄音":st==="wait"?"辨識中":url?"重新錄音":"錄音"}</span></button><button class="mod-btn slant-sm" id="wh-own" ${url&&st==="ask"?"":"disabled"}>聽自己念</button><button class="mod-btn slant-sm go" id="wh-send" ${got&&st==="ask"?"":"disabled"}>送出</button></div>`:""}
        ${hint&&st==="ask"?`<div class="mini-hint"><i>提示</i>用客語問問看：<b>${ASKZH}</b></div>`:""}
      </div>`;
    const p=$(".wh-msg.me p");if(p)p.textContent=mine;
    $("#wh-call")?.addEventListener("click",()=>{if(st==="call"){hang();idle();return}st="call";hang();ring=snd("S2_m1_call",true);mission()});
    $$(".wh-pals button").forEach(b=>b.addEventListener("click",()=>{
      if(st!=="call"){sBad();mission("先按「打電話」，再選朋友。",true);return}
      hang();snd("S2_m1_pickphone");who=b.dataset.n;st="ask";mission();
    }));
    $("#wh-hint")?.addEventListener("click",()=>{sClick();hint=!hint;mission()});
    $("#wh-rec")?.addEventListener("click",record);
    $("#wh-own")?.addEventListener("click",()=>playVoice(url));
    $("#wh-send")?.addEventListener("click",send);
    $("#st-play")?.addEventListener("click",()=>playVoice(VO+FRIEND[who][0]+".wav"));
    $$(".wh-ride button").forEach(b=>b.addEventListener("click",()=>ride(b.dataset.t)));
  }
  async function record(){
    const r=run;
    if(st==="rec"){
      st="wait";mission();
      const calm=HakkaSpeak.wait(t=>{if(r===run&&st==="wait")$(".wh-tip").textContent=t}),x=await tape.stop();calm();if(!x||r!==run||st!=="wait")return;
      url=x.url;got=clean(x.text)?x.text:"";err=got?"":x.text===null?DOWN:"辨識完成，但沒有讀到文字。";
      st="ask";mission(got?"可以先聽自己念，再按「送出」。":"",false);return;
    }
    if(st!=="ask")return;
    if(url)URL.revokeObjectURL(url);url=got=err="";hint=false;
    tape=tape||HakkaSpeak.tape({onText:t=>{if(st==="rec"){got=t;const p=$(".wh-msg.me p");if(p){p.textContent=t;p.className=""}}}});
    try{if(!await tape.start()||r!==run)return}
    catch(e){if(r===run)mission("無法開始錄音，請確認瀏覽器麥克風權限。",true);return}
    st="rec";mission();
    later(()=>{if(st==="rec")record()},15000);
  }
  /* 整句相同，或照順序唸到每張詞卡（你、愛、仰仔、來、吾屋下），同音錯別字也算對 */
  function cards(t){const o=[],T=[...TOKENS].sort((a,b)=>b.length-a.length);for(let s=clean(t);s;){const k=T.find(x=>s.startsWith(x));if(k)o.push(k);s=k?s.slice(k.length):[...s].slice(1).join("")}return o.join("")}
  async function send(){
    if(st!=="ask"||!got)return;
    const r=run;stopVoice();st="wait";mission();
    const j=clean(got)===clean(ASK)||cards(got)===clean(ASK)?{pass:true}:await HakkaSpeak.judge(ASK,got),ok=j.pass;
    if(r!==run||st!=="wait")return;
    if(!ok&&j.unsure){st="ask";mission(DOWN,true);return}
    if(!ok){sBad(true);miss[who]=1;st="ask";mission("還差一點，請重新錄音唸出問句。",true);return}
    sGood(true);st="reply";hint=false;mission();
    later(()=>answer(),650);
  }
  function answer(){
    const r=run,go=()=>{if(r===run&&st==="reply"){st="ride";mission()}};
    playVoice(VO+FRIEND[who][0]+".wav");
    const a=voice;if(!a)return go();
    a.addEventListener("ended",go);a.addEventListener("error",go);
    const t=setInterval(()=>{if(r!==run||st!=="reply")clearInterval(t);else if(voice!==a){clearInterval(t);go()}},400); /* 放不出來也要能往下 */
  }
  function ride(t){
    if(t!==FRIEND[who][1]){sBad(true);miss[who]=1;mission("再聽一次回答，選對交通方式。",true);return}
    sGood(true);done.push(who);const n=who;
    if(done.length<4){idle();$(`.wh-pals [data-n="${n}"]`).classList.add("pop");return}
    run++;halt();st="idle";who="";mission();later(()=>{snd("S2_m1_ok");over()},700);
  }
  function over(){
    quiz.correct=4;quiz.total=4;quiz.scores=Object.keys(FRIEND).map(n=>miss[n]?70:100);
    GAMES.over(m,{title:"任務完成！",big:`<img class="sy-medal" src="assets/breakfast/medal.webp" alt="任務完成獎章">`,text:"太好了，到時候大家都可以吃到熱熱的餅乾了！",
      stats:`<p class="wh-tag">學會「${ASK}」　懂得口說客語</p>`,btns:[["再玩一次",()=>stage(2)],["回任務選單",()=>stage(0)]],part:{i:2,names:STAGE,ok:true,go:stage}});
  }
  return {build,stop(){run++;halt();tape=null}};
})();
