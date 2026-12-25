function createSky(canvas) {
  const ctx = canvas.getContext('2d');
  const tau = Math.PI * 2;
  const random = (a,b) => a + Math.random() * (b-a);
  const sprites = ['#ffbb48','#ff7198','#c8e1ff','#e0ff74'].map(color => {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 64;
    const pen = tile.getContext('2d');
    const halo = pen.createRadialGradient(32,32,0,32,32,32);
    halo.addColorStop(0,'#fffde2');
    halo.addColorStop(.08,color);
    halo.addColorStop(.22,color + '6a');
    halo.addColorStop(1,color + '00');
    pen.fillStyle = halo;
    pen.fillRect(0,0,64,64);
    return tile;
  });
  const star = new Path2D('M0 -1 Q.08 -.08 .77 0 Q.08 .08 0 1 Q-.08 .08 -.77 0 Q-.08 -.08 0 -1');
  const heart = new Path2D('M0 5C-13 -3 -4 -9 0 -4C4 -9 13 -3 0 5');
  let width, height, scene, frame, reduced, last, t, frozen, motes = [], stars = [], bursts = [];
  let garden = false;
  const dot = (x,y,r,color) => ctx.drawImage(sprites[color], x-r,y-r,r*2,r*2);

  const nightEnd = createFinalNight(ctx,dot,star,heart);
  const finalScene = [...document.querySelectorAll('section')].indexOf(document.getElementById('finale'));
  const ending = () => scene===finalScene;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 1.65, 2100/Math.max(width,height));
    canvas.width = Math.round(width*ratio);
    canvas.height = Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const count = Math.min(165, Math.round(width*height/7900)+44);
    motes = Array.from({length:count}, () => ({
      x: Math.random(), y: Math.random(), d:Math.random()**2, phase:random(0,tau)
    }));
    stars = motes.slice(0,Math.ceil(count*.72));
    if (ending()) nightEnd.layout(width,height);
    if (reduced || frozen) paint();
  }

  function burst(x,y,kind='heart') {
    if (reduced) return;
    if (bursts.length>90) bursts=bursts.slice(-90);
    const n=18;
    for(let i=0;i<n;i++){
      const a = i*tau/n;
      const speed = kind==='petal' ? random(95,Math.min(330,width*.72)) : random(42,140);
      bursts.push({x,y,birth:t,kind,dx:Math.cos(a)*speed,dy:Math.sin(a)*speed,
        hue:i%2, life:random(1.35,2.35), large:i%4===0});
    }
  }

  function paintBursts() {
    bursts=bursts.filter(p=>t-p.birth<p.life);
    for(const p of bursts){
      const age=t-p.birth;
      const k=age/p.life;
      const reach=1-(1-k)**3;
      const x=p.x+reach*p.dx, y=p.y+reach*p.dy-age*48;
      ctx.globalAlpha=Math.min(1,(1-k)*1.55);
      if(p.kind==='petal'){
        ctx.save();
        ctx.translate(x+18*Math.sin(6*age+p.dx),y+112*age*age-95*age);
        ctx.rotate(age*3+p.dy);
        ctx.scale(1,.62+.37*Math.sin(age*6));
        ctx.fillStyle=p.hue?'#ff8fab':'#ffd6e0';
        ctx.beginPath();
        ctx.moveTo(0,11);
        ctx.bezierCurveTo(-16,-5,-5,-16,0,-9);
        ctx.bezierCurveTo(8,-17,13,-1,0,11);
        ctx.fill();
        ctx.restore();
        continue;
      }
      if (p.large){
        ctx.fillStyle='#ff90ab';
        ctx.save();ctx.translate(x,y);ctx.fill(heart);ctx.restore();
      }
      dot(x,y,10,p.hue);
    }
  }

  function night() {
    const fade=ending() && !reduced ? Math.min(1,t/1.8) : 1;
    stars.forEach(({x,y,phase,d},i)=>{
      const px=x*width, py=y*height*(scene===0?.72:1);
      ctx.globalAlpha=fade*(.48+.32*Math.sin(phase+t*1.8));
      ctx.fillStyle='#ffedd1';
      if(i%6===0){
        dot(px,py,12+d*13,0);
        ctx.save();ctx.translate(px,py);ctx.scale(3+d*4,4+d*6);ctx.fill(star);ctx.restore();
      }else ctx.fillRect(px,py,1.45,1.45);
    });
    if(scene===0 || ending()) {
      // Tiny animated pools of light over the painted bulbs.
      const lights = width>=height ? [[.099,.205],[.082,.322],[.13,.52],[.061,.68],[.145,.092],[.032,.078],[.858,.1],[.918,.13],[.975,.13],[.89,.665]]
        : [[.135,.74],[.135,.044],[.24,.047],[.42,.023],[.7,.045],[.85,.042],[.83,.84]];
      lights.forEach(([x,y],i)=>{
        ctx.globalAlpha=fade*(.42+.32*Math.sin(2*t+2.5*i));
        dot(x*width,y*height,i===0?48:19,0);
      });
    }
    const s=ending() ? (t+2)%9 : (t+4.9)%6;
    if((scene===2||ending()) && s<1.45 && !reduced){
      const x=width*(.94-.43*s), y=height*(.02+(ending()?.075:.16)*s);
      const tail=ctx.createLinearGradient(x,y,x+95,y-44);
      tail.addColorStop(0,'#ffe587');tail.addColorStop(1,'#ffe58700');
      ctx.globalAlpha=Math.sin(s*Math.PI/1.45);
      ctx.strokeStyle=tail;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+95,y-44);ctx.stroke();
      dot(x,y,17,0);
    }
  }

  function drift(){
    motes.forEach(({x,y,d,phase},i)=>{
      const px=x*width+Math.sin(phase+t*.65)*(8+10*d);
      const speed=14+d*64;
      const fall=(y*(height+24)+t*speed)%(height+24)-12;
      ctx.globalAlpha=.28+d*.55;
      if([0,2].includes(scene)){
        ctx.fillStyle='#fffaf5';
        ctx.beginPath();ctx.arc(px,fall,.65+d*1.9,0,tau);ctx.fill();
        if(d>.9) dot(px,fall,8,2);
      }else if(scene===5 && i%3===0){
        ctx.save();ctx.translate(px,fall);ctx.rotate(phase+t*.9);ctx.scale(1,Math.cos(phase+t));
        ctx.fillStyle='#ff9ca8';ctx.beginPath();ctx.ellipse(0,0,4,9,.6,0,tau);ctx.fill();ctx.restore();
      }else{
        ctx.globalAlpha=.36+.31*Math.sin(t*1.7+phase);
        const py=height-((height*y+t*speed*.32)%height);
        if(scene===3 && garden && i%2===0) dot(px,py,8+14*d,3);
        else if(i%2) dot(px,py,4+10*d,scene===4?1:0);
        if((scene===1||scene===4) && i%7===0) {
          ctx.save();ctx.translate(px,py);ctx.fillStyle='#ff839f';ctx.fill(heart);ctx.restore();
        }
      }
    });
  }

  function paint(elapsed=0){
    ctx.clearRect(0,0,width,height);
    night();
    if(ending()) nightEnd.render(t,elapsed,reduced);
    else {drift();paintBursts()}
  }

  function tick(now){
    const elapsed=last ? now-last : 0;
    t+=elapsed/1000;
    last=now;
    paint(elapsed);
    frame=requestAnimationFrame(tick);
  }

  function start(index,still,grown,paused){
    cancelAnimationFrame(frame);
    const changed=scene!==index;
    if(changed){t=0;scene=index;bursts=[]}
    frozen=paused || document.hidden;
    reduced=still;garden=grown;last=0;
    if(changed) resize();
    else if(!frozen) paint();
    if(!reduced && !frozen) frame=requestAnimationFrame(tick);
  }
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  observer.observe(document.getElementById('constellation'));
  document.fonts.ready.then(()=>{if(ending()) resize()});
  return {start,burst};
}
