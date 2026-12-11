// Arcade test-range rules. Distances use game units and all timers use seconds.
const STEEL={duration:270,speed:.65,reverse:.45,accel:17,brake:32,hull:1.05,turret:1.45,reload:[3.8,2.5,6.5,2,3.6,5.7],damage:[47,38,65,36,46,58],range:[330,265,390,275,315,375],charge:90,bonus:8,stock:2,searchThrottle:.55,prep:.85,mult:4.5,armor:[.65,1,1.5],shell:310,spread:.055,settle:1.1,lanes:[180,377,570,765,955]};
let steelRequest=false,steelTerrain=null,assist=false,shotTap=false,headless=false;
const hills=[[700,296,130,105,72],[804,660,110,85,90],[972,915,125,100,50],[520,830,100,130,-24],[1020,390,110,110,-19]];
function groundZ(x,y){let h=0;for(let [a,b,w,d,z] of hills){let r=((x-a)/w)**2+((y-b)/d)**2;if(r<1)h+=z*(1-r)**2}return h}
function grade(x,y,a){return (groundZ(x+5*Math.cos(a),y+5*Math.sin(a))-groundZ(x,y))/5}
function grove(x,y){return ((x-562)/100)**2+((y-380)/100)**2<1||((x-960)/110)**2+((y-777)/85)**2<1}
function solidAt(x,y,z){if(z<=groundZ(x,y)||x<0||x>=W||y<0||y>=H)return true;let i=(y>>5)*C+(x>>5);return grid[i]&&z<groundZ(x,y)+(B.walls[i]===undefined?20:12)}
function canSee(u,v){let d=dist(u,v);if(d>480||(grove(v.x,v.y)&&v.exposed<=0&&d>180))return false;let a=groundZ(u.x,u.y)+11,b=groundZ(v.x,v.y)+10,n=Math.ceil(d/10);for(let i=1;i<n;i++){let f=i/n;if(solidAt(u.x+(v.x-u.x)*f,u.y+(v.y-u.y)*f,a+(b-a)*f))return false}return true}
const angleDiff=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),approach=(a,b,step)=>a+Math.max(-step,Math.min(step,b-a));
function mapSteel(){C=48;R=36;W=C*T;H=R*T;grid=new Uint8Array(C*R);routes.clear();map=maps[0];for(let j=0;j<5;j++)for(let [x,dy] of [[17,-1],[29,1],[21,2],[26,-2]]){let row=Math.floor(STEEL.lanes[j]/T)+dy;grid[row*C+x]=1;grid[row*C+x+1]=1}}
function startSteel(type=preview){steelRequest=true;launch(0);steelRequest=false;B.steel=true;mapSteel();B.clock=STEEL.duration;B.stats={contact:null,shots:0,hits:0,kills:0,core:0,cover:0,crowded:0,samples:0};B.reserve=Array(11).fill(2);B.charges=Array(11).fill(90);B.points=[0,0];for(let u of B.units){u.type=u.id===0?type:(u.id+type)%6;let v=cars[u.type];Object.assign(u,{x:u.team?W-77:77,y:STEEL.lanes[u.id%5],hp:v[2],max:v[2],speed:v[3]*STEEL.speed,delay:STEEL.reload[u.type],damage:STEEL.damage[u.type],velocity:0,stable:1,exposed:0,pitch:0,want:u.team?Math.PI:0,reload:0,prep:0,state:'搜索',think:0,seen:null,way:null})}B.toast='W/S 驾驶，A/D 转车体，拖动画面瞄准，空格单发；R 准备星核。';B.toastTime=8;$('sector').textContent='裂脊盆地 / 钢铁博弈 5V5';$('steelTools').hidden=false;hud();draw()}
function driveSteel(u,throttle,turn,dt){u.body+=turn*STEEL.hull*dt*Math.sqrt(u.speed/45);let slope=grade(u.x,u.y,u.body),v=u.speed*(throttle<0?STEEL.reverse:1)*throttle/(1+2*Math.max(0,slope*Math.sign(throttle)));u.velocity=approach(u.velocity,v,(throttle?STEEL.accel:STEEL.brake)*dt);let x=u.x+Math.cos(u.body)*u.velocity*dt,y=u.y+Math.sin(u.body)*u.velocity*dt;if(clear(x,y)){u.x=x;u.y=y}else u.velocity=0;u.stable=approach(u.stable,Math.abs(u.velocity)<2?1:0,dt/STEEL.settle)}
function visibleTarget(u){let best=null,d=Infinity;for(let v of B.units)if(v.hp>0&&v.team!==u.team&&dist(u,v)<d&&canSee(u,v)){best=v;d=dist(u,v)}return best}
function slot(u){return u.id===B.control?10:u.id}
function shotSpread(u){return STEEL.spread*(1-u.stable)}
function fireSteel(u,core=false){if(u.reload>0||u.prep>0)return;u.reload=u.delay;u.tf=.13;u.exposed=4;let a=u.aim+(Math.random()-.5)*shotSpread(u),d=u.damage*(core?STEEL.mult:1);B.bullets.push({x:u.x+12*Math.cos(a),y:u.y+12*Math.sin(a),z:groundZ(u.x,u.y)+11,vx:Math.cos(a)*STEEL.shell,vy:Math.sin(a)*STEEL.shell,vz:Math.tan(u.pitch)*STEEL.shell,life:2.2,id:u.id,team:u.team,slot:slot(u),k:u.type,d,core});B.stats.shots++;if(core){B.reserve[slot(u)]--;B.charges[slot(u)]=90;B.stats.core++;if(u===player())B.stats.playerCore=(B.stats.playerCore||0)+1;plume(u.x,u.y,12,'#f9d289','fire',7)}if(u.id===B.control||dist(u,player())<300)beep(core?60:95,core?.42:.24,'sawtooth')}
function prepareCore(u){if((headless||u!==player()||!assist)&&u.reload<=0&&u.prep<=0&&B.reserve[slot(u)]>0&&B.charges[slot(u)]<=0){u.prep=STEEL.prep;return true}return false}
function steelImpact(b,u){let a=Math.abs(angleDiff(u.body,Math.atan2(-b.vy,-b.vx))),front=a<.83,rear=a>2.28;
 let ric=!b.core&&front&&a>.66&&Math.random()<.26,blocked=!b.core&&u.type===2&&front&&Math.random()<.12;
 let kind=b.core?'星核贯穿':ric?'跳弹':blocked?'未击穿':rear?'弱点命中':'有效命中';
 let damage=ric||blocked?0:b.d*(b.core?1:STEEL.armor[front?0:rear?2:1]);if(damage){B.stats.firstHit??=B.elapsed;u.hitCount=(u.hitCount||0)+1;hurt(u,damage,b.id);B.stats.hits++;if(!b.core)B.charges[b.slot]=Math.max(0,B.charges[b.slot]-8);if(u.hp===0){B.stats.kills++;B.stats.killingHits=(B.stats.killingHits||0)+u.hitCount}if(b.id===B.control)B.hits++}
 burst(u.x,u.y,b.core?'#fff1a6':ric?'#c0e7ff':rear?'#ffac76':'#d1cbb4',b.core?22:8);
 if(b.id===B.control||u.id===B.control){note(u.hp===0?'击毁 · '+kind:kind,1.8);beep(b.core?120:ric?770:blocked?210:rear?520:320,.15)}
}
function navigateSteel(u,dest){let wanted=(Math.floor(dest.y/T))*C+Math.floor(dest.x/T),start=(u.y>>5)*C+(u.x>>5);if(start===wanted)return dest;
 let cache=u.pathCache;
 if(cache&&cache.goal===wanted&&cache.revision===B.revision&&cache.next[start]!==undefined)return center(cache.next[start]);
 if(grid[wanted]){let free=adj(wanted).filter(k=>!grid[k]);if(!free.length)return u;wanted=free[0]}
 const score=new Map([[start,0]]),parent=new Map(),heap=[];
 function push(k,rank){let i=heap.length;heap.push(null);while(i){let p=(i-1)>>1;if(heap[p].rank<=rank)break;heap[i]=heap[p];i=p}heap[i]={k,rank}}
 function pop(){let first=heap[0],last=heap.pop();if(heap.length){let i=0;while(2*i+1<heap.length){let j=2*i+1;if(j+1<heap.length&&heap[j+1].rank<heap[j].rank)j++;if(last.rank<=heap[j].rank)break;heap[i]=heap[j];i=j}heap[i]=last}return first.k}
 function center(k){return {x:(k%C+.5)*T,y:(Math.floor(k/C)+.5)*T}}
 push(start,0);while(heap.length){let k=pop();if(k===wanted){let next={};while(parent.has(k)){let prev=parent.get(k);next[prev]=k;k=prev}u.pathCache={goal:wanted,revision:B.revision,next};return next[start]===undefined?dest:center(next[start])}
 for(let j of adj(k)){if(grid[j])continue;let a=center(j),b=center(k),g=score.get(k)+1+.05*Math.abs(groundZ(a.x,a.y)-groundZ(b.x,b.y));if(g>=(score.get(j)??Infinity))continue;score.set(j,g);parent.set(j,k);push(j,g+Math.abs(j%C-wanted%C)+Math.abs(Math.floor(j/C)-Math.floor(wanted/C)))}}
 return u}
function planSteel(u){let enemy=visibleTarget(u),lane=STEEL.lanes[u.id%5],dir=u.team?-1:1,range=STEEL.range[u.type],dest={x:W/2+dir*65,y:lane+(H/2-lane)*clamp((B.elapsed-90)/70,0,.82)};u.target=enemy?.id??null;
 if(enemy){u.seen={x:enemy.x,y:enemy.y,time:B.elapsed};B.stats.contact??=B.elapsed}
 let memory=u.seen&&B.elapsed-u.seen.time<8?u.seen:null;u.state=enemy?'接近射位':memory?'重新定位':'搜索';
 if(memory){let dx=memory.x-u.x,dy=memory.y-u.y,d=Math.hypot(dx,dy)||1;
 if(u.reload>.55){u.state='寻找掩体';let best=Infinity;for(let k of B.coverCells){let x=(k%C+.5)*T,y=(Math.floor(k/C)+.5)*T;if(!grid[k])continue;let shelter={x:x-dir*32,y};let score=dist(u,shelter)+Math.abs(y-lane)*.6;if(score<best&&score<160&&clear(shelter.x,y)){best=score;dest=shelter;u.state='撤回掩体'}}if(best===Infinity)dest={x:u.x-dx/d*48,y:u.y-dy/d*48}}
 else if(enemy&&d<range){dest={x:u.x,y:u.y};u.state='瞄准'}else dest={x:memory.x-dx/d*(range-32),y:memory.y-dy/d*(range-32)}}
 if(!memory&&dist(u,dest)<65)u.state='控制目标';dest.x=clamp(dest.x,20,W-20);dest.y=clamp(dest.y,20,H-20);u.way=navigateSteel(u,dest);u.stop=dist(u,dest)<12;u.think=.42+u.id*.017}
function aiSteel(u,dt){u.think-=dt;if(u.think<=0)planSteel(u);let t=B.units[u.target];if(t&&t.hp&&canSee(u,t)){u.want=Math.atan2(t.y-u.y,t.x-u.x);u.pitch=Math.atan2(groundZ(t.x,t.y)-groundZ(u.x,u.y)-1,dist(u,t));if(u.state==='瞄准'&&u.stable>.65&&Math.abs(angleDiff(u.aim,u.want))<.075&&!u.prep){if(!prepareCore(u))fireSteel(u)}}else if(u.way)u.want=Math.atan2(u.way.y-u.y,u.way.x-u.x);
 let d=u.way?angleDiff(u.body,Math.atan2(u.way.y-u.y,u.way.x-u.x)):0;driveSteel(u,u.stop?0:Math.abs(d)<1?(u.state==="搜索"?STEEL.searchThrottle:1):0,u.stop?0:clamp(d*2,-1,1),dt)}
function tickSteel(dt){B.coverCells??=Array.from(grid.keys()).filter(i=>grid[i]);B.elapsed+=dt;B.clock-=dt;B.toastTime-=dt;for(let i=0;i<11;i++)B.charges[i]=Math.max(0,B.charges[i]-dt);
 for(let u of B.units){if(!u.hp)continue;let old=u.reload;u.reload=Math.max(0,old-dt);if(old&&u.reload===0&&u===player())beep(580,.08);u.tf-=dt;u.exposed-=dt;if(u.prep>0){u.prep-=dt;if(u.prep<=0)fireSteel(u,true)}
 if(u!==player()||headless)aiSteel(u,dt);else{let forward=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown')),turn=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));driveSteel(u,forward,turn,dt);u.want+=(Number(keys.has("l"))-Number(keys.has("j")))*dt*STEEL.turret;u.pitch=clamp(u.pitch+(Number(keys.has("i"))-Number(keys.has("k")))*dt*.35,-.4,.4);if(assist&&!u.prep){let t=visibleTarget(u);if(t){u.want=Math.atan2(t.y-u.y,t.x-u.x);u.pitch=Math.atan2(groundZ(t.x,t.y)-groundZ(u.x,u.y),dist(t,u))}}if(shotTap){fireSteel(u);shotTap=false}}
 if(u.prep<=0)u.aim+=clamp(angleDiff(u.aim,u.want),-STEEL.turret*dt,STEEL.turret*dt)}
 for(let b of B.bullets){b.life-=dt;let n=Math.ceil(dt*STEEL.shell/3);for(let i=0;i<n&&b.life>0;i++){b.x+=b.vx*dt/n;b.y+=b.vy*dt/n;b.z+=b.vz*dt/n;if(solidAt(b.x,b.y,b.z)){let k=(b.y>>5)*C+(b.x>>5);if(grid[k]&&b.z>groundZ(b.x,b.y)){B.walls[k]=Math.max(0,(B.walls[k]??75)-b.d);if(!B.walls[k]){grid[k]=0;B.revision=(B.revision||0)+1;routes.clear();plume(b.x,b.y,9,'#a99775','chip',14)}}b.life=0;break}let t=B.units.find(u=>u.hp&&u.team!==b.team&&Math.abs(b.z-groundZ(u.x,u.y)-8)<9&&dist(u,b)<12);if(t){steelImpact(b,t);b.life=0}}}B.bullets=B.bullets.filter(b=>b.life>0);
 for(let f of sparks){f.x+=f.vx*dt;f.y+=f.vy*dt;f.t-=dt}sparks=sparks.filter(f=>f.t>0);
 let alive=B.units.filter(u=>u.hp>0);for(let [i,u] of alive.entries())for(let v of alive.slice(i+1)){let d=dist(u,v);if(d>=25)continue;let k=(25-d)*dt/(d||1);for(let [a,n] of [[u,1],[v,-1]]){let x=a.x+(u.x-v.x)*k*n,y=a.y+(u.y-v.y)*k*n;if(clear(x,y)){a.x=x;a.y=y}}}
 if(Math.floor(B.elapsed)!==Math.floor(B.elapsed-dt)){B.stats.samples++;B.stats.cover+=alive.filter(u=>u.state==='撤回掩体'&&u.reload>0).length;B.stats.crowded+=alive.filter(u=>alive.some(v=>v!==u&&v.team===u.team&&dist(u,v)<35)).length;for(let u of alive)if(Math.abs(u.x-W/2)<112)B.points[u.team]++}
 if(!alive.some(u=>!u.team)||!alive.some(u=>u.team)||B.clock<=0){mode='result';if(!headless)modal((alive.some(u=>!u.team)&&(!alive.some(u=>u.team)||B.points[0]>B.points[1]))?'试验胜利':B.points[0]===B.points[1]&&alive.some(u=>!u.team)?'平局':'试验落败',B.points.join(' : ')+'　中线控制积分 · '+Math.round(B.elapsed)+' 秒 · 击毁 '+B.stats.kills,[['返回车库',garage],['再试一次',()=>startSteel(player().type)]]);return}
 if(!headless&&Math.floor(B.elapsed*8)!==Math.floor((B.elapsed-dt)*8))hud()}
