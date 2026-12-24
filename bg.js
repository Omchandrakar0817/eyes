// Romantic background layer. Reads app.js globals: audio, an, bins, start, base, pan, z, still, WORDS.
(()=>{
const c=document.getElementById("bg"),g=c.getContext("2d"),R=Math.random,TAU=Math.PI*2;
let w,h,ps=[],msg=null,ripples=[],m={x:0,y:0,on:false},beat=0,last=0;
function size(){const d=Math.min(devicePixelRatio||1,2);w=innerWidth;h=innerHeight;c.width=w*d;c.height=h*d;g.setTransform(d,0,0,d,0,0);
  ps=Array.from({length:Math.min(45,w*h/22000|0)},()=>({x:R()*w,y:R()*h,ox:0,oy:0,d:.3+R()*.7,r:.6+R()*1.2}))}
function glow(x,y,r,rgb,a){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${rgb},${a})`);q.addColorStop(1,`rgba(${rgb},0)`);
  g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
function draw(now){
  const dt=Math.min(50,now-last)/16.7;last=now;
  let level=0;
  if(!audio.paused){if(an){for(let i=0;i<12;i++)level+=bins[i];level/=3060}else level=.3}
  beat+=(level-beat)*.08;
  g.fillStyle="#0c070d";g.fillRect(0,0,w,h);
  const cx=start?base.x+pan.x+W*base.s*z/2:w/2,cy=start?base.y+pan.y+H*base.s*z*.42:h*.45;
  glow(cx,cy,Math.min(w,h)*(.75+beat*.1),"150,45,90",.22+beat*.2);
  if(m.on&&!still)glow(m.x,m.y,110,"255,150,190",.07);
  for(const p of ps){
    if(!still){p.y-=.15*p.d*dt;if(p.y<0){p.y=h;p.x=R()*w}
      const dx=p.x+p.ox-m.x,dy=p.y+p.oy-m.y,d=Math.hypot(dx,dy)||1;
      if(m.on&&d<120){const f=(1-d/120)*2*dt;p.ox+=dx/d*f;p.oy+=dy/d*f}
      p.ox*=.95;p.oy*=.95}
    g.fillStyle=`rgba(255,220,232,${.15+p.d*.3+beat*.2})`;g.beginPath();g.arc(p.x+p.ox,p.y+p.oy,p.r,0,TAU);g.fill()}
  // one quiet "I love you" at a time, in the side margin
  if(!msg||now-msg.born>7000){const left=!msg||!msg.left;
    msg={t:WORDS[R()*WORDS.length|0],left,born:now,y:h*(.25+R()*.5)}}
  const q=(now-msg.born)/7000,margin=start?(w-W*base.s)/2:w*.25;
  if(margin>110){g.font=`italic 20px "Cormorant Garamond",serif`;g.textAlign="center";
    g.fillStyle=`rgba(255,215,230,${.55*Math.max(0,Math.sin(q*Math.PI))})`;
    g.fillText(msg.t,msg.left?margin/2:w-margin/2,msg.y,margin-24)}
  ripples=ripples.filter(r=>now-r.t<900);
  for(const r of ripples){const k=(now-r.t)/900;g.strokeStyle=`rgba(255,190,215,${(1-k)*.35})`;g.lineWidth=1;
    g.beginPath();g.arc(r.x,r.y,k*220,0,TAU);g.stroke()}
  requestAnimationFrame(draw);
}
const point=e=>{m={x:e.clientX,y:e.clientY,on:true}};
addEventListener("pointermove",point);
addEventListener("pointerdown",e=>{point(e);if(!still&&!e.target.closest("button"))ripples.push({x:e.clientX,y:e.clientY,t:performance.now()})});
const off=e=>{if(e.pointerType!=="mouse")m.on=false};
addEventListener("pointerup",off);addEventListener("pointercancel",off);
document.documentElement.addEventListener("pointerleave",()=>m.on=false);
addEventListener("resize",()=>{size()});
size();requestAnimationFrame(draw);
})();
