/* 照 demo_v2 玩法復刻的關卡：每一關在 games/ 有自己的檔案，登記到 GAMES。
   build(m) 畫出整關；stop() 在離開時收掉計時和麥克風；完成後按「去點燈籠」走共用的結算頁 */
const GAMES={
  head:m=>`<div class="mod-head">
      <div><div class="mod-sub">${m.group}・在${m.where}</div><div class="mod-title"><h2>${m.name}</h2><span class="grade-badge slant-sm">${m.grade.replace(" ","")}</span></div></div>
      <div class="mod-qcount slant-sm" id="mod-qcount"></div>
      <button class="mod-leave slant-sm" id="mod-leave">先離開</button>
    </div>`,
  /* 一課玩完：成績、再玩、下一課、去點燈籠 */
  over(m,{title,big,text,stats="",btns}){
    const o=$("#g-over");
    o.innerHTML=`<div class="go-box"><img src="${npcPortraitUrl(NPC_SPRITE[m.npc])}" alt=""><h3>${title}</h3><strong>${big}</strong><p>${text}</p>${stats}
      <div class="go-btns"></div></div>`;
    const row=o.querySelector(".go-btns");
    [...btns.filter(Boolean),["去點燈籠",finishQuiz,"main"]].forEach(([label,fn,cls])=>{
      const b=document.createElement("button");
      b.className="mod-btn slant-sm "+(cls||"");b.textContent=label;
      b.addEventListener("click",()=>{sClick();fn(b)});row.appendChild(b);
    });
    o.hidden=false;row.lastChild.focus({preventScroll:true});
  }
};
