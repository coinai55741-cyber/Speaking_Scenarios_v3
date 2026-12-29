/* 前導故事：第一次進來時，在街道上用對話說明「為什麼來、發生什麼事、要做什麼」。
   直接用小鎮的場景和人物演，演完恢復原狀。文字由企劃提供，改故事只改 PAGES。 */
const TownIntro=(()=>{
  const KEY="hakka-phaser-intro";
  const door=id=>{const b=BUILDINGS.find(v=>v.id===id);return {x:b.doorX,y:b.doorY}};
  const fly=MASCOTS.find(m=>m.id==="firefly");
  /* at：主角站的地方；lit：燈籠全亮；who 沒寫就是旁白 */
  const PAGES=[
    {text:"放假了，你跟著火焰蟲來到「來上客」製作的口說學習遊戲玩耍。",at:()=>({x:roadX(3420)-26,y:3420}),fly:[92,-6]},
    {who:"ama",text:"來了喔。書包放那邊，先坐下吧。",at:()=>{const n=NPCS.find(v=>v.id==="ama");return {x:n.x+74,y:n.y+14}},fly:[88,10]},
    {who:"ama",text:"以前天一黑，這條路的燈籠都亮著，大家邊走邊用客語聊天。",at:()=>({x:roadX(3050),y:3050}),fly:[92,-6],night:true,lit:true},
    {who:"ama",text:"現在說的人少了，燈籠不用點這麼多了。",at:()=>({x:roadX(3050),y:3050}),fly:[92,-6],night:true},
    /* 主角自己說的；這一頁可以換主角的樣子 */
    {me:true,text:"我去找大家說說客語！學完一關，就會亮一盞燈籠，一共有 16 盞。說錯沒關係，重點是多講多練習！",at:()=>({x:roadX(3050),y:3050}),fly:[92,-6],night:true}
  ];
  let keep=null,at=0,timer=0;
  const game=$("#game");
  const skip=document.createElement("button");
  skip.id="intro-skip";skip.className="slant-sm";skip.textContent="跳過故事";
  const veil=document.createElement("div");veil.id="intro-veil";
  game.append(veil,skip);
  skip.addEventListener("click",()=>{sClick();end()});
  const mark=()=>{try{localStorage.setItem(KEY,"1")}catch{}};
  const seen=()=>{try{return !!localStorage.getItem(KEY)}catch{return true}};
  function show(i){
    at=i;
    const p=PAGES[i],spot=p.at();
    Object.assign(player,spot,{target:null,dir:"right",faceRight:true,moving:false});
    Object.assign(fly,p.fly?{x:spot.x+p.fly[0],y:spot.y+p.fly[1]}:keep.fly);
    state.night=!!p.night;LANTERNS.forEach(l=>l.lit=!!p.lit);
    const last=i===PAGES.length-1;
    showDialogue(p.me?playerName.textContent:p.who?NPC_LINES[p.who].name:"這裡是哪？",p.text,[{label:last?"出發！":"繼續",main:true,fn:last?end:next}],p.me?"npc-xiaoke":p.who&&NPC_SPRITE[p.who]);
    if(p.me)addPicker();
    else if(!p.who)TownSfx.hush(); /* 旁白不出聲 */
    $("#dialogue").classList.add("is-talk");
  }
  function addPicker(){
    const box=document.createElement("div");
    box.className="cc-hero intro-hero";box.setAttribute("role","group");box.setAttribute("aria-label","選主角");
    box.innerHTML=heroButtons();
    box.addEventListener("click",e=>{
      const b=e.target.closest("[data-hero]");
      if(!b||b.dataset.hero===hero)return;
      sClick();setHero(b.dataset.hero);show(at);
      $(`.intro-hero [data-hero="${hero}"]`).focus({preventScroll:true});
    });
    /* 用鍵盤選樣式時，Enter 只換樣式，不要直接出發 */
    box.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" ")e.stopPropagation()});
    $("#dlg-choices").prepend(box);
  }
  /* 換地方時先蓋一下，鏡頭才不會突然跳走 */
  function next(){
    const i=at+1,move=PAGES[i].at().y!==PAGES[at].at().y;
    if(!move){show(i);return}
    $("#dialogue").classList.remove("show");veil.classList.add("on");
    clearTimeout(timer);timer=setTimeout(()=>{show(i);veil.classList.remove("on")},320);
  }
  function start(){
    if(keep||state.inModule||activeTransition)return;
    keep={night:state.night,lit:LANTERNS.map(l=>l.lit),ready:progressReady,fly:{x:fly.x,y:fly.y},player:{x:player.x,y:player.y}};
    progressReady=false; /* 演的時候燈籠和白天黑夜都是假的，不能存進進度 */
    game.classList.add("intro");$("#toast").classList.remove("show");trackPage("intro","前導故事");
    show(0);
  }
  function end(){
    if(!keep)return;
    clearTimeout(timer);const k=keep;keep=null;mark();
    veil.classList.add("on");closeDialogue();state.talking=true; /* 蓋住的時候先不能走動 */
    setTimeout(()=>{
      Object.assign(player,k.player,{target:null});Object.assign(fly,k.fly);
      state.night=k.night;LANTERNS.forEach((l,i)=>l.lit=k.lit[i]);
      progressReady=k.ready;state.talking=false;
      game.classList.remove("intro");veil.classList.remove("on");refreshHUD();trackPage("street","街道");
      toast("沿著石板路走，到家門口按 F，選一個關卡玩吧。");
    },320);
  }
  window.addEventListener("keydown",e=>{
    if(!keep||e.key!=="Escape")return;
    e.preventDefault();e.stopImmediatePropagation();end();
  },true);
  return {
    start,
    due:()=>!seen(),
    again(){try{localStorage.removeItem(KEY)}catch{}},
    /* 已經玩過的人不用再看；從關卡網址進來的，等第一次回到小鎮再演 */
    boot(){if(state.plays||state.done.size)mark();if(!seen())start()}
  };
})();
