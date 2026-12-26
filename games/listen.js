/* 聽音辨字（客庄郵局）：聽郵差唸，把客語正字寫上明信片，寫對蓋郵戳、投進郵袋。步驟、題目、判定照 demo_v2/basic-listening.html */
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
    <section id="module-screen" class="story g-listen g-post">
      <img class="ou-bg" src="assets/template-preview/scene-postoffice-bg.webp" alt="">
      ${GAMES.head(m)}
      <div class="mod-progress" id="mod-progress"></div>
      <div class="ls-tabs" id="ls-tabs" role="group" aria-label="選課"></div>
      <div class="po-body">
        <div class="po-man"><p class="po-tip" id="po-tip"></p><img src="assets/template-preview/npc-qing-post.webp" alt="小晴穿著郵差的衣服"></div>
        <div class="po-card" id="po-card">
          <div class="po-pic" id="po-pic"></div>
          <div class="po-write">
            <div class="po-stamp" aria-hidden="true"><i><svg viewBox="0 0 100 100"><g fill="#fff" stroke="#7a5a2a" stroke-width="3"><ellipse cx="50" cy="27" rx="14" ry="22" transform="rotate(0 50 50)"/><ellipse cx="50" cy="27" rx="14" ry="22" transform="rotate(72 50 50)"/><ellipse cx="50" cy="27" rx="14" ry="22" transform="rotate(144 50 50)"/><ellipse cx="50" cy="27" rx="14" ry="22" transform="rotate(216 50 50)"/><ellipse cx="50" cy="27" rx="14" ry="22" transform="rotate(288 50 50)"/></g><circle cx="50" cy="50" r="10" fill="#e2572b"/></svg></i>
              <svg class="po-mark" viewBox="0 0 150 100"><g fill="none" stroke="currentColor" stroke-width="3.5"><circle cx="50" cy="50" r="41"/><circle cx="50" cy="50" r="31" stroke-width="2"/><path d="M92 34q9-8 18 0t18 0 18 0M92 50q9-8 18 0t18 0 18 0M92 66q9-8 18 0t18 0 18 0"/></g><text x="50" y="47" text-anchor="middle">客庄</text><text x="50" y="66" text-anchor="middle">郵局</text></svg></div>
            <label for="ls-inp">聽到的詞，用客語正字寫下來</label>
            <div class="po-line"><input id="ls-inp" type="text" maxlength="12" placeholder="寫在這裡" autocomplete="off" autocapitalize="off" spellcheck="false"><b class="po-ghost" id="po-ghost" hidden></b></div>
            <p class="po-zh" id="po-zh"></p>
          </div>
        </div>
        <div class="po-bag" id="po-bag"><img src="assets/template-preview/deco-mailbag.webp" alt="郵袋"><p><b id="po-n">0</b> 張</p></div>
        <div class="po-dock">
          <p class="ls-say" id="ls-say" aria-live="polite"></p>
          <div class="ls-rare" id="ls-rare"></div>
          <div class="ls-btns">
            <button class="mod-btn slant-sm" id="ls-again">${icon("volume")}<span>再聽一次</span></button>
            <button class="mod-btn slant-sm" id="ls-peek">按住看提示</button>
            <button class="mod-btn slant-sm" id="ls-kb" aria-expanded="false">${icon("keyboard")}<span>客語鍵盤</span></button>
            <button class="mod-btn slant-sm ls-skip" id="ls-skip">跳過這題</button>
            <button class="mod-btn slant-sm ls-send" id="ls-send">送出</button>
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
    $("#ls-next").addEventListener("click",next);
    inp.addEventListener("keydown",e=>{e.stopPropagation();if(e.key==="Enter"&&!e.isComposing)submit()});
    inp.addEventListener("keyup",e=>e.stopPropagation());
    inp.addEventListener("paste",e=>{e.preventDefault();say("不可直接貼上喔 —— 自己輸入才能練習拼字。")});
    /* 提示：按住才看得到客語字，放手就收起來 */
    const on=e=>{e.preventDefault();if(!done){ghost(q().w);peek.classList.add("on")}};
    const off=()=>{if(peek.classList.contains("on")){ghost("");peek.classList.remove("on")}};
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
    markParts(m,li);show();
  }
  const say=(t,cls)=>{const p=$("#ls-say");p.className="ls-say"+(cls?" "+cls:"");p.textContent=t};
  /* 提示：答案用鉛筆字浮在書寫線上 */
  const ghost=t=>{const g=$("#po-ghost");g.textContent=t;g.hidden=!t};
  const tip=t=>{$("#po-tip").textContent=t};
  /* 明信片左半邊：還沒寫對是喇叭，寫對或跳過就換成圖片 */
  function pic(open){
    const p=$("#po-pic");
    p.innerHTML=open?`<img src="${q().pic}" alt="${q().zh}">`:`<button class="st-play" id="st-play" aria-label="播放錄音">${icon("volume")}</button>`;
    if(!open)$("#st-play").addEventListener("click",()=>playVoice(q().au));
  }
  /* 寫對的明信片飛進郵袋，跳過的放到一旁 */
  function next(){
    const b=$("#ls-next");if(b.disabled)return;
    b.disabled=true;sClick();
    const ok=$("#module-screen").classList.contains("stamped"),c=$("#po-card"),A=c.getBoundingClientRect(),B=$("#po-bag").getBoundingClientRect();
    if(ok){c.style.setProperty("--fx",B.left+B.width/2-A.left-A.width/2+"px");c.style.setProperty("--fy",B.top+B.height*.3-A.top-A.height/2+"px")}
    c.classList.add(ok?"fly":"aside");
    if(ok)later(()=>{$("#po-n").textContent=right;const g=$("#po-bag");g.classList.remove("in");void g.offsetWidth;g.classList.add("in");beep(520,.12,"triangle",.05)},380);
    later(()=>{at++;at>=list.length?over():show()},ok?560:340);
  }
  function show(){
    run++;done=false;tries=0;stopVoice();
    $("#mod-qcount").textContent=`第 ${at+1} 題 / ${list.length}　答對 ${right}`;
    $("#mod-progress").innerHTML=list.map((_,i)=>`<i class="${i<at?"done":i===at?"now":""}"></i>`).join("");
    const inp=$("#ls-inp");inp.value="";inp.disabled=false;inp.className="";
    $("#module-screen").classList.remove("solved","stamped");
    const c=$("#po-card");c.className="po-card";void c.offsetWidth;c.classList.add("new");
    $("#po-n").textContent=right;$("#po-zh").textContent="";
    $("#ls-next").disabled=false;$("#ls-next").hidden=true;$("#ls-next").textContent=at+1<list.length?"下一題":"看成績";
    say("聽錄音，把客語正字寫上明信片。不會打客語漢字，就點「客語鍵盤」用拼音查字。");
    tip(m.say);ghost("");kb.reset();pic(false);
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
      tries++;sBad(true);
      inp.className="";void inp.offsetWidth;inp.className="bad";later(()=>{inp.className=""},450);
      say(tries>=3?"還是不對喔。再仔細聽一次 —— 也可以點「跳過這題」看答案。":"和錄音不太一樣喔。再聽一次試試看。","bad");
      return;
    }
    right++;sGood(true);$("#module-screen").classList.add("stamped");
    say(tries?`答對了（共試了 ${tries+1} 次）`:"一次就答對了！","good");
    reveal();tip("蓋好郵戳，可以寄了！");
    later(()=>playVoice(q().au),420);
  }
  function skip(){
    if(done)return;
    sClick();stopVoice();
    say(`已跳過這題，正確答案是「${q().w}」。`);
    $("#ls-inp").value=q().w;reveal();tip("這張先放旁邊。");
  }
  /* 答對或跳過後，圖片才翻出來 */
  function reveal(){
    done=true;
    ghost("");$("#ls-peek").classList.remove("on");$("#po-zh").textContent=q().zh;
    $("#ls-inp").disabled=true;$("#ls-rare").innerHTML="";kb.close();
    $("#mod-qcount").textContent=`第 ${at+1} 題 / ${list.length}　答對 ${right}`;
    $("#module-screen").classList.add("solved");
    pic(true);
    const n=$("#ls-next");n.hidden=false;later(()=>n.focus({preventScroll:true}),60);
  }
  function over(){
    run++;stopVoice();sFanfare();
    const L=lessons[li];
    quiz.correct=right;quiz.total=list.length;quiz.scores=list.map((_,i)=>i<right?100:0);
    GAMES.over(m,{rec:[right,list.length],title:`${L.g}　${L.n} 完成！`,big:`${right} / ${list.length}`,
      text:right===list.length?"明信片全部寄出去了！":`寄出 ${right} 張明信片，剩下的再練一次就會更熟。`,
      part:{i:li,names:lessons.map(x=>x.n),ok:right>=Math.ceil(list.length*.6),need:"答對六成",go:i=>{li=i;start()}},btns:[["再練一次",start]]});
  }
  return {build,stop(){run++}};
})();
