/* 字磚拼拼樂：聽發音、看華語，用整課的字磚拼出十個詞；拼對一個，場景裡就多一樣東西，並帶出課文原句。
   十個詞拼完再抽三個「開口說」。步驟、題目、判定照 demo_v2/classroom-stage-2.html */
GAMES.tiles=(()=>{
  const DIR="assets/tiles/";
  let m,li,L,idx,cur,placed,solved,given,combo,busy,mic,run=0,right,said,list,at,miss,fresh;
  const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
  const later=(fn,ms)=>{const r=run;setTimeout(()=>{if(r===run&&state.inModule&&quiz.def===m)fn()},ms)};
  const au=o=>VF+o.u+".mp3",left=()=>L.w.map((_,i)=>i).filter(i=>!solved.has(i));
  const slots=()=>$$("#gt-slots .tl-slot"),tiles=()=>$$("#gt-tray .tl-tile");

  function build(def){
    m=def;li=0;fresh=true;
    $("#module-root").innerHTML=`
    <section id="module-screen" class="story g-tiles">
      <div class="pr-bg"></div>
      ${GAMES.head(m)}
      <div class="ls-tabs" id="gt-tabs" role="group" aria-label="選課"></div>
      <div class="gt-body">
        <div class="gt-scene">
          <svg id="gt-svg" viewBox="0 0 900 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="課文場景"></svg>
          <div class="gt-heat"><span>完成進度</span><i><b id="gt-heat"></b></i></div>
        </div>
        <div class="gt-side">
          <img class="gt-npc" src="${npcPortraitUrl(NPC_SPRITE[m.npc])}" alt="${plateName(NPC_LINES[m.npc].name)}">
          <div class="gt-ask" id="gt-ask" aria-live="polite"></div>
          <div class="tl-slots gt-slots" id="gt-slots"></div>
          <div class="gt-tools">
            <button class="mod-btn slant-sm" id="gt-play">${icon("volume")}<span>再聽一次</span></button>
            <button class="mod-btn slant-sm" id="gt-hint">提示字磚</button>
            <button class="mod-btn slant-sm" id="gt-ans">解答</button>
            <button class="mod-btn slant-sm" id="gt-skip">跳過</button>
          </div>
        </div>
        <div class="gt-dock">
          <div class="gt-tray" id="gt-tray"></div>
          <div class="gt-text" id="gt-text" hidden></div>
        </div>
      </div>
      <div class="gt-say" id="gt-say" hidden></div>
      <div class="pr-cut" id="tl-cut" aria-hidden="true" hidden></div>
      <div class="g-over" id="g-over" hidden></div>
    </section>
    <div id="settle"></div>`;
    $("#mod-leave").addEventListener("click",leaveModule);
    $("#gt-play").addEventListener("click",()=>cur&&playVoice(au(cur)));
    $("#gt-hint").addEventListener("click",hint);
    $("#gt-ans").addEventListener("click",answer);
    $("#gt-skip").addEventListener("click",skip);
    load();
  }
  const image=(a,cls="",ratio="xMidYMax meet")=>`<image class="${cls}" href="${DIR+a[0]}" x="${a[1]}" y="${a[2]}" width="${a[3]}" height="${a[4]}" preserveAspectRatio="${ratio}"/>`;
  function load(){
    run++;mic?.abort();stopVoice();L=TILE_DATA[li];
    $("#gt-tabs").innerHTML=TILE_DATA.map((d,i)=>`<button class="slant-sm${i===li?" on":""}" data-i="${i}" aria-pressed="${i===li}"><small>${d.g}</small>${d.n}</button>`).join("");
    $$("#gt-tabs button").forEach(b=>b.addEventListener("click",()=>{sClick();li=+b.dataset.i;load()}));
    markParts(m,li);$("#gt-tabs .on").scrollIntoView({block:"nearest",inline:"center"});
    /* 人物有前後的課：越靠近鏡頭的越後畫 */
    const order=L.w.map((o,i)=>i);if(/^4-1-[23]$/.test(L.id))order.sort((a,b)=>L.w[a].a[2]+L.w[a].a[4]-L.w[b].a[2]-L.w[b].a[4]);
    $("#gt-svg").innerHTML=image([L.bg,0,0,900,400],"","xMidYMid slice")+(L.furn?image(L.furn,"",L.furnFill?"none":"xMidYMax meet"):"")
      +order.map(i=>`<g class="gt-obj" data-i="${i}">${image(L.w[i].a)}</g>`).join("");
    solved=new Set();given=new Set();combo=0;idx=0;cur=null;placed=[];busy=true;
    $("#gt-say").hidden=true;$("#g-over").hidden=true;$("#gt-text").hidden=true;$("#gt-ask").innerHTML="";$("#gt-slots").innerHTML="";
    $("#module-screen").classList.remove("saying","reading");
    const pool=shuffle(L.w.flatMap(o=>[...o.w])),tilt=[-4,3,-2,5,-3,2];
    $("#gt-tray").innerHTML=pool.map((c,i)=>`<button class="tl-tile" data-c="${c}" style="--r:${tilt[i%6]}deg;--d:${(i*.025).toFixed(3)}s">${c}</button>`).join("");
    tiles().forEach(b=>b.addEventListener("click",()=>pick(b)));
    hud();cut(L.n,next,fresh?850:0);fresh=false;
  }
  function hud(){
    $("#mod-qcount").textContent=`${solved.size} / ${L.w.length}`;
    $("#gt-heat").style.width=solved.size/L.w.length*100+"%";
  }
  /* 印刷滾筒過場；wait：剛進關卡時黑幕還沒打開，等一下再跑 */
  function cut(text,then,wait=0){
    const c=$("#tl-cut");
    c.innerHTML=`<div class="pr-bg"></div><div class="pr-band"><b>${text}</b></div><div class="pr-run"><img src="assets/tiles/press-run.webp" alt=""></div>`;
    c.classList.toggle("long",text.length>3);
    c.style.setProperty("--wait",wait+"ms");c.hidden=true;void c.offsetWidth;c.hidden=false;later(then,wait+1500);later(()=>{c.hidden=true},wait+1750);
  }
  function next(){
    const l=left();if(!l.length){finish();return}
    if(!l.includes(idx))idx=l[0];
    cur=L.w[idx];placed=[];busy=false;
    $("#module-screen").classList.remove("reading");
    const a=$("#gt-ask");a.className="gt-ask";void a.offsetWidth;a.classList.add("in");
    a.innerHTML=`<small>請拼出</small><b>「${cur.c}」</b>`;
    const s=$("#gt-slots");s.className="tl-slots gt-slots n"+[...cur.w].length;
    s.innerHTML=[...cur.w].map((_,i)=>`<button class="tl-slot" aria-label="第 ${i+1} 格"></button>`).join("");
    slots().forEach((b,i)=>b.addEventListener("click",()=>{if(!busy&&i<placed.length){sClick();back(i)}}));
    ["hint","ans","play"].forEach(k=>{$("#gt-"+k).disabled=false});$("#gt-skip").disabled=l.length<2;
    draw();later(()=>{if(!voice)playVoice(au(cur))},350);
  }
  function draw(){
    slots().forEach((s,i)=>{const c=placed[i]?.dataset.c||"";if(s.textContent!==c){s.textContent=c;s.classList.toggle("on",!!c)}s.classList.toggle("next",!busy&&i===placed.length)});
    tiles().forEach(b=>{if(!b.dataset.gone){const u=placed.includes(b);b.classList.toggle("used",u);b.disabled=u}});
  }
  function back(i){placed.length=i;draw()}
  function pick(b){
    if(busy||!cur||placed.length>=[...cur.w].length||b.dataset.gone)return;
    beep(440+placed.length*110,.08,"triangle",.06);b.classList.remove("glow");
    placed.push(b);draw();
    if(placed.length===[...cur.w].length)check();
  }
  function check(){
    if(placed.map(b=>b.dataset.c).join("")===cur.w){combo++;done(false);return}
    busy=true;combo=0;sBad(true);$("#gt-slots").classList.add("bad");
    ask("順序或字不對喔，再聽一次試試看！","bad");
    later(()=>{busy=false;$("#gt-slots").classList.remove("bad");back(0);playVoice(au(cur));
      later(()=>{if(cur&&!busy)$("#gt-ask").innerHTML=`<small>請拼出</small><b>「${cur.c}」</b>`,$("#gt-ask").classList.remove("bad")},1300)},620);
  }
  const ask=(t,cls="")=>{$("#gt-ask").className="gt-ask "+cls;$("#gt-ask").innerHTML=`<p>${t}</p>`};
  /* 拼好一個詞：字磚用掉、東西飛進場景、課文原句出現。用掉的字磚留在字盤上，看得出拿走了哪些 */
  function done(shown){
    busy=true;solved.add(idx);if(shown){given.add(idx);combo=0}
    placed.forEach(b=>{b.dataset.gone=1;b.classList.add("used");b.disabled=true});
    draw();$("#gt-slots").classList.add("ok");
    ["hint","ans","skip"].forEach(k=>{$("#gt-"+k).disabled=true});
    if(!shown)sGood(true);
    $("#gt-ask").className="gt-ask good";
    $("#gt-ask").innerHTML=`<small>${shown?"解答":combo>2?`連對 ${combo} 題！`:"答對了！"}</small><b>${cur.w}</b>`;
    hud();fly(idx);sentence(cur);
    playVoice(au(cur));
  }
  function fly(i){
    const g=$(`#gt-svg [data-i="${i}"]`),im=g.firstElementChild,to=im.getBoundingClientRect(),box=$(".gt-scene").getBoundingClientRect(),o=L.w[i];
    if(matchMedia("(prefers-reduced-motion:reduce)").matches){g.classList.add("on");return}
    const f=document.createElement("img"),h=box.height*.86,w=h*o.a[3]/o.a[4],k=Math.min(1,box.width*.7/w);
    f.className="gt-fly";f.src=DIR+o.a[0];f.alt="";
    f.style.cssText=`left:${to.left}px;top:${to.top}px;width:${to.width}px;height:${to.height}px`;
    document.body.appendChild(f);
    const s=h*k/to.height,dx=box.left+box.width/2-to.left-to.width/2,dy=box.top+box.height/2-to.top-to.height/2;
    const big=`translate(${dx}px,${dy}px) scale(${s})`,r=run;
    f.animate([{transform:`translate(${dx}px,${dy}px) scale(.15)`,easing:"cubic-bezier(.2,1.5,.4,1)"},{transform:big,offset:.35},{transform:big,offset:.65,easing:"cubic-bezier(.6,0,.7,1)"},{transform:"none"}],{duration:1150})
      .onfinish=()=>{f.remove();if(r===run){g.classList.add("on","pop");beep(180,.1,"triangle",.08)}};
  }
  function sentence(o){
    const t=$("#gt-text");t.hidden=false;t.className="gt-text";void t.offsetWidth;t.classList.add("in");
    t.innerHTML=`<div><span class="slant-sm">${o.r}</span><small>${o.c}</small><button class="mod-btn slant-sm" id="gt-spk">${icon("volume")}<span>聽這句</span></button></div><p>${o.h.split(o.w).join(`<em>${o.w}</em>`)}</p><p class="py">${o.p}</p><button class="mod-btn slant-sm go" id="gt-go">${left().length?"繼續":"開口說挑戰"}</button>`;
    /* 不自動換題：想聽幾次句子都可以，按「繼續」才往下 */
    $("#gt-go").addEventListener("click",()=>{sClick();stopVoice();t.classList.remove("playing");next()},{once:true});
    later(()=>$("#gt-go")?.focus({preventScroll:true}),1250);
    $("#module-screen").classList.add("reading");
    $("#gt-spk").addEventListener("click",()=>{
      playVoice(VF+o.s);const v=voice;t.classList.add("playing");
      const w=setInterval(()=>{if(voice!==v){clearInterval(w);t.classList.remove("playing")}},150);
    });
  }
  async function hint(){
    if(busy||!cur)return;
    sClick();$("#gt-hint").disabled=true;back(0);playVoice(au(cur));
    const r=run,w=cur,used=new Set();
    for(const c of w.w){
      const b=tiles().find(x=>x.dataset.c===c&&!used.has(x)&&!x.dataset.gone);if(!b)continue;
      used.add(b);b.classList.add("glow");await new Promise(f=>setTimeout(f,620));b.classList.remove("glow");await new Promise(f=>setTimeout(f,120));
      if(r!==run||cur!==w||busy)return;
    }
  }
  function answer(){
    if(busy||!cur)return;
    sClick();placed=[];
    for(const c of cur.w)placed.push(tiles().find(b=>b.dataset.c===c&&!placed.includes(b)&&!b.dataset.gone));
    done(true);
  }
  function skip(){
    const l=left();if(busy||l.length<2)return;
    sClick();back(0);idx=l[(l.indexOf(idx)+1)%l.length];next();
  }
  /* ---- 十個詞拼完：開口說挑戰 ---- */
  function finish(){
    cur=null;busy=true;stopVoice();$("#gt-slots").innerHTML="";$("#gt-ask").innerHTML=`<small>全部好咧</small><b>10 個詞全部拼完！</b>`;
    ["hint","ans","skip","play"].forEach(k=>{$("#gt-"+k).disabled=true});
    sFanfare();later(()=>{cut("開口說挑戰",startSay)},900);
  }
  function startSay(){
    const h=L.w.filter((_,i)=>given.has(i)),e=L.w.filter((_,i)=>!given.has(i));
    list=shuffle(h).concat(shuffle(e)).slice(0,3);at=0;right=0; /* 看過解答的詞優先考 */
    $("#module-screen").classList.add("saying");$("#gt-say").hidden=false;showSay();
  }
  /* 詞的拼音從課文原句對出來 */
  function wordPy(o){
    const c=HakkaSpeak.chars(o.h),s=o.p.trim().split(/\s+/),w=[...o.w];
    if(c.length===s.length)for(let i=0;i+w.length<=c.length;i++)if(c.slice(i,i+w.length).join("")===o.w)return s.slice(i,i+w.length).join(" ");
    return "";
  }
  function showSay(){
    mic?.abort();stopVoice();miss=0;said=false;
    const o=list[at],b=$("#gt-say");
    b.innerHTML=`<div class="gs-box"><h3>請用客語唸出來<span>${at+1} / ${list.length}</span></h3>
      <div class="gs-mid"><div class="gs-pic" id="gs-pic"><b>？</b></div><div><strong>${o.c}</strong><p class="gs-ans" id="gs-ans"></p></div></div>
      <p class="gs-res" id="gs-res" aria-live="polite"></p>
      <div class="gs-btns"><button class="mod-btn slant-sm g-mic" id="gs-mic"></button><button class="mod-btn slant-sm" id="gs-hear" disabled>${icon("volume")}<span>聽正解</span></button></div>
      <div class="gs-btns"><button class="mod-btn slant-sm gs-skip" id="gs-skip">跳過這題</button><button class="mod-btn slant-sm go" id="gs-next" disabled>${at+1<list.length?"下一題":"看成績"}</button></div></div>`;
    const res=(t,c="")=>{$("#gs-res").textContent=t;$("#gs-res").className="gs-res "+c};
    mic=HakkaSpeak.mic($("#gs-mic"),{sec:8,count:true,stop:"停止",target:()=>({text:o.w,pinyin:wordPy(o)}),
      onState:(k,t)=>res(k==="rec"?"聆聽中⋯⋯":k==="judging"?"評分中⋯⋯":t),
      onResult:r=>{
        if(r.down){res(HakkaSpeak.DOWN,"bad");$("#gs-next").disabled=true;$("#gs-skip").textContent="先看成績";$("#gs-skip").dataset.end=1;return}
        delete $("#gs-skip").dataset.end;$("#gs-skip").textContent="跳過這題";
        $("#gs-ans").textContent=o.w;$("#gs-pic").innerHTML=`<img src="${DIR+o.a[0]}" alt="${o.c}">`;$("#gs-pic").classList.add("on");
        $("#gs-hear").disabled=$("#gs-next").disabled=false;
        if(r.silent){res(`沒聽到聲音，正解是「${o.w}」。`);return}
        if(r.pass){if(!said){said=true;right++}sGood(true);res(`答對了！就是「${o.w}」。`,"good");$("#gs-mic").disabled=true;return}
        sBad(true);res(++miss>=3?"這題先到這裡，可以按「下一題」繼續，也可以再唸一次。":`發音還差一點點，正解是「${o.w}」—— 可點「聽正解」跟著唸。`,"bad");
      }});
    $("#gs-hear").addEventListener("click",()=>{if(!mic.busy())playVoice(au(o))});
    const go=()=>{sClick();mic.abort();stopVoice();at++;at<list.length?showSay():over()};
    $("#gs-next").addEventListener("click",go);
    $("#gs-skip").addEventListener("click",()=>{if($("#gs-skip").dataset.end){sClick();over()}else go()});
  }
  function over(){
    run++;mic?.abort();mic=null;stopVoice();sFanfare();
    $("#gt-say").hidden=true;$("#module-screen").classList.remove("saying");
    const n=L.w.length,self=n-given.size;
    quiz.correct=self;quiz.total=n;quiz.scores=L.w.map((_,i)=>given.has(i)?0:100);
    GAMES.over(m,{rec:[self,n],title:`${L.g}　${L.n} 完成！`,big:`${self} / ${n}`,
      text:given.size?`10 個詞全部完成！其中 ${self} 個是自己拼對的，${given.size} 個看過解答。`:"太厲害了！10 個詞全部自己拼對，沒有看解答！",
      stats:`<p class="go-stats"><span>開口說 <b>${right} / ${list.length}</b></span></p>`,
      part:{i:li,names:TILE_DATA.map(x=>x.n),ok:self>=Math.ceil(n*.6),need:"自己拼對六成",go:i=>{li=i;load()}},btns:[["重新開始",load]]});
  }
  return {build,stop(){run++;mic?.abort();mic=null;$$(".gt-fly").forEach(f=>f.remove())}};
})();
