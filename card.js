'use strict';

const $ = selector=>document.querySelector(selector);
const cover=$('#cover'), openCard=$('#open'), wonder=$('#wonder'), merry=$('#merry'), story=$('#story');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const random = (min, max) => min + Math.random() * (max - min);
const delay = ms => new Promise(r => setTimeout(r, reduced.matches ? 0 : ms));
const svgNS = 'http://www.w3.org/2000/svg';
function icon(name, width) {
  const el = document.createElementNS(svgNS, 'svg');
  const use = document.createElementNS(svgNS, 'use');
  use.setAttribute('href', '#' + name);
  el.setAttribute('aria-hidden', 'true');
  el.setAttribute('width', width);
  el.setAttribute('height', width);
  el.append(use);
  return el;
}

function sparkleField() {
  const sky = $('#sky');
  const positions = [[22,23],[73,14],[65,36],[32,51],[70,56],[21,62],[80,38],[37,8],[14,39],[62,70],[88,26],[29,32]];
  positions.forEach(([x,y],i)=>{
    const el = icon('star', i%4 === 0 ? 19 : random(6,14));
    el.style.cssText = 'left:'+x+'%;top:'+y+'%;--speed:'+random(1.4,3.3)+'s;--delay:-'+random(0,4)+'s';
    sky.append(el);
  });
}
function burst(node, hearts=false) {
  if (reduced.matches) return;
  const box = node.getBoundingClientRect();
  const centerX = box.x + box.width / 2, centerY = box.y + box.height / 2;
  for(let i=0;i<36;i++){
    const angle = Math.PI * 2 * (i + Math.random()) / 36;
    const d = Math.min(innerWidth,620) * random(.2,.7);
    const isHeart = hearts && i%2 === 0;
    const el = icon(isHeart?'heart':'star', random(10,isHeart?36:25));
    el.style.left = centerX + 'px';
    el.style.top = centerY + 'px';
    el.style.setProperty('--x', Math.cos(angle) * d + 'px');
    el.style.setProperty('--y', (Math.sin(angle) * d - (hearts?80:25)) + 'px');
    el.style.setProperty('--r', random(-55,55) + 'deg');
    el.style.setProperty('--speed', random(.85,1.85) + 's');
    if(isHeart) el.style.color = i%4 ? '#ffb1af' : '#ff4a57';
    $('#sparkles').append(el);
    setTimeout(()=>el.remove(),2050);
  }
}
function snow() {
  const canvas = $('#snow'), ctx = canvas.getContext('2d');
  if (!ctx) return;
  let W,H,flakes,raf=0,last=0;
  function size() {
    const pixel = Math.min(2,devicePixelRatio||1);
    W = innerWidth; H = innerHeight;
    canvas.width = W*pixel; canvas.height = H*pixel;
    ctx.setTransform(pixel,0,0,pixel,0,0);
    flakes = Array.from({length:Math.min(165, Math.round(W*H/9600)+45)}, () => ({
      x:random(0,W), y:random(-5,H), speed:random(9,38),
      size:random(.45,1.92), alpha:random(.2,.85), phase:random(0,6.3)
    }));
  }
  function draw(time) {
    const dt = Math.min(.07,(time-last)/1000);
    if(dt>.028){
      last=time;ctx.clearRect(0,0,W,H);ctx.fillStyle='#fff9e7';
      for (const f of flakes){
        f.y+=dt*f.speed;
        f.x+=dt*(6+Math.sin(time*.00072+f.phase)*10);
        if(f.y>H+5){f.y=-5;f.x=Math.random()*W}
        if(f.x>W+4)f.x=-4;
        ctx.globalAlpha=f.alpha*(.85+.15*Math.sin(f.phase+time*.002));
        ctx.beginPath();ctx.arc(f.x,f.y,f.size,0,Math.PI*2);ctx.fill();
      }
    }
    raf=requestAnimationFrame(draw);
  }
  function resume() {
    cancelAnimationFrame(raf);
    if(!document.hidden&&!reduced.matches) raf=requestAnimationFrame(draw);
  }
  size(); resume();
  addEventListener('resize',size);
  document.addEventListener('visibilitychange',resume);
  reduced.addEventListener?.('change',resume);
}


// Sound files are recorded assets. Wake the audio context on the first
// physical gesture so the chime can play in sync on mobile browsers.
const song=$('#pop'), sparkle=$('#chime');
const Context=window.AudioContext||window.webkitAudioContext;
let context, decoded, playing, pine, state='cover';
function playSong(){
  if(!document.hidden&&song.paused) song.play().catch(()=>{});
}
const chimeBytes=fetch(sparkle.src).then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
function unlock(){
  playSong();
  if(!Context)return;
  try{
    if(!context) {
      context=new Context();
      decoded=chimeBytes.then(bytes=>bytes?context.decodeAudioData(bytes):null).catch(()=>null);
    }
    if(context.state!=='running')context.resume().catch(()=>{});
  }catch{context=null}
}
function startChime(){
  const t0=performance.now();
  let from=null;
  const fallback=()=>{
    if(state!=='tree')return;
    sparkle.currentTime=Math.max(0,(performance.now()-t0)/1000);
    sparkle.play().catch(()=>{});
  };
  if(decoded&&context)decoded.then(buffer=>{
    if(state!=='tree')return;
    if(!buffer||context.state!=='running')return fallback();
    const offset=(performance.now()-t0)/1000;
    if(offset>=buffer.duration)return;
    playing=context.createBufferSource();
    playing.buffer=buffer;
    playing.connect(context.destination);
    from=context.currentTime-offset;
    playing.start(context.currentTime,offset);
  }).catch(fallback);
  else fallback();
  return ()=>from!==null && context.state==='running'
    ? (context.currentTime-from)*1000
    : performance.now()-t0;
}
function prepare(){
  if(!pine&&$('#pine').getContext('2d'))pine=christmasPine($('#pine'));
}
function grow(){
  prepare();
  state='tree';
  wonder.classList.remove('lit','depart');
  merry.hidden=true;
  wonder.hidden=false;
  const readClock=startChime();
  let last=-100;
  function draw(){
    if(state!=='tree')return;
    const elapsed=readClock();
    if(pine&&(last<0||(!reduced.matches&&elapsed-last>=24))){
      pine(reduced.matches?5400:elapsed);
      last=elapsed;
    }
    if(elapsed>=4320&&merry.hidden){
      wonder.classList.add('lit');
      merry.hidden=false;
      merry.focus({preventScroll:true});
    }
    if(elapsed>=7860)showLetter();
    else requestAnimationFrame(draw);
  }
  draw();
}
async function showLetter(){
  if(state!=='tree')return;
  state='transition';
  wonder.classList.add('depart');
  await delay(480);
  wonder.hidden=true;
  document.body.classList.remove('growing');
  story.hidden=false;
  story.classList.add('enter');
  state='letter';
  $('.words h2').focus({preventScroll:true});
  window.scrollTo(0,0);
}
async function openEnvelope(){
  if(state!=='cover')return;
  unlock();
  state='opening';
  cover.classList.add('opening');
  burst($('.seal'));
  await delay(1300);
  document.body.classList.add('reading','growing');
  await delay(490);
  cover.hidden=true;
  grow();
}
async function replay(){
  if(state!=='letter')return;
  unlock();
  state='reset';
  story.classList.add('exiting');
  await delay(340);
  story.hidden=true;
  story.classList.remove('enter','exiting');
  document.body.classList.remove('reading');
  cover.classList.remove('opening');
  cover.hidden=false;
  state='cover';
  openCard.focus({preventScroll:true});
  window.scrollTo(0,0);
}
openCard.addEventListener('click',openEnvelope);
$('#again').addEventListener('click',replay);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    song.pause();
    if(context)context.suspend().catch(()=>{});
  }else{
    playSong();
    if(context)context.resume().catch(()=>{});
  }
});
window.addEventListener('pageshow',playSong);
document.addEventListener('click',playSong);
if('requestIdleCallback' in window)requestIdleCallback(prepare,{timeout:1000});
playSong();
sparkleField();
snow();
