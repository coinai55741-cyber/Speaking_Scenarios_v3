/* 休假日：阿明的休假日故事 → 邀請、分享、看圖回答三題，每題錄音、看辨識文字、再送出；三題都送出才能完成任務。
   步驟、題目照 demo_v2/holiday；畫面是三格漫畫：正在做的放大，先是鉛筆稿，送出後塗上顏色，說的話寫進對話框 */
GAMES.holiday=(()=>{
  const A="assets/holiday/";
  const Q=[
    {s:"邀請",k:"題型一：情境表達",t:"邀請小達一起打球",p:"聽聽看別人怎麼說，試著用自己的客話邀請小達。",pic:"holiday-task-1-invite",say:[66,13],alt:"小達抱著籃球，阿明邀請他一起打籃球",au:VF+"66079_4d91b320010330a8105c5893e5fc96a1.mp3",zh:"下午要不要一起去打籃球？"},
    {s:"分享",k:"題型二：華語轉客語",t:"說出小達的煩惱",p:"看華語意思，試著用客語說出小達想表達的話。",q:"我每次打籃球都投不準。",pic:"holiday-task-2-miss",say:[39,24],alt:"小達投籃沒有投進，阿明在旁邊鼓勵他"},
    {s:"看圖回答",k:"題型三：情境圖片",t:"看圖說一說",p:"",q:"觀察圖片，用客語完整回答：阿明在哪裡做什麼？",pic:"scenario-holiday-basketball-hoodie",alt:"阿明穿著帽T在公園打籃球",zh:"阿明喜歡在公園裡打籃球",need:["阿明","公園","籃球"]}
  ];
  let m,at,ans,st,hint,tape=null,run=0;
  const blank=()=>({text:"",url:"",done:false,more:false});
  const wipe=k=>{if(ans[k].url)URL.revokeObjectURL(ans[k].url);ans[k]=blank()};
  const note=(t,c="")=>{const n=$("#hd-note");n.textContent=t;n.className="hd-note "+c};
  function build(def){
    m=def;ans=Q.map(blank);Q.forEach(q=>{new Image().src=A+q.pic+".webp"});
    $("#module-root").innerHTML=`
    <section id="module-screen" class="story g-holi">
      ${GAMES.head(m)}
      <div class="hd-intro" id="hd-intro">
        <img src="${A}holiday-task-1-invite.webp" alt="阿明在休假日邀請小達一起打籃球">
        <div><h3>阿明的休假日開始了</h3><p>下午，阿明來到公園打籃球。小達抱著球站在旁邊，看起來也想一起玩。</p><p>先幫阿明開口邀請小達，再陪小達說出他的煩惱。最後看圖說一說，今天發生了什麼事。</p><button class="mod-btn slant-sm go" id="hd-go">前往</button></div>
      </div>
      <div class="hd-play" id="hd-play" hidden>
        <div class="hd-ask" id="hd-ask"></div>
        <div class="hd-pic" id="hd-pic">
          <div class="hd-said" id="hd-said"><small>你說的是</small><b id="hd-text"></b></div>
          <div class="hd-mid"><div class="hd-art"><img id="hd-img" alt=""><img class="hd-ink" id="hd-ink" alt=""><svg class="hd-tail" viewBox="0 0 40 60" preserveAspectRatio="none" aria-hidden="true"><path d="M3 0 L16 58 L37 0" vector-effect="non-scaling-stroke"/></svg><img class="hd-brush" src="${A}brush.webp" alt=""><span class="hd-stamp">已送出</span></div></div>
        </div>
        <nav class="hd-steps" id="hd-steps" aria-label="任務題目"></nav>
        <p class="hd-note" id="hd-note" role="status" aria-live="polite"></p>
        <div class="hd-cloud" id="hd-cloud"></div>
        <div class="hd-btns">
          <button class="st-play" id="st-play" aria-label="播放音檔">${icon("volume")}</button>
          <button class="mod-btn slant-sm g-mic" id="hd-rec"></button>
          <button class="mod-btn slant-sm go" id="hd-send">送出辨識</button>
          <button class="mod-btn slant-sm go" id="hd-next"></button>
          <button class="mod-btn slant-sm" id="hd-own">聽我的錄音</button>
          <button class="mod-btn slant-sm" id="hd-hint">提示</button>
          <button class="mod-btn slant-sm" id="hd-redo">重來</button>
        </div>
      </div>
      <div class="g-over" id="g-over" hidden></div>
    </section>
    <div id="settle"></div>`;
    $("#mod-leave").addEventListener("click",leaveModule);
    $("#hd-go").addEventListener("click",()=>{sFanfare();$("#hd-intro").hidden=true;$("#hd-play").hidden=false;show()});
    $("#st-play").addEventListener("click",()=>voice?stopVoice():playVoice(Q[at].au));
    $("#hd-rec").addEventListener("click",record);
    $("#hd-send").addEventListener("click",send);
    $("#hd-own").addEventListener("click",()=>playVoice(ans[at].url));
    $("#hd-hint").addEventListener("click",()=>{sClick();hint=!hint;ui()});
    $("#hd-redo").addEventListener("click",()=>{sClick();stop();wipe(at);st="idle";$("#hd-pic").classList.remove("paint");ui();note("尚未錄音")});
    $("#hd-next").addEventListener("click",()=>{sClick();const k=ans.findIndex(a=>!a.done);if(k<0)over();else{at=k;show()}});
    restart();
  }
  function stop(){run++;stopVoice();tape?.abort()}
  function restart(){stop();ans.forEach((_,k)=>wipe(k));at=0;st="idle";$("#g-over").hidden=true;$("#hd-play").hidden=true;$("#hd-intro").hidden=false;$("#mod-qcount").textContent=""}
  function show(){
    stop();st="idle";hint=false;
    const q=Q[at],b=$("#hd-pic");b.classList.remove("in");void b.offsetWidth;b.classList.add("in");
    $("#hd-img").src=$("#hd-ink").src=A+q.pic+".webp";b.classList.remove("paint");$("#hd-img").alt=q.alt;
    b.dataset.i=at;b.style.setProperty("--x",q.say?.[0]+"%");b.style.setProperty("--h",q.say?.[1]+"%");b.classList.toggle("tell",!q.say);
    $("#hd-ask").innerHTML=`<small>${q.k}</small><b>${q.t}</b>${q.p?`<p>${q.p}</p>`:""}${q.q?`<strong>${q.q}</strong>`:""}`;
    ui();note(ans[at].done?"這題已送出辨識。":ans[at].url?"已保留這題的錄音。":"按「開始錄音」，說完再按一次停止。");
  }
  function ui(){
    const a=ans[at],q=Q[at],all=ans.every(x=>x.done),busy=st!=="idle";
    $("#mod-qcount").textContent=`第 ${at+1} / ${Q.length} 題`;$("#module-screen").classList.toggle("sent",a.done);
    /* 另外兩格也是換題的按鈕：可以先跳過，三題都送出才算完成 */
    $("#hd-steps").innerHTML=Q.map((x,i)=>i===at?"":`<button class="${ans[i].done?"ok":""}" data-i="${i}" ${busy?"disabled":""}><img src="${A+x.pic}.webp" alt=""><span><i>${ans[i].done?"✓":i+1}</i>${x.s}</span></button>`).join("");
    $$("#hd-steps button").forEach(b=>b.addEventListener("click",()=>{if(+b.dataset.i===at)return;sClick();at=+b.dataset.i;show()}));
    $("#st-play").hidden=!q.au;$("#hd-text").textContent=a.text||"⋯⋯";$("#hd-said").classList.toggle("empty",!a.text);$("#hd-said").classList.toggle("long",a.text.length>22);
    const r=$("#hd-rec");r.innerHTML=icon("mic")+`<span>${st==="rec"?"停止錄音":st==="wait"?"辨識中⋯":a.url?"重新錄音":"開始錄音"}</span>`;r.classList.toggle("on",st==="rec");r.disabled=st==="wait";r.hidden=a.done;
    $("#hd-send").hidden=a.done||busy||!a.text;r.classList.toggle("again",!!a.text&&!busy);
    $("#hd-own").hidden=!a.url;$("#hd-own").disabled=busy;$("#hd-hint").hidden=!q.zh||a.done||!!a.text&&!busy;$("#hd-hint").disabled=busy;$("#hd-redo").hidden=!a.url&&!a.done&&!busy;
    $("#hd-next").hidden=!a.done;$("#hd-next").textContent=all?"完成任務":"下一題";
    $("#hd-cloud").innerHTML=hint&&!busy&&!a.done?`<div class="mini-hint"><i>提示</i>用客語說說看：<b>${q.zh}</b></div>`:"";
  }
  async function record(){
    if(st==="rec"){
      const r=run;st="wait";ui();note("正在整理錄音⋯⋯");
      const calm=HakkaSpeak.wait(t=>{if(r===run)note(t)}),x=await tape.stop();calm();if(!x||r!==run)return;
      const t=(x.text||"").trim();Object.assign(ans[at],{url:x.url,text:t});st="idle";ui();
      if(t)note("錄音完成。可以先聽聽自己的錄音，再按「送出辨識」。");
      else note(x.text===null?HakkaSpeak.DOWN:"沒有辨識到文字，請重新錄音。","bad"); /* 服務暫停或沒聽到：這題不算完成，下一題維持鎖住 */
      return;
    }
    if(st!=="idle"||ans[at].done)return;
    stop();wipe(at);hint=false;const r=run;st="wait";ui();
    tape=tape||HakkaSpeak.tape({onText:t=>{if(st==="rec"&&t){$("#hd-text").textContent=t;$("#hd-said").classList.remove("empty")}}});
    try{if(!await tape.start()||r!==run)return}
    catch(e){if(r===run){st="idle";ui();note("麥克風沒有開啟。請允許瀏覽器使用麥克風。","bad")}return}
    st="rec";ui();note("錄音中⋯⋯再按一次就會停止錄音。");
    setTimeout(()=>{if(r===run&&st==="rec")record()},20000);
  }
  function send(){
    const a=ans[at],q=Q[at];if(st!=="idle"||!a.text||a.done)return;
    stopVoice();a.done=true;a.more=!!q.need&&!q.need.every(w=>a.text.includes(w));ui();
    /* 送出後畫筆刷過這一格，從鉛筆稿塗上顏色 */
    $("#hd-pic").classList.add("paint");[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.16,"triangle",.05),i*230));
    note(a.more?"這題已送出辨識。有些重點還沒說到，可以按「重來」再說一次。":"這題已送出辨識。","good");$("#hd-next").focus({preventScroll:true});
  }
  function over(){
    stop();sFanfare();
    quiz.total=Q.length;quiz.correct=ans.filter(a=>a.done&&!a.more).length;quiz.scores=ans.map(a=>a.more?50:100);
    GAMES.over(m,{title:"休假日任務完成",big:`<img class="sy-medal" src="assets/breakfast/medal.webp" alt="休假日任務完成獎牌">`,text:"<b>通過測驗～</b><br>恭喜你完成「休假日」任務！",
      stats:`<ol class="hd-strip">${Q.map(q=>`<li><img src="${A+q.pic}.webp" alt="${q.alt}"><p></p></li>`).join("")}</ol>`,btns:[["再玩一次",restart]]});
    $$(".hd-strip p").forEach((p,i)=>p.textContent=ans[i].text); /* 完成的漫畫：三格配上自己說的話 */
  }
  return {build,stop(){stop();ans?.forEach((_,k)=>wipe(k));tape=null}};
})();
