/* 小鎮音效：腳步、對話聲、開關視窗、進出關卡。全部放在 assets/audio/sfx-town.mp3，每 0.7 秒一格。
   草地腳步：効果音ラボ「芝生の上を歩く」；石頭腳步：Fantozzi（CC0）；對話、視窗、進出是自己合成的。 */
const TownSfx=(()=>{
  const SLOT=.7,LEAD=.04,AT={lawn:0,stone:6,ama:12,girl:18,lady:24,boy:30,man:36,firefly:42,bird:48,skink:54,lion:60,open:66,close:67,enter:68,leave:69};
  /* 誰用哪種聲音：[聲音, 高低, 每個音的間隔秒數, 最多幾個音]。四隻吉祥物照「來上客角色設定」的個性各有一種：
     火焰蟲靈活、像翅膀振動；阿啾箭沉穩、慢慢的「啾啾」；山狗太溫柔、慢慢的鼻音；方口獅有活力、帶舞獅鼓點 */
  const VOICE={"npc-ama":["ama",1,.15],"npc-ming":["man",1,.135],"npc-qing":["girl",1,.115],"npc-jialing":["lady",1,.13],
    "npc-azhe":["boy",1,.11],"npc-xiaoyu":["girl",.92,.125],
    "mascot-firefly":["firefly",1,.105],"mascot-bird":["bird",1,.34,7],"mascot-skink":["skink",1,.18],"mascot-lion":["lion",1,.125]};
  let buf=null,loading=false,last=-1,talking=[],cue="",cueTimer=0;
  async function load(){
    if(loading||!AC)return;
    loading=true;
    try{
      const res=await fetch("assets/audio/sfx-town.mp3?v=2");
      if(!res.ok)throw new Error("sfx "+res.status);
      buf=await AC.decodeAudioData(await res.arrayBuffer());
    }catch(e){loading=false;console.warn("音效載入失敗",e)}
  }
  function play(slot,vol,{rate=1,after=0}={}){
    if(!buf||!audio.sfx||AC.state!=="running")return null;
    const s=AC.createBufferSource(),g=AC.createGain();
    s.buffer=buf;s.playbackRate.value=rate;g.gain.value=vol;
    s.connect(g).connect(sfxGain);s.start(AC.currentTime+after,slot*SLOT+LEAD,SLOT-LEAD-.02);
    return s;
  }
  /* 隨機挑一個，不和上一個重複，走起來才不會像機器 */
  function pick(set){let i;do i=Math.random()*6|0;while(i===last);last=i;return AT[set]+i}
  function step(){
    const stone=Math.abs(player.x-roadX(player.y))<80;
    play(pick(stone?"stone":"lawn"),stone?.15:.18,{rate:.95+Math.random()*.1});
  }
  function hush(){talking.forEach(s=>{try{s.stop()}catch{}});talking=[]}
  /* 主角的聲音跟著樣式換。對話聲：字越多講越久，最多約 2.5 秒；正在放客語示範音時不出聲 */
  function talk(sprite,text){
    hush();
    if(voice||state.inModule)return;
    const [set,rate,gap,max=12]=VOICE[sprite]||(sprite==="npc-xiaoke"?[hero==="girl"?"girl":"boy",1,.115]:["lady",1,.12]),n=Math.max(3,Math.min(max,Math.ceil(String(text).length/3)));
    for(let i=0,t=.1;i<n;i++,t+=gap*(i%5===0?1.7:1)){
      const s=play(pick(set),.32,{rate:rate*(.96+Math.random()*.09),after:t});
      if(s)talking.push(s);
    }
  }
  /* 按一下常常同時觸發「按鈕、關視窗、進關卡」，只播最後決定的那一個 */
  function ui(name){
    if(name==="click"&&cue)return;
    if((name==="open"||name==="close")&&activeTransition)return;
    cue=name;clearTimeout(cueTimer);
    cueTimer=setTimeout(()=>{
      cue="";
      if(name==="click"||!buf)beep(660,.07,"triangle",.045);
      else play(AT[name],name==="open"||name==="close"?.34:.42);
    },0);
  }
  ["pointerup","keydown"].forEach(t=>window.addEventListener(t,load));
  return {step,talk,hush,ui};
})();
