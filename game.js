const canvas=document.getElementById('race');
const ctx=canvas.getContext('2d');
const names=['Grön 240 #53','Svart 740 #47','Orange 240 #13','Saab #21','Blå 740 #8','Vit BMW #66'];
const colors=['#1ec48f','#202020','#ef7d18','#d9d13a','#2672cf','#e6e6e6'];
let money=30000,condition=82,engine=1,grip=1,running=false,last=0,finished=0;
const laps=3;
const track=[
 [170,460],[105,390],[95,280],[145,170],[260,105],[430,90],[620,110],[760,175],
 [815,275],[790,390],[695,465],[530,495],[350,500]
];
const cars=names.map((n,i)=>({name:n,color:colors[i],seg:0,t:Math.max(0,i*.012),speed:.00072+Math.random()*.00012,lap:0,done:false,x:0,y:0,angle:0,seed:Math.random()*10}));
function pointAt(seg,t,lane=0){
 const a=track[seg],b=track[(seg+1)%track.length];
 const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
 return {x:x-dy/len*lane,y:y+dx/len*lane,angle:Math.atan2(dy,dx)};
}
function drawTrack(){
 ctx.fillStyle='#6f8b4f';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.lineCap='round';ctx.lineJoin='round';
 ctx.strokeStyle='#b29a69';ctx.lineWidth=145;ctx.beginPath();
 track.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.stroke();
 ctx.strokeStyle='#7d6947';ctx.lineWidth=105;ctx.beginPath();
 track.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.stroke();
 ctx.strokeStyle='rgba(255,255,255,.25)';ctx.lineWidth=3;ctx.setLineDash([14,16]);ctx.beginPath();
 track.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle='#252b28';ctx.fillRect(155,430,8,80);ctx.fillStyle='#fff';for(let y=430;y<510;y+=16)ctx.fillRect(155,y,8,8);
 ctx.fillStyle='rgba(0,0,0,.15)';for(let i=0;i<50;i++){ctx.beginPath();ctx.arc((i*97)%900,(i*53)%560,2+(i%3),0,7);ctx.fill();}
}
function drawCar(c,i){
 const lane=(i-2.5)*12+Math.sin(c.seed+c.seg)*3;const p=pointAt(c.seg,c.t,lane);c.x=p.x;c.y=p.y;c.angle=p.angle;
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);
 ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(-18,-9,38,20);
 ctx.fillStyle=c.color;ctx.fillRect(-20,-11,40,22);ctx.fillStyle='#cfe8ef';ctx.fillRect(-5,-9,13,18);
 ctx.fillStyle='#111';ctx.fillRect(-16,-14,8,4);ctx.fillRect(9,-14,8,4);ctx.fillRect(-16,10,8,4);ctx.fillRect(9,10,8,4);
 ctx.fillStyle='#fff';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(i===0?'53':String([53,47,13,21,8,66][i]),-8,0);
 ctx.restore();
}
function update(dt){
 if(!running)return;
 cars.forEach((c,i)=>{
  if(c.done)return;
  let boost=(i===0?engine*grip:1)*(0.94+Math.sin(performance.now()/900+c.seed)*.06);
  c.t+=c.speed*dt*boost;
  if(Math.random()<.0007*dt){c.speed*=.985;log(c.name+' tappar fart i gruset.');}
  if(c.t>=1){c.t-=1;c.seg++;if(c.seg>=track.length){c.seg=0;c.lap++;if(i===0)document.getElementById('lap').textContent=`Varv ${Math.min(c.lap,laps)}/${laps}`;if(c.lap>=laps){c.done=true;c.finish=++finished;if(i===0)condition=Math.max(15,condition-Math.floor(8+Math.random()*14));}}}
 });
 const sorted=[...cars].sort((a,b)=>progress(b)-progress(a));
 document.getElementById('leader').textContent='Ledare: '+sorted[0].name;
 document.getElementById('position').textContent=(sorted.findIndex(c=>c===cars[0])+1)+'/6';
 if(finished===6)endRace();
}
function progress(c){return c.lap*track.length+c.seg+c.t}
function draw(){
 drawTrack();cars.slice().sort((a,b)=>a.y-b.y).forEach((c,i)=>drawCar(c,names.indexOf(c.name)));
 requestAnimationFrame(loop);
}
function loop(t){const dt=Math.min(40,t-last||16);last=t;update(dt);renderStandings();draw();}
function renderStandings(){
 const sorted=[...cars].sort((a,b)=>(a.done?100-c.finish:progress(b))-(b.done?100-b.finish:progress(a)));
 document.getElementById('standings').innerHTML=sorted.map((c,i)=>`<div class="row ${c===cars[0]?'you':''}"><span>${i+1}. ${c.name}</span><b>${c.done?'Mål #'+c.finish:'V'+Math.min(c.lap+1,laps)}</b></div>`).join('');
}
function log(s){const box=document.getElementById('log');box.innerHTML='<p>'+s+'</p>'+box.innerHTML}
function start(){
 if(running)return;resetCars();running=true;finished=0;document.getElementById('status').textContent='Heatet körs';document.getElementById('start').disabled=true;log('Starten går – sex bilar in mot första kurvan!');
}
function resetCars(){cars.forEach((c,i)=>Object.assign(c,{seg:0,t:Math.max(0,i*.012),lap:0,done:false,finish:0,speed:.00072+Math.random()*.00012}));}
function endRace(){
 running=false;document.getElementById('status').textContent='Heat avslutat';document.getElementById('start').disabled=false;
 const pos=cars[0].finish,prize=[0,6000,4000,2500,1500,800,400][pos];money+=prize;
 log(`Din bil slutade ${pos}:a och tjänade ${prize.toLocaleString('sv-SE')} kr.`);
 updateUI();
}
function updateUI(){document.getElementById('money').textContent=money.toLocaleString('sv-SE')+' kr';document.getElementById('condition').textContent=condition+'%'}
function toast(s){const t=document.getElementById('toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1700)}
document.getElementById('start').onclick=start;
document.getElementById('reset').onclick=()=>{running=false;money=30000;condition=82;engine=1;grip=1;finished=0;resetCars();updateUI();document.getElementById('status').textContent='Redo för start';document.getElementById('lap').textContent='Varv 0/3';document.getElementById('start').disabled=false;log('Ny karriär startad.');};
document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{
 const a=b.dataset.action;
 if(a==='repair'){if(money<2500)return toast('För lite pengar');money-=2500;condition=Math.min(100,condition+20);toast('Bilen reparerad');}
 if(a==='engine'){if(money<4000)return toast('För lite pengar');money-=4000;engine=Math.min(1.15,engine+.035);toast('Motorn trimmad');}
 if(a==='tires'){if(money<2000)return toast('För lite pengar');money-=2000;grip=Math.min(1.12,grip+.03);toast('Nya grusdäck monterade');}
 updateUI();
});
updateUI();resetCars();requestAnimationFrame(loop);
