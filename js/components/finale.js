'use strict';

// Called by the existing sky renderer. This scene never starts its own frame loop.
function createFinalNight(ctx, dot, star, tinyHeart) {
  const stage = document.getElementById('constellation');
  const tau = Math.PI * 2;
  const random = Math.random;
  const smooth = v => {
    v = Math.max(0, Math.min(1,v));
    return v*v*(3-2*v);
  };
  const progress = (t,start,duration) => smooth((t-start)/duration);
  const lowPower = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 3;
  let quality = lowPower ? .72 : 1, duration=0, samples=0;
  let width, height, cx, cy, radius, density;

  // Resample the right half by distance so particles don't clump at the cusps.
  const curve = [];
  let length = 0;
  for(let i=0; i<=600; i++){
    const a = Math.PI*i/600;
    const x = Math.sin(a)**3;
    const y = -(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/17.4;
    if(i) length+=Math.hypot(x-curve[i-1].x,y-curve[i-1].y);
    curve.push({x,y,length});
  }
  let index=1;
  const arc = Array.from({length:513},(_,i)=>{
    const distance=i*length/512;
    while(index<600 && curve[index].length<distance) index++;
    const a=curve[index-1], b=curve[index];
    const f=(distance-a.length)/(b.length-a.length);
    return {x:a.x+(b.x-a.x)*f, y:a.y+(b.y-a.y)*f};
  });
  // A low-discrepancy sequence keeps every density setting evenly distributed.
  const pairs=Array.from({length:480},(_,i)=>{
    const point=arc[Math.round((i*.61803398875%1)*512)];
    const spread=i%4===0 ? .14 : .027;
    return {
      x:point.x+(random()-.5)*spread, y:point.y+(random()-.5)*spread,
      offset:random()*.9, drift:random()*tau, size:random(),
      startX:random(),startY:random(), hue:i%5<2?1:0
    };
  });
  const flakes=Array.from({length:194},(_,i)=>({
    x:random(),y:random(),phase:random()*tau,speed:random()*.6+.7,
    depth:i%13===0 ? 2 : i%3===0 ? 1 : 0
  }));
  const soft=document.createElement('canvas');
  soft.width=soft.height=48;
  const pen=soft.getContext('2d');
  const mist=pen.createRadialGradient(24,24,0,24,24,24);
  mist.addColorStop(0,'#fffbf8ea');
  mist.addColorStop(.36,'#fff3fca8');
  mist.addColorStop(1,'#ffffff00');
  pen.fillStyle=mist;
  pen.fillRect(0,0,48,48);

  function layout(w,h) {
    width=w; height=h;
    // The measured box shares its origin with the lettering. It never scales.
    const box=stage.getBoundingClientRect();
    const canvas=ctx.canvas.getBoundingClientRect();
    cx=box.left-canvas.left+box.width/2;
    cy=box.top-canvas.top+box.height*.42;
    radius=box.width*.45;
    density=Math.min(1,.56+width*height/2100000);
  }

  function sparkle(x,y,size,alpha) {
    ctx.globalAlpha=alpha;
    dot(x,y,size*2.8,0);
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(size,size*1.12);
    ctx.fillStyle='#fffae9';
    ctx.fill(star);
    ctx.restore();
  }

  function winter(t,amount){
    const count=Math.floor(flakes.length*density*quality);
    for(let i=0;i<count;i++){
      const f=flakes[i], d=f.depth;
      const y=(f.y*(height+40)+t*(16+d*21)*f.speed)%(height+40)-20;
      const x=f.x*width+Math.sin(t*.67+f.phase)*(9+7*d)+Math.sin(t*.24)*20;
      const outside=smooth((Math.hypot((x-cx)*.54,y-cy)/radius-.31)/.24);
      if(!outside) continue;
      ctx.globalAlpha=amount*outside*(.37+.25*Math.sin(f.phase+t*.69));
      if(d===2) {
        const r=6+f.speed*3;
        ctx.drawImage(soft,x-r,y-r,r*2,r*2);
      }else{
        ctx.fillStyle=d ? '#fffaf7' : '#c3defa';
        ctx.beginPath();
        ctx.arc(x,y,(d?1.73:.87)*f.speed,0,tau);
        ctx.fill();
      }
    }
    for(let i=0;i<9;i++){
      const x=width*(i%2?.91:.09)+Math.sin(t*.52+i*21)*width*.067;
      const y=height*(1-((i*.39+t*.035)%1));
      ctx.globalAlpha=amount*(.36+.21*Math.sin(i+t));
      ctx.save();ctx.translate(x,y);ctx.rotate(.27*Math.sin(i+t));
      ctx.fillStyle='#ff9eb8';ctx.fill(tinyHeart);ctx.restore();
    }
  }

  function render(t,elapsed,still) {
    if(elapsed>0 && !still){
      duration+=elapsed;
      if(++samples===72){
        const average=duration/samples;
        if(average>24) quality=Math.max(.54,quality-.1);
        if(average<18) quality=Math.min(1,quality+.05);
        samples=duration=0;
      }
    }
    if(still) t=15;
    const entrance=progress(t,0,1.7);
    winter(t,entrance);
    const bright=progress(t,3.25,1.35);
    const beat=bright*(.022*Math.sin(t*2.85)+.009*Math.sin(t*5.7-.55));
    const scale=radius*(1+beat);
    const points=Math.max(205,Math.round(pairs.length*quality*(.75+.25*density)));
    ctx.globalCompositeOperation='lighter';
    for(let i=0;i<points;i++){
      const p=pairs[i];
      const f=progress(t,.8+p.offset,2.65);
      const alpha=progress(t,.34+p.offset,.85);
      if(!alpha) continue;
      const bend=(1-f)*f*radius;
      const dx=scale*p.x*f, dy=scale*p.y*f;
      const hue=p.hue;
      const r=(2.3+p.size*3.8)*(1.45-.5*f+.26*bright);
      const x1=cx+dx+(p.startX*width-cx)*(1-f)+bend*Math.sin(p.drift+t);
      const x2=cx-dx+((1-p.startX)*width-cx)*(1-f)+bend*Math.cos(p.drift+t);
      const y1=cy+dy+(p.startY*height-cy)*(1-f)+bend*Math.cos(p.drift+t);
      const y2=cy+dy+((1-p.startY)*height-cy)*(1-f)-bend*Math.sin(p.drift+t);
      ctx.globalAlpha=alpha*(.48+.18*bright+.23*Math.sin(2.3*t+p.drift));
      dot(x1,y1,r,hue);dot(x2,y2,r,hue);
      if(i%5===0){
        ctx.globalAlpha*=.32;
        dot(x1,y1,3*r,hue);dot(x2,y2,3*r,hue);
      }
    }
    ctx.globalCompositeOperation='source-over';
    for(let i=0;i<5;i++){
      const step=(t*.091+i/5)%1;
      const pt=arc[Math.round(512*(1-Math.abs(step*2-1)))];
      sparkle(cx+(step<.5?1:-1)*pt.x*scale,cy+pt.y*scale,
        Math.min(11,radius*.052)*(1+.24*Math.cos(4*t+i)),bright);
    }
    ctx.globalAlpha=1;
  }
  return {layout,render};
}
