/* ===== 練習紀錄：每一關的最高分、練習次數、最後練習日期 =====
   state.records={關卡 id:{n 次數, at 日期, b:{第幾小關:[最高成績, 滿分]}}}，跟著進度一起自動存檔 */
/* 成績的單位照各關結算頁；沒列在這裡的關卡本來就不計分，只記練習次數 */
const RECORD_UNIT={scene:"個詞",breakfast:"顆星",outing:"分",listen1:"題",tiles:"個自己拼對",listen2:"題",pinyin:"題",radio:"段一次答對",story:"個字讀對",internet:"分",guide:"分",reading:"句",leveltest:"分"};
const listenNames=key=>()=>LISTEN_DATA.filter(l=>l.g.startsWith(key)).map(l=>l.n);
const RECORD_PARTS={scene:()=>SCENE_DATA.map(d=>d.title),listen1:listenNames("3年"),listen2:listenNames("4年"),tiles:()=>TILE_DATA.map(d=>d.n),
  pinyin:()=>PINYIN_DATA.map(d=>d.g),reading:()=>READING_DATA.map(d=>d.g)};

/* 玩完一次記一筆；again：同一次練習補上晚到的分數，不多算次數 */
function addRecord(m,part,score,again){
  const r=state.records[m.id]??={n:0,at:"",b:{}},i=part||0;
  if(!again)r.n++;
  r.at=today();
  if(RECORD_UNIT[m.id]&&score&&score[1]>0){
    const [v,t]=score,old=r.b[i];
    if(!old||v/t>old[0]/old[1])r.b[i]=[Math.round(v),Math.round(t)];
  }
  saveProgress();
}
/* 內嵌的關卡（連鎖任務、分級測驗）用訊息通知；分級測驗的評分會晚到，同一次測驗會通知好幾次 */
function embedRecord(m,data){
  const frame=$("#em-frame"),score=Number.isFinite(data.score)?[data.score,100]:null;
  if(!data.session){addRecord(m);return}
  const again=frame.dataset.recorded===data.session;
  if(again&&!score)return;
  frame.dataset.recorded=data.session;
  addRecord(m,0,score,again);
}
/* 讀檔和進度碼共用：只收認得的關卡和合理的數字 */
function cleanRecords(raw){
  const out={},whole=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
  if(!raw||typeof raw!=="object")return out;
  MODULE_DEFS.forEach(({id})=>{
    const r=raw[id];
    if(!r||typeof r!=="object"||!whole(r.n,1e6)||!r.n)return;
    const b={};
    if(RECORD_UNIT[id])for(let i=0;i<(PARTS[id]||1);i++){
      const s=r.b?.[i];
      if(Array.isArray(s)&&whole(s[0],1e4)&&whole(s[1],1e4)&&s[1]&&s[0]<=s[1])b[i]=[s[0],s[1]];
    }
    out[id]={n:r.n,at:/^\d{4}-\d{1,2}-\d{1,2}$/.test(r.at)?r.at:"",b};
  });
  return out;
}

const recordDate=at=>{const [y,mo,d]=at.split("-");return (+y===new Date().getFullYear()?"":y+"/")+mo+"/"+d};
const recordScore=(m,s)=>RECORD_UNIT[m.id]==="分"?`<b>${s[0]}</b> 分`:`<b>${s[0]}</b> / ${s[1]} ${RECORD_UNIT[m.id]}`;
function recordBest(m,r){
  if(!r)return `<span class="rc-none">${isDone(m.id)?"之前完成過，下次練習開始記":"還沒練習"}</span>`;
  const names=RECORD_PARTS[m.id]?.();
  if(names)return `<ol class="rc-parts">${names.map((n,i)=>`<li class="${r.b[i]?"":"none"}"><span>${n}</span><em>${r.b[i]?recordScore(m,r.b[i]):"還沒練"}</em></li>`).join("")}</ol>`;
  if(r.b[0])return `<span class="rc-best"><small>最高</small>${recordScore(m,r.b[0])}</span>`;
  if(m.id==="chain")return `<span class="rc-best">通過 <b>${PARTS.chain-partsLeft(m).length}</b> / ${PARTS.chain} 個任務</span>`;
  return `<span class="rc-best">${RECORD_UNIT[m.id]?"練習過，還沒有分數":"完成了"}</span>`;
}
function renderRecords(body){
  const rs=REC_ORDER.map(DEF),done=rs.filter(m=>state.records[m.id]);
  body.innerHTML=collectTabs("record")+`<h3 class="lv-h">練習紀錄<small>${done.length?`練過 ${done.length} / ${rs.length} 關`:"玩完一關就會記在這裡"}</small></h3>
    <ol class="rc-list">${rs.map(m=>{
      const r=state.records[m.id];
      return `<li class="${r?"":"none"}"><div class="rc-head"><b>${m.name}</b><small>${m.where}</small></div><div class="rc-score">${recordBest(m,r)}</div>
        <div class="rc-times">${r?`練習 <b>${r.n}</b> 次${r.at?`<small>最近 ${recordDate(r.at)}</small>`:""}`:""}</div></li>`}).join("")}</ol>`;
  bindCollectTabs(body);
}
