/* 吉祥物聊天：選話題聽他們說話。個性、生日、喜好照「來上客角色設定」；關卡提醒照各關實際玩法。
   每個話題的 say 是一頁一句，最後一頁講完會回到話題清單。 */
const MASCOT_TALK={
 firefly:[
  {q:"關於你……",say:["我是火焰蟲，6 月 21 日出生，是巨蟹座！我最愛動手做東西。你看，巷口的箭頭木牌是我做的。希望越來越多人來上客說客語！","有了好點子，我就坐不住啦！先動手試試看，說不定真的能做出會發光的東西喔！"]},
  {q:"你跟誰最要好？",say:["方口獅啊！他一想到新點子就急著去試，我就幫他把點子做出來。我們倆最合得來啦！"]},
  {q:"「你家在哪」怎麼玩？",say:["先挑一位通訊上的朋友，打電話問他要怎麼來你家。按下錄音，再把問句唸出來喔！","聽清楚朋友搭什麼車、怎麼來，再把他的交通方式記進筆記本。忘了怎麼問，就按「提示」看看。"]},
  {q:"「巷口帶路」要注意什麼？",say:["先看看圖，了解問題要問什麼，並且仔細觀察圖上的東西。想好要說什麼，再按錄音。","用自己的話說就好。你看到什麼？在哪裡？多講一點，說越多越好喔！"]}
 ],
 bird:[
  {q:"關於你……",say:["我是阿啾箭，3 月 21 日生的，牡羊座。我喜歡聽長輩說故事，聽完就會記在我的小筆記本，晚點慢慢整理好。","有些故事，我第一次聽還聽不懂，就會再問問長輩。問清楚了，我才知道以前的人為什麼這樣做。"]},
  {q:"你跟誰最要好？",say:["山狗太。我說長輩講過的故事，他就泡茶坐在旁邊聽，從來不會催我。","有一次我一講就講到天黑，他還多端了一盤橘子出來，說後面的他也想聽喔。"]},
  {q:"「戶外教學趣」要注意什麼？",say:["不要急著開口，先點喇叭聽一遍，再看圖，最後才按麥克風跟著說。","一共五題，答對一題 20 分。最後一題要說完整的一句，前面學過的公廳和伙房屋都會用到，要記好喔。"]},
  {q:"詞卡是做什麼的？",say:["玩完一關，就會收到那一關的詞卡，放在收藏冊裡面。","我自己是過幾天會再翻一次。學過的東西整理好，要用的時候才找得到啊。"]}
 ],
 skink:[
  {q:"關於你……",say:["我是山狗太，11 月 1 日生的，天蠍座。我喜歡找大家來坐，吃點東西、聊聊天。話說，你吃飽了嗎？","有人被冷落在旁邊，我看了會難過。把溫暖分享出去，大家就會靠得更近喔。"]},
  {q:"你跟誰最要好？",say:["阿啾箭常常來。她做事很細心，說話慢慢的，我很喜歡聽她講講自己的故事。","火焰蟲和方口獅玩累了也會來，我這裡的點心都會多留兩份。下次你也一起來坐吧。"]},
  {q:"「字磚拼拼樂」要注意什麼？",say:["先聽聲音，再把字磚一塊一塊拼上去。卡住了就按「提示字磚」，真的想不到也可以看解答，沒關係的。","不過看過解答的詞，最後要開口唸的時候會先考你喔。所以看了以後，多聽一次再往下走吧。"]},
  {q:"說錯了怎麼辦？",say:["說錯就再說一次啊，沒有人會笑你。慢慢開口，並且靠近麥克風一點，聲音就會錄得更清楚。","如果畫面說服務暫停中，那是機器在休息，不是你說錯喔。先來喝杯茶，等一下再試吧。"]}
 ],
 lion:[
  {q:"關於你……",say:["我是方口獅，2 月 2 日生的，水瓶座！我喜歡說客語、喜歡舞獅，還喜歡開發新遊戲，帶大家一起去冒險！","每天都一樣，我會悶壞啊。勇敢踏出第一步，就會發現新的風景！走吧走吧！"]},
  {q:"你跟誰最要好？",say:["火焰蟲啊！我說想嘗試什麼，她馬上就跟著我一起動手，從來不會跟我說不行。","山狗太也很好，我每次跑太快跌倒，都是他照顧我的。欸，這個不要跟別人說喔。"]},
  {q:"「連鎖生活任務」要注意什麼？",say:["這一關是豐富的客語生活情境挑戰，每一小關需要先看清楚當下情境和問句，全客語口說回答喔！","有一段要自己看地圖，走到標星星的展區，走到了記得按「確定」。走錯也不用怕，按「重新走」就好啦！"]},
  {q:"這裡有藏東西嗎？",say:["有喔！有兩件走失物掉在建築物後面，你繞過去走近一點就會撿到。在哪一棟，我不能說！","草地裡還藏了一株幸運草，要用點的。聽到草沙沙響，就表示很靠近了，在旁邊多點幾下吧！"]}
 ]
};
/* 離開對話：q 是玩家按的選項，say 是吉祥物的道別 */
const MASCOT_BYE={
 firefly:{q:"好，我先去找阿婆！",say:"好呀！沿著石板路走，左邊那間紅瓦屋就是阿婆家。等一下再回來找我喔！"},
 bird:{q:"我記住了，謝謝你。",say:"嗯，慢慢來。忘記了就再回來問我啊。"},
 skink:{q:"我吃飽了，先走囉。",say:"好，路上慢慢走。餓了就再過來坐喔。"},
 lion:{q:"我要出發去冒險！掰掰！",say:"走吧走吧！看到好玩的，要回來找我一起去喔！"}
};
let talkClosedAt=0;
function pickTopic(btn){$$("#dlg-topics .dlg-topic").forEach(b=>b.classList.toggle("on",b===btn))}
/* 話題清單：聽過的變暗，但還是可以再聽 */
function talkTo(m,text=m.lines){
  const b=BUILDINGS.find(v=>v.id===m.home),key=t=>m.id+":"+t.q;
  const play=(t,at)=>{
    if(at===t.say.length-1){state.heard.add(key(t));saveProgress();talkTo(m,t.say[at]);return}
    showDialogue(m.name,t.say[at],[{label:"繼續",main:true,fn:()=>play(t,at+1)}],m.sprite);
    $("#dialogue").classList.add("is-talk");
  };
  $("#toast").classList.remove("show"); /* 上一次的道別先收掉，才不會蓋到對話框 */
  showDialogue(m.name,text,[],m.sprite);
  const list=$("#dlg-topics");
  const add=(label,ic,cls,fn)=>{
    const btn=document.createElement("button");
    btn.className="dlg-topic "+cls;
    btn.innerHTML=`<kbd class="key-cap">F</kbd>${icon(ic)}<span></span>`;
    btn.querySelector("span").textContent=label;
    btn.addEventListener("click",()=>{sClick();fn()});
    btn.addEventListener("mouseenter",()=>pickTopic(btn));
    btn.addEventListener("focus",()=>pickTopic(btn));
    list.appendChild(btn);
  };
  MASCOT_TALK[m.id].forEach(t=>add(t.q,"talk",state.heard.has(key(t))?"heard":"",()=>play(t,0)));
  if(b?.modules.length)add("看看"+b.name+"的關卡","play","",()=>{closeDialogue();openLocMenu(b)});
  const bye=MASCOT_BYE[m.id];
  add(bye.q,"go","",()=>{talkClosedAt=performance.now();closeDialogue();toast(m.name+"："+bye.say)});
  list.hidden=false;
  $("#dialogue").classList.add("is-talk");
  pickTopic(list.querySelector(".dlg-topic:not(.heard)"));
}
/* 鍵盤：上下選、F 或 Enter 確定 */
window.addEventListener("keydown",e=>{
  if(!$("#dialogue").matches(".show.is-talk")||state.panelOpen)return;
  const all=[...$$("#dlg-topics .dlg-topic")],k=e.key.toLowerCase();
  if(all.length&&["arrowdown","arrowup","w","s"].includes(k)){
    e.preventDefault();
    const at=all.findIndex(b=>b.classList.contains("on")),d=k==="arrowdown"||k==="s"?1:-1;
    pickTopic(all[(at+d+all.length)%all.length]);
  }else if((k==="f"||k==="enter")&&!e.repeat){
    e.preventDefault();($("#dlg-topics .on")||$("#dlg-choices .main"))?.click();
  }
});
