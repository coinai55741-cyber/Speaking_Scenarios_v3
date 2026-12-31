/* 開口說：錄音 → 評分。方式照 demo_v2：題目有拼音用發音評分（60 分過關），沒有拼音用客語辨識再轉拼音比對。
   後端是 v3 自己的 /api */
const HakkaSpeak=(()=>{
  const API=window.HK_API_BASE+"/api/",PASS=60,DOWN="客語辨識服務暫停中，這次沒有評分，不是你唸錯喔。請稍後再試，或先去玩別關。",
    AI_DOWN="AI 考官現在比較忙，這題先不算分，不是你答錯喔。請等一下再錄一次。";
  /* 等比較久時的說明：5 秒、14 秒各換一句，讓人知道還在等、不是當掉。say 收文字，回傳的函式用來取消 */
  const SLOW={asr:["客語辨識比較慢，還在等結果，請再等一下喔。","還在等辨識結果，遊戲沒有壞掉，不用重新整理喔。"],
    ai:["AI 考官正在仔細看你的回答，有時要等十幾秒，請再等一下喔。","AI 考官今天比較忙，還在評分。遊戲沒有壞掉，不用重新整理喔。"]};
  let done=()=>{};
  function wait(say,kind="asr"){
    done();
    let card=null;
    const t=[5000,14000].map((ms,i)=>setTimeout(()=>{say(SLOW[kind][i]);if(card)card.querySelector("p").textContent=SLOW[kind][i]},ms));
    /* 等待卡：主角的黑影原地走路；很快就有結果時不跳出來 */
    t.push(setTimeout(()=>{
      const box=$("#module-screen");if(!box)return;
      card=document.createElement("div");card.className="wait-card";card.setAttribute("aria-hidden","true");
      card.innerHTML=`<i class="wait-hero" style="background-image:url(${heroUrl("walk")}?v=2)"></i><p>${kind==="ai"?"AI 考官評分中⋯⋯":"正在聽你說的話⋯⋯"}</p>`;
      box.append(card);
    },600));
    const end=()=>{t.forEach(clearTimeout);card?.remove();card=null};
    done=end;return end;
  }
  const chars=t=>[...String(t||"")].filter(c=>HakkaASR.CJK.test(c));
  /* 四縣腔調號 → 調值：ˊ24 ˇ11 ˋ31 無號55；入聲 ˋ2、無號5 */
  const tones=p=>String(p||"").replace(/[，。！？、；：,.!?;:「」『』（）()…—"'⁺]/g," ").split(/\s+/).map(s=>{
    if(/\d$/.test(s))return s.toLowerCase();
    const mark=/[ˊˇˋ]$/.test(s)?s.slice(-1):"",base=s.replace(/[ˊˇˋ]+$/,"").toLowerCase();
    if(!/^[a-z]+$/.test(base))return "";
    return base+(/[bdg]$/.test(base)&&!/ng$/.test(base)?mark==="ˋ"?"2":"5":{"ˊ":"24","ˇ":"11","ˋ":"31"}[mark]||"55");
  }).filter(Boolean).join(" ");
  async function post(url,opt,ms){
    const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);
    try{const r=await fetch(url,{method:"POST",...opt,signal:c.signal});return {ok:r.ok,d:await r.json().catch(()=>({}))}}
    finally{clearTimeout(t)}
  }
  async function score(wav,pinyin,text){
    try{
      const {ok,d}=await post(API+"score?"+new URLSearchParams({pinyin:tones(pinyin),accentId:"1",text}),{headers:{"Content-Type":"audio/wav"},body:wav},25000);
      if(ok&&typeof d.score==="number")return {pass:d.score>=PASS,score:Math.round(d.score)};
      if(/沒有任何語音/.test(d.detail||""))return {silent:true};
      console.warn("[發音評分]",d.error||d.detail);
    }catch(e){console.warn("[發音評分]",e.message)}
    return {down:true};
  }
  /* 漢字 → 音節（去聲調）；同音錯別字也算對 */
  const cache=new Map();
  async function syllables(text){
    const w=chars(text).join("");if(!w)return [];
    if(cache.has(w))return cache.get(w);
    try{
      const {ok,d}=await post(API+"translate",{headers:{"Content-Type":"application/json"},body:JSON.stringify({text:w,mode:"hakka_hk_py"})},8000);
      if(!ok||d.ok===false)return null;
      const s=String(d.output??d.hakka??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[ˊˇˋˆ⁺^+]/g," ").toLowerCase().split(/[^a-z]+/).filter(Boolean);
      if(!s.length)return null;
      cache.set(w,s);return s;
    }catch(e){return null}
  }
  function match(A,B){ /* 編輯距離對齊，回傳 A 的每一項有沒有對到 */
    const n=A.length,m=B.length,D=Array.from({length:n+1},(_,x)=>Array.from({length:m+1},(_,y)=>x?y?0:x:y));
    for(let x=1;x<=n;x++)for(let y=1;y<=m;y++)D[x][y]=Math.min(D[x-1][y-1]+(A[x-1]===B[y-1]?0:1),D[x-1][y]+1,D[x][y-1]+1);
    const hit=new Array(n).fill(false);
    for(let x=n,y=m;x&&y;){
      const same=A[x-1]===B[y-1];
      if(D[x][y]===D[x-1][y-1]+(same?0:1)){hit[x-1]=same;x--;y--}else if(D[x][y]===D[x-1][y]+1)x--;else y--;
    }
    return hit;
  }
  async function judge(want,got){
    const A=chars(want),B=chars(got),out=hit=>{const ok=hit.filter(Boolean).length;return {hit,ok,n:A.length,ratio:A.length?ok/A.length:0,pass:!!A.length&&ok===A.length}};
    const plain=out(match(A,B));
    if(plain.pass||!B.length)return plain;
    const [a,b]=await Promise.all([syllables(want),syllables(got)]);
    if(!a||!b)return {...plain,unsure:true}; /* 查不到拼音：可能只是同音字，不能說唸錯 */
    const hit=match(a,b);
    return out(a.length===A.length?hit:new Array(A.length).fill(hit.every(Boolean)));
  }
  /* 句子裡有沒有唸到某個詞 */
  async function contains(word,got){
    const w=chars(word).join(""),g=chars(got).join("");
    if(!w||!g)return false;if(g.includes(w))return true;
    const [a,b]=await Promise.all([syllables(word),syllables(got)]);
    if(!a||!b)return null;return (" "+b.join(" ")+" ").includes(" "+a.join(" ")+" ");
  }
  /* ===== 長問連不上時的備援：同一段聲音改用客委會辨識＋轉拼音比對。畫面回饋和長問一樣，但聲調比不出來 ===== */
  const WAIT=10000,REST=300000;
  let downUntil=0; /* 長問剛剛連不上：這段時間先直接用備援，不用每題都等 */
  const sleep=(ms,v=null)=>new Promise(ok=>setTimeout(()=>ok(v),ms));
  const isDown=R=>R.some(x=>x.down);
  /* 送長問。回 {now：10 秒內的結果，沒有就是 null；all：最後的結果} */
  async function ask(jobs){
    const all=Promise.all(jobs()).then(R=>{downUntil=isDown(R)?Date.now()+REST:0;return R});
    const R=await Promise.race([all,sleep(WAIT)]);
    if(!R)downUntil=Date.now()+REST;
    return {now:R&&!isDown(R)?R:null,all};
  }
  /* 辨識文字 → 拼音，和題目的拼音比對；同音字也算對 */
  const good=got=>({pass:true,score:100,got,backup:true});
  async function byText(t,got){
    if(got===null)return {down:true};
    const g=chars(got).join(""),w=chars(t.text).join("");
    if(!g)return {silent:true};
    if(w&&g.includes(w))return good(got);
    if(t.accept){const a=await t.accept(got);if(a===true||a?.pass)return good(got)}
    const b=await syllables(got),a=tones(t.pinyin).replace(/\d+/g,"");
    if(!b||!a)return {down:true};
    if((" "+b.join(" ")+" ").includes(" "+a+" "))return good(got);
    const hit=match(a.split(" "),b);
    return {pass:false,score:Math.round(hit.filter(Boolean).length/hit.length*100),got,backup:true};
  }
  const heardOf=s=>Promise.race([s.heard,sleep(8000).then(()=>s.part||null)]);
  async function scoreOne(s){
    const job=()=>[score(s.wav,s.t.pinyin,s.t.text)],rest=Date.now()<downUntil;
    let r=null;
    if(!rest){r=await ask(job);if(r.now)return r.now[0]}
    const b=await byText(s.t,await heardOf(s));
    if(!b.down)return b;
    return (await (r||await ask(job)).all)[0]; /* 備援也不行：等長問最後的結果 */
  }
  /* 收音 → 16k 單聲道 WAV */
  function recorder(stream){
    const C=window.AudioContext||window.webkitAudioContext,ac=new C(),src=ac.createMediaStreamSource(stream),node=ac.createScriptProcessor(4096,1,1),parts=[];
    node.onaudioprocess=e=>parts.push(new Float32Array(e.inputBuffer.getChannelData(0)));
    src.connect(node);node.connect(ac.destination);
    const close=()=>{node.onaudioprocess=null;try{src.disconnect();node.disconnect()}catch(e){}if(ac.state!=="closed")ac.close().catch(()=>{})};
    return {abort:close,stop(){
      close();
      const all=new Float32Array(parts.reduce((n,p)=>n+p.length,0));let o=0;parts.forEach(p=>{all.set(p,o);o+=p.length});
      const k=ac.sampleRate/16000,n=Math.floor(all.length/k),v=new DataView(new ArrayBuffer(44+n*2)),str=(i,s)=>[...s].forEach((c,j)=>v.setUint8(i+j,c.charCodeAt(0)));
      str(0,"RIFF");v.setUint32(4,36+n*2,true);str(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
      v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,"data");v.setUint32(40,n*2,true);
      for(let i=0;i<n;i++){
        const a=Math.floor(i*k),b=Math.max(a+1,Math.min(all.length,Math.floor((i+1)*k)));let s=0;for(let j=a;j<b;j++)s+=all[j];
        s=Math.max(-1,Math.min(1,s/(b-a)));v.setInt16(44+i*2,s<0?s*0x8000:s*0x7fff,true);
      }
      return new Blob([v],{type:"audio/wav"});
    }};
  }
  /* 麥克風鈕：點一下開始、再點一下送出；也可以按住說、放開送出。
     target() → {text, pinyin, accept?(文字)→布林或 Promise, live?:true 聽到對的就先收}
     target 回 {parts:[{text,pinyin}]} 時照 v2 早餐：每樣都要發音及格，而且辨識文字裡有唸到，才算對。
     結果都附上 wav，可以給學生重聽自己的聲音。
     長問連不上時自動換成客委會辨識，結果帶 backup:true；score 是唸對的音節比例，不是發音分數。
     onState("rec"|"judging"|"denied"|"live"|"slow"（等比較久時的說明）, 內容)；onResult({pass,score,hit,ok,n,got}|{silent}|{down}) */
  function mic(btn,{target,sec=12,count=false,idle="開始唸",stop="送出",onState=()=>{},onResult}){
    let ses=null,tok=0,timer=0,holdT=0,held=false,opening=false,letGo=false,calm=()=>{};
    const label=t=>{btn.innerHTML=icon("mic")+`<span>${t}</span>`};
    const off=()=>{calm();clearInterval(timer);btn.classList.remove("on");btn.disabled=false;label(idle)};
    function drop(){if(!ses)return;const s=ses;ses=null;s.eng?.abort();s.rec?.abort();s.stream.getTracks().forEach(t=>t.stop());muteBgm(false)}
    function abort(){tok++;opening=false;clearTimeout(holdT);held=false;drop();off()}
    async function begin(){
      if(ses||opening||btn.disabled)return;
      const my=++tok,t=target();opening=true;letGo=false;stopVoice();btn.disabled=true;
      let stream;
      try{stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}})}
      catch(e){if(my===tok){opening=false;off();onState("denied","無法開啟麥克風，請確認瀏覽器已允許權限。")}return}
      if(my!==tok||!btn.isConnected){stream.getTracks().forEach(x=>x.stop());return}
      opening=false;btn.disabled=false;muteBgm(true);
      ses={my,t,stream,eng:null,ending:false};
      ses.rec=recorder(stream);
      if(t.parts){const s=ses;s.heard=new Promise(ok=>{s.eng=HakkaASR.listen(stream,got=>ok(got),got=>{s.part=got;if(my===tok)onState("live",got)})})}
      else if(!tones(t.pinyin))ses.eng=HakkaASR.listen(stream,got=>heard(my,got),got=>{
        if(my!==tok||!ses||ses.ending)return;
        onState("live",got);
        if(t.live&&t.accept&&got&&t.accept(got)===true)heard(my,got);
      });
      else{const s=ses;s.heard=new Promise(ok=>{s.eng=HakkaASR.listen(stream,ok,got=>{s.part=got})})} /* 備援用，長問正常時不看 */
      let left=sec;btn.classList.add("on");
      const show=()=>label(count?`${stop}（${left}）`:stop);show();
      timer=setInterval(()=>{left--;show();if(left<=0)end()},1000);
      onState("rec");
      if(letGo)end();
    }
    async function end(){
      if(!ses||ses.ending)return;
      const s=ses;s.ending=true;clearInterval(timer);
      btn.classList.remove("on");btn.disabled=true;label("評分中⋯⋯");onState("judging");calm();calm=wait(t=>onState("slow",t));muteBgm(false);
      s.wav=s.rec.stop();s.rec=null;
      if(!s.t.parts&&!tones(s.t.pinyin)){s.eng.stop();return} /* 結果由 heard 收 */
      s.eng?.stop();
      const r=s.t.parts?await scoreParts(s):await scoreOne(s);
      if(s.my!==tok)return;
      s.eng?.abort();s.stream.getTracks().forEach(t=>t.stop());
      ses=null;off();onResult({...r,wav:s.wav});
    }
    async function scoreParts(s){
      const P=s.t.parts,late=new Promise(ok=>setTimeout(()=>ok(s.part||null),4000));
      const rest=Date.now()<downUntil,[r,got]=await Promise.all([rest?null:ask(()=>P.map(p=>score(s.wav,p.pinyin,p.text))),Promise.race([s.heard,late])]);
      if(!r?.now){ /* 長問連不上：每一樣都看辨識文字有沒有唸到 */
        const B=await Promise.all(P.map(p=>byText(p,got)));
        if(isDown(B))return {down:true};
        if(B.some(x=>x.silent))return {silent:true};
        const ok=B.map(x=>x.pass),n=ok.filter(Boolean).length;
        return {pass:n===P.length,partial:n>0&&n<P.length,got,okParts:ok,backup:true};
      }
      const R=r.now;
      if(R.some(x=>x.silent))return {silent:true};
      if(got===null)return {down:true};
      const ok=await Promise.all(P.map(async(p,i)=>R[i].pass&&await contains(p.text,got))),n=ok.filter(Boolean).length;
      if(P.some((p,i)=>R[i].pass&&ok[i]===null))return {down:true};
      return {pass:n===P.length,partial:n>0&&n<P.length,unheard:!chars(got).length,got,okParts:ok,score:Math.min(...R.map(x=>x.score))};
    }
    async function heard(my,got){
      if(my!==tok||!ses||ses.done)return;
      const s=ses;s.done=s.ending=true;clearInterval(timer);btn.classList.remove("on");btn.disabled=true;
      if(got&&chars(got).length){label("評分中⋯⋯");onState("judging");calm();calm=wait(t=>onState("slow",t))}
      s.eng?.abort();s.eng=null;if(s.rec){s.wav=s.rec.stop();s.rec=null}s.stream.getTracks().forEach(t=>t.stop());muteBgm(false);
      let r;
      if(got===null)r={down:true};
      else if(!chars(got).length)r={silent:true};
      else if(s.t.accept){r=await s.t.accept(got);r=typeof r==="object"?{...r,got}:{pass:!!r,got};if(!r.pass&&!s.t.only){const j=await judge(s.t.text,got);r={...j,pass:j.ratio>=(s.t.ratio||1),got}}}
      else{const j=await judge(s.t.text,got);r={...j,pass:j.ratio>=(s.t.ratio||1),got}}
      if(!r.pass&&r.unsure)r={down:true};
      if(my!==tok)return;
      ses=null;off();onResult({...r,wav:s.wav});
    }
    btn.addEventListener("pointerdown",e=>{if(e.button||ses||opening)return;held=false;clearTimeout(holdT);holdT=setTimeout(()=>{held=true;begin()},320)});
    const up=()=>{clearTimeout(holdT);if(!held)return;if(ses)end();else if(opening)letGo=true};
    btn.addEventListener("pointerup",up);btn.addEventListener("pointercancel",up);btn.addEventListener("pointerleave",up);
    btn.addEventListener("contextmenu",e=>e.preventDefault());
    btn.addEventListener("click",()=>{if(held){held=false;return}ses?end():begin()});
    off();
    return {abort,busy:()=>!!ses||opening};
  }
  /* 錄音帶：邊錄邊辨識，錄完可以先聽自己再決定送出。
     start() 開不了麥克風會丟出錯誤；stop() → {url, text}，text 是 null 表示辨識服務連不上 */
  function tape({onText=()=>{}}={}){
    let stream=null,rec=null,asr=null,heard=null,part="",tok=0;
    const free=()=>{if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;muteBgm(false)}};
    return {
      get on(){return !!rec},
      async start(){
        const my=++tok;stopVoice();part="";
        const s=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true}});
        if(my!==tok){s.getTracks().forEach(t=>t.stop());return false}
        stream=s;muteBgm(true);rec=recorder(s);
        heard=new Promise(ok=>{asr=HakkaASR.listen(s,ok,t=>{part=t;if(my===tok)onText(t)})});
        return true;
      },
      async stop(){
        if(!rec)return null;
        const my=tok,blob=rec.stop();rec=null;asr.stop();
        const text=await heard;if(my!==tok)return null;
        free();return {url:URL.createObjectURL(blob),text:text===null?part||null:text||part};
      },
      abort(){tok++;done();asr?.abort();asr=null;rec?.abort();rec=null;free()}
    };
  }
  return {mic,tape,judge,contains,tones,chars,wait,done:()=>done(),DOWN,AI_DOWN,PASS,API};
})();
