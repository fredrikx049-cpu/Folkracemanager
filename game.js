
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const ui = {
  menu: document.getElementById('menu'),
  gameWrap: document.getElementById('gameWrap'),
  result: document.getElementById('result'),
  startBtn: document.getElementById('startBtn'),
  restartBtn: document.getElementById('restartBtn'),
  menuBtn: document.getElementById('menuBtn'),
  pauseBtn: document.getElementById('pauseBtn'),
  countdown: document.getElementById('countdown'),
  message: document.getElementById('message'),
  lap: document.getElementById('lap'),
  position: document.getElementById('position'),
  speed: document.getElementById('speed'),
  damage: document.getElementById('damage')
};

const keys = {left:false,right:false,gas:false,brake:false};
let running=false, paused=false, last=0, raceStart=0, countdown=3;
let player, cars=[], particles=[], finished=false;
let difficulty='normal', selectedCar='volvo';

const track = {
  cx:640, cy:360, outerX:520, outerY:270, innerX:300, innerY:120,
  checkpoints: [
    {x:640,y:90}, {x:1060,y:235}, {x:1090,y:475}, {x:640,y:630},
    {x:190,y:475}, {x:220,y:235}
  ]
};

const carStats = {
  volvo: {accel:165,max:310,turn:2.55,durability:1.0,color:'#17a7a1'},
  saab:  {accel:180,max:330,turn:2.72,durability:.84,color:'#222222'},
  lada:  {accel:150,max:292,turn:2.43,durability:1.2,color:'#d5cf2e'}
};

function resize(){
  const dpr=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.floor(innerWidth*dpr);
  canvas.height=Math.floor(innerHeight*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
}
addEventListener('resize',resize); resize();

function ellipsePoint(a, lane=0){
  const rx=(track.outerX+track.innerX)/2 + lane;
  const ry=(track.outerY+track.innerY)/2 + lane*.45;
  return {x:track.cx + Math.cos(a)*rx, y:track.cy + Math.sin(a)*ry};
}

function makeCar(isPlayer, index=0){
  const startAngle = -Math.PI/2 + index*.035;
  const p=ellipsePoint(startAngle, (index%2)*18-9);
  const base = isPlayer ? carStats[selectedCar] : {accel:150,max:290,turn:2.45,durability:1,color:['#db552d','#6e6d73','#283d79','#e0a800','#4d7f41'][index%5]};
  return {
    x:p.x - (index%3)*32, y:p.y + Math.floor(index/3)*28,
    angle:0, speed:0, vx:0, vy:0, w:43, h:23,
    color:base.color, accel:base.accel, max:base.max, turn:base.turn, durability:base.durability,
    damage:0, lap:1, checkpoint:1, progress:0, finished:false,
    player:isPlayer, name:isPlayer?'DU':['Bengt','Micke','Lena','Janne','Sofia'][index-1] || 'AI'
  };
}

function startRace(){
  selectedCar=document.getElementById('carSelect').value;
  difficulty=document.getElementById('difficulty').value;
  ui.menu.classList.add('hidden');
  ui.result.classList.add('hidden');
  ui.gameWrap.classList.remove('hidden');
  cars=[];
  player=makeCar(true,0); cars.push(player);
  for(let i=1;i<6;i++) cars.push(makeCar(false,i));
  particles=[]; finished=false; paused=false; running=true;
  countdown=3; raceStart=performance.now()+3200;
  last=performance.now();
  requestAnimationFrame(loop);
}
ui.startBtn.onclick=startRace;
ui.restartBtn.onclick=startRace;
ui.menuBtn.onclick=()=>{running=false;ui.result.classList.add('hidden');ui.menu.classList.remove('hidden');};
ui.pauseBtn.onclick=()=>{paused=!paused; ui.message.textContent=paused?'PAUS':'';
 ui.message.classList.toggle('hidden',!paused);};

function onKey(e,v){
  const k=e.key.toLowerCase();
  if(k==='arrowleft'||k==='a') keys.left=v;
  if(k==='arrowright'||k==='d') keys.right=v;
  if(k==='arrowup'||k==='w') keys.gas=v;
  if(k==='arrowdown'||k==='s') keys.brake=v;
  if(['arrowleft','arrowright','arrowup','arrowdown',' '].includes(k)) e.preventDefault();
}
addEventListener('keydown',e=>onKey(e,true));
addEventListener('keyup',e=>onKey(e,false));
document.querySelectorAll('[data-key]').forEach(btn=>{
  const k=btn.dataset.key;
  ['pointerdown','touchstart'].forEach(ev=>btn.addEventListener(ev,e=>{e.preventDefault();keys[k]=true;}));
  ['pointerup','pointercancel','pointerleave','touchend'].forEach(ev=>btn.addEventListener(ev,e=>{e.preventDefault();keys[k]=false;}));
});

function isOnTrack(x,y){
  const dx=(x-track.cx), dy=(y-track.cy);
  const out=(dx*dx)/(track.outerX*track.outerX)+(dy*dy)/(track.outerY*track.outerY) <=1;
  const inn=(dx*dx)/(track.innerX*track.innerX)+(dy*dy)/(track.innerY*track.innerY) >=1;
  return out&&inn;
}

function nearestTrackAngle(x,y){ return Math.atan2((y-track.cy)/track.outerY,(x-track.cx)/track.outerX); }

function updateCar(c,dt){
  if(c.finished) return;
  const onTrack=isOnTrack(c.x,c.y);
  const grip=onTrack?1:.54;
  let gas=0, steer=0, brake=0;

  if(c.player){
    gas=keys.gas?1:0; brake=keys.brake?1:0;
    steer=(keys.right?1:0)-(keys.left?1:0);
  } else {
    const ang=nearestTrackAngle(c.x,c.y);
    const target=ellipsePoint(ang+.22, ((cars.indexOf(c)%2)*2-1)*15);
    const desired=Math.atan2(target.y-c.y,target.x-c.x);
    let diff=((desired-c.angle+Math.PI*3)%(Math.PI*2))-Math.PI;
    steer=Math.max(-1,Math.min(1,diff*2.1));
    const ai={easy:.78,normal:.92,hard:1.04}[difficulty];
    gas=(Math.abs(diff)<1.2?1:.42)*ai;
    brake=Math.abs(diff)>1.35?.25:0;
  }

  const effectiveMax=c.max*(1-c.damage*.0045);
  c.speed += gas*c.accel*dt;
  c.speed -= brake*260*dt;
  c.speed -= (onTrack?38:115)*dt;
  c.speed=Math.max(-45,Math.min(effectiveMax,c.speed));

  const turnFactor=Math.min(1,Math.abs(c.speed)/110);
  c.angle += steer*c.turn*turnFactor*grip*dt*(c.speed>=0?1:-1);

  c.vx=Math.cos(c.angle)*c.speed;
  c.vy=Math.sin(c.angle)*c.speed;
  c.x += c.vx*dt;
  c.y += c.vy*dt;

  if(!onTrack && Math.abs(c.speed)>60 && Math.random()<.35){
    particles.push({x:c.x,y:c.y,vx:(Math.random()-.5)*80,vy:(Math.random()-.5)*80,life:.65,size:3+Math.random()*5});
  }

  // barriers / world bounds
  c.x=Math.max(30,Math.min(1250,c.x)); c.y=Math.max(30,Math.min(690,c.y));

  // checkpoints
  const cp=track.checkpoints[c.checkpoint%track.checkpoints.length];
  if(Math.hypot(c.x-cp.x,c.y-cp.y)<115){
    c.checkpoint++;
    if(c.checkpoint>=track.checkpoints.length){
      c.checkpoint=0; c.lap++;
      if(c.lap>3){ c.finished=true; if(c.player) finishRace(); }
    }
  }
  const ang=nearestTrackAngle(c.x,c.y);
  c.progress=(c.lap-1)*1000 + ((ang+Math.PI/2+Math.PI*2)%(Math.PI*2))*1000/(Math.PI*2);
}

function collisions(){
  for(let i=0;i<cars.length;i++) for(let j=i+1;j<cars.length;j++){
    const a=cars[i],b=cars[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
    if(d<34){
      const nx=dx/(d||1), ny=dy/(d||1), overlap=34-d;
      a.x-=nx*overlap*.5; a.y-=ny*overlap*.5; b.x+=nx*overlap*.5; b.y+=ny*overlap*.5;
      const impact=Math.abs(a.speed-b.speed);
      a.speed*=.88; b.speed*=.88;
      if(impact>45){
        a.damage=Math.min(100,a.damage+impact*.018/a.durability);
        b.damage=Math.min(100,b.damage+impact*.018/b.durability);
        for(let k=0;k<7;k++) particles.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,vx:(Math.random()-.5)*180,vy:(Math.random()-.5)*180,life:.4,size:2});
      }
    }
  }
}

function update(dt,now){
  if(now<raceStart) return;
  cars.forEach(c=>updateCar(c,dt)); collisions();
  particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.95;p.vy*=.95;p.life-=dt;});
  particles=particles.filter(p=>p.life>0);
  const sorted=[...cars].sort((a,b)=>b.progress-a.progress);
  ui.position.textContent=(sorted.indexOf(player)+1)+' / 6';
  ui.lap.textContent=Math.min(player.lap,3)+' / 3';
  ui.speed.textContent=Math.round(Math.abs(player.speed)*.58);
  ui.damage.textContent=Math.round(player.damage)+'%';
}

function drawTrack(scale,ox,oy){
  ctx.save(); ctx.translate(ox,oy); ctx.scale(scale,scale);
  // grass
  ctx.fillStyle='#6f9a49'; ctx.fillRect(0,0,1280,720);
  for(let i=0;i<160;i++){
    const x=(i*83)%1280,y=(i*47)%720;
    ctx.fillStyle=i%2?'rgba(44,96,44,.18)':'rgba(190,210,90,.13)';
    ctx.fillRect(x,y,3,7);
  }
  // dirt oval
  ctx.fillStyle='#9a7042'; ctx.beginPath(); ctx.ellipse(track.cx,track.cy,track.outerX,track.outerY,0,0,Math.PI*2);ctx.fill();
  // racing grooves
  ctx.strokeStyle='rgba(70,45,25,.30)';ctx.lineWidth=12;
  ctx.beginPath();ctx.ellipse(track.cx,track.cy,410,194,0,0,Math.PI*2);ctx.stroke();
  ctx.strokeStyle='rgba(255,220,170,.18)';ctx.lineWidth=7;
  ctx.beginPath();ctx.ellipse(track.cx,track.cy,450,216,0,0,Math.PI*2);ctx.stroke();
  // infield
  ctx.fillStyle='#56893f'; ctx.beginPath();ctx.ellipse(track.cx,track.cy,track.innerX,track.innerY,0,0,Math.PI*2);ctx.fill();
  // start line
  for(let i=0;i<8;i++){ctx.fillStyle=i%2?'#111':'#eee';ctx.fillRect(620+i*8,79,8,26);}
  // tires
  ctx.fillStyle='#171717';
  for(let a=0;a<Math.PI*2;a+=.16){
    const p1={x:track.cx+Math.cos(a)*track.outerX,y:track.cy+Math.sin(a)*track.outerY};
    if(Math.sin(a*9)>.55){ctx.beginPath();ctx.arc(p1.x,p1.y,6,0,Math.PI*2);ctx.fill();}
  }
  // spectators
  for(let i=0;i<24;i++){
    const a=i/24*Math.PI*2,p={x:track.cx+Math.cos(a)*585,y:track.cy+Math.sin(a)*310};
    ctx.fillStyle=['#e64','#28a','#fc3','#ddd'][i%4];ctx.beginPath();ctx.arc(p.x,p.y,5,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}

function drawCar(c,scale,ox,oy){
  ctx.save();ctx.translate(ox+c.x*scale,oy+c.y*scale);ctx.rotate(c.angle);ctx.scale(scale,scale);
  ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(-23,-10,49,24);
  ctx.fillStyle=c.color;ctx.fillRect(-22,-11,44,22);
  ctx.fillStyle='#1b1b1b';ctx.fillRect(-7,-10,16,20);
  ctx.fillStyle='#b8d7dd';ctx.fillRect(-5,-8,11,16);
  ctx.fillStyle='#111';ctx.fillRect(-20,-15,10,4);ctx.fillRect(10,-15,10,4);ctx.fillRect(-20,11,10,4);ctx.fillRect(10,11,10,4);
  ctx.fillStyle='#fff';ctx.font='bold 10px Arial';ctx.textAlign='center';ctx.fillText(c.player?'53':String(cars.indexOf(c)+10),0,4);
  if(c.damage>45){ctx.strokeStyle='#222';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(12,-10);ctx.lineTo(22,0);ctx.stroke();}
  ctx.restore();
}

function draw(){
  const vw=innerWidth,vh=innerHeight;
  ctx.clearRect(0,0,vw,vh);
  const scale=Math.min(vw/1280,vh/720);
  const ox=(vw-1280*scale)/2,oy=(vh-720*scale)/2;
  drawTrack(scale,ox,oy);
  particles.forEach(p=>{ctx.fillStyle=`rgba(194,155,104,${Math.max(0,p.life)})`;ctx.beginPath();ctx.arc(ox+p.x*scale,oy+p.y*scale,p.size*scale,0,Math.PI*2);ctx.fill();});
  cars.slice().sort((a,b)=>a.y-b.y).forEach(c=>drawCar(c,scale,ox,oy));
}

function loop(now){
  if(!running) return;
  const dt=Math.min(.033,(now-last)/1000||0);last=now;
  if(!paused&&!finished) update(dt,now);
  const remain=Math.ceil((raceStart-now)/1000);
  if(remain>0){ui.countdown.textContent=remain;ui.countdown.classList.remove('hidden');}
  else if(now<raceStart+500){ui.countdown.textContent='KÖR!';}
  else ui.countdown.classList.add('hidden');
  draw(); requestAnimationFrame(loop);
}

function ordinal(n){return n===1?'1:a':n===2?'2:a':n===3?'3:a':n+':e';}
function finishRace(){
  finished=true;
  const sorted=[...cars].sort((a,b)=>b.progress-a.progress);
  const pos=sorted.indexOf(player)+1;
  const elapsed=(performance.now()-raceStart)/1000;
  setTimeout(()=>{
    running=false;ui.gameWrap.classList.add('hidden');ui.result.classList.remove('hidden');
    document.getElementById('finalPosition').textContent=ordinal(pos);
    document.getElementById('finalTime').textContent=Math.floor(elapsed/60).toString().padStart(2,'0')+':'+Math.floor(elapsed%60).toString().padStart(2,'0');
    document.getElementById('finalDamage').textContent=Math.round(player.damage)+'%';
    document.getElementById('resultTitle').textContent=pos===1?'HEATSEGER!':'Målgång!';
    document.getElementById('resultText').textContent=pos===1?'Du körde smart, höll farten och vann heatet.':pos<=3?'Pallplats! Lite mer fart genom kurvorna så tar du segern.':'Bilen kom i mål. Dags att skruva och försöka igen.';
  },900);
}
