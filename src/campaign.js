const objectives={home:{x:176,y:576},away:{x:1360,y:576},center:{x:768,y:576}};
function missionGoal(team){return B.rule===1?objectives.center:B.rule===2||team===1?objectives.home:objectives.away}
function buildSector(){
 mapSteel();map=maps[B.m%6];grid.fill(0);
 for(let [x,y,w,h] of map[5]){
  for(let j=Math.round(y*R/14);j<Math.round((y+h)*R/14);j++)for(let i=x*2;i<(x+w)*2;i++)grid[j*C+i]=1;
 }
 for(let p of Object.values(objectives))for(let k=0;k<grid.length;k++){
  if(Math.hypot((k%C+.5)*32-p.x,(Math.floor(k/C)+.5)*32-p.y)<88)grid[k]=0
 }
 for(let k in B.walls)if(!B.walls[k])grid[k]=0;
 B.coverCells=Array.from(grid.keys()).filter(i=>grid[i]);routes.clear()
}
function launch(m,snap){
 if(snap&&!snap.campaign){launchBase(m,snap);return}
 startSteel(db.car,m,true);
 if(snap){B=JSON.parse(JSON.stringify(snap));first=B.camera===1}
 buildSector();first=B.camera===1||(!B.camera&&B.first);shotTap=false;keys.clear();
 $('sector').textContent=missions[m]+' · '+map[0]+' / '+modes[B.rule];
 $('battle').classList.add('campaign');note(brief[B.rule]+'　移动鼠标瞄准，左键单发。',6);checkpoint();hud();draw()
}
function objectiveStatus(){
 let p=missionGoal(0),u=player(),bearing=angleDiff(u.aim,Math.atan2(p.y-u.y,p.x-u.x));
 let arrow=dist(u,p)<35?'◎':Math.abs(bearing)<.28?'↑':Math.abs(bearing)>2.75?'↓':bearing>0?'→':'←';
 return modes[B.rule]+' '+arrow+' '+Math.round(dist(u,p))+'　同步 '+Math.floor(B.cap[0])+'% / '+Math.floor(B.cap[1])+'%'
}
function campaignEnd(dt,alive){
 if(!alive.some(u=>u.team===0)||!alive.some(u=>u.team===1)){finish(alive.some(u=>!u.team),'一方车组已全部退场');return true}
 if(B.clock<=0){finish(B.rule===2,B.rule===2?'守卫时间达成':'限时内未夺取目标');return true}
 cap(dt);return mode==='result'
}

function campaignRelay(){if(B.m>=6){B.nextDrop??=9;if(!B.drop&&B.elapsed>=B.nextDrop){let cycle=Math.floor(B.elapsed/20);let pts=[{x:768,y:576},{x:740,y:576},{x:800,y:576}].filter(p=>clear(p.x,p.y));B.drop={...pts[cycle%pts.length]};note(shifts[B.m%3],4)}
if(B.drop){let u=player();if(dist(u,B.drop)<22){if(B.m%3===0)u.hp=Math.min(u.max,u.hp+48);else if(B.m%3===1)u.skill=0;else B.units.filter(a=>!a.team&&a.hp>0).forEach(a=>a.hp=Math.min(a.max,a.hp+20));burst(B.drop.x,B.drop.y,'#b5fff0',16);B.drop=null;B.nextDrop=B.elapsed+18;beep(740,.16);note('中继能量已接收。')}}}}
