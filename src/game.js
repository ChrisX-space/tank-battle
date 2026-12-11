
'use strict';
const $=id=>document.getElementById(id),T=32,clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
let C=24,R=14,W=C*T,H=R*T;
const cars=[
['青瓷','巡游车',155,68,24,.92,0,'均衡车体，适合边移动边熟悉炮塔。','应急充能','#87ab86'],
['雨燕','疾行车',115,96,16,.55,110,'轻快车体，适合抢先触碰信标。','星尘疾跑','#b4c29c'],
['铸钟','堡垒车',240,43,39,1.62,150,'厚实护盾承受更多命中，装填较慢。','棱镜护罩','#c1a177'],
['流萤','连珠车',126,76,12,.36,185,'连续星弹把握短暂的交手机会。','双倍节拍','#a9a5bd'],
['织云','支援车',150,61,21,.83,210,'为附近车组恢复完整度。','修复脉冲','#79ada7'],
['日冕','重脉冲车',180,52,48,1.75,255,'大型星弹在接触目标时产生范围波纹。','共鸣星爆','#c8ae73']];
const maps=[['苔原驿站','#71846a','#869773','#515e52','#a6ac82',[[5,2,2,3],[5,9,2,3],[10,5,2,2],[12,8,2,2],[16,2,2,3],[17,9,2,3]]],
['琥珀货场','#aa946e','#b49e78','#746952','#d1bd8a',[[4,4,4,1],[5,9,4,1],[10,2,1,3],[12,9,1,3],[15,4,4,1],[16,9,4,1],[10,6,1,2],[14,6,1,2]]],
['蓝盐群岛','#6e9799','#7da6a0','#536d70','#bed2b4',[[5,1,2,4],[4,8,3,2],[9,4,3,1],[11,9,3,2],[15,2,2,3],[18,7,2,4]]],
['赤陶旧城','#a98170','#b08d78','#805f56','#d2ad88',[[4,3,3,2],[4,9,3,2],[9,1,2,3],[9,6,2,2],[12,10,2,3],[14,5,2,2],[17,2,3,2],[17,9,3,2]]],
['极昼车站','#a9bcb8','#bccac0','#718e8d','#d4dfcb',[[4,4,1,6],[8,2,4,1],[8,9,1,3],[11,5,1,2],[14,10,4,1],[16,3,1,3],[19,6,1,5]]],
['暮金天文台','#817985','#998b92','#595462','#c0a49c',[[4,2,3,2],[5,8,1,4],[8,5,2,2],[11,2,3,1],[10,11,4,1],[14,8,2,2],[17,4,1,3],[18,10,2,2]]]];
const shifts=['补给中继 · 接触晶体修复 48 点','超频中继 · 接触晶体立即重置技能','共振中继 · 接触晶体令全队恢复 20 点'];
const missions=['第一束光','车站会合','潮汐值班','旧城争旗','雪线巡游','暮色之门','苔原回声','零点货运','群岛交汇','赤陶终局','白夜倒数','星铸黎明'];
const modeOf=i=>[0,1,2,1,0,2,2,0,1,0,2,1][i],modes=['夺旗战','遭遇战','守卫战'],brief=['占满对方旗区或清除全部对手。双方都能夺旗。','争夺地图中央的金色信标，或清除全部对手。','保护我方信标直到倒计时结束，或提前清除对手。'];
const defaultDB=()=>({credits:0,owned:[0],car:0,mods:[0,0,0],stars:Array(12).fill(0),pick:0,saved:null});
let db=loadGarage();
let B=null,map=null,grid=null,ground=null,mode='garage',paused=false,keys=new Set(),trigger=false,pointer=null,sparks=[],trace=[],clock=0,flash=0,preview=db.car,audio=false,ac=null,saveT=0;
function store(){try{let last=localStorage.getItem('sf-3d-campaign');if(last)localStorage.setItem('sf-3d-backup',last);db.version=2;localStorage.setItem('sf-3d-campaign',JSON.stringify(db))}catch{}}
function beep(f,d=.08,type='triangle'){if(!audio||!ac)return;let o=ac.createOscillator(),v=ac.createGain();o.type=type;o.connect(v);v.connect(ac.destination);o.frequency.setValueAtTime(f,ac.currentTime);o.frequency.exponentialRampToValueAtTime(Math.max(30,f*.52),ac.currentTime+d);v.gain.setValueAtTime(.035,ac.currentTime);v.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d);o.start();o.stop(ac.currentTime+d)}
function hash(n){let v=Math.sin(n*79.37+23.63)*44345.53;return v-Math.floor(v)}
function rect(g,x,y,w,h,col){g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),w,h)}
function poly(g,pts,col){g.fillStyle=col;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()}
function garageArt(){renderGarage()}
const modnames=['车体','驱动','充能'];function unlocked(){let i=db.stars.findIndex(v=>!v);return i<0?11:i}
function btn(txt,fn){let b=document.createElement('button');b.textContent=txt;b.onclick=fn;return b}
function garage(){$('battle').classList.remove('campaign');C=24;R=14;W=C*T;H=R*T;$('steelTools').hidden=true;mode='garage';paused=false;B=null;$('battle').hidden=true;$('garage').hidden=false;let v=cars[preview];$('wallet').textContent='合金 ◈ '+db.credits+'　✦ '+db.stars.reduce((a,b)=>a+b,0)+'/36';$('role').textContent='SF–0'+(preview+1)+' / '+v[1];$('model').textContent=v[0];$('intro').textContent=v[7];$('skill').textContent='主动技能　'+v[8];$('meters').replaceChildren();[['耐久',Math.round(v[2]*(1+db.mods[0]*.12)),340],['速度',Math.round(v[3]*STEEL.speed*(1+db.mods[1]*.07)),80],['威力',STEEL.damage[preview],70]].forEach(([n,p,m])=>{let row=document.createElement('div');row.className='meter';row.innerHTML='<span>'+n+'</span><div class="track"><div class="fill" style="width:'+Math.min(100,p/m*100)+'%"></div></div><b>'+p+'</b>';$('meters').append(row)});
$('vehicles').replaceChildren();cars.forEach((v,i)=>{let b=btn(v[0]+(db.owned.includes(i)?'':' ◈'+v[6]),()=>{preview=i;if(db.owned.includes(i)){db.car=i;store()}garage()});if(i===preview)b.className='active';$('vehicles').append(b)});
$('mods').replaceChildren();modnames.forEach((n,i)=>{let lv=db.mods[i],cost=55+lv*50;let b=btn(n+' '+lv+'/3'+(lv<3?' · ◈'+cost:''),()=>{if(lv>=3||db.credits<cost)return;db.credits-=cost;db.mods[i]++;store();garage()});b.disabled=lv>=3||db.credits<cost;$('mods').append(b)});
$('mission').replaceChildren();missions.forEach((m,i)=>{let o=document.createElement('option');o.value=i;o.textContent=String(i+1).padStart(2,'0')+'　'+m+' · '+maps[i%6][0]+(i>unlocked()?'　未开放':'');o.disabled=i>unlocked();$('mission').append(o)});$('mission').value=db.pick;let i=db.pick;$('missionText').textContent=modes[modeOf(i)]+' · '+brief[modeOf(i)]+(i>=6?'　'+shifts[i%3]:'');$('record').textContent='最佳 '+('★'.repeat(db.stars[i])+'☆'.repeat(3-db.stars[i]))+'　目标：胜利 / 亲自命中 4 次 / 自车未被击毁';let own=db.owned.includes(preview);$('deploy').textContent=own?'出动车组 ▸':'解锁 '+v[0]+' · ◈'+v[6];$('deploy').disabled=!own&&db.credits<v[6];$('resume').hidden=!db.saved;$('notice').textContent=db.saved?'有一场未完成的战斗。继续可回到原位；新出动会替换该战斗。':'选择任务后出战。移动鼠标瞄准，左键单发，V 切换视角。';garageArt()}
$('mission').onchange=e=>{db.pick=+e.target.value;store();garage()};$('deploy').onclick=()=>{if(!db.owned.includes(preview)){let cost=cars[preview][6];if(db.credits>=cost){db.credits-=cost;db.owned.push(preview);db.car=preview;store();garage()}return}if(db.saved&&!confirm('用新战斗替换未完成的战斗？'))return;launch(db.pick)};$('resume').onclick=()=>launch(db.saved.m,db.saved);
function terrain(i){routes.clear();map=maps[i%6];grid=new Uint8Array(C*R);for(let [x,y,w,h] of map[5])for(let b=y;b<y+h;b++)for(let a=x;a<x+w;a++)grid[b*C+a]=1;ground=document.createElement('canvas');ground.width=W;ground.height=H;let g=ground.getContext('2d');rect(g,0,0,W,H,map[1]);for(let j=0;j<5000;j++){let x=hash(j+41)*W,y=hash(j+91)*H;rect(g,x,y,2+Math.floor(hash(j+2)*8),1+Math.floor(hash(j+9)*3),j%4===0?'#2b3c341e':map[2])}
for(let y of [48,208,400]){rect(g,0,y-12,W,27,map[4]+'85');for(let x=0;x<W;x+=9){rect(g,x,y-7,5,2,'#47574524');rect(g,x+2,y+7,5,2,'#47574524')}}
for(let [cx,cy,cw,ch] of map[5]){let x=cx*T,y=cy*T,w=cw*T,h=ch*T,k=i%6;
rect(g,x+4,y+5,w,h,'#263c3944');rect(g,x,y,w,h,map[3]);
if(k===0||k===2){rect(g,x+2,y+2,w-4,h-4,k===0?'#697d5d':'#589194');for(let yy=8;yy<h;yy+=16)for(let xx=8;xx<w;xx+=15){let z=hash(xx+yy*17+x),a=x+xx+Math.floor(z*5),b=y+yy+Math.floor(z*4);if(k===0){rect(g,a-2,b+4,4,6,'#534f3c');poly(g,[[a,b-9],[a-8,b+6],[a+8,b+6]],'#3d5d50');poly(g,[[a,b-9],[a-7,b+2],[a+3,b+2]],z>.5?'#819870':'#718965');rect(g,a-3,b-3,3,2,'#a5ac78')}else{poly(g,[[a-7,b+4],[a-4,b-6],[a+2,b-10],[a+6,b+2],[a+2,b+7]],'#c9dfc8');poly(g,[[a+2,b-10],[a+6,b+2],[a+2,b+7],[a,b+2]],'#88aea2')}}}
else{let roof=['','#9e7559','','#af6d53','#899c9b','#746c7d'][k];rect(g,x,y,w,h-6,roof);rect(g,x+2,y+1,w-4,2,map[4]);for(let n=5;n<h-7;n+=7)rect(g,x+2,y+n,w-4,1,'#ffffff1f');rect(g,x+4,y+h-6,w-8,2,'#323b3988');for(let j=8;j<w-3;j+=13)rect(g,x+j,y+h-5,5,3,'#a9bbb0');
if(k===3){poly(g,[[x,y+h-7],[x+w/2,y+2],[x+w,y+h-7]],'#935941');rect(g,x+w*.59,y+6,6,11,'#68564f');rect(g,x+w*.59-1,y+5,8,3,'#d1b093')}
else if(k===5){let a=x+w/2,b=y+h/2,r=Math.min(w,h)*.35;g.fillStyle='#c6c4b5';g.beginPath();g.arc(a,b,r,Math.PI,2*Math.PI);g.fill();rect(g,a-r,b,r*2,4,'#514e5b');rect(g,a,b-r,2,r,'#736976')}
else{for(let a=7;a<w-8;a+=22){rect(g,x+a,y+8,12,9,'#455c58');for(let q=0;q<3;q++)rect(g,x+a+1,y+9+q*2,10,1,map[4])}}}}
for(let n=0;n<105;n++){let x=hash(n+400)*W,y=hash(n+700)*H;if(block(x,y)||y%32<4)continue;rect(g,x,y,6,2,'#354d413f');rect(g,x+2,y-3,2,4,map[3]+'8c')}}
function block(x,y){return x<0||y<0||x>=W||y>=H||grid[(y>>5)*C+(x>>5)]}
function clear(x,y){return ![[9,8],[-9,8],[9,-8],[-9,-8]].some(([a,b])=>block(x+a,y+b))}
function sight(a,b){if(B?.steel)return canSee(a,b);let n=Math.ceil(dist(a,b)/9);for(let i=1;i<n;i++)if(block(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;return true}
const routes=new Map();function flow(x,y){let key=(y>>5)*C+(x>>5);if(routes.has(key))return routes.get(key);let m=new Int16Array(C*R).fill(-1),k=(y>>5)*C+(x>>5),q=[k];m[k]=0;for(let i=0;i<q.length;i++){let a=q[i];for(let b of adj(a)){if(grid[b]||m[b]>=0)continue;m[b]=m[a]+1;q.push(b)}}routes.set(key,m);return m}
function adj(a){let x=a%C;return [x>0?a-1:-1,x<C-1?a+1:-1,a-C,a+C].filter(k=>k>=0&&k<C*R)}
const flagA={x:80,y:208},flagB={x:688,y:208},flagM={x:400,y:208};
function goal(team){if(B?.campaign)return missionGoal(team);return B.rule===1?flagM:B.rule===2?flagA:team===0?flagB:flagA}
function mk(id,team,type,i){let v=cars[type],p=id===0,bonus=p?db.mods:[0,0,0],scale=team?(i===0?.77:.87+i*.024):1;
let hp=Math.round(v[2]*(1+bonus[0]*.12)*scale);return {id,team,type,x:team?W-50:50,y:80+(id%5)*68,body:team?Math.PI:0,aim:team?Math.PI:0,hp,max:hp,speed:v[3]*(1+bonus[1]*.07)*(p?1:.83),damage:v[4]*scale,delay:v[5],reload:.45+id*.07,skill:0,buff:0,guard:0,ai:0,wx:null,wy:null,tf:0}}
function launchBase(m,snap){C=24;R=14;W=C*T;H=R*T;terrain(m);let squad=5;B=snap?JSON.parse(JSON.stringify(snap)):{m,rule:modeOf(m),clock:modeOf(m)===2?105:180,elapsed:0,units:[],bullets:[],control:0,cap:[0,0],hits:0,damage:0,kills:0,losses:0,order:0,toast:'',toastTime:0};if(!snap){for(let t=0;t<2;t++)for(let j=0;j<squad;j++){let id=t*squad+j,k=id===0?db.car:(j+m+t*2)%Math.min(6,3+Math.floor(m/2));let u=mk(id,t,k,m);u.delay=cars[k][5]*(id===0?1-db.mods[2]*.07:1.25);B.units.push(u)}}B.walls??={};for(let k in B.walls)if(B.walls[k]===0)grid[k]=0;first=(B.camera??Number(!!B.first))===1;mode='battle';paused=false;trigger=false;pointer=null;keys.clear();trace=[];sparks=[];saveT=0;$('garage').hidden=true;$('battle').hidden=false;$('veil').hidden=true;$('sector').textContent=maps[m%6][0]+' / '+modes[B.rule];note(brief[B.rule],5);checkpoint();hud();draw()}
function checkpoint(){if(steelRequest||(B?.steel&&!B.campaign))return;if(B&&mode==='battle'){db.saved=JSON.parse(JSON.stringify(B));store()}}
function player(){return B.units[B.control]}
function note(s,t=2.5){B.toast=s;B.toastTime=t}
function move(u,dx,dy,dt){let mag=Math.hypot(dx,dy);if(!mag)return;let s=u.speed*(u.buff>0&&u.type===1?1.8:1)*dt/mag;let a=clamp(u.x+dx*s,12,W-12),b=clamp(u.y+dy*s,12,H-12);if(clear(a,u.y))u.x=a;if(clear(u.x,b))u.y=b;u.body=Math.atan2(dy,dx)}
function nearest(u){let best=null,d=Infinity;for(let v of B.units){if(v.hp<=0||v.team===u.team)continue;let r=dist(u,v);if(r<d&&sight(u,v)){best=v;d=r}}return best}
function fire(u){if(u.reload>0||u.hp<=0)return;u.reload=u.delay*(u.buff>0&&u.type===3?.48:1);let a=u.aim;B.bullets.push({x:u.x+Math.cos(a)*10,y:u.y+Math.sin(a)*10,vx:Math.cos(a)*270,vy:Math.sin(a)*270,life:1.25,d:u.damage,id:u.id,team:u.team,k:u.type});u.tf=.1;if(u.id===B.control)beep(155,.09,'sawtooth')}
function burst(x,y,col,n=8){for(let i=0;i<n;i++){let a=Math.random()*6.28,v=15+Math.random()*42;sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.25+Math.random()*.25,col})}}
function hurt(u,d,source){if(u.hp<=0)return;d*=u.guard>0?.3:1;if(source===B.control)B.damage+=Math.min(d,u.hp);u.hp=Math.max(0,u.hp-d);burst(u.x,u.y,u.team?'#f6c39a':'#ccf3d0',4);if(u.hp===0){burst(u.x,u.y,'#ffcf7d',18);if(source===B.control)B.kills++;if(u.id===B.control){B.losses++;let ally=B.units.find(a=>a.team===0&&a.hp>0);if(ally){B.control=ally.id;note('座车退场，已接管队友「'+cars[ally.type][0]+'」。',4)}}}}
function skill(){if(B?.steel&&!B.campaign)return;if(!B||mode!=='battle'||paused)return;let u=player();if(u.skill>0||u.hp<=0)return;u.skill=15;if(u.type===0){u.hp=Math.min(u.max,u.hp+40);u.reload=0}else if(u.type===1||u.type===3)u.buff=4;else if(u.type===2)u.guard=4;else if(u.type===4){for(let v of B.units)if(v.team===u.team&&v.hp>0&&dist(v,u)<130)v.hp=Math.min(v.max,v.hp+48)}else{for(let v of B.units)if(v.team!==u.team&&v.hp>0&&dist(v,u)<120)hurt(v,42,u.id)}burst(u.x,u.y,'#c6ffd5',20);beep(560,.18);note(cars[u.type][8]+'已启动')}
function order(){if(B?.steel&&!B.campaign)return;if(!B||paused||mode!=='battle')return;B.order=1-B.order;for(let u of B.units)u.ai=0;note(B.order?'队友集合，跟随你的座车。':'队友自主推进任务目标。')}
function bot(u,dt){let target=nearest(u),d=target?dist(u,target):Infinity;if(target&&d<230){u.aim=Math.atan2(target.y-u.y,target.x-u.x);fire(u)}if(d<142&&!(u.team===0&&B.order&&dist(u,player())>110))return;
let dest=u.team===0&&B.order?player():goal(u.team);
if(B.rule===2&&u.team===0&&!B.order)dest=B.units.filter(v=>v.team===1&&v.hp>0).sort((a,b)=>dist(a,flagA)-dist(b,flagA))[0]||flagA;
if(dist(u,dest)<20)return;
if(u.ai<=0||u.wx===null||Math.hypot(u.wx-u.x,u.wy-u.y)<4){u.ai=.7;let f=flow(dest.x,dest.y),idx=(u.y>>5)*C+(u.x>>5),next=adj(idx).filter(i=>f[i]>=0&&f[i]<f[idx]).sort((a,b)=>f[a]-f[b]||hash(a+u.id)-hash(b+u.id))[0];if(next===undefined){u.wx=dest.x;u.wy=dest.y}else{u.wx=(next%C+.5)*T;u.wy=(Math.floor(next/C)+.5)*T}}
if(!target)u.aim=u.body;move(u,u.wx-u.x,u.wy-u.y,dt)}
function cap(dt){for(let team=0;team<2;team++){if(B.rule===2&&!team)continue;let g=goal(team),near=B.units.filter(u=>u.hp>0&&dist(u,g)<35),own=near.filter(u=>u.team===team).length;if(own&&own===near.length)B.cap[team]+=dt*Math.min(own,2)*7;else if(!own)B.cap[team]=Math.max(0,B.cap[team]-dt*4);if(B.cap[team]>=100){finish(!team,'信标已完成同步');return}}}
function finish(win,reason){if(mode!=='battle')return;mode='result';trigger=false;keys.clear();let n=win?1+Number(B.hits>=4)+Number(B.losses===0):0,old=db.stars[B.m];db.stars[B.m]=Math.max(old,n);let earned=Math.round(12+Math.min(45,B.damage/8)+(win?45:0)+(win&&!old?32:0));db.credits+=earned;db.saved=null;if(win)db.pick=Math.min(11,B.m+1);store();let body=reason+'　'+('★'.repeat(n)+'☆'.repeat(3-n))+'\n命中 '+B.hits+' 次　输出 '+Math.round(B.damage)+'　击退 '+B.kills+'　合金 +'+earned;let actions=[['返回车库',()=>{preview=db.car;garage()}],['重试本关',()=>launch(B.m)]];if(win&&B.m<11)actions.push(['下一任务 ▸',()=>launch(B.m+1)]);modal(win?(B.m===11?'星铸战役完成':'行动成功'):'行动结束',body,actions);beep(win?720:130,.3)}
function step(dt){if(mode!=='battle'||paused)return;if(B.steel){tickSteel(dt);return}B.clock-=dt;B.elapsed+=dt;
if(B.m>=6){B.nextDrop??=9;if(!B.drop&&B.elapsed>=B.nextDrop){let cycle=Math.floor(B.elapsed/20);let pts=[{x:400,y:208},{x:240,y:176},{x:496,y:272}].filter(p=>clear(p.x,p.y));B.drop={...pts[cycle%pts.length]};note(shifts[B.m%3],4)}
if(B.drop){let u=player();if(dist(u,B.drop)<22){if(B.m%3===0)u.hp=Math.min(u.max,u.hp+48);else if(B.m%3===1)u.skill=0;else B.units.filter(a=>!a.team&&a.hp>0).forEach(a=>a.hp=Math.min(a.max,a.hp+20));burst(B.drop.x,B.drop.y,'#b5fff0',16);B.drop=null;B.nextDrop=B.elapsed+18;beep(740,.16);note('中继能量已接收。')}}}B.toastTime-=dt;flash=Math.max(0,flash-dt);for(let u of B.units){if(u.hp<=0)continue;u.ai-=dt;u.reload=Math.max(0,u.reload-dt);u.skill=Math.max(0,u.skill-dt);u.tf-=dt;u.buff-=dt;u.guard-=dt;if(u.id!==B.control){bot(u,dt);continue}let x=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft')),y=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));u.aim+=x*dt*1.8;if(y){move(u,-y*Math.cos(u.aim),-y*Math.sin(u.aim),dt);u.body=u.aim}if(keys.has(' ')){let t=nearest(u);if(t)u.aim=Math.atan2(t.y-u.y,t.x-u.x)}if(trigger||keys.has(' '))fire(u)}
for(let i=0;i<B.units.length;i++){let a=B.units[i];if(!a.hp)continue;for(let b of B.units.slice(i+1)){if(!b.hp)continue;let d=dist(a,b);if(d>=16)continue;let dx=d?(a.x-b.x)/d:1,dy=d?(a.y-b.y)/d:0,k=Math.min(12*dt,(16-d)/2);for(let [v,n] of [[a,1],[b,-1]])if(clear(v.x+dx*k*n,v.y+dy*k*n)){v.x+=dx*k*n;v.y+=dy*k*n}}}
for(let b of B.bullets){b.life-=dt;const hit=sweepStar(b,dt);if(hit.wall!==null){b.life=0;if(hit.wall>=0){let idx=hit.wall;B.walls[idx]=Math.max(0,(B.walls[idx]??42)-b.d);if(!B.walls[idx]){grid[idx]=0;routes.clear();plume(b.x,b.y,11,'#937653','chip',18);plume(b.x,b.y,5,'#ae9a79','smoke',7);burst(b.x,b.y,'#c69c72',22);note('障碍已摧毁，通道开放。')}}burst(b.x,b.y,'#d4ca9a',6);continue}let v=hit.target;if(v){b.life=0;if(b.id===B.control)B.hits++;hurt(v,b.d,b.id);if(b.k===5){for(let a of B.units)if(a!==v&&a.team===v.team&&a.hp>0&&dist(a,v)<38)hurt(a,b.d*.45,b.id)}}}B.bullets=B.bullets.filter(b=>b.life>0);
for(let f of sparks){f.x+=f.vx*dt;f.y+=f.vy*dt;f.t-=dt}sparks=sparks.filter(f=>f.t>0);
let allies=B.units.some(u=>!u.team&&u.hp>0),foes=B.units.some(u=>u.team&&u.hp>0);if(!allies||!foes)finish(allies&&!foes,'一方车组已全部退场');else if(B.clock<=0)finish(B.rule===2,B.rule===2?'港区守卫时间达成':'时限已到，未完成夺点');else cap(dt);if(Math.floor(B.elapsed*8)!==Math.floor((B.elapsed-dt)*8))hud();saveT+=dt;if(saveT>2){saveT=0;checkpoint()}}
function ring(g,x,y,r,col,w=1,start=0,end=2*Math.PI){g.beginPath();g.arc(x,y,r,start,end);g.lineWidth=w;g.strokeStyle=col;g.stroke()}
let first=false;function draw(){renderBattle()}
function hud(){if(!B)return;if(B.steel){let u=player();$('teams').textContent=[0,1].map(t=>B.units.filter(v=>v.team===t&&v.hp).length).join(' : ');$('timer').textContent=Math.ceil(B.clock)+' 秒';$('vitals').textContent='耐久 '+Math.ceil(u.hp)+' / '+u.max+' · '+(u.reload>0?'装填 '+u.reload.toFixed(1)+' 秒':'主炮就绪');$('loadbar').value=1-u.reload/u.delay;$('chargebar').value=1-B.charges[slot(u)]/90;$('coreBtn').textContent=u.prep>0?'准备中…':'R 星核 '+B.reserve[slot(u)]+'/2 · '+Math.ceil(B.charges[slot(u)])+'s';$('feed').textContent=B.toastTime>0?B.toast:B.campaign?objectiveStatus():'控制中线 '+B.points.join(' : ');if(B.campaign){$('ability').disabled=u.skill>0;$('ability').textContent='E '+cars[u.type][8]+(u.skill>0?' '+Math.ceil(u.skill)+'s':'');$('order').textContent=B.order?'Q 跟随':'Q 推进';$('pause').disabled=false}return}let u=player();$('teams').textContent='我方 '+B.units.filter(a=>!a.team&&a.hp>0).length+'　/　对方 '+B.units.filter(a=>a.team&&a.hp>0).length;let t=Math.max(0,Math.ceil(B.clock));$('timer').textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0');$('vitals').textContent=cars[u.type][0]+'　耐久 '+Math.ceil(u.hp)+' / '+u.max+'　·　'+(u.reload>.05?'装填 '+u.reload.toFixed(1)+'s':'星弹就绪');$('ability').textContent='E　'+cars[u.type][8]+(u.skill>0?' '+Math.ceil(u.skill)+'s':'');$('ability').disabled=u.skill>0||paused||mode!=='battle';$('order').textContent='Q　'+(B.order?'队友跟随':'队友推进');$('pause').disabled=mode!=='battle';$('feed').textContent=B.toastTime>0?B.toast:'同步进度　我方 '+Math.floor(B.cap[0])+'%　对方 '+Math.floor(B.cap[1])+'%';$('wallet').textContent='合金 ◈ '+db.credits}
function modal(title,body,actions){$('vt').textContent=title;$('vb').textContent=body;$('options').replaceChildren();for(let [label,fn] of actions)$('options').append(btn(label,fn));$('veil').hidden=false}
function pause(){if(mode!=='battle')return;paused=!paused;trigger=false;keys.clear();if(paused){checkpoint();modal('战场暂停',brief[B.rule],[['继续战斗',pause],[B?.steel&&!B.campaign?'结束试验并回车库':'保存并回车库',()=>{checkpoint();preview=db.car;garage()}]])}else $('veil').hidden=true;hud()}
$('pause').onclick=pause;$('order').onclick=order;$('ability').onclick=skill;$('sound').onclick=()=>{ac??=new AudioContext();ac.resume();audio=!audio;$('sound').textContent='音效 '+(audio?'开':'关');beep(460)};
function view(){if(!B)return;B.camera=((B.camera??Number(first))+1)%3;first=B.camera===1;B.first=first;draw();checkpoint()}$('view').onclick=view;
const field=$('field');
let touchAim=null;
function canAim(){return mode==='battle'&&!paused&&B}
function look(dx,dy){
 const u=player();
 if(B.steel){u.want+=dx*.008;u.pitch=clamp(u.pitch-dy*.003,-.4,.4)}
 else u.aim+=dx*.008;
}
field.onpointermove=e=>{
 if(!canAim())return;
 if(e.pointerType==='mouse'){look(e.movementX||0,e.movementY||0);return}
 if(touchAim?.id!==e.pointerId)return;
 look(e.clientX-touchAim.x,e.clientY-touchAim.y);
 touchAim.x=e.clientX;touchAim.y=e.clientY;
 if(Math.hypot(e.clientX-touchAim.startX,e.clientY-touchAim.startY)>3)touchAim.dragged=true;
};
field.onpointerdown=e=>{
 if(!canAim()||e.button!==0)return;
 if(e.pointerType==='mouse'){
  if(B.steel)shotTap=true;else trigger=true;
  field.setPointerCapture(e.pointerId);
 }else{
  touchAim={id:e.pointerId,startX:e.clientX,startY:e.clientY,x:e.clientX,y:e.clientY,dragged:false};
  field.setPointerCapture(e.pointerId);
  if(!B.steel)trigger=true;
 }
};
field.onpointerup=e=>{
 if(touchAim?.id===e.pointerId){
  if(canAim()&&B.steel&&!touchAim.dragged)shotTap=true;
  touchAim=null;
 }
 trigger=false;
};
field.onpointercancel=()=>{touchAim=null;trigger=false};
for(let b of document.querySelectorAll('[data-key]')){b.onpointerdown=e=>{e.preventDefault();keys.add(b.dataset.key);if(B?.steel&&b.dataset.key===' ')shotTap=true;b.setPointerCapture(e.pointerId)};b.onpointerup=b.onpointercancel=()=>keys.delete(b.dataset.key)}
document.addEventListener('keydown',e=>{if(mode!=='battle')return;let k=e.key.toLowerCase();if(k==='p'||k==='escape'){if(!e.repeat)pause();return}if(paused)return;if([' ','arrowleft','arrowright','arrowup','arrowdown'].includes(k))e.preventDefault();keys.add(k);if(!e.repeat){if(B.steel&&k===' ')shotTap=true;if(B.steel&&k==='r')prepareCore(player());if(k==='v')view();if(k==='e')skill();if(k==='q')order()}});document.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{if(mode==='battle'&&!paused)pause()});window.addEventListener('pagehide',checkpoint);

$('exportSave').onclick=()=>{const link=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify({format:'starforge-save-v1',data:db})],{type:'application/json'}));link.href=url;link.download='星铸装甲-进度-'+Date.now()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),3000)};
$('importSave').onclick=()=>$('pickSave').click();
$('pickSave').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(f.size>2000000)throw Error();const p=JSON.parse(await f.text()),d=p.data;
if(p.format!=='starforge-save-v1')throw Error();migrateSave(d);
if(!confirm('用此文件中的进度替换本设备存档？'))return;db=d;store();preview=db.car;garage();$('notice').textContent='进度已导入。'}catch{$('notice').textContent='导入失败，请选择本游戏导出的进度文件。'}};
$('trial').onclick=()=>startSteel(preview);$('coreBtn').onclick=()=>prepareCore(player());$('assist').onchange=e=>assist=e.target.checked;garage();let last=0,acc=0;function loop(t){let dt=Math.min(.15,(t-last)/1000);last=t;if(mode==='battle'&&!paused){acc+=dt;while(acc>=1/60){step(1/60);acc-=1/60}draw()}else{engineSound(false);acc=0;if(mode==='garage')renderGarage()}requestAnimationFrame(loop)}requestAnimationFrame(loop)