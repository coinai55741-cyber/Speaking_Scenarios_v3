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
  over(m,{title,big,text,stats="",btns,part}){
    let main=["去點燈籠",finishQuiz,"main"];
    if(part){
      if(part.ok)passPart(m,part.i);
      markParts(m);
      const left=partsLeft(m),next=left.find(i=>i>part.i)??left[0];
      stats+=`<div class="go-parts"><p>${left.length?part.ok||partOk(m,part.i)?`這一小關通過了！再過 ${left.length} 小關，就能點亮地圖上的燈籠。`:`${part.need}才算通過，再試一次吧！`:"小關全部通過，可以去點燈籠了！"}</p>
        <ol>${part.names.map((n,i)=>`<li class="${partOk(m,i)?"ok":""}${i===part.i?" now":""}"><i>${partOk(m,i)?"✓":i+1}</i>${n}</li>`).join("")}</ol></div>`;
      if(left.length){
        const again=btns.filter(Boolean)[0];
        if(!partOk(m,part.i)){main=[again[0],again[1],"main"];btns=btns.filter(b=>b&&b!==again)}
        else main=[`下一小關：${part.names[next]}`,()=>part.go(next),"main"];
        btns.push(["先回街道",leaveModule]);
      }
    }
    const o=$("#g-over");
    o.innerHTML=`<div class="go-box"><img src="${npcPortraitUrl(NPC_SPRITE[m.npc])}" alt=""><h3>${title}</h3><strong>${big}</strong><p>${text}</p>${stats}
      <div class="go-btns"></div>
      <div class="go-courses">${COURSE.over(m,part?.i)}</div></div>`;
    const row=o.querySelector(".go-btns");
    [...btns.filter(Boolean),main].forEach(([label,fn,cls])=>{
      const b=document.createElement("button");
      b.className="mod-btn slant-sm "+(cls||"");b.textContent=label;
      b.addEventListener("click",()=>{sClick();fn(b)});row.appendChild(b);
    });
    o.hidden=false;row.lastChild.focus({preventScroll:true});
  }
};
