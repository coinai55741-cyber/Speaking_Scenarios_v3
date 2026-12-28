/* 戶外教學趣（客庄聲音小達人）：聽一聽、換你講看啊，五題各 20 分，全部完成拿徽章。
   步驟、題目、判定照 demo_v2/field-trip */
GAMES.outing=(()=>{
  const A="assets/outing/",LESSON="https://12basic.hakka.gov.tw/lesson?id=9&step_no=3&semester_no=1&dialect_id=1&no=1&type_no=1&mod_no=1#mod-1";
  const ART=A+"illustrations/";
  const has=(...a)=>g=>a.some(w=>g.includes(w));
  const Q=[
    {w:"公廳",py:"gungˊ tangˊ",t:"看圖中央的正廳。先聽示範，再用客語說出它的名稱。",pic:["q1"],n:"先聽我唸一遍，再換你說說看喔！",ok:has("公廳","公亭","廳","公")},
    {w:"伙房屋",py:"foˋ fongˇ vugˋ",t:"看整座合院。先聽示範，再用客語說出這種傳統住宅的名稱。",pic:["q2"],n:"太棒了！接著是第 2 題！",ok:has("伙房","火房","房屋")},
    {w:"正月半",py:"zangˊ ngied ban",t:"看圖中的滿月、手提燈籠和豬籠粄。先聽示範，再用客語說出節日名稱。",pic:["q3-pig-cage"],n:"進入第 3 題！繼續加油！",ok:has("正月","月半")},
    {w:"拜牙",py:"",t:"看大家在伯公祠前做什麼。先聽示範，再跟著說出這個習俗的名稱。",pic:["q4"],n:"仔細聽，再講講看啊！",ok:has("拜")},
    {w:"該係公廳，乜係伙房屋。",py:"",t:"先看左圖，再看右圖。把兩個名稱填進句型，照順序說一整句。",pic:["q5a","q5b"],n:"最後一題！完整說一句看看！",frame:"該係＿＿＿＿＿＿，乜係＿＿＿＿＿＿。",ratio:.65,sec:9,
      ok:g=>has("公廳","公亭")(g)&&has("伙房","火房")(g)||[..."該係公廳乜係伙房屋"].filter(c=>g.includes(c)).length/9>=.65}
  ];
  const STEPS=["點喇叭，仔細聽客語","看圖片理解意思","點麥克風，跟著說客語","AI 會幫你辨識發音","每答對一題 +20 分","完成 5 題，挑戰滿分！"];
  let m,at,score,okay,fin,wrong,mic,run=0;
  const q=()=>Q[at];
  const questionAudio=()=>A+(q().frame?"q5-long-pauses":"q"+(at+1))+".mp3";
  const later=(fn,ms)=>{const r=run;setTimeout(()=>{if(r===run&&state.inModule&&quiz.def===m)fn()},ms)};
  const say=(t,cls="")=>{$("#ou-bub").innerHTML=`<b>${t}</b>`;$("#ou-bub").className="ou-bub "+cls};
  const live=t=>{$("#ou-live").innerHTML=t?`<span>即時辨識</span><b></b>`:"";if(t)$("#ou-live b").textContent=t};

  function build(def){
    m=def;
    Q.flatMap(x=>x.pic).forEach(p=>{new Image().src=ART+p+".webp"});
    $("#module-root").innerHTML=`
    <section id="module-screen" class="story g-outing">
      <img class="ou-bg" src="assets/template-preview/scene-courtyard-bg.webp" alt="">
      ${GAMES.head(m)}
      <div class="ou-score" id="ou-score"></div>
      <div class="ou-start" id="ou-start">
        <img class="ou-cover" src="${ART}q1.webp" alt="同學到客庄公廳戶外教學">
        <div class="ou-how"><h3>遊戲玩法</h3><ol>${STEPS.map(s=>`<li>${s}</li>`).join("")}</ol>
          <button class="mod-btn slant-sm go" id="ou-go">開始挑戰</button>
          <a class="mod-btn slant-sm" href="${LESSON}" target="_blank" rel="noopener">${icon("book")}<span>課文</span></a></div>
      </div>
      <div class="ou-play" id="ou-play" hidden>
        <div class="ou-pic" id="ou-pic"></div>
        <div class="ou-guide"><img src="${npcPortraitUrl(NPC_SPRITE[m.npc])}" alt="${plateName(NPC_LINES[m.npc].name)}"><div class="ou-bub" id="ou-bub" aria-live="polite"></div></div>
        <div class="ou-panel" id="ou-panel">
          <div class="ou-step"><i>1</i><span>聽一聽</span><button class="st-play ou-spk" id="st-play" aria-label="聽一聽">${icon("volume")}</button></div>
          <div class="ou-step"><i>2</i><span>換你說說看！</span><button class="mod-btn slant-sm g-mic" id="ou-mic"></button></div>
          <p class="ou-live" id="ou-live"></p>
          <div class="ou-tools"><button class="mod-btn slant-sm" id="ou-hint">提示</button><a class="mod-btn slant-sm" href="${LESSON}" target="_blank" rel="noopener">課文</a>
            <button class="mod-btn slant-sm" id="ou-skip">跳過本題</button><button class="mod-btn slant-sm go" id="ou-open" hidden>下一題</button></div>
        </div>
        <ol class="ou-trail" id="ou-trail"></ol>
      </div>
      <div class="g-over" id="g-over" hidden></div>
    </section>
    <div id="settle"></div>`;
    $("#mod-leave").addEventListener("click",leaveModule);
    $("#ou-go").addEventListener("click",()=>{sFanfare();$("#ou-start").hidden=true;$("#ou-play").hidden=false;show()});
    $("#st-play").addEventListener("click",()=>{if(!mic.busy())playVoice(questionAudio())});
    $("#ou-hint").addEventListener("click",()=>{sClick();say("仔細看情境圖，再聽一次客語錄音。")});
    $("#ou-skip").addEventListener("click",()=>{sClick();beep(880,.08,"triangle",.05);setTimeout(()=>beep(330,.12,"triangle",.05),70);next()});
    $("#ou-open").addEventListener("click",()=>{sClick();next()});
    begin();
  }
  function begin(){
    run++;at=0;score=0;okay=Q.map(()=>false);fin=new Set();
    $("#g-over").hidden=true;$("#ou-play").hidden=true;$("#ou-start").hidden=false;hud();
  }
  function hud(){
    const s=score>=100?3:score>=60?2:score>=20?1:0;
    $("#ou-score").innerHTML=`<span>${[0,1,2].map(i=>starSVG(i<s)).join("")}</span><small>累積得分</small><b>${score}</b>分`;
    $("#mod-qcount").textContent=$("#ou-play").hidden?"":`第 ${at+1} 題 / ${Q.length}`;
    $("#ou-trail").innerHTML=Q.map((_,i)=>`<li class="${okay[i]?"ok":i===at?"now":i<at?"past":""}"><b>${okay[i]?"✓":i+1}</b><small>${okay[i]?"已完成":i===at?"目前題目":i<at?"已跳過":"未完成"}</small></li>`).join("");
  }
  function show(){
    run++;mic?.abort();stopVoice();wrong=0;
    const x=q(),p=$("#ou-pic");$("#module-screen").classList.remove("solved");
    p.className="ou-pic";void p.offsetWidth;p.classList.add("in");
    p.innerHTML=`<h3><span class="slant-sm">第 ${at+1} 題</span><small>${x.frame?"說一整句":"說一個詞"}・每題 20 分</small><b class="ou-instruction">${x.t}</b></h3><div class="ou-img n${x.pic.length}"${x.pic[0]==="q3-pig-cage"?' style="background:#ecdfc9"':""}>${x.pic.map((f,i)=>`<img src="${ART+f}.webp"${f==="q3-pig-cage"?' style="object-fit:contain"':""} alt="情境圖${x.pic[1]?"AB"[i]:""}">`).join("")}</div>${x.frame?`<p class="ou-frame"><span>句型提示</span>${x.frame}</p>`:""}`;
    say(x.n);live("");$("#ou-open").hidden=true;$("#ou-skip").hidden=false;
    mic=null;const old=$("#ou-mic"),btn=old.cloneNode(false);old.replaceWith(btn);
    mic=HakkaSpeak.mic(btn,{idle:"按住說話",stop:"說完了",sec:x.sec||7,
      target:()=>({text:x.w,pinyin:x.py,ratio:x.ratio,accept:x.ok,live:true}),
      onState:(k,t)=>{if(k==="rec"){say("正在收音⋯⋯");live("（聆聽中⋯）")}else if(k==="judging"){live("（評分中⋯）")}else if(k==="live")live(t||"（聆聽中⋯）");else{say(t);live("")}},
      onResult:result});
    hud();later(()=>{if(!voice&&!mic.busy())playVoice(questionAudio())},700);
  }
  function result(r){
    live("");
    if(r.down){say(HakkaSpeak.DOWN,"bad");$("#ou-open").hidden=true;return} /* 服務暫停時這題不算，可以先跳過 */
    $("#ou-skip").hidden=false;
    if(r.silent){say("沒有聽清楚聲音，請靠近麥克風再唸一次。");return}
    if(!r.pass){
      sBad(true);wrong++;
      if(wrong>=3){fin.add(at);$("#ou-open").hidden=false;$("#ou-skip").hidden=true;say("這題先到這裡，可以按「下一題」繼續，也可以再唸一次。","bad")}
      else say("發音還不太一樣喔！請點「聽一聽」重聽，再挑戰一次。","bad");
      return;
    }
    okay[at]=true;fin.add(at);score+=20;sGood(true);setTimeout(()=>beep(1568,.2,"triangle",.05),260);
    $("#module-screen").classList.add("solved");hud();
    say(["太棒了！你說得真清楚！","答對了！你表現真棒！","太棒了！","太棒了！你又答對了！","太厲害了！"][at],"good");
    const last=at===Q.length-1;
    $("#ou-pic").insertAdjacentHTML("beforeend",`<div class="ou-ok"><h4>AI 辨識成功！</h4><strong>答對了！<em>+20 分</em></strong><p>你說的是：</p><div class="ou-said"><b>${q().w}</b><button class="st-play" id="ou-re" aria-label="再聽一次">${icon("volume")}</button></div>
      <ul>${(last?["聽力完成","口說完成","句型完成"]:["發音完成","單字完成"]).map(t=>`<li>${t}</li>`).join("")}</ul><button class="mod-btn slant-sm go" id="ou-next">${Q.some((_,i)=>i>at&&!fin.has(i))?"下一題":"完成挑戰"}</button></div>`);
    $("#ou-re").addEventListener("click",()=>playVoice(questionAudio()));
    $("#ou-next").addEventListener("click",()=>{sClick();next()});
    later(()=>$("#ou-next")?.focus({preventScroll:true}),60);
  }
  /* 跳過的題目留著，最後要回來答完才能點燈；唸對，或試過三次，都算答完 */
  function next(){const k=Q.findIndex((_,i)=>i>at&&!fin.has(i));if(k<0)over();else{at=k;show()}}
  function over(){
    run++;mic?.abort();stopVoice();sFanfare();
    const n=okay.filter(Boolean).length,skip=Q.length-fin.size;
    quiz.correct=n;quiz.total=Q.length;quiz.scores=okay.map(o=>o?100:0);
    GAMES.over(m,{rec:[score,100],title:skip?"還沒答完喔！":n===Q.length?"恭喜完成！解鎖新徽章！":"挑戰結束！",big:`${score} 分`,
      text:skip?`還有 ${skip} 題跳過了，全部答完才能點亮燈籠。`:n===Q.length?"聽得懂，也說得出！你完成第 1 課的聲音挑戰！":`完成 ${n} / ${Q.length} 題，再挑戰一次，五題都說對就能解鎖「客庄好聲音徽章」。`,
      stats:`<img class="ou-badge${n===Q.length?"":" lock"}" src="${A}badge.webp" alt="客庄好聲音徽章${n===Q.length?"已解鎖":"未解鎖"}">`,
      todo:skip?["回去答完",()=>{at=-1;$("#g-over").hidden=true;next()}]:null,btns:[["重新開始",begin]]});
  }
  return {build,stop(){run++;mic?.abort();mic=null}};
})();
