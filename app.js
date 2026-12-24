const WORDS = ["I love you","मुझे तुमसे प्यार है","त्वयि स्निह्यामि","Je t’aime","Te amo","Ich liebe dich","Ti amo","أحبك","愛してる","사랑해","我爱你","Я тебя люблю","Eu te amo","আমি তোমাকে ভালোবাসি","நான் உன்னை காதலிக்கிறேன்","నేను నిన్ను ప్రేమిస్తున్నాను","હું તને પ્રેમ કરું છું","ਮੈਨੂੰ ਤੇਰੇ ਨਾਲ ਪਿਆਰ ਹੈ","ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ","ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു","माझं तुझ्यावर प्रेम आहे","مجھے تم سے محبت ہے","म तिमीलाई माया गर्छु","ମୁଁ ତୁମକୁ ଭଲ ପାଏ","Ik hou van jou","Jag älskar dig","Jeg elsker dig","Jeg elsker deg","Rakastan sinua","Kocham cię","Miluji tě","Ľúbim ťa","Szeretlek","Te iubesc","Обичам те","Я тебе кохаю","Volim te","Σ’ αγαπώ","Seni seviyorum","דוסת דארם","دوستت دارم","אני אוהב אותך","Nakupenda","Ngiyakuthanda","Mahal kita","Aku cinta kamu","Anh yêu em","ฉันรักคุณ","Aloha au iā ʻoe","Es tevi mīlu","Ma armastan sind","Aš tave myliu","Ég elska þig","T’estimo","Maite zaitut"].filter(w=>w!=="דוסת דארם");
const W=2400,H=2640,EYES=[[1050,926],[1548,930]],$=id=>document.getElementById(id),cv=$("c"),x=cv.getContext("2d");
const make=()=>{const c=document.createElement("canvas");c.width=W;c.height=H;return c};
const still=matchMedia("(prefers-reduced-motion: reduce)").matches,audio=new Audio(CONFIG.song);audio.loop=true;
let arts=[],tiles=[],start=0,z=1,pan={x:0,y:0},base={s:1,x:0,y:0},an,bins,noteI=0,noteUntil=0;
const load=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s});
const nearEye=(px,py)=>EYES.some(e=>Math.hypot((px-e[0])/1.7,py-e[1])<100);
const BW={gamma:.8,under:.45};   // gamma: lower = brighter; under: 0 = text only, 1 = plain photo
function mono(img){
  const c=document.createElement("canvas");c.width=img.width;c.height=img.height;
  const g=c.getContext("2d");g.drawImage(img,0,0);
  const d=g.getImageData(0,0,c.width,c.height),p=d.data,h=new Array(256).fill(0);let n=0;
  for(let i=0;i<p.length;i+=4)if(p[i+3]>200){h[Math.round(.299*p[i]+.587*p[i+1]+.114*p[i+2])]++;n++}
  const at=q=>{let s=0,v=0;while(v<255&&(s+=h[v])<n*q)v++;return v};
  const lo=at(.03),hi=at(.99);
  for(let i=0;i<p.length;i+=4){
    const l=.299*p[i]+.587*p[i+1]+.114*p[i+2];
    p[i]=p[i+1]=p[i+2]=255*Math.min(1,Math.max(0,(l-lo)/(hi-lo||1)))**BW.gamma;}
  g.putImageData(d,0,0);return c;
}
// ---- cursor interaction: letters flee the pointer and spring home ----
const CELL=24,COLS=Math.ceil(W/CELL),ROWS=Math.ceil(H/CELL),N=COLS*ROWS,
  OX=new Float32Array(N),OY=new Float32Array(N),VX=new Float32Array(N),VY=new Float32Array(N),live=new Set();
const FEEL={radius:65,push:1.8,spring:.06,damp:.82,wave:18};  // bigger push = wider opening
let hover=null,waves=[],tilt={x:0,y:0};
const toArt=(cx,cy)=>({x:(cx-base.x-pan.x-tilt.x)/(base.s*z),y:(cy-base.y-pan.y-tilt.y)/(base.s*z)});
function around(cx,cy,r,fn){
  for(let j=Math.max(0,(cy-r)/CELL|0);j<Math.min(ROWS,(cy+r)/CELL+1);j++)
  for(let i=Math.max(0,(cx-r)/CELL|0);i<Math.min(COLS,(cx+r)/CELL+1);i++){
    const dx=(i+.5)*CELL-cx,dy=(j+.5)*CELL-cy,d=Math.hypot(dx,dy)||1;if(d<r)fn(j*COLS+i,dx/d,dy/d,d)}
}
function scatter(now,f){
  const k=base.s*z;
  if(hover&&!still){const h=toArt(hover.x,hover.y),r=FEEL.radius/k;
    around(h.x,h.y,r,(n,ux,uy,d)=>{const p=(1-d/r)*FEEL.push;VX[n]+=ux*p;VY[n]+=uy*p;live.add(n)})}
  waves=waves.filter(w=>now-w.t<1100);
  for(const w of waves){const r=(now-w.t)*2.4;
    around(w.x,w.y,r+60,(n,ux,uy,d)=>{if(d>r-60){const p=FEEL.wave*.25*(1-(now-w.t)/1100);VX[n]+=ux*p;VY[n]+=uy*p;live.add(n)}})}
  for(const n of live){
    VX[n]=(VX[n]-OX[n]*FEEL.spring)*FEEL.damp;VY[n]=(VY[n]-OY[n]*FEEL.spring)*FEEL.damp;OX[n]+=VX[n];OY[n]+=VY[n];
    if(Math.abs(OX[n])+Math.abs(OY[n])+Math.abs(VX[n])+Math.abs(VY[n])<.4){OX[n]=OY[n]=VX[n]=VY[n]=0;live.delete(n)}}
  for(const n of live)x.clearRect(n%COLS*CELL,(n/COLS|0)*CELL,CELL,CELL);
  for(const n of live){const a=n%COLS*CELL,b=(n/COLS|0)*CELL,
      eye=f&&EYES.some(e=>Math.abs(a-e[0])<160&&Math.abs(b-e[1])<80);
    x.drawImage(arts[eye?f:0],a,b,CELL,CELL,a+OX[n],b+OY[n],CELL,CELL)}
}
// transparent outside the person: flood-fill the black backdrop from the top and sides, fade the bottom edge
function silhouette(img){
  const w=img.width,h=img.height,c=document.createElement("canvas");c.width=w;c.height=h;
  const g=c.getContext("2d");g.drawImage(img,0,0);const d=g.getImageData(0,0,w,h),p=d.data,out=new Uint8Array(w*h),q=[];
  const visit=n=>{if(!out[n]&&p[n*4]+p[n*4+1]+p[n*4+2]<36){out[n]=1;q.push(n)}};
  for(let i=0;i<w;i++)visit(i);for(let j=0;j<h;j++){visit(j*w);visit(j*w+w-1)}
  while(q.length){const n=q.pop(),i=n%w;if(i)visit(n-1);if(i<w-1)visit(n+1);if(n>=w)visit(n-w);if(n<w*(h-1))visit(n+w)}
  for(let n=0;n<w*h;n++){p[n*4]=p[n*4+1]=p[n*4+2]=0;p[n*4+3]=out[n]?0:255*Math.min(1,(h-(n/w|0))/(h*.14))}
  g.putImageData(d,0,0);return c;
}
async function build(){
  const imgs=await Promise.all(PHOTOS.map(load));await document.fonts.ready;
  const mask=make(),m=mask.getContext("2d");m.textBaseline="middle";m.fillStyle="#fff";
  const text=WORDS.join(" · ")+" · ";
  const layer=(size,alpha,off,eye)=>{m.font=`700 ${size}px Arial,sans-serif`;m.globalAlpha=alpha;let n=off*97;
    for(let y=off;y<H;y+=size){let px=-off*7;while(px<W){const t=WORDS[n++*7%WORDS.length]+" ",w=m.measureText(t).width;
      if(!eye){m.fillText(t,px,y)}else if(EYES.some(e=>Math.abs(y-e[1])<90&&px<e[0]+190&&px+w>e[0]-190))m.fillText(t,px,y);px+=w}}};
  layer(20,1,10);layer(20,.75,17);layer(11,.45,4,true);
  const cut=silhouette(imgs[0]);
  arts=imgs.map(i=>{const c=make(),a=c.getContext("2d");a.drawImage(mask,0,0);a.globalCompositeOperation="source-in";
    const g=mono(i);a.drawImage(g,0,0,W,H);
    a.filter="none";a.globalCompositeOperation="destination-over";a.globalAlpha=BW.under;a.drawImage(g,0,0,W,H);
    a.globalAlpha=1;a.globalCompositeOperation="destination-in";a.drawImage(cut,0,0,W,H);
    a.globalCompositeOperation="destination-over";a.drawImage(cut,0,0,W,H);return c});
  for(let y=0;y<H;y+=34)for(let px=0;px<W;px+=60)tiles.push([px,y,Math.random()*W*1.6-W*.3,Math.random()*H*1.6-H*.3,Math.random()]);
  requestAnimationFrame(frame);
}
function frame(now){
  const t=start?(now-start)/1000+(still?30:0):0,dpr=Math.min(devicePixelRatio||1,2),vw=innerWidth,vh=innerHeight;
  if(cv.width!==Math.round(vw*dpr)||cv.height!==Math.round(vh*dpr)){cv.width=vw*dpr;cv.height=vh*dpr}
  x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,vw,vh);
  let beat=0;if(an&&!audio.paused){an.getByteFrequencyData(bins);beat=bins.slice(0,12).reduce((a,b)=>a+b)/3060}
  if(start){
    const s=Math.min(vw/W,(vh-110)/H);base={s,x:(vw-W*s)/2,y:vh-50-H*s};
    const lean=hover&&!still?{x:(hover.x/vw-.5)*22,y:(hover.y/vh-.5)*14}:{x:0,y:0};
    tilt.x+=(lean.x-tilt.x)*.06;tilt.y+=(lean.y-tilt.y)*.06;
    x.save();x.translate(base.x+pan.x+tilt.x,base.y+pan.y+tilt.y);x.scale(s*z,s*z);
    const form=Math.min(1,Math.max(0,(t-4)/14));
    if(form<1){for(const [px,py,fx,fy,d] of tiles){const q=Math.min(1,Math.max(0,(form-d*.6)/.4));if(!q)continue;const k=1-(1-q)**3;
      x.globalAlpha=q;x.drawImage(arts[0],px,py,60,34,fx+(px-fx)*k,fy+(py-fy)*k,60,34)}}
    else{x.drawImage(arts[0],0,0);
      const c=(t+Math.sin(Math.floor(t/4))*.6)%4,f=c<.07?1:c<.19?2:c<.28?1:0;
      if(f)for(const e of EYES){const a=e[0]-160,b=e[1]-80;x.clearRect(a,b,320,160);x.drawImage(arts[f],a,b,320,160,a,b,320,160)}
      scatter(now,f)}
    x.restore();
    if(hover&&form===1){const g=x.createRadialGradient(hover.x,hover.y,0,hover.x,hover.y,FEEL.radius*1.6);
      g.addColorStop(0,"rgba(255,255,255,.16)");g.addColorStop(1,"rgba(255,255,255,0)");
      x.globalCompositeOperation="lighter";x.fillStyle=g;x.fillRect(0,0,vw,vh);x.globalCompositeOperation="source-over"}
    const msg=now<noteUntil?CONFIG.notes[noteI]:t<6?"I tried to say it in one language.":t<13?"One was never enough.":t<19?"So I borrowed all of these.":t<26?"And there are your eyes.":t<33?"Still my favourite thing to get lost in.":(CONFIG.name?CONFIG.name+", ":"")+CONFIG.letter;
    if($("line").textContent!==msg)$("line").textContent=msg;
  }
  requestAnimationFrame(frame);
}
$("open").onclick=()=>{if(!arts.length)return;start=performance.now();$("open").hidden=true;$("bar").hidden=false;
  if(location.protocol.startsWith("http")){const ac=new AudioContext();an=ac.createAnalyser();an.fftSize=256;bins=new Uint8Array(128);
    ac.createMediaElementSource(audio).connect(an);an.connect(ac.destination);ac.resume()}
  audio.play().catch(()=>$("play").textContent="Play")};
audio.onplay=()=>$("play").textContent="Pause";audio.onpause=()=>$("play").textContent="Play";
audio.onerror=()=>$("play").textContent="Song missing";
$("play").onclick=()=>audio.paused?audio.play():audio.pause();
$("mute").onclick=()=>$("mute").textContent=(audio.muted=!audio.muted)?"Unmute":"Mute";
const reset=()=>{z=1;pan={x:0,y:0}};
$("reset").onclick=reset;cv.ondblclick=reset;
$("replay").onclick=()=>{reset();start=performance.now()};
function zoom(f,cx,cy){const n=Math.min(7,Math.max(1,z*f)),r=n/z,ox=cx-base.x,oy=cy-base.y;
  pan={x:ox-(ox-pan.x)*r,y:oy-(oy-pan.y)*r};z=n;if(z===1)reset()}
cv.addEventListener("wheel",e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)},{passive:false});
const pts=new Map();let moved=0;
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);if(!pts.size)moved=0;hover={x:e.clientX,y:e.clientY};pts.set(e.pointerId,e)};
cv.onpointerleave=()=>hover=null;
cv.onpointermove=e=>{hover={x:e.clientX,y:e.clientY};const p=pts.get(e.pointerId);if(!p)return;const o=[...pts.values()].find(q=>q.pointerId!==e.pointerId);
  moved+=Math.hypot(e.clientX-p.clientX,e.clientY-p.clientY);
  if(o){const d=a=>Math.hypot(a.clientX-o.clientX,a.clientY-o.clientY);zoom(d(e)/(d(p)||1),(e.clientX+o.clientX)/2,(e.clientY+o.clientY)/2)}
  else if(z>1){pan.x+=e.clientX-p.clientX;pan.y+=e.clientY-p.clientY}
  pts.set(e.pointerId,e)};
cv.onpointerup=cv.onpointercancel=e=>{pts.delete(e.pointerId);if(e.pointerType!=="mouse")hover=null;
  if(start&&moved<6&&e.type==="pointerup")waves.push({...toArt(e.clientX,e.clientY),t:performance.now()});if(start&&moved<6&&e.type==="pointerup"){noteI=(noteI+1)%CONFIG.notes.length;noteUntil=performance.now()+3500}};
build().catch(()=>$("line").textContent="The portrait did not load. Check that photo.js was uploaded.");
