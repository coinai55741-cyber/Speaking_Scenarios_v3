/* 客語即時辨識：流程照 demo_v2（取票 → WebSocket → 逐字比對），後端仍是 demo_v2 的 API。
   先開始收音、邊等連線邊把聲音存著，所以不用等連上才開口 */
const HakkaASR=(()=>{
  const TICKET="https://speaking-scenarios-v2.vercel.app/api/realtime-ticket";
  const CJK=/[\u3400-\u9fff\uf900-\ufaff\u{20000}-\u{2fa1f}]/u;
  function down(f32,rate){ /* 轉成 16k 單聲道 */
    const k=rate/16000,n=Math.floor(f32.length/k),out=new Int16Array(n);
    for(let i=0;i<n;i++){
      const p=i*k,a=p|0,b=Math.min(f32.length-1,a+1),t=p-a,v=Math.max(-1,Math.min(1,f32[a]*(1-t)+f32[b]*t));
      out[i]=v<0?v*0x8000:v*0x7fff;
    }
    return out;
  }
  /* onEnd(文字) 或 onEnd(null) 表示服務連不上；只會呼叫一次 */
  function listen(stream,onEnd,onPart){
    const C=window.AudioContext||window.webkitAudioContext,ac=new C(),src=ac.createMediaStreamSource(stream),node=ac.createScriptProcessor(4096,1,1);
    let ws=null,ready=false,stopped=false,ended=false,buf=[],segs={},timer=0;
    const ctrl=new AbortController();
    const send=d=>{try{ws.send(d)}catch(e){}};
    function closeAudio(){node.onaudioprocess=null;try{src.disconnect();node.disconnect()}catch(e){}if(ac.state!=="closed")ac.close().catch(()=>{})}
    function end(text){if(ended)return;ended=true;clearTimeout(timer);ctrl.abort();closeAudio();try{ws&&ws.close()}catch(e){}onEnd(text)}
    const joined=()=>Object.keys(segs).sort((a,b)=>a-b).map(k=>segs[k]).join("");
    node.onaudioprocess=e=>{
      const pcm=down(e.inputBuffer.getChannelData(0),ac.sampleRate).buffer;
      if(ready)send(pcm);else if(buf.length<240)buf.push(pcm);
    };
    src.connect(node);node.connect(ac.destination);
    (async()=>{
      const t=setTimeout(()=>ctrl.abort(),12000);
      try{
        const r=await fetch(TICKET,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({language:"hak"}),signal:ctrl.signal});
        const d=r.ok?await r.json():null;
        if(!d?.url||!d?.ticket)throw new Error("取票失敗 "+r.status);
        if(ended)return;
        ws=new WebSocket(d.url+"?ticket="+encodeURIComponent(d.ticket)+"&type=raw&rate=16000&channel=1&charactersToNumbers=0&noSpeechTimeout=20");
        ws.binaryType="arraybuffer";
        ws.onmessage=ev=>{
          let x;try{x=JSON.parse(ev.data)}catch(e){return}
          if(x.code===180){ready=true;buf.forEach(send);buf=[];if(stopped)send("EOS");return}
          if(x.code===200&&x.result){x.result.forEach(s=>{if(s.final)segs[s.segment]=s.transcript});onPart?.(joined()+x.result.filter(s=>!s.final).map(s=>s.transcript||"").join(""))}
          if(x.code>=400){console.warn("[客語辨識]",x.code,x.message);end(null)}
          else if(x.code===204||x.end===1)end(joined());
        };
        ws.onerror=()=>end(null);
        ws.onclose=()=>end(ready?joined():null);
      }catch(err){if(!ended){console.warn("[客語辨識]",err);end(null)}}
      finally{clearTimeout(t)}
    })();
    return {
      stop(){if(stopped||ended)return;stopped=true;closeAudio();if(ready)send("EOS");timer=setTimeout(()=>end(ready?joined():null),14000)},
      abort(){ended=true;clearTimeout(timer);ctrl.abort();closeAudio();try{ws&&ws.close()}catch(e){}}
    };
  }
  /* 和正確答案逐字對齊，回傳每個字有沒有唸對 */
  function align(want,got){
    const A=want,B=[...String(got||"")].filter(c=>CJK.test(c)),n=A.length,m=B.length;
    const D=Array.from({length:n+1},(_,x)=>Array.from({length:m+1},(_,y)=>x?y?0:x:y)),P=D.map((r,x)=>r.map((_,y)=>x?y?"":"d":y?"i":""));
    for(let x=1;x<=n;x++)for(let y=1;y<=m;y++){
      const same=A[x-1]===B[y-1],s=D[x-1][y-1]+(same?0:1),d=D[x-1][y]+1,i=D[x][y-1]+1;
      if(s<=d&&s<=i){D[x][y]=s;P[x][y]=same?"m":"s"}else if(d<=i){D[x][y]=d;P[x][y]="d"}else{D[x][y]=i;P[x][y]="i"}
    }
    const hit=new Array(n).fill(false);
    for(let x=n,y=m;x||y;){const p=P[x][y];if(p==="m")hit[x-1]=true;if(p!=="i")x--;if(p!=="d")y--}
    return {hit,got:B.join(""),n,ok:hit.filter(Boolean).length};
  }
  return {listen,align,CJK};
})();
