/* 客語互動場景：囥人尋、果子攤、注射三個小遊戲。新詞出現時跟著唸一次，唸完就收集一件東西（柴、果子、藥品）。
   劇情順序、操作、台詞、星星判定照 demo_v2/classroom-stage-1 */
GAMES.scene=(()=>{
  let m,li,L,lit,done,best,st,mic,line0,lineT,playT,dragOff=null,gate=null,run=0;
  /* 每個場景收集的東西；shelf 是裝東西的架子、籃子、藥箱 */
  const GOT=[
    {img:"log",n:"木柴",u:"根",where:"柴架",full:"柴架堆滿了！",shelf:(x,w)=>`<rect x="${x}" y="58" width="${w}" height="13" rx="4" fill="#8a5427" stroke="#3b2414" stroke-width="3"/><path d="M${x+8} 71v11M${x+w-8} 71v11" stroke="#3b2414" stroke-width="8" stroke-linecap="round"/><path d="M${x+14} 64h${w-28}" stroke="#b77a42" stroke-width="2"/>`},
    {img:"fruit",n:"果子",u:"個",where:"果籃",full:"果籃裝滿了！",shelf:(x,w)=>`<path d="M${x} 48h${w}l-13 30q-2 5-8 5H${x+21}q-6 0-8-5z" fill="url(#sn-weave)" stroke="#5b3512" stroke-width="3"/><rect x="${x-5}" y="44" width="${w+10}" height="10" rx="5" fill="#d99a3d" stroke="#5b3512" stroke-width="3"/>`},
    {img:"med",n:"藥品",u:"件",where:"藥箱",full:"藥箱補齊了！",shelf:(x,w)=>`<rect x="${x}" y="50" width="${w}" height="32" rx="7" fill="#fff" stroke="#23483f" stroke-width="3"/><path d="M${x+2} 60h${w-4}" stroke="#bfe0d4" stroke-width="4"/><rect x="${x+w/2-15}" y="54" width="30" height="24" rx="5" fill="#2f9a78"/><path d="M${x+w/2} 58v16M${x+w/2-8} 66h16" stroke="#fff" stroke-width="5"/>`}];
  const e=id=>document.getElementById("sn-"+id),stage=()=>e("stage");
  const alive=r=>r===run&&state.inModule&&quiz.def===m;
  /* 離開或換課後，等待中的劇情就停在原地，不會再往下跑 */
  const wait=ms=>{const r=run;return new Promise(ok=>setTimeout(()=>{if(alive(r))ok()},ms))};
  const op=(el,on)=>el&&el.setAttribute("opacity",on?"1":"0");
  const mv=(el,x)=>{el.dataset.x=x;el.setAttribute("transform",`translate(${x},0)`)};
  const glide=(el,to,ms)=>{const r=run,from=+el.dataset.x,t0=performance.now();return new Promise(ok=>{(function step(now){
    if(!alive(r))return;const p=Math.max(0,Math.min((now-t0)/ms,1));mv(el,from+(to-from)*p);p<1?requestAnimationFrame(step):ok()})(t0)})};
  const hint=t=>{e("hint").textContent=t};
  const word=k=>L.words.find(w=>w.k===k);

  function build(def){
    m=def;li=0;done=SCENE_DATA.map(()=>new Set());best={};
    $("#module-root").innerHTML=`
    <section id="module-screen" class="story g-scene">
      ${GAMES.head(m)}
      <div class="ls-tabs" id="sn-tabs" role="group" aria-label="選課"></div>
      <div class="sn-body">
        <div class="sn-wrap"><div class="sn-stage" id="sn-stage"></div>
          <div class="sn-cut" id="sn-cut"><b></b><span></span></div>
          <div class="sn-meter" id="sn-meter"><p></p><i><b></b></i></div>
          <div class="sn-tap" id="sn-tap">▸ 點畫面繼續</div>
          <div class="sn-title" id="sn-title"></div>
          <div class="sn-say" id="sn-say" aria-live="polite"></div></div>
        <div class="sn-bar"><p id="sn-hint"></p><div class="sn-acts">
          <button class="mod-btn slant-sm" id="sn-again" hidden>再玩一次</button><button class="mod-btn slant-sm go" id="sn-light" hidden>${lightLabel(m)}</button></div></div>
      </div>
      <div class="sn-echo" id="sn-echo" role="dialog" aria-label="跟著唸一次" hidden><button class="mod-btn slant-sm sn-echo-back" id="sn-back">回到關卡</button>
      <div class="sn-card sn-return" id="sn-return" hidden>
        <h3>要怎麼繼續？</h3>
        <div class="sn-return-actions">
          <button class="mod-btn slant-sm" id="sn-restart">重玩這一小關</button>
          <button class="mod-btn slant-sm go" id="sn-resume">繼續這一題</button>
        </div>
      </div><div class="sn-card" id="sn-recording">
        <h3>跟著唸一次</h3><b class="sn-w" id="sn-w"></b><span class="sn-c" id="sn-c"></span>
        <div class="sn-stars" id="sn-stars"></div><p class="sn-note" id="sn-note" aria-live="polite"></p>
        <div class="sn-btns"><button class="mod-btn slant-sm" id="sn-hear">${icon("volume")}<span>聽示範</span></button><button class="mod-btn slant-sm g-mic" id="sn-mic"></button><button class="mod-btn slant-sm" id="sn-mine" disabled>${icon("volume")}<span>重聽錄音</span></button></div>
        <button class="mod-btn slant-sm go" id="sn-next" disabled>完成，繼續</button></div></div>
      <div class="g-over" id="g-over" hidden></div>
    </section>
    <div id="settle"></div>`;
    $("#mod-leave").addEventListener("click",leaveModule);
    e("restart").addEventListener("click",()=>{
      sClick();
      done[li].clear();
      L.words.forEach(w=>{delete best[li+w.k]});
      load();
      e("start").focus({preventScroll:true});
    });
    e("again").addEventListener("click",()=>{sClick();begin()});
    e("light").addEventListener("click",()=>{sClick();finishQuiz()});
    load();
  }
  function load(){
    run++;closeEcho(true);dragOff?.();stopVoice();L=SCENE_DATA[li];lit=new Set();st="idle";line0=null;
    $("#g-over").hidden=true;
    e("tabs").innerHTML=SCENE_DATA.map((d,i)=>`<button class="slant-sm${i===li?" on":""}" data-i="${i}" aria-pressed="${i===li}"><small>${d.les}</small>${d.title}</button>`).join("");
    e("tabs").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{sClick();li=+b.dataset.i;load()}));
    markParts(m,li);draw();e("again").hidden=e("light").hidden=true;
    e("title").hidden=false;
    e("title").innerHTML=`<small>${L.les}</small><b>${L.title}</b><p>玩遊戲、跟著唸，收集 ${L.words.length} ${GOT[li].u}${GOT[li].n}</p><button class="mod-btn slant-sm go" id="sn-start">開始</button>`;
    e("start").addEventListener("click",()=>{sFanfare();begin()});
    hint("按「開始」進入遊戲。");
  }
  function draw(){
    const n=L.words.length,G=GOT[li],step=n===10?62:n===8?72:74,x0=400-step*(n-1)/2,w=n===10?50:58,h=n===10?48:52;
    stage().className="sn-stage s"+(li+1);
    stage().innerHTML=`<svg viewBox="0 0 800 460" xmlns="http://www.w3.org/2000/svg">${L.svg}</svg>`;
    e("lamps").innerHTML=`<defs><pattern id="sn-weave" width="16" height="12" patternUnits="userSpaceOnUse"><rect width="16" height="12" fill="#c98632"/><path d="M0 3h8M8 9h8" stroke="#e8b45f" stroke-width="4"/><path d="M8 0v12M0 0v12" stroke="#8a5420" stroke-width="1.5"/></pattern></defs>`+
      L.words.map((o,i)=>{const x=x0+i*step,im=c=>`<image class="${c}" href="assets/scene/${G.img}${i+1}.webp" x="${x-w/2}" y="6" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet"/>`;return `<g class="lamp" data-k="${o.k}">${im("off")}${im("on")}<rect x="${x-step/2}" y="2" width="${step}" height="80" fill="transparent"><title>${o.k}</title></rect></g>`}).join("")+
      `<g class="shelf" pointer-events="none">${G.shelf(x0-step/2-6,step*n+12)}</g>`;
    e("lamps").querySelectorAll(".lamp").forEach(g=>g.addEventListener("click",ev=>{if(!lit.has(g.dataset.k)||st!=="idle")return;ev.stopPropagation();play(g.dataset.k,true)}));
    ["say","cut","meter","tap"].forEach(k=>e(k).classList.remove("on"));
    count();
  }
  const count=()=>{$("#mod-qcount").textContent=`${GOT[li].where} ${lit.size} / ${L.words.length}`;
    e("lamps").querySelectorAll(".lamp").forEach(g=>g.classList.toggle("lit",lit.has(g.dataset.k)))};
  function begin(){
    run++;closeEcho(true);dragOff?.();stopVoice();draw();
    $("#g-over").hidden=true;e("title").hidden=true;e("again").hidden=e("light").hidden=true;line0=null;
    [hideSeek,fruitStall,clinic][li]();
  }
  /* 「阿松：來搞！」→ 名牌＋台詞 */
  function line(t,ms=2400){
    const s=e("say"),i=t.indexOf("："),who=i>0&&i<4?t.slice(0,i):"";
    s.innerHTML=(who?`<i>${who}</i>`:"")+`<b>${who?t.slice(i+1):t}</b>`;
    s.classList.remove("on");void s.offsetWidth;s.classList.add("on");
    clearTimeout(lineT);line0=ms;if(!gate)hold();
  }
  function hold(){clearTimeout(lineT);if(line0)lineT=setTimeout(()=>e("say")?.classList.remove("on"),line0)}

  async function play(k,replay){
    const w=word(k),r=run,fresh=!replay&&!done[li].has(k);
    playVoice(VF+w.u+".mp3");
    if(fresh)await echo(w);
    else{const c=e("cut");c.children[0].textContent=w.k;c.children[1].textContent=w.c;c.classList.add("on");clearTimeout(playT);playT=setTimeout(()=>e("cut")?.classList.remove("on"),1700)}
    if(!alive(r)||lit.has(k))return;
    lit.add(k);count();sGood();
    const g=[...e("lamps").children].find(x=>x.dataset.k===k);g.classList.add("pop");setTimeout(()=>g.classList.remove("pop"),650);
  }
  /* ===== 跟著唸：聽示範 → 錄音 → 一到三顆星 → 完成，繼續 ===== */
  function echo(w){
    const r=run;let fails=0,mine="";
    const star=n=>{e("stars").innerHTML=n?[0,1,2].map(i=>starSVG(i<n)).join(""):"";e("stars").className="sn-stars s"+n};
    const note=(t,c="")=>{e("note").textContent=t;e("note").className="sn-note "+c};
    e("w").textContent=w.k;e("c").textContent=w.c;star(0);note("按「錄音」開始，再按一次停止。");
    e("echo").hidden=false;e("mine").disabled=e("next").disabled=true;
    e("back").hidden=e("recording").hidden=false;
    e("return").hidden=true;
    e("hear").onclick=()=>{if(!mic.busy())playVoice(VF+w.u+".mp3")};
    e("mine").onclick=()=>{if(mine&&!mic.busy())playVoice(mine)};
    const old=e("mic"),btn=old.cloneNode(false);old.replaceWith(btn);
    mic=HakkaSpeak.mic(btn,{idle:"錄音",stop:"停止",sec:20,target:()=>({text:w.k,pinyin:w.p}),
      onState:(s,t)=>{
        if(s==="denied"){note("無法錄音，請確認瀏覽器已允許麥克風。可直接點「完成，繼續」。","bad");e("next").disabled=false;return}
        star(0);e("next").disabled=true;note(s==="rec"?`錄音中⋯⋯請用客語唸出「${w.k}」，唸完按「停止」。`:s==="slow"?t:"評分中⋯⋯")},
      onResult:x=>{
        if(x.wav){if(mine)URL.revokeObjectURL(mine);mine=URL.createObjectURL(x.wav);e("mine").disabled=false}
        if(x.down){note(HakkaSpeak.DOWN,"bad");return} /* 照 v2：服務暫停時鎖住 */
        if(x.silent){note("沒聽到聲音，請靠近麥克風再唸一次。","bad");return}
        const n=x.pass?3:x.score>=40?2:1;star(n);e("next").disabled=false;
        const id=li+w.k;best[id]=Math.max(best[id]||0,n);
        if(x.pass){sGood(true);note("太棒了！發音非常正確。","good");setTimeout(()=>{if(alive(r)&&gate)e("next").focus({preventScroll:true})},60);return}
        sBad(true);fails++;
        note(fails>=3?"這題先到這裡，可以按「完成，繼續」，也可以再唸一次。":n===2?"很接近了！再唸一次看看會更標準喔。":"和標準發音還有一點差距，請再試一次。","bad");
      }});
    e("back").onclick=()=>{
      sClick();mic.abort();stopVoice();
      if(mine){URL.revokeObjectURL(mine);mine=""}
      fails=0;star(0);note("按「錄音」重新唸這一題。");
      e("mine").disabled=e("next").disabled=true;
      e("back").hidden=e("recording").hidden=true;
      e("return").hidden=false;
      e("resume").focus({preventScroll:true});
    };
    e("resume").onclick=()=>{
      sClick();
      e("return").hidden=true;
      e("back").hidden=e("recording").hidden=false;
      btn.focus({preventScroll:true});
    };
    return new Promise(ok=>{
      gate=()=>{mic.abort();stopVoice();if(mine)URL.revokeObjectURL(mine)};
      e("next").onclick=()=>{sClick();done[li].add(w.k);closeEcho();if(alive(r)){hold();ok()}};
    });
  }
  function closeEcho(){if(gate){gate();gate=null}clearTimeout(lineT);if(e("echo"))e("echo").hidden=true}

  /* 拖曳：回傳 SVG 座標的位移 */
  function draggable(el,{can,move,drop}){
    let d=null;const r=run;
    const dn=ev=>{if(!alive(r)||!can()||d)return;ev.preventDefault();d={id:ev.pointerId,f:800/stage().getBoundingClientRect().width,x:ev.clientX,y:ev.clientY,far:false};el.classList.add("dragging")};
    const mm=ev=>{if(!d||ev.pointerId!==d.id)return;const dx=(ev.clientX-d.x)*d.f,dy=(ev.clientY-d.y)*d.f;if(Math.abs(dx)+Math.abs(dy)>4)d.far=true;move(dx,dy,ev)};
    const up=ev=>{if(!d||ev.pointerId!==d.id)return;const far=d.far;d=null;el.classList.remove("dragging");drop(far&&ev.type!=="pointercancel",ev)};
    el.addEventListener("pointerdown",dn);
    window.addEventListener("pointermove",mm);window.addEventListener("pointerup",up);window.addEventListener("pointercancel",up);
    const prev=dragOff;
    dragOff=()=>{prev?.();window.removeEventListener("pointermove",mm);window.removeEventListener("pointerup",up);window.removeEventListener("pointercancel",up);dragOff=null};
  }
  const inside=(el,ev)=>{const b=el.getBoundingClientRect();return ev.clientX>=b.left&&ev.clientX<=b.right&&ev.clientY>=b.top&&ev.clientY<=b.bottom};

  /* ===== 1 囥人尋 ===== */
  function hideSeek(){
    const S=stage(),seeker=e("seeker"),me=e("me"),hen=e("hen"),SPOTS=[134,316,496,642];let spot=0,hideT=0;
    mv(seeker,752);st="calling";S.classList.add("calling");op(e("callHint"),1);
    line("阿松在該片，喊佢過來",2600);hint("請點擊右邊的阿松，叫他過來一起玩！");
    seeker.addEventListener("click",async()=>{
      if(st!=="calling")return;
      st="busy";S.classList.remove("calling");op(e("callHint"),0);
      let p=play("喊");line("你：阿松——！");await p;await wait(1300);
      await glide(seeker,414,1100);
      p=play("搞");line("阿松：來搞！");await p;await wait(1500);
      p=play("囥人尋");line("阿松：來搞囥人尋！");await p;await wait(1700);
      st="picking";S.classList.add("picking");line("點一个所在囥起來",2600);
      hint("請點擊發光的位置躲起來；想換地方可再點其他位置。");
    });
    S.querySelectorAll(".spot").forEach(el=>{
      const go=async ev=>{
        if(st!=="picking")return;ev.stopPropagation();ev.preventDefault();
        spot=+el.dataset.spot;sClick();mv(me,SPOTS[spot]);op(me,1);
        clearTimeout(hideT);const my=spot,r=run,p=play("這位");line("你：囥在這位！");await p;
        if(my!==spot)return;
        clearTimeout(hideT);hideT=setTimeout(()=>{if(alive(r)&&st==="picking")search()},2200);
      };
      el.addEventListener("click",go);
      el.addEventListener("keydown",ev=>{if(ev.key==="Enter"||ev.key===" ")go(ev)});
    });
    async function search(){
      const r=run;st="quiet";S.classList.remove("picking");me.setAttribute("opacity",".38");
      const M=e("meter"),bar=M.querySelector("i b");M.querySelector("p").textContent="恬　恬";bar.style.transform="scaleX(1)";
      const p=play("恬恬");M.classList.add("on");await p;
      hint("阿松來找了！現在什麼都不要點，安靜等他走過去。");
      const total=8000,t0=performance.now();let caught=false,henX=-40,x0=+seeker.dataset.x;
      const onDown=()=>{caught=true;sBad()};S.addEventListener("pointerdown",onDown,{once:true});
      await new Promise(ok=>{const t=setInterval(()=>{
        if(!alive(r)){clearInterval(t);return}
        const dt=performance.now()-t0,k=dt/total;
        bar.style.transform=`scaleX(${Math.max(0,1-k)})`;
        mv(seeker,400+Math.sin(k*Math.PI*2.2)*290+(x0-400)*Math.max(0,1-k*12));
        if(dt>2400&&henX<860){op(hen,1);S.classList.add("quiet-hen");henX=-40+(dt-2400)*.157;hen.setAttribute("transform",`translate(${henX},${424+Math.sin(henX/28)*8})`)}
        if(dt>=total){clearInterval(t);ok()}
      },30)});
      S.removeEventListener("pointerdown",onDown);S.classList.remove("quiet-hen");op(hen,0);M.classList.remove("on");op(me,1);
      st="busy";let q;
      if(caught){await glide(seeker,SPOTS[spot]+68,500);line("阿松：尋著你了！",1800);await wait(1500);
        q=play("仰會");line("你：仰會恁遽就分佢尋著？",2400);await q}
      else{line("阿松尋毋著你！",1800);await glide(seeker,400,900);await wait(700);
        q=play("仰會");line("阿松：仰會尋毋著人？",2400);await q}
      await wait(2300);
      hint("看：你正跟在阿松後面走回去。");
      q=play("跈");line("轉屋下咧，跈等阿松行。",2600);await q;
      const a=+seeker.dataset.x,b=SPOTS[spot],tr=e("trail");
      tr.setAttribute("d",`M${b} 420 L${a} 420 L400 420`);tr.setAttribute("opacity",".7");
      await Promise.all([glide(seeker,400,2200),(async()=>{await wait(650);await glide(me,340,2000)})()]);
      op(tr,0);await wait(600);
      over();
    }
  }
  /* ===== 2 果子攤：試食 → 分甜酸 ===== */
  function fruitStall(){
    const S=stage(),tasted=new Set(),sorted=new Set(),fruits=[...S.querySelectorAll(".fruit")],baskets=[...S.querySelectorAll(".basket")];let busy=false;
    const face=k=>{op(e("eyeN"),k==="n");op(e("eyeSweet"),k==="甜");op(e("eyeSour"),k==="酸")};
    const home=el=>el.setAttribute("transform",`translate(${el.dataset.hx},${el.dataset.hy})`);
    st="taste";S.classList.add("taste");face("n");e("bossBang").style.display="";
    hint("請先點擊老闆（頭家），他會招呼你試吃。");line("先點頭家 —— 佢頭那頂有記號",3000);
    e("boss").addEventListener("click",async()=>{
      if(st!=="taste"||busy)return;busy=true;
      e("bossBang").style.display="none";const p=play("頭家");line("頭家：來喔！試食看啊，麼个果子都做得！",3200);await p;
      hint("點擊水果試吃，四樣都試吃後就會開放分類！");busy=false;
    });
    fruits.forEach(el=>{
      const k=el.dataset.k,taste=el.dataset.taste;
      el.addEventListener("click",async()=>{
        if(st!=="taste"||busy)return;busy=true;
        const p=play(k);line(`頭家：這係${k}，試食看啊`);await p;await wait(1500);
        face(taste);line(`${k} —— 當${taste}！`,2400);
        if(!tasted.has(k)){
          tasted.add(k);el.classList.add("tasted");
          if(tasted.size===1){await wait(1800);const w=play("味緒");line("這就係佢个味緒",2600);await w}
        }
        await wait(1900);face("n");busy=false;
        if(tasted.size===4&&st==="taste")toSort();
      });
      draggable(el,{can:()=>st==="sort"&&!sorted.has(k),
        move:(dx,dy,ev)=>{if(el.parentNode.lastChild!==el)el.parentNode.appendChild(el);el.setAttribute("transform",`translate(${+el.dataset.hx+dx},${+el.dataset.hy+dy})`);baskets.forEach(b=>b.classList.toggle("hot",inside(b,ev)))},
        drop:(far,ev)=>{
          const hit=far&&baskets.find(b=>inside(b,ev));baskets.forEach(b=>b.classList.remove("hot"));
          if(!hit){home(el);return}
          if(hit.dataset.taste===taste){el.classList.add("gone");sorted.add(k);sGood(true);play(k,true);line(`${k} 放好了！`,1900);if(sorted.size===4)finish()}
          else{home(el);sBad(true);line(`毋著喔，${k} 毋係恁樣个味緒`,2600)}
        }});
    });
    async function toSort(){
      st="busy";S.classList.remove("taste");await wait(600);
      const p=play("有兜仔");line("頭家：有兜仔甜，有兜仔酸",3400);await p;await wait(2600);
      S.classList.add("sorting");st="sort";hint("請拖曳水果，放進對應甜／酸的籃子裡。");line("拖果子入籃仔",2800);
    }
    async function finish(){
      st="busy";S.classList.remove("sorting");await wait(1400);
      const p=play("果子");line("頭家：果子分好咧，多謝你！",3000);await p;await wait(2600);
      over();
    }
  }
  /* ===== 3 注射 ===== */
  async function clinic(){
    const S=stage(),kid=e("kid"),bump=e("bump"),shot=e("shot"),syr=e("syringe"),mozzy=e("mozzy"),arm=e("arm");
    const face=k=>{op(e("eyeNormal"),k==="normal");op(e("eyeScared"),k==="scared");op(e("eyeHappy"),k==="brave");op(e("thumb"),k==="brave");
      kid.classList.remove("scared","brave","tremble");if(k!=="normal")kid.classList.add(k);
      if(k==="scared")setTimeout(()=>{if(kid.classList.contains("scared"))kid.classList.add("tremble")},520)};
    /* 一拍：播詞、台詞，點畫面或時間到就往下 */
    async function beat(w,t,ms){
      const p=w?play(w):null;line(t,99999);if(p)await p;
      const r=run;
      return new Promise(ok=>{let end=false;
        const fin=()=>{if(end||!alive(r))return;end=true;clearTimeout(a);clearTimeout(b);S.removeEventListener("pointerdown",fin);e("tap").classList.remove("on");e("say").classList.remove("on");ok()};
        const a=setTimeout(fin,ms),b=setTimeout(()=>{if(!end&&alive(r)){e("tap").classList.add("on");S.addEventListener("pointerdown",fin)}},1500)});
    }
    face("normal");st="story";hint("點擊畫面可加速對話，不點也會自動繼續。");
    await beat(null,"今晡日來衛生所，一年生愛打預防針",3600);
    await beat("注射","醫生：等下就會同你注射",3800);
    await beat(null,"你坐在等候个椅仔頂⋯⋯",3000);
    /* 拖蚊仔去叮手㧡 */
    await new Promise(ok=>{
      let x=140,y=176,landed=false;const r=run,put=(a,b)=>mozzy.setAttribute("transform",`translate(${a},${b})`);
      put(x,y);op(mozzy,1);mozzy.classList.add("grabbable");st="fly";
      hint("請拖曳畫面中的蚊子到小朋友的手臂上。");line("蚊仔飛入來咧！拖佢看啊",99999);
      setTimeout(()=>{if(alive(r)&&!landed)line("試試將蚊仔拖到手㧡頂高",99999)},9000);
      draggable(mozzy,{can:()=>!landed,
        move:(dx,dy,ev)=>{mozzy.dataset.dx=dx;mozzy.dataset.dy=dy;put(x+dx,y+dy);S.classList.toggle("armhot",inside(e("armTarget"),ev))},
        drop:(far,ev)=>{x+=+(mozzy.dataset.dx||0);y+=+(mozzy.dataset.dy||0);mozzy.dataset.dx=mozzy.dataset.dy=0;S.classList.remove("armhot");
          if(!far||!inside(e("armTarget"),ev)){x=Math.max(30,Math.min(770,x));y=Math.max(80,Math.min(430,y));put(x,y);return}
          landed=true;mozzy.classList.remove("grabbable");put(322,312);sGood();ok()}});
    });
    st="story";hint("點擊畫面可加速對話，不點也會自動繼續。");
    await beat("叼著","一隻蚊仔飛來，叼著你个手㧡！",4000);
    op(mozzy,0);bump.setAttribute("r","9");S.classList.add("itch");
    await beat("當","當癢！當紅！",4000);
    S.classList.remove("itch");
    await beat("驚","你：注射會痛⋯⋯𠊎驚！",4200);
    face("scared");await wait(900);
    await beat("毋使","醫生：毋使驚，一下仔就好",4200);
    op(syr,1);
    await beat("毋好","醫生：注射个時節，毋好——",3600);
    await beat("停動","醫生：毋好停動！手㧡揢等",4000);
    /* 按住手臂 4 秒 */
    await new Promise(ok=>{
      const r=run,M=e("meter"),bar=M.querySelector("i b"),NEED=4000;let acc=0,last=0,down=false;
      st="hold";S.classList.add("armable");M.querySelector("p").textContent="莫　停　動";bar.style.transform="scaleX(0)";M.classList.add("on");
      hint("請按住小朋友的手臂不要放開，撐滿 4 秒鐘！");
      const show=()=>{bar.style.transform=`scaleX(${Math.min(acc/NEED,1)})`};
      const tick=now=>{if(!down||!alive(r))return;if(last)acc+=now-last;last=now;show();if(acc>=NEED){off();ok();return}requestAnimationFrame(tick)};
      const dn=ev=>{ev.preventDefault();if(down)return;down=true;last=0;S.classList.add("holding");syr.setAttribute("transform","translate(-62,282)");requestAnimationFrame(tick)};
      const up=()=>{if(!down)return;down=false;S.classList.remove("holding");syr.setAttribute("transform","translate(-46,282)");
        acc=Math.max(0,acc-900);show();sBad();S.classList.add("jolt");setTimeout(()=>S.classList.remove("jolt"),440);play("停動",true);line("停動了！手㧡愛揢等",1900)};
      const prev=dragOff;
      const off=()=>{down=false;arm.removeEventListener("pointerdown",dn);window.removeEventListener("pointerup",up);window.removeEventListener("pointercancel",up);S.classList.remove("armable","holding");M.classList.remove("on")};
      dragOff=()=>{prev?.();off();dragOff=null};
      arm.addEventListener("pointerdown",dn);window.addEventListener("pointerup",up);window.addEventListener("pointercancel",up);
    });
    st="story";op(syr,0);face("normal");shot.setAttribute("r","8");sGood();
    await beat(null,"注射好了！",3000);
    S.classList.add("same");
    await beat("共樣","醫生：注射个痛，同蚊仔叼著共樣爾",4600);
    S.classList.remove("same");await wait(500);
    face("brave");
    await beat("毋驚","你：原來共樣爾 —— 𠊎毋驚了！",4400);
    face("normal");op(e("cal"),1);
    await beat("天光日","醫生：天光日就毋會痛咧",4200);
    op(e("cal"),0);
    over();
  }
  function over(){
    dragOff?.();stopVoice();st="idle";
    const n=L.words.length,score=L.words.map(w=>best[li+w.k]||0),good=score.filter(x=>x===3).length;
    quiz.correct=good;quiz.total=n;quiz.scores=score.map(x=>x===3?100:x===2?50:0);
    e("again").hidden=e("light").hidden=false;hint(`點上面的${GOT[li].n}，可以重聽每個詞。`);
    sFanfare();
    GAMES.over(m,{rec:[lit.size,n],title:`${L.title} 完成！`,big:`${GOT[li].n} ${lit.size} / ${n}`,text:lit.size===n?`${GOT[li].full}其中 ${good} 個詞拿到三顆星。`:`再玩一次，就能集滿全部的${GOT[li].n}囉！`,
      btns:[["重聽詞語",()=>{$("#g-over").hidden=true;hint(`點上面的${GOT[li].n}，可以重聽每個詞。`)}],["再玩一次",begin]],part:{i:li,names:SCENE_DATA.map(d=>d.title),ok:lit.size===n,need:"唸完每個詞",go:i=>{li=i;load()}}});
    e("light").hidden=!canLight(m);
  }
  /* 三小關都過：把收齊的木柴、果子、藥品排出來（過關＝全部收齊，所以一定是滿的） */
  const haul=()=>`<ul class="ga-haul">${GOT.map((g,i)=>`<li><img src="assets/scene/${g.img}1.webp" alt=""><b>${g.n}</b><span>${SCENE_DATA[i].words.length} / ${SCENE_DATA[i].words.length}</span></li>`).join("")}</ul>`;
  return {build,haul,stop(){run++;closeEcho();dragOff?.();clearTimeout(playT);mic=null}};
})();
