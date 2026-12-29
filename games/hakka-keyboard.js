/* 客語鍵盤：玩法照 demo_v2（拼音查字、聲調、符號），外觀是客庄版。需要打客語字的關卡共用。
   HakkaKB.mount(放鍵盤的容器, 作答框, 開關鈕) */
const HakkaKB=(()=>{
  const API="https://api.iformosa.com.tw/dictionary/3/pinyin-to-text";
  const IME_WIN="https://www.hakka.gov.tw/chhakka/app/data/view?module=downloadSpace&id=235&serno=47362";
  const IME_IOS="https://apps.apple.com/tw/app/hakka%E5%AE%A2%E8%AA%9E%E8%BC%B8%E5%85%A5%E6%B3%95/id6633414048";
  const IME_VIDEO="assets/video/hakka-ime-install-20261204b.mp4";
  /* 實體鍵盤的數字鍵可以打聲調，對應和 v2 一樣 */
  const TONE_KEY={"3":"ˇ","4":"ˋ","2":"ˊ","6":"ˊ","5":"ˆ","7":"ˆ","8":"⁺","+":"⁺"};
  const TONES=["ˋ","ˇ","ˆ","ˊ","⁺"],FULL=[..."。，：；？！（）…「」、─"],HALF=[...".,:;?!()'\""];
  const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const withTone=s=>String(s||"").toLowerCase().replace(/\+/g,"⁺").replace(/\s+/g,"");
  const plain=s=>withTone(s).replace(/[ˋˇˆˊ⁺+^]/g,"").replace(/[^a-z]/g,"");
  /* 四縣腔拼音和聲調都一樣的排最前面，再來是聲調不同，最後才是其他腔 */
  const rank=(list,q)=>(list||[]).map((item,i)=>{
    const s=item?.pinyin_1||"";
    return {item,i,r:plain(s)!==plain(q)?3:withTone(s)===withTone(q)?1:2};
  }).sort((a,b)=>a.r-b.r||a.i-b.i).map(e=>e.item);
  const keys=list=>list.map(c=>`<button type="button" data-sym="${esc(c)}">${c==="⁺"?"+":esc(c)}</button>`).join("");

  function insert(el,text){
    if(el.disabled)return;
    const a=el.selectionStart??el.value.length,b=el.selectionEnd??el.value.length;
    el.value=(el.value.slice(0,a)+text+el.value.slice(b)).slice(0,el.maxLength>0?el.maxLength:undefined);
    const p=Math.min(a+text.length,el.value.length);
    el.focus();el.setSelectionRange(p,p);
    el.dispatchEvent(new Event("input",{bubbles:true}));
  }

  function mount(host,answer,toggle){
    const kb=document.createElement("div");
    kb.className="hkb";kb.hidden=true;
    kb.innerHTML=`<div class="hkb-head"><b>客語鍵盤</b><small>拖這裡可以移動</small><button type="button" class="hkb-x" aria-label="關閉鍵盤">✕</button></div>
      <div class="hkb-body">
        <p class="hkb-ans">作答：<b></b></p>
        <div class="hkb-search"><input type="text" placeholder="請輸入拼音" aria-label="拼音" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false">
          <button type="button" class="hkb-clear" aria-label="清除拼音" hidden>✕</button><button type="button" class="hkb-go">查詢</button></div>
        <ul class="hkb-list" hidden></ul>
        <div class="hkb-note" role="status" aria-live="polite" hidden></div>
        <h5>客語聲調符號</h5><div class="hkb-keys tone">${keys(TONES)}</div>
        <h5>全形符號</h5><div class="hkb-keys">${keys(FULL)}</div>
        <h5>半形符號</h5><div class="hkb-keys">${keys(HALF)}</div>
      </div>`;
    host.appendChild(kb);
    const $k=s=>kb.querySelector(s),inp=$k("input"),list=$k(".hkb-list"),note=$k(".hkb-note"),clear=$k(".hkb-clear");
    let timer=0,req=0,sel=-1,noteType="";
    const isOpen=()=>!list.hidden&&list.children.length>0;
    const hideList=()=>{list.hidden=true;list.innerHTML="";sel=-1};
    const hideNote=()=>{note.hidden=true;note.innerHTML="";noteType=""};
    const syncClear=()=>{clear.hidden=!inp.value};
    const syncAns=()=>{$k(".hkb-ans b").textContent=answer.value||"—"};
    function show(on){
      kb.hidden=!on;toggle.classList.toggle("on",on);toggle.setAttribute("aria-expanded",on);
      if(on){syncAns();setTimeout(()=>inp.focus(),80)}else hideList();
    }
    function showNote(type,q){
      if(type==="empty"){noteType=type;note.innerHTML=`<p>查無「${esc(q)}」的客語字，請檢查拼法或聲調。</p>`;note.hidden=false;return}
      if(noteType==="error")return; /* 已經顯示就不重畫，影片才不會中斷 */
      noteType="error";
      note.innerHTML=`<p><b>查字服務暫停中，遊戲沒有壞掉，請稍後再試喔。</b></p><p>也可以在電腦安裝「客委會客語輸入法」，直接打出客語字：</p>
        <p class="hkb-acts"><a href="${IME_WIN}" target="_blank" rel="noopener">下載客委會客語輸入法（Windows）</a><button type="button">安裝＋打字教學（82 秒）</button></p>
        <p><small>裝好後請選「教育部客語拼音輸入法」。iPhone／iPad 請下載 <a href="${IME_IOS}" target="_blank" rel="noopener">App Store「Hakka客語輸入法」</a>。</small></p>`;
      note.hidden=false;
      const b=note.querySelector("button");
      b.addEventListener("click",()=>{
        const old=note.querySelector("video");
        if(old){old.remove();b.textContent="安裝＋打字教學（82 秒）";return}
        const v=document.createElement("video");
        v.src=IME_VIDEO;v.controls=true;v.playsInline=true;v.preload="metadata";
        note.appendChild(v);b.textContent="收起影片";v.play().catch(()=>{});
      });
    }
    async function search(raw){
      const m=(raw||"").trim().match(/[a-zA-Zˋˇˆˊ⁺+\-\s]+$/),q=(m?m[0]:raw||"").trim(),key=plain(q);
      const id=++req,go=$k(".hkb-go");
      if(!key){hideList();go.textContent="查詢";return}
      go.textContent="查字中";
      const ctrl=new AbortController(),t=setTimeout(()=>ctrl.abort(),5000);
      try{
        const res=await fetch(`${API}?pinyin=${encodeURIComponent(key)}&dialect=hakka`,{signal:ctrl.signal});
        if(!res.ok)throw new Error("http "+res.status);
        const d=await res.json();if(id!==req)return;
        const exact=rank(d?.results?.exact,q),items=exact.length?exact:rank(d?.results?.fuzzy,q).slice(0,30);
        sel=-1;
        if(!items.length){hideList();showNote("empty",q);return}
        list.innerHTML=items.map(x=>`<li data-c="${esc(x.text||"")}">${esc(x.text||"")}</li>`).join("");
        list.hidden=false;hideNote();
      }catch(err){
        if(id!==req)return;
        console.warn("[客語鍵盤] 查字失敗：",err);hideList();showNote("error");
      }finally{clearTimeout(t);if(id===req)go.textContent="查詢"}
    }
    const later=()=>{syncClear();clearTimeout(timer);timer=setTimeout(()=>search(inp.value),180)};
    /* 前面已經有中文字（例：公tangˊ）就連同選到的字一起送進作答框 */
    function commit(text){
      clearTimeout(timer);req++;$k(".hkb-go").textContent="查詢";
      insert(answer,text);inp.value="";syncClear();hideList();syncAns();sClick();
    }
    function choose(c){
      const m=inp.value.match(/[a-zA-Zˋˇˆˊ⁺\-]+$/);
      commit((m&&m.index>0?inp.value.slice(0,m.index):"")+c);inp.focus();
    }
    function mark(i){
      const li=[...list.children];if(!li.length)return;
      sel=(i+li.length)%li.length;
      li.forEach((el,k)=>el.classList.toggle("on",k===sel));li[sel].scrollIntoView({block:"nearest"});
    }
    inp.addEventListener("input",later);
    /* 開著注音輸入法就打不出拼音和聲調，提醒先切成英文 */
    inp.addEventListener("compositionstart",()=>{
      if(noteType==="error")return;
      noteType="ime";note.innerHTML="<p>現在是中文輸入法，請先切換成英文，再打拼音和聲調。</p>";note.hidden=false;
    });
    inp.addEventListener("keydown",e=>{
      if(e.isComposing)return;
      if(!e.ctrlKey&&!e.altKey&&!e.metaKey&&TONE_KEY[e.key]){e.preventDefault();insert(inp,TONE_KEY[e.key]);return}
      if(e.key==="ArrowDown"&&isOpen()){e.preventDefault();mark(sel+1)}
      else if(e.key==="ArrowUp"&&isOpen()){e.preventDefault();mark(sel<0?-1:sel-1)}
      else if(e.key==="Escape"&&isOpen()){e.preventDefault();hideList()}
      else if(e.key==="Enter"){
        e.preventDefault();
        if(isOpen())choose((list.children[sel]||list.children[0]).dataset.c);
        else if(inp.value)commit(inp.value);
      }
    });
    /* 打字時不要讓街道上的小客跟著走 */
    ["keydown","keyup"].forEach(t=>kb.addEventListener(t,e=>e.stopPropagation()));
    $k(".hkb-go").addEventListener("click",()=>{if(!isOpen()&&inp.value.trim())commit(inp.value);else search(inp.value)});
    clear.addEventListener("click",()=>{inp.value="";syncClear();hideList();inp.focus()});
    list.addEventListener("click",e=>{const li=e.target.closest("li");if(li)choose(li.dataset.c)});
    kb.addEventListener("click",e=>{const b=e.target.closest("[data-sym]");if(b){insert(inp,b.dataset.sym);later()}});
    answer.addEventListener("input",syncAns);
    $k(".hkb-x").addEventListener("click",()=>show(false));
    toggle.addEventListener("click",()=>{sClick();show(kb.hidden)});
    /* 拖標題列移動 */
    const head=$k(".hkb-head");
    head.addEventListener("pointerdown",e=>{
      if(e.target.closest("button"))return;
      const r=kb.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;
      head.setPointerCapture(e.pointerId);
      const move=v=>{
        kb.style.left=Math.max(8,Math.min(v.clientX-dx,innerWidth-r.width-8))+"px";
        kb.style.top=Math.max(8,Math.min(v.clientY-dy,innerHeight-56))+"px";kb.style.right="auto";
      };
      const up=()=>{head.removeEventListener("pointermove",move)};
      head.addEventListener("pointermove",move);
      head.addEventListener("pointerup",up,{once:true});head.addEventListener("pointercancel",up,{once:true});
    });
    return {close:()=>show(false),reset(){inp.value="";syncClear();hideList();hideNote();syncAns()}};
  }
  return {mount};
})();
