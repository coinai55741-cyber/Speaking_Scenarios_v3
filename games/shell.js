/* 照 demo_v2 玩法復刻的關卡：每一關在 games/ 有自己的檔案，登記到 GAMES。
   build(m) 畫出整關；stop() 在離開時收掉計時和麥克風；完成後按「去點燈籠」走共用的結算頁 */
const GAMES={
  head:m=>`<div class="mod-head">
      <div><div class="mod-sub">${m.group}・在${m.where}</div><div class="mod-title"><h2>${m.name}</h2><span class="grade-badge slant-sm">${m.grade.replace(" ","")}</span></div></div>
      <div class="mod-qcount slant-sm" id="mod-qcount"></div>
      ${COURSE.head(m)}
      <button class="mod-leave slant-sm" id="mod-leave">先離開</button>
    </div>`,
  /* 一課玩完：成績、再玩、下一課、去點燈籠 */
  /* part：有分小關的練習。{i 第幾小關, names 每一小關的名字, ok 這次有沒有通過, need 通過條件, go(i) 換到那一小關}
     小關沒有全部通過前，主按鈕是「下一小關」，全部通過才出現「去點燈籠」 */
  over(m,{title,big,text,stats="",btns,part,todo,rec}){
    if(!todo)addRecord(m,part?.i,rec);  /* rec：[這次成績, 滿分]，寫進收藏冊的練習紀錄 */
    trackPage(`play/${m.id}/result`,m.name+"・成績");
    track("lesson_result",{lesson:m.id,part:part?part.i+1:"",score:rec?.[0],total:rec?.[1],finished:!todo});
    let main=[lightLabel(m),finishQuiz,"main"],all=false;
    if(todo){main=[...todo,"main"];btns.push([leaveLabel(),leaveModule,"back"])}  /* todo：題目還沒答完，主按鈕換成回去作答 */
    if(part){
      if(part.ok)passPart(m,part.i);
      markParts(m);
      const left=partsLeft(m),next=left.find(i=>i>part.i)??left[0];
      all=!left.length&&!isDone(m.id);
      stats+=`<div class="go-parts"><p>${all?"":left.length&&isDone(m.id)?`燈籠已經點亮過了。還有 ${left.length} 小關可以練。`:left.length?part.ok||partOk(m,part.i)?`這一小關通過了！再過 ${left.length} 小關，就能點亮地圖上的燈籠。`:`${part.need}才算通過，再試一次吧！`:"小關全部通過，燈籠也點亮了！"}</p>
        <ol>${part.names.map((n,i)=>`<li class="${partOk(m,i)?"ok":""}${i===part.i?" now":""}"><i>${partOk(m,i)?"✓":i+1}</i>${n}</li>`).join("")}</ol></div>`;
      if(left.length){
        const again=btns.filter(Boolean)[0];
        if(!partOk(m,part.i)){main=[again[0],again[1],"main"];btns=btns.filter(b=>b&&b!==again)}
        else main=[`下一小關：${part.names[next]}`,()=>part.go(next),"main"];
        btns.push([leaveLabel(),leaveModule,"back"]);
      }
    }
    const o=$("#g-over");
    if(all){this.allDone(m,GAMES[m.game||m.id]?.haul?.()||(big.startsWith("<")?"":`<p class="ga-now">${part.names[part.i]}：${big}</p>`),btns.filter(Boolean),part.names);return}
    o.innerHTML=`<div class="go-box"><img src="${npcPortraitUrl(NPC_SPRITE[m.npc])}" alt=""><h3>${title}</h3><strong>${big}</strong><p>${text}</p>${stats}
      <div class="go-btns"></div>
      <div class="go-courses">${COURSE.over(m,part?.i)}</div></div>`;
    const row=o.querySelector(".go-btns");
    [...btns.filter(Boolean),main].forEach(([label,fn,cls])=>{
      const b=document.createElement("button");
      b.className="mod-btn slant-sm "+(cls||"");b.textContent=label;
      b.addEventListener("click",()=>{sClick();if(cls!=="back"&&fn!==finishQuiz)trackPage("play/"+m.id,m.name);fn(b)});row.appendChild(b);
    });
    o.hidden=false;row.lastChild.focus({preventScroll:true});
  },
  /* 小關全部通過、燈籠還沒點：不管照什麼順序玩，最後都到這個畫面 */
  allDone(m,now,btns,names){
    const o=$("#g-over"),n=PARTS[m.id],lamp="assets/template-preview/deco-groundlamp";
    o.innerHTML=`<div class="go-box go-all"><h3>${n} ${m.embed?"個任務":"小關"}全部完成！</h3>
      <div class="ga-lamp"><img src="${lamp}-off.webp" alt="還沒點亮的燈籠"><img class="on" src="${lamp}.webp" alt=""></div>
      <strong>燈籠等你來點亮</strong>${now}
      <div class="go-parts"><ol>${(names||Array.from({length:n},()=>"")).map(t=>`<li class="ok"><i>✓</i>${t}</li>`).join("")}</ol></div>
      <div class="go-btns"></div></div>`;
    const row=o.querySelector(".go-btns");
    [...btns,["去點燈籠",finishQuiz,"main"]].forEach(([label,fn,cls])=>{
      const b=document.createElement("button");
      b.className="mod-btn slant-sm "+(cls||"");b.textContent=label;
      b.addEventListener("click",()=>{sClick();fn(b)});row.appendChild(b);
    });
    o.hidden=false;row.lastChild.focus({preventScroll:true});
  },
  /* 還沒點燈但小關都過了才會出現 */
  ready(m,label="繼續練習"){
    if(isDone(m.id)||!canLight(m))return false;
    const names=$$("#module-screen .ls-tabs button").map(b=>(b.lastChild?.textContent||"").trim());
    this.allDone(m,GAMES[m.game||m.id]?.haul?.()||"",[[label,()=>{$("#g-over").hidden=true}]],names.length===PARTS[m.id]?names:null);
    return true;
  }
};
