"use strict";
/* 角色卡下載／分享：把當下的角色卡畫成一張 PNG，先預覽再選下載或分享。
   圖都是本站的檔案，直接用畫布畫，不靠外部套件。版面要跟 index.html 的 .char-card、.char-stage 一致 */
const CARD_W=1200,CARD_H=830;
const cardImg=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error("圖載入失敗："+src));i.src=src});
async function drawCharCard(){
  const css=getComputedStyle(document.documentElement),v=n=>css.getPropertyValue(n).trim(),INK=v("--ink"),RED=v("--red"),YEL=v("--yellow"),PAPER="#fffdf3";
  const eq={...state.equipped},name=playerName.textContent.trim(),lv=levelOf(state.xp),next=LV_STEPS[lv]||null,prev=LV_STEPS[lv-1],on=SHOP.filter(wearing);
  const wear=[eq.cap&&"cap",eq.scarf&&"scarf"].filter(Boolean).join("-")||"clean",art=id=>`assets/collect/${id}.webp`;
  const family=getComputedStyle(document.body).fontFamily,font=(px,w=900)=>`${w} ${px}px ${family}`;
  const need={bg:eq.bg?art(eq.bg):"assets/template-preview/scene-park-bg.webp",hero:heroUrl(wear),logo:"assets/logo-laishangke.svg"};
  if(eq.gold)need.gold=art("goldframe");
  if(eq.fest)need.fest=art("festlantern");
  if(eq.umbrella)need.umbrella=art("umbrella-closed");
  if(eq.clover)need.clover=art("clover");
  if(eq.charm)need.charm=art("charm");
  on.forEach(it=>need["w-"+it.id]=art(it.id));
  const words=name+lvTitle(lv)+"Lv.0123456789 /經驗已滿級燈籠詞卡裝飾還沒換上客語冒險的第一站";
  const [pairs]=await Promise.all([Promise.all(Object.entries(need).map(async([k,s])=>[k,await cardImg(s)])),document.fonts.load(font(40),words).catch(()=>{})]);
  const im=Object.fromEntries(pairs),cv=document.createElement("canvas");cv.width=CARD_W;cv.height=CARD_H;
  const c=cv.getContext("2d");c.imageSmoothingQuality="high";c.textBaseline="alphabetic";
  const text=(t,x,y,px,col=INK,al="left",max)=>{c.font=font(px);c.fillStyle=col;c.textAlign=al;c.fillText(t,x,y,max)};
  const box=(x,y,w,h,fill,line=0)=>{c.fillStyle=fill;c.fillRect(x,y,w,h);if(line){c.strokeStyle=INK;c.lineWidth=line;c.strokeRect(x+line/2,y+line/2,w-line,h-line)}};
  /* 底：黃底加圓點 */
  box(0,0,CARD_W,CARD_H,YEL);c.fillStyle="rgba(20,20,20,.1)";
  for(let y=16;y<CARD_H;y+=30)for(let x=16;x<CARD_W;x+=30){c.beginPath();c.arc(x,y,3,0,7);c.fill()}
  /* 卡片 */
  const X=54,Y=54,W=1092,H=636;
  if(!eq.gold)box(X+12,Y+12,W,H,INK);
  const k=Math.max(W/im.bg.width,H/im.bg.height),bw=im.bg.width*k,bh=im.bg.height*k;
  const e=eq.gold?14:0;c.save();c.beginPath();c.rect(X+e,Y+e,W-e*2,H-e*2);c.clip();c.drawImage(im.bg,X+(W-bw)/2,Y+(H-bh)*.7,bw,bh);c.restore();
  if(!eq.gold){c.strokeStyle=INK;c.lineWidth=10;c.strokeRect(X+5,Y+5,W-10,H-10)}
  /* 主角：網頁上的站位是 94×196，這裡等比放大 */
  const s=2.42,sw=94*s,sh=196*s,sx=X+278-sw/2,sy=Y+H-44-sh;
  if(eq.clover){
    const hx=sx+sw/2,hy=sy+sh*.33,r=85*s,g=c.createRadialGradient(hx,hy,0,hx,hy,r);
    g.addColorStop(0,"rgba(255,236,120,.95)");g.addColorStop(.3,"rgba(255,236,120,.95)");g.addColorStop(.52,"rgba(255,236,120,.55)");g.addColorStop(.71,"rgba(255,236,120,0)");
    c.fillStyle=g;c.beginPath();c.arc(hx,hy,r,0,7);c.fill();
  }
  const part=(i,l,t,w,rot=0,oy=.5)=>{
    const pw=sw*w,ph=pw*i.height/i.width;c.save();c.translate(sx+sw*l+pw/2,sy+sh*t+ph*oy);c.rotate(rot*Math.PI/180);c.drawImage(i,-pw/2,-ph*oy,pw,ph);c.restore();
  };
  if(eq.umbrella)part(im.umbrella,.813,.142,.197,20,.614);
  if(eq.clover){
    c.save();c.shadowColor="#fffdf0";c.shadowBlur=8;
    [[-.245,.23,-6],[-.165,.02,6],[.125,-.135,-4],[.565,-.145,8],[.905,-.045,-2]].forEach(([l,t,a])=>part(im.clover,l,t,.22,a));c.restore();
  }
  const hh=sw*im.hero.height/im.hero.width;c.drawImage(im.hero,sx,sy+sh-hh,sw,hh);
  if(eq.charm)part(im.charm,.87,.44,.17);
  if(eq.fest){const w=118;c.drawImage(im.fest,X+34,Y+(eq.gold?22:-10),w,w*im.fest.height/im.fest.width)}
  /* 名牌 */
  const ix=X+520,iy=Y+66,iw=W-520-56,ih=H-132,p=ix+34,pw=iw-68;
  box(ix,iy,iw,ih,"rgba(255,253,243,.95)",7);
  c.font=font(34);const lt="Lv."+lv,lw=c.measureText(lt).width+44;
  c.fillStyle=INK;c.beginPath();c.moveTo(p+12,iy+36);c.lineTo(p+lw,iy+36);c.lineTo(p+lw-12,iy+88);c.lineTo(p,iy+88);c.fill();text(lt,p+lw/2,iy+74,34,YEL,"center");
  text(lvTitle(lv),p+lw+16,iy+75,34,RED,"left",pw-lw-16);
  let px=54;c.font=font(px);while(c.measureText(name).width>pw&&px>26)c.font=font(--px);
  text(name,p,iy+160,px,INK,"left",pw);
  text("經驗",p,iy+216,26);const xt=next?state.xp+" / "+next:"已滿級";c.font=font(26);const xw=c.measureText(xt).width;
  text(xt,p+pw,iy+216,26,INK,"right");const ex=p+66,ew=pw-66-xw-16;
  box(ex,iy+194,ew,26,"#fff",5);const pct=next?(state.xp-prev)/(next-prev):1;box(ex+5,iy+199,(ew-10)*Math.max(0,Math.min(1,pct)),16,RED);
  const gw=(pw-28)/3;[[state.lit,"燈籠"],[state.wordCards.size,"詞卡"],[state.owned.size,"裝飾"]].forEach(([n,t],i)=>{
    const x=p+i*(gw+14);box(x,iy+248,gw,116,YEL);text(n,x+gw/2,iy+306,50,INK,"center");text(t,x+gw/2,iy+346,27,INK,"center")});
  const cell=Math.min(66,(pw-(on.length-1)*8)/Math.max(on.length,1));
  if(on.length)on.forEach((it,i)=>{const a=im["w-"+it.id],x=p+i*(cell+8),y=iy+394;box(x,y,cell,cell,"#fff",4);
    const q=Math.min((cell-14)/a.width,(cell-14)/a.height);c.drawImage(a,x+(cell-a.width*q)/2,y+(cell-a.height*q)/2,a.width*q,a.height*q)});
  else text("還沒換上裝飾",p,iy+436,28,"#6b6355");
  /* 金框：九宮格，四角不變形（跟 CSS 的 border-image 一樣） */
  if(eq.gold){
    const g=im.gold,[t,r,b,l]=[130,166,130,152],q=.8,x=X-30,y=Y-30,w=W+60,h=H+60;
    const xs=[[0,l,x,l*q],[l,g.width-l-r,x+l*q,w-(l+r)*q],[g.width-r,r,x+w-r*q,r*q]],ys=[[0,t,y,t*q],[t,g.height-t-b,y+t*q,h-(t+b)*q],[g.height-b,b,y+h-b*q,b*q]];
    xs.forEach(([a,aw,dx,dw],i)=>ys.forEach(([d,dh,dy,dH],j)=>{if(i!==1||j!==1)c.drawImage(g,a,d,aw,dh,dx,dy,dw,dH)}));
  }
  /* 頁尾 */
  const gh=88,lo=gh*im.logo.width/im.logo.height;c.drawImage(im.logo,X-4,CARD_H-gh-14,lo,gh);
  text("客語冒險的第一站",X+lo+18,CARD_H-46,34);
  text("12basic.hakka.gov.tw",X+W,CARD_H-46,30,INK,"right"); /* 卡片下載後改不了，印不會失效的來上客首頁 */
  return new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no(new Error("產生圖片失敗")),"image/png"));
}
async function openCardShare(btn){
  if(btn.disabled)return;
  btn.disabled=true;sClick();
  let blob;
  try{blob=await drawCharCard()}catch(e){console.error(e);sBad();toast("角色卡圖片沒做好，等一下再試一次吧。");return}finally{btn.disabled=false}
  $("#card-share")?.remove();
  const file=new File([blob],`來上客實驗室_${playerName.textContent.trim().replace(/[\\/:*?"<>|]/g,"")}.png`,{type:"image/png"}),url=URL.createObjectURL(file);
  const canShare=!!navigator.canShare?.({files:[file]}),canCopy=!canShare&&!!navigator.clipboard?.write&&!!window.ClipboardItem;
  const d=document.createElement("dialog");d.id="card-share";d.setAttribute("aria-label","角色卡圖片");
  d.innerHTML=`<button class="cs-x" aria-label="關閉">${icon("x")}</button><img alt="角色卡圖片">
    <div class="cs-btns"><button class="cs-down">${icon("down")}下載圖片</button>${canShare||canCopy?`<button class="cs-share">${icon("share")}${canShare?"分享":"複製圖片"}</button>`:""}</div>
    <p class="cs-msg" role="status">${canShare?"圖片上有你的角色名字。也可以長按圖片儲存。":canCopy?"圖片上有你的角色名字。複製後可以直接貼到聊天室。":"圖片上有你的角色名字。"}</p>`;
  document.body.appendChild(d);d.querySelector("img").src=url;
  const say=t=>d.querySelector(".cs-msg").textContent=t;
  d.querySelector(".cs-x").addEventListener("click",()=>{sClick();d.close()});
  d.addEventListener("click",e=>{if(e.target===d)d.close()});
  d.addEventListener("keydown",e=>e.stopPropagation());
  d.addEventListener("close",()=>{d.remove();setTimeout(()=>URL.revokeObjectURL(url),3e4);if(btn.isConnected)btn.focus({preventScroll:true})});
  d.querySelector(".cs-down").addEventListener("click",()=>{
    const a=document.createElement("a");a.href=url;a.download=file.name;d.appendChild(a);a.click();a.remove();sGood();say("開始下載了。沒看到的話，長按或右鍵按圖片也能儲存。");
  });
  d.querySelector(".cs-share")?.addEventListener("click",async()=>{
    try{
      if(canShare){await navigator.share({files:[file],title:"來上客實驗室"});say("分享出去了。")}
      else{await navigator.clipboard.write([new ClipboardItem({"image/png":blob})]);say("複製好了，到聊天室貼上就可以。")}
      sGood();
    }catch(e){if(e.name!=="AbortError"){sBad();say("這個瀏覽器不給用，改按「下載圖片」吧。")}}
  });
  d.showModal();
}
