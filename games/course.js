/* 每一關對應的「來上客」課程，課別照 demo_v2；沒有對應課的連到來上客首頁。
   點擊由 analytics.js 記成 go_to_platform */
const COURSE=(()=>{
  const HOST="https://12basic.hakka.gov.tw/";
  const DID={sixian:1,hailu:2,dapu:3,raoping:4,zhaoan:5,southSixian:6};
  /* 年級-學期-課次：[課別, 四縣腔課名] */
  const L={
    "1-1-1":["一年級(上) 第1課","𠊎好食个東西"],"1-1-5":["一年級(上) 第5課","保護身體"],"1-1-6":["一年級(上) 第6課","囥人尋"],
    "1-2-1":["一年級(下) 第1課","好味緒个水果"],"2-1-6":["二年級(上) 第6課","份家啦"],
    "3-1-1":["三年級(上) 第1課","公廳"],"3-2-1":["三年級(下) 第1課","食飯莫鬥緊"],
    "4-1-1":["四年級(上) 第1課","月光華華"],"4-1-2":["四年級(上) 第2課","看天時著衫褲"],"4-1-3":["四年級(上) 第3課","阿公婆"],
    "5-1-1":["五年級(上) 第1課","社區服務－同老人家共下食飯"],"5-2-1":["五年級(下) 第1課","共下來去桐花祭"],
    "6-1-1":["六年級(上) 第1課","衰過个山貓仔"],"6-2-1":["六年級(下) 第1課","跈臺三線去過家尞"],
    "7-1-1":["七年級(上) 第1課","網路世界"],"7-1-2":["七年級(上) 第2課","泡麵"],"7-1-3":["七年級(上) 第3課","藍衫運動服"],"7-1-4":["七年級(上) 第4課","草猴捉蟬，異鵲在後"],
    "11-1-6":["選修學分1 第6課","客莊客巷學客語"],"12-2-3":["選修學分4 第3課","行讀客家文化"]
  };
  /* 每一小關一格；一格有兩課時，第二課是相關主題 */
  const OF={
    scene:[["1-1-6"],["1-2-1"],["2-1-6","1-1-5"]],breakfast:[["1-1-1"]],outing:[["3-1-1"]],
    listen1:[["3-1-1"],["3-2-1"]],listen2:[["4-1-1"],["4-1-2"],["4-1-3"]],
    tiles:[["3-1-1"],["3-2-1"],["4-1-1"],["4-1-2"],["4-1-3"]],
    pinyin:[["5-1-1"],["5-2-1"],["6-1-1"],["6-2-1"]],radio:[["5-1-1"]],story:[["book"]],
    internet:[["7-1-1"]],guide:[["11-1-6","12-2-3"]],reading:[["7-1-1"],["7-1-2"],["7-1-3"],["7-1-4"]]
  };
  function info(id,m){
    const u=new URL(HOST),put=o=>Object.entries(o).forEach(([k,v])=>u.searchParams.set(k,v)),l=L[id];
    if(id==="book"){u.pathname="/self_study/reading/1";put({dialect_id:DID[dialect.id]||1})}
    else if(l){const [step_no,semester_no,no]=id.split("-");u.pathname="/lesson";put({step_no,semester_no,dialect_id:DID[dialect.id]||1,type_no:1,no})}
    put({utm_source:"laishangke_lab",utm_medium:"village_v3",utm_campaign:m.id,utm_content:id});
    return {href:u.toString().replace(/&/g,"&amp;"),label:l?`${l[0]}〈${l[1]}〉`:id==="book"?"繪本自學":"來上客首頁"};
  }
  const ids=(m,i)=>OF[m.id]?.[i]||["home"];
  const attrs=(id,t,where)=>`href="${t.href}" target="_blank" rel="noopener" data-placement="${where}" data-lesson="${id}"`;
  return {
    OF,
    /* 標題列，「先離開」旁邊 */
    head(m,i=0){
      const id=ids(m,i)[0],t=info(id,m);
      return `<a class="mod-course slant-sm" ${attrs(id,t,"lesson_header")} aria-label="到來上客看${t.label}，會開新分頁">${icon("book")}<span><small>到來上客看</small><b>${t.label}</b><em>來上客</em></span></a>`;
    },
    set(m,i){const a=$("#module-screen .mod-course");if(a)a.outerHTML=this.head(m,i)},
    /* 一課玩完的成績單 */
    over:(m,i=0)=>ids(m,i).map((id,n)=>{
      const t=info(id,m);
      return `<a class="go-course" ${attrs(id,t,"end_screen")}>${icon("book")}<span><small>${n?"相關主題":"到來上客繼續學"}</small><b>${t.label}</b></span><i aria-hidden="true">↗</i></a>`;
    }).join("")
  };
})();
