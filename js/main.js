'use strict';
const $ = selector => document.querySelector(selector);
const story = $('#story');
const scenes = [...document.querySelectorAll('section')];
paintStickers();
const sky = createSky($('#magic'));
const preference = matchMedia('(prefers-reduced-motion: reduce)');
let still = preference.matches;
const finale = scenes.indexOf($('#finale'));
let page = 0, moving = false, busy = false, paused = false, pan = 0;
const explored = new Set();
function updateGifts(){
  const ready=explored.has('letter') && explored.has('flowers');
  $('#gifts [data-finale]').hidden=!ready;
  $('#flower-gift [data-finale]').hidden=!ready || !$('#offer').classList.contains('offered');
  $('#letter [data-finale]').hidden=!ready || $('article').hidden;
  $('#letter [data-open]').hidden=ready || $('article').hidden;
}
document.querySelectorAll('[data-finale]').forEach(button=>button.onclick=()=>show(finale));
let content;
const delay = ms => new Promise(resolve => setTimeout(resolve, still ? 0 : ms));

function motion(){
  document.body.classList.toggle('still', still);
  document.body.classList.toggle('suspended', document.hidden || paused);
  $('#motion').setAttribute('aria-label', still || paused ? 'Play animations' : 'Pause animations');
  sky.start(page,still,$('#flowers').classList.contains('grown') || !$('#flower-gift').hidden, paused);
}
$('#motion').onclick = () => {
  if(page===finale && !still) paused=!paused;
  else still=!still;
  motion();
};
preference.addEventListener('change', e => {paused=false;still=e.matches;motion()});
document.addEventListener('visibilitychange', motion);
motion();

function scatter(node){
  const rect=node.getBoundingClientRect();
  sky.burst(rect.x+rect.width/2,rect.y+rect.height/2-story.getBoundingClientRect().top);
}

const trail=[];
let fromBouquet=false;
function flowerView(offer){
  $('#flower-gift').hidden=!offer;
  $('#night-garden').hidden=offer;
  $('#flowers').setAttribute('aria-labelledby',offer?'flower-title':'garden-title');
}
function react(node,petals=false){
  if(still){
    node.classList.toggle('delighted');
  }else{
    node.classList.remove('delighted');
    // Restart only this sticker's short reaction, even on repeated taps.
    void node.offsetWidth;
    node.classList.add('delighted');
    const rect=node.getBoundingClientRect();
    const y=rect.top-story.getBoundingClientRect().top;
    sky.burst(rect.left+rect.width*.55,y+rect.height*.36);
    if(petals) sky.burst(rect.left+rect.width/2,y+rect.height*.6,'petal');
  }
}
document.querySelectorAll('.friend,#peek').forEach(b=>b.onclick=()=>react(b));
document.querySelectorAll('[data-gifts]').forEach(b=>b.onclick=()=>show(1));
async function show(index, back=false){
  if(moving || busy || !scenes[index]) return;
  const bouquet=index===3 && (page===1 || page===5);
  const ending=index===finale;
  paused=false;
  document.body.classList.remove('suspended');
  story.classList.toggle('closing',ending);
  if(index===0) clearTimeout(revealTimer);
  if(index===1) trail.splice(0,trail.length,0);
  else if(back) trail.pop();
  else trail.push(page);
  moving=true;
  story.classList.add('moving');
  await delay(ending ? 1100 : 480);
  scenes[page].querySelectorAll('.delighted').forEach(node=>node.classList.remove('delighted'));
  scenes[page].hidden=true;
  scenes[page].classList.remove('arrive');
  if(index===3 && !back){
    fromBouquet=false;
    flowerView(bouquet);
  }
  page=index;
  story.dataset.scene=page;
  const scene=scenes[page];
  scene.hidden=false;
  scene.classList.add('arrive');
  $('#back').hidden=$('#steps').hidden=page===0 || ending;
  updateGifts();
  $('#steps').innerHTML=scenes.map((_,i)=>`<span class="${page===i?'here':''}"></span>`).join('');
  $('#steps').setAttribute('aria-label',`Scene ${page+1} of ${scenes.length}`);
  if(page===1){
    const image = new Image();
    image.src='assets/images/village.webp';
  }
  if(page===2) camera();
  if(page===0) {
    content=null;
    $('#words').textContent='';
    resetStory();
  }
  window.scrollTo(0,0);
  scene.tabIndex=-1;
  scene.focus({preventScroll:true});
  motion();
  await delay(ending ? 1250 : 530);
  story.classList.remove('moving','closing');
  moving=false;
}
$('#back').onclick=()=>{
  if(busy || moving) return;
  if(page===3 && fromBouquet){
    fromBouquet=false;
    flowerView(true);
    motion();
    $('#offer').focus({preventScroll:true});
    return;
  }
  show(trail.at(-1),true);
};
document.querySelectorAll('[data-open]').forEach(button=>{
  button.onclick=async()=>{
    if(busy || moving) return;
    busy=true;
    react(button,button.dataset.open==='flowers');
    await delay(560);
    busy=false;
    if(button.dataset.open==='letter'){
      $('#envelope').classList.remove('opening');
      $('#sealed').hidden=false;
      $('article').hidden=true;
    }else{
      $('#offer').classList.remove('offered');
      $('#flower-note').textContent='Tap the bouquet';
    }
    show(scenes.indexOf(document.getElementById(button.dataset.open)));
  };
});
document.querySelectorAll('.next').forEach(b=>b.onclick=()=>show(page+1));
function resetStory(){
  explored.clear();
  resetHearts();
  $('#gift').classList.remove('opened');
  $('#gift').setAttribute('aria-labelledby','christmas');
  $('#gifts').hidden=$('#wishes').hidden=$('#skip-reveal').hidden=true;
  $('#gift-intro').hidden=$('#unwrap').hidden=$('#box').disabled=false;
  $('#flowers').classList.remove('grown');
  $('#offer').classList.remove('offered');
  $('#flower-note').textContent='Tap the bouquet';
  $('#planters').hidden=false;
  $('#night-garden .next').hidden=$('#night-garden .phrase').hidden=true;
  $('#envelope').classList.remove('opening');
  $('#sealed').hidden=false;
  $('article').hidden=true;
  document.querySelectorAll('.delighted').forEach(b=>b.classList.remove('delighted'));
  flowerView(false);
  pan=0;
}
$('#again').onclick=()=>{
  if(moving || busy) return;
  resetStory();
  show(1);
};

const begin=$('#begin');
const storyStatus=$('#story-status');
begin.onclick=async()=>{
  if(busy || moving) return;
  busy=begin.disabled=true;
  storyStatus.textContent=storyAPI.preview ? '' : 'Opening your story…';
  try{
    content=await storyAPI.loadStory();
    $('#words').textContent=content.letter;
    storyStatus.textContent='';
    scatter($('.keepsake'));
  }catch{
    storyStatus.textContent='Couldn’t open your story. Please try again.';
    return;
  }finally{
    busy=begin.disabled=false;
  }
  show(1);
};

let revealTimer;
function chooseGift(){
  clearTimeout(revealTimer);
  $('#gift-intro').hidden=true;
  $('#gifts').hidden=false;
  $('#gift').setAttribute('aria-labelledby','surprise-title');
  $('[data-open]').focus({preventScroll:true});
}
$('#skip-reveal').onclick=chooseGift;
$('#unwrap').onclick=$('#box').onclick=()=>{
  if(busy) return;
  scatter($('#box'));
  $('#gift').classList.add('opened');
  $('#box').disabled=$('#unwrap').hidden=true;
  $('#wishes').hidden=$('#skip-reveal').hidden=false;
  $('#skip-reveal').focus({preventScroll:true});
  revealTimer=setTimeout(chooseGift,still?1300:3400);
};

// Camera positions cover the chapel, the tree and the bridge.
const village=$('#village');
function camera(){
  const max=(village.offsetWidth-$('#world').offsetWidth)/2;
  village.style.setProperty('--offset',-pan*max+'px');
  $('.banks').style.setProperty('--foreground',-pan*innerWidth*.13+'px');
  $('#west').disabled=pan===-1;
  $('#east').disabled=pan===1;
}
function look(direction){
  pan=Math.max(-1,Math.min(1,pan+direction));
  camera();
}
$('#west').onclick=()=>look(-1);
$('#east').onclick=()=>look(1);
let fromX;
$('#world').onpointerdown=e=>{fromX=e.clientX};
$('#world').onpointerup=e=>{
  if(!e.target.closest('button') && Math.abs(fromX-e.clientX)>34) look(Math.sign(fromX-e.clientX));
};
window.addEventListener('resize',()=>{if(page===2) camera()});
document.addEventListener('keydown', e=>{
  if(page===2 && ['ArrowLeft','ArrowRight'].includes(e.key)) look(e.key==='ArrowRight'?1:-1);
});
function addLight(parent,tag,x,y,delay){
  const node=document.createElement(tag);
  node.style.cssText=`left:${x}%;top:${y}%;animation-delay:-${delay}s`;
  parent.append(node);
}
[[50,28.5],[48,45],[52,46],[46,62],[54,64],[49,74],[57,74],[18,75],[61,57],[85,56],[39,58],[14,61],[67,57],[79,48],[98,56],[24,34]].forEach(([x,y],i)=>addLight(village,'i',x,y,i*.59));
for(const [x,y] of [[4.5,41],[35,37],[78,33],[91.4,31],[25,54],[59.6,34]]){
  for(let i=0;i<4;i++) addLight($('#smoke'),'b',x,y,i);
}

drawGarden($('#blooms'));
$('#visit-garden').onclick=()=>{
  fromBouquet=true;
  flowerView(false);
  motion();
  const action=$('#planters').hidden ? $('#night-garden .next') : $('#grow');
  action.focus({preventScroll:true});
};
$('#offer').onclick=()=>{
  react($('#offer'),true);
  $('#offer').classList.add('offered');
  explored.add('flowers');
  updateGifts();
  $('#flower-note').textContent="But you're still the most beautiful one, NISA.";
};
$('#grow').onclick=()=>{
  $('#planters').hidden=true;
  $('#flowers').classList.add('grown');
  explored.add('flowers');
  updateGifts();
  $('#night-garden .next').hidden=$('#night-garden .phrase').hidden=false;
  motion();
};

function resetHearts(){
  $('#hearts').replaceChildren();
  $('#reason').textContent='Tap a heart to read a reason.';
  for(let i=0;i<6;i++){
    const btn=document.createElement('button');
    btn.innerHTML=`<span><svg aria-hidden="true"><use href="#heart"/></svg>${i+1}</span>`;
    btn.style.animationDelay=-i*.68+'s';
    btn.setAttribute('aria-label','Reason '+(i+1));
    btn.setAttribute('aria-pressed','false');
    btn.onclick=()=>{
      scatter(btn);
      $('#hearts [aria-pressed=true]')?.setAttribute('aria-pressed','false');
      btn.setAttribute('aria-pressed','true');
      btn.classList.add('visited');
      const reason=$('#reason');
      reason.textContent=content.reasons[i];
      if(!still) reason.animate([{opacity:0,transform:'translateY(15px) scale(.9)'},{opacity:1,transform:'none'}],{duration:610,easing:'ease-out'});
    };
    $('#hearts').append(btn);
  }
}
resetHearts();

$('#envelope').onclick=$('#read').onclick=async()=>{
  if(busy) return;
  busy=true;
  react($('#peek'));
  scatter($('#envelope'));
  $('#envelope').classList.add('opening');
  await delay(1640);
  $('#sealed').hidden=true;
  window.scrollTo(0,0);
  $('article').hidden=false;
  explored.add('letter');
  updateGifts();
  $('article').focus({preventScroll:true});
  busy=false;
};
