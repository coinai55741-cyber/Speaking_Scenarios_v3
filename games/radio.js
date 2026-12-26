/* 客庄廣播電台：聽廣播，把拼音拖進缺漏的格子，修好後這句話的圖才會出現。
   步驟、題目、計分照 demo_v2/Vocabulary-High-1-v2.html */
GAMES.radio=(()=>{
  const DOWN=HakkaSpeak.DOWN;
  let m,i,done,sig,combo,fixed,clean,best,cleanN,run=0,drag=null,noise=0,rec=null,asr=null,stream=null,mine="";
  const q=()=>RADIO_Q[i],line=()=>RADIO_LINES[q().si],au=k=>RADIO_LINES[RADIO_Q[k].si].u;
  const later=(fn,ms)=>{const r=run;setTimeout(()=>{if(r===run&&state.inModule&&quiz.def===m)fn()},ms)};
  const slots=()=>$$("#rd-line .rd-slot:not(.done)");
  const note=h=>{$("#rd-note").innerHTML=h};

  function build(def){
    m=def;
    Object.values(RADIO_PIC).forEach(f=>{new Image().src="assets/radio/"+f});
    $("#module-root").innerHTML=`
    <section id="module-screen" class="story g-radio">
      <img class="rd-bg" src="assets/template-preview/scene-recording-bg.webp" alt="">
      ${GAMES.head(m)}
      <div class="mod-progress" id="mod-progress"></div>
      <div class="rd-sig"><span>訊號</span><i><b id="rd-sig"></b></i><em id="rd-combo"></em></div>
      <div class="rd-body">
        <div class="rd-top">
          <img class="rd-host" src="${npcPortraitUrl(NPC_SPRITE[m.npc])}" alt="${plateName(NPC_LINES[m.npc].name)}">
          <div class="rd-tv" id="rd-tv"><canvas id="rd-noise" width="352" height="108"></canvas><img id="rd-pic" alt=""><b class="rd-lost">訊號中斷</b><span class="rd-stamp">修好了！</span></div>
        </div>
        <div class="rd-panel">
          <div class="rd-wavebar"><button class="rd-play" id="st-play"><span class="a">${icon("volume")}聽廣播</span><span class="b">■ 播放中</span></button><div class="rd-wave" id="rd-wave"></div></div>
          <div class="rd-meta"><span class="slant-sm" id="rd-who"></span><b id="rd-word"></b><small id="rd-zh"></small></div>
          <div class="rd-line" id="rd-line"></div>
          <div class="rd-asr" id="rd-asr" aria-live="polite" hidden></div>
          <div class="rd-dock">
            <p class="rd-note" id="rd-note" aria-live="polite"></p>
            <div class="rd-tray" id="rd-tray"></div>
            <div class="rd-btns">
              <button class="mod-btn slant-sm" id="rd-ans">看解答</button>
              <button class="mod-btn slant-sm" id="rd-rec">${icon("mic")}<span></span></button>
              <button class="mod-btn slant-sm" id="rd-mine">重聽我的錄音</button>
              <button class="mod-btn slant-sm go" id="rd-next">下一段</button>
            </div>
          </div>
        </div>
      </div>
      <div class="rd-ghost" id="rd-ghost" hidden></div>
      <div class="g-over" id="g-over" hidden></div>
    </section>
    <div id="settle"></div>`;
    $("#mod-leave").addEventListener("click",leaveModule);
    $("#st-play").addEventListener("click",()=>{if(recording())return;voice?stopVoice():playVoice(line().u)});
    $("#rd-ans").addEventListener("click",answer);
    $("#rd-next").addEventListener("click",()=>{sClick();if(i<RADIO_Q.length-1){i++;show()}});
    $("#rd-rec").addEventListener("click",record);
    $("#rd-mine").addEventListener("click",()=>{if(mine&&!recording())playVoice(mine)});
    start();
  }
  function start(){
    i=0;sig=0;combo=0;fixed=0;best=0;cleanN=0;
    $("#g-over").hidden=true;show();
  }
  function hud(){
    $("#mod-qcount").textContent=`已修復 ${fixed} / ${RADIO_Q.length}`;
    $("#rd-sig").style.width=sig+"%";$("#rd-combo").textContent=`連續答對 ${combo}`;
    $("#mod-progress").innerHTML=RADIO_Q.map((_,k)=>`<i class="${k<fixed?"done":k===i?"now":""}"></i>`).join("");
  }
  function show(){
    run++;stopMic();stopVoice();done={};clean=true;
    const s=line(),span=q().span;
    $("#module-screen").classList.remove("solved");
    $("#rd-who").textContent=s.role;$("#rd-word").textContent=q().w;$("#rd-zh").textContent=q().c;
    $("#rd-line").innerHTML=s.ch.map((c,k)=>`<div class="rd-u${span.includes(k)?" tgt":""}"><b>${c}</b>${span.includes(k)?`<span class="rd-slot" data-k="${k}"></span>`:`<small>${s.sy[k]}</small>`}</div>`).join("");
    $("#rd-line").scrollTop=0;
    const wv=$("#rd-wave"),n=Math.max(2,Math.round((innerWidth>760?(Math.min(1240,innerWidth*.95)-210)/7:(innerWidth-165)/5)/s.ch.length));  // 每個字幾根線，跟著寬度走
    wv.innerHTML=s.ch.map((_,k)=>`<span class="${span.includes(k)?"gap":""}" data-k="${k}">${Array.from({length:n},(_,j)=>{
      const x=k*n+j,h=20+80*Math.sin(Math.PI*(j+.5)/n)**.6*(.3+.9*Math.abs(Math.sin(x*1.7)*Math.cos(x*.53+k)));
      return `<i style="height:${Math.min(100,h).toFixed(0)}%;animation-delay:-${(x*.37%1).toFixed(2)}s"></i>`}).join("")}</span>`).join("");
    /* 同一句可能用到兩個一樣的音節（腳跛跛），出現幾次就給幾塊 */
    const need={},tiles=[];
    span.forEach(k=>{need[s.sy[k]]=(need[s.sy[k]]||0)+1});
    [...new Set(q().opts.flatMap(o=>o.o))].forEach(y=>{for(let n=need[y]||1;n;n--)tiles.push(y)});
    for(let a=tiles.length-1;a>0;a--){const b=Math.random()*(a+1)|0;[tiles[a],tiles[b]]=[tiles[b],tiles[a]]}
    const tray=$("#rd-tray");
    tray.innerHTML=tiles.map((y,k)=>`<button class="rd-tile" data-s="${y}" style="--d:${k*.03}s">${y}</button>`).join("");
    tray.querySelectorAll("button").forEach(b=>{
      b.addEventListener("pointerdown",e=>grab(e,b));
      b.addEventListener("click",e=>{if(e.detail===0)place(slots()[0],b)}); /* 鍵盤操作 */
    });
    mine="";$("#rd-rec span").textContent="跟著唸（錄音）";$("#rd-rec").classList.remove("on");
    $("#rd-ans").disabled=false;["rec","mine","next"].forEach(k=>{$("#rd-"+k).disabled=true});
    $("#rd-asr").hidden=true;$("#rd-asr").textContent="";
    note("聽上方廣播錄音，點擊或拖曳下方拼音方塊補齊缺漏的音節。");
    const pic=RADIO_PIC[q().si];
    $("#rd-pic").src=pic?"assets/radio/"+pic:"";
    static_(true);nextSlot();hud();
    later(()=>{if(!voice)playVoice(line().u)},fixed?400:800);
  }
  /* 還沒修好時，螢幕像壞掉的類比電視：彩條一截一截錯開，密密的雜訊，色塊慢慢飄 */
  const BARS=[[196,196,190],[205,196,30],[24,190,196],[28,186,44],[196,34,190],[200,30,34],[36,40,196],[22,22,24]];
  function static_(on){
    clearInterval(noise);noise=0;if(!on)return;
    const cv=$("#rd-noise"),c=cv.getContext("2d"),W=cv.width,H=cv.height,img=c.createImageData(W,H),D=img.data;
    let tick=0,cuts=[],blocks=[];
    const draw=()=>{
      if(!cv.isConnected||!state.inModule&&run>1){clearInterval(noise);return}
      /* 錯位的橫條和色塊隔一陣子才換，不會閃得太快 */
      if(tick%9===0){
        cuts=[];for(let y=0;y<H;){const h=3+Math.random()*22|0;cuts.push([y,y+h,Math.random()<.45?0:(Math.random()-.5)*150|0,Math.random()]);y+=h}
        blocks=Array.from({length:7},()=>({x:Math.random()*W|0,y:Math.random()*H|0,w:18+Math.random()*80|0,h:3+Math.random()*13|0,v:(Math.random()-.5)*7,c:BARS[1+Math.random()*6|0]}));
      }
      const roll=(tick*2.1|0)%(H+40)-20;let k=0;
      for(let y=0;y<H;y++){
        while(cuts[k+1]&&y>=cuts[k][1])k++;
        const cut=cuts[k],dx=cut[2]+(Math.sin(y*.11+tick*.22)*5|0),snow=cut[3]>.8?.92:.46,near=Math.abs(y-roll)<9,line=y&1?.76:1;
        for(let x=0;x<W;x++){
          const p=(y*W+x)*4,b=BARS[(((x+dx)%W+W)%W)*8/W|0],n=Math.random()*235,mix=near?.8:snow;
          for(let q=0;q<3;q++)D[p+q]=(b[q]*(1-mix)+n*mix+(near?34:0))*line;
          D[p+3]=255;
        }
      }
      c.putImageData(img,0,0);
      c.globalAlpha=.8;blocks.forEach(o=>{o.x+=o.v;c.fillStyle=`rgb(${o.c})`;c.fillRect(((o.x%W)+W)%W-o.w/2,o.y,o.w,o.h)});c.globalAlpha=1;
      tick++;
    };
    draw();if(!matchMedia("(prefers-reduced-motion:reduce)").matches)noise=setInterval(draw,85);
  }
  function nextSlot(){
    $$("#rd-line .rd-slot").forEach(s=>s.classList.remove("next"));
    const n=slots()[0];if(!n)return;
    n.classList.add("next");n.scrollIntoView({block:"nearest"});
  }
  /* 拖曳：移動超過 6px 才算拖，沒移動就是點一下，放進下一格 */
  const slotAt=(x,y)=>slots().find(s=>{const r=s.getBoundingClientRect();return x>=r.left-8&&x<=r.right+8&&y>=r.top-8&&y<=r.bottom+8});
  function grab(e,b){
    if(e.button||drag||b.classList.contains("used"))return;
    e.preventDefault();
    const g=$("#rd-ghost"),id=e.pointerId;
    drag={x:e.clientX,y:e.clientY,moved:false};
    b.setPointerCapture(id);
    const move=v=>{
      if(v.pointerId!==id)return;
      if(!drag.moved&&Math.hypot(v.clientX-drag.x,v.clientY-drag.y)>6){drag.moved=true;b.classList.add("hold");g.textContent=b.dataset.s;g.hidden=false}
      if(!drag.moved)return;
      g.style.left=v.clientX+"px";g.style.top=v.clientY+"px";
      const s=slotAt(v.clientX,v.clientY);slots().forEach(x=>x.classList.toggle("hot",x===s));
    };
    const drop=v=>{
      if(v.pointerId!==id)return;
      ["pointermove","pointerup","pointercancel"].forEach(t=>b.removeEventListener(t,t==="pointermove"?move:drop));
      const moved=drag.moved;drag=null;
      b.classList.remove("hold");g.hidden=true;slots().forEach(x=>x.classList.remove("hot"));
      if(v.type==="pointerup")place(moved?slotAt(v.clientX,v.clientY):slots()[0],b);
    };
    b.addEventListener("pointermove",move);b.addEventListener("pointerup",drop);b.addEventListener("pointercancel",drop);
  }
  function fill(s,k){
    s.textContent=line().sy[k];s.classList.remove("next");s.classList.add("done");done[k]=1;
    $(`#rd-wave [data-k="${k}"]`).className="fixed";
  }
  function place(s,b){
    if(!s||b.classList.contains("used"))return;
    const k=+s.dataset.k,cor=line().sy[k],syl=b.dataset.s;
    if(cor===syl){
      fill(s,k);b.classList.add("used");nextSlot();
      beep(520+Object.keys(done).length*110,.09,"triangle",.06);
      if(Object.keys(done).length===q().span.length)finish();
      return;
    }
    clean=false;combo=0;hud();sBad(true);
    s.classList.remove("bad");void s.offsetWidth;s.classList.add("bad");setTimeout(()=>s.classList.remove("bad"),720);
    const p=$(".rd-panel");p.classList.remove("quake");void p.offsetWidth;p.classList.add("quake");
    const bare=x=>x.replace(/[ˊˇˋ+]/g,"");
    note(bare(cor)===bare(syl)?"拼音對了，但<b>聲調不對喔</b> —— 再聽一次確認聲調。":"不是這個音節喔 —— 再聽一次廣播試試看！");
  }
  function answer(){
    sClick();clean=false;
    slots().forEach(s=>{
      const k=+s.dataset.k;fill(s,k);
      $$("#rd-tray .rd-tile").find(b=>b.dataset.s===line().sy[k]&&!b.classList.contains("used"))?.classList.add("used");
    });
    finish();
  }
  function finish(){
    fixed++;
    if(clean){combo++;cleanN++;sig=Math.min(100,sig+12);best=Math.max(best,combo)}else{combo=0;sig=Math.min(100,sig+7)}
    hud();sGood(clean);
    $("#rd-ans").disabled=true;$("#rd-rec").disabled=false;$("#rd-next").disabled=i>=RADIO_Q.length-1;
    /* 雜訊收掉，這句話的圖出現 */
    $("#rd-pic").alt=`${line().role}：${line().ch.join("")}`;
    $("#module-screen").classList.add("solved");
    $("#rd-line .tgt").scrollIntoView({block:"nearest"});
    setTimeout(()=>{if($("#module-screen.solved.g-radio"))static_(false)},500);
    const cheer=combo>=3?`連續 ${combo} 段一次答對！訊號超強！`:clean?"一次答對，這段訊號修好了！":"這段訊號修好了！";
    note(`<b>${cheer}</b> 可按「跟著唸」練習口說，${i<RADIO_Q.length-1?"或直接按「下一段」繼續。":"十段都修好囉！"}`);
    if(fixed===RADIO_Q.length)later(over,2400);
  }
  /* ---- 跟著唸：加練，不影響下一段 ---- */
  const recording=()=>rec?.state==="recording";
  function stopMic(){
    if(rec){rec.onstop=null;if(rec.state==="recording")rec.stop();rec=null}
    HakkaSpeak.done();asr?.abort();asr=null;stream?.getTracks().forEach(t=>t.stop());stream=null;muteBgm(false);
  }
  async function record(){
    if(recording()){rec.stop();return}
    const r=run,btn=$("#rd-rec"),out=$("#rd-asr");
    HakkaSpeak.done();asr?.abort();asr=null;stopVoice();btn.disabled=true;
    let st;
    try{st=await navigator.mediaDevices.getUserMedia({audio:true})}
    catch(e){if(r===run)note("無法開啟麥克風 —— 可直接按「下一段」繼續。");return}
    if(r!==run||!state.inModule){st.getTracks().forEach(t=>t.stop());return}
    stream=st;btn.disabled=false;muteBgm(true);
    $$("#rd-line .rd-u").forEach(u=>u.classList.remove("hit","miss"));
    const chunks=[];rec=new MediaRecorder(st);
    let calm=()=>{};
    asr=HakkaASR.listen(st,text=>{asr=null;calm();if(r===run)result(text)});
    rec.ondataavailable=e=>chunks.push(e.data);
    rec.onstop=()=>{
      muteBgm(false);
      if(mine)URL.revokeObjectURL(mine);
      mine=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType}));
      const pending=!!asr;asr?.stop();
      setTimeout(()=>st.getTracks().forEach(t=>t.stop()),300);
      btn.classList.remove("on");btn.querySelector("span").textContent="再唸一次";
      $("#rd-mine").disabled=false;
      note("錄音完成！可點「重聽我的錄音」或按「下一段」。");
      if(pending){out.textContent="正在辨識中⋯⋯";calm=HakkaSpeak.wait(t=>{if(r===run&&asr)out.textContent=t})}
    };
    rec.start();btn.classList.add("on");btn.querySelector("span").textContent="停止錄音";
    out.hidden=false;out.textContent="正在收音⋯⋯請照拼音唸，按「停止錄音」開始辨識";
    note("錄音中⋯⋯請照拼音唸，按「停止錄音」結束。");
  }
  function result(text){
    const out=$("#rd-asr"),s=line();out.hidden=false;
    if(text===null){out.textContent=DOWN;return}
    if(!text){out.textContent="（未辨識到內容，請再唸一次看看。）";return}
    const a=HakkaASR.align(s.ch,text),miss=[];
    $$("#rd-line .rd-u").forEach((u,k)=>{u.classList.add(a.hit[k]?"hit":"miss");if(!a.hit[k])miss.push(s.ch[k]+" "+s.sy[k])});
    out.innerHTML=`<b>${a.ok} / ${a.n}</b> 個音節唸對了。${miss.length?"　待加強："+miss.slice(0,6).join("、")+(miss.length>6?"⋯":""):"　整句全部唸對！"}<small></small>`;
    out.querySelector("small").textContent=`辨識結果：${a.got}`;
  }
  /* ---- 十段都修好 ---- */
  function over(){
    if(recording()||asr){later(over,800);return}
    run++;stopVoice();sFanfare();
    const n=RADIO_Q.length;
    quiz.correct=cleanN;quiz.total=n;quiz.scores=RADIO_Q.map((_,k)=>k<cleanN?100:70);
    GAMES.over(m,{rec:[cleanN,n],title:"訊號恢復正常！",big:`${sig}%`,
      text:cleanN===n?"十段全部一次答對 —— 你的聽力超強！今天的客庄廣播，大家都能聽得清清楚楚囉。":`十段廣播全部修復完成！有 ${n-cleanN} 段答錯過一次以上，歡迎再挑戰一次。`,
      stats:`<p class="go-stats"><span>一次答對 <b>${cleanN} / ${n}</b></span><span>最高連勝 <b>${best}</b></span></p>`,
      btns:[["連續播放十段",playAll],["再玩一次",start]]});
  }
  async function playAll(btn){
    const r=++run;btn.disabled=true;btn.textContent="播送中⋯⋯";
    for(let k=0;k<RADIO_Q.length;k++){
      playVoice(au(k));const v=voice;
      while(r===run&&voice===v&&v)await new Promise(f=>setTimeout(f,120));
      if(r!==run||!state.inModule)return;
      await new Promise(f=>setTimeout(f,320));
    }
    btn.disabled=false;btn.textContent="再播一次";
  }
  return {build,stop(){run++;stopMic();clearInterval(noise)}};
})();
