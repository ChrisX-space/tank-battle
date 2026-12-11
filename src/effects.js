// Presentation-only histories are discarded when a battle snapshot changes.
let fxBattle=null,history=new Map(),particles=[],fxTime=0,engine=null;
function plume(x,y,z,color,kind,count){
 for(let i=0;i<count;i++){let a=Math.random()*6.283,v=kind==='dust'?4:12+Math.random()*21;
 particles.push({x,y,z,dx:Math.cos(a)*v,dy:Math.sin(a)*v,dz:kind==='smoke'?9:4+Math.random()*15,color,kind,t:0,life:kind==='smoke'?1.3:.25+Math.random()*.55})}
 if(particles.length>480)particles.splice(0,particles.length-480)
}
function engineSound(moving){
 if(!audio||!ac||paused||mode!=='battle'){if(engine){engine.osc.stop();engine=null}return}
 if(!engine){let osc=ac.createOscillator(),gain=ac.createGain(),filter=ac.createBiquadFilter();osc.type='sawtooth';filter.frequency.value=145;osc.connect(filter);filter.connect(gain);gain.connect(ac.destination);osc.start();engine={osc,gain}}
 engine.osc.frequency.setTargetAtTime(moving?51:32,ac.currentTime,.12);engine.gain.gain.setTargetAtTime(.016,ac.currentTime,.1)
}
function effects(v,dt){if(fxBattle!==B){fxBattle=B;history.clear();particles=[];fxTime=0}
 let pulse=Math.floor(B.elapsed*7)!==Math.floor(fxTime*7);fxTime=B.elapsed;
 for(let u of B.units){let prev=history.get(u.id)||{x:u.x,y:u.y,hp:u.hp,travel:0},delta=Math.hypot(u.x-prev.x,u.y-prev.y);
 prev.travel+=delta*.32;prev.lean=(prev.lean||0)*.8+Math.min(.06,delta*.04)*.2;
 if(delta>.15&&pulse&&u.hp){plume(u.x-8*Math.cos(u.body),u.y-8*Math.sin(u.body),1,'#b29f7f','dust',2);if(u===player()&&audio)beep(67,.025,'triangle')}
 if(u.hp<prev.hp&&u===player())beep(104,.09,'square');
 if(!u.hp&&prev.hp){plume(u.x,u.y,6,'#ffb45c','fire',10);plume(u.x,u.y,4,'#544e45','chip',15);plume(u.x,u.y,8,'#635f57','smoke',9);beep(75,.24,'sawtooth')}
 if(pulse&&u.hp<u.max*.45){plume(u.x,u.y,10,'#737269','smoke',1);if(u.hp<u.max*.2)plume(u.x,u.y,8,'#dc8d50','fire',1)}
 if(u===player())engineSound(delta>.15);Object.assign(prev,{x:u.x,y:u.y,hp:u.hp});history.set(u.id,prev)}
 for(let f of particles){f.t+=dt;f.x+=f.dx*dt;f.y+=f.dy*dt;f.z+=f.dz*dt;if(f.kind==='chip')f.dz-=42*dt;let r=f.kind==='smoke'?2+f.t*5:f.kind==='dust'?1+f.t*2:3*(1-f.t/f.life);if(r>0)part(v,f.x,f.y,Math.max(0,f.z),r*2,r,r,f.color,f.t,'stone')}
 particles=particles.filter(f=>f.t<f.life)}
