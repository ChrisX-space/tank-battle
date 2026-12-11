// Combat confirms are presentation state; hit resolution remains in steelImpact.
const hitStyles={
 '有效命中':['普通命中','#ffc371',420,.10,'triangle'],
 '未击穿':['未击穿','#c0cace',112,.19,'triangle'],
 '跳弹':['跳弹','#a7def5',1220,.18,'sawtooth'],
 '弱点命中':['弱点命中','#ff9866',670,.15,'triangle'],
 '星核贯穿':['贯穿命中','#ffce58',78,.34,'sawtooth']
};
let hitScene=null,hitEvents=[];
function recordImpact(b,u,kind,before,playerId){
 if(headless)return;
 if(hitScene!==B){hitScene=B;hitEvents=[]}
 const outgoing=b.id===playerId,incoming=u.id===playerId;
 if(!outgoing&&!incoming&&!canSee(player(),u))return;
 let angle=Math.atan2(b.vy,b.vx),offset=angle-u.body+Math.PI;
 let e={target:u.id,kind,at:B.elapsed,outgoing,incoming,dead:u.hp<=0,
  amount:Math.ceil(before)-Math.ceil(u.hp),x:u.x-8*Math.cos(angle),y:u.y-8*Math.sin(angle),angle,offset};
 hitEvents.push(e);if(hitEvents.length>32)hitEvents.shift();
 let [label,color,f,d,wave]=hitStyles[kind];
 burst(e.x,e.y,color,kind==='未击穿'?3:b.core?22:9);
 if(outgoing||incoming){
  note((incoming?'受到':'')+(e.dead?'击毁 · ':'')+label+(e.amount?' −'+e.amount:''),1.5);
  beep(f,d,wave);if(e.dead&&outgoing){beep(780,.16,'sine');beep(980,.22,'sine')}
 }
}
function impactModels(v){
 if(hitScene!==B)return;
 hitEvents=hitEvents.filter(e=>B.elapsed-e.at<4);
 for(let e of hitEvents){
  let age=B.elapsed-e.at,t=B.units[e.target],col=hitStyles[e.kind][1];
  if(!e.incoming&&t.hp>0&&!canSee(player(),t))continue;
  if(e.kind==='跳弹'&&age<.3){
   const dir=e.angle+1.9;
   part(v,e.x+Math.cos(dir)*age*100,e.y+Math.sin(dir)*age*100,10+age*33,8,1,1,col,dir);
  }else if(e.kind==='星核贯穿'&&age<.45){
   const radius=3+age*51;
   for(let j=0;j<18;j++){let a=j*Math.PI/9;part(v,e.x+radius*Math.cos(a),e.y+radius*Math.sin(a),9,3,.8,1,col,a+Math.PI/2)}
   if(age<.17)part(v,e.x,e.y,10,9,9,9,'#fff3a8',age*8,'stone');
  }else if(e.amount&&age<.13){
   let size=e.kind==='弱点命中'?7:3;
   part(v,e.x,e.y,9,size,size,size,col,age*5,'stone');
  }
  if(e.amount&&t.hp>0){let a=t.body+e.offset;part(v,t.x+Math.cos(a)*6,t.y+Math.sin(a)*4,8.25,2.5,.35,2,'#4c4036',a,'stone')}
 }
}
function impactHud(g){
 if(hitScene!==B)return;let e=hitEvents.slice().reverse().find(h=>h.outgoing&&B.elapsed-h.at<1.25);
 if(!e)return;
 const age=B.elapsed-e.at,[label,col]=hitStyles[e.kind],x=g.canvas.width/2,y=g.canvas.height/2;
 g.save();g.globalAlpha=Math.min(1,(1.25-age)/.35);g.strokeStyle=col;g.lineWidth=2;
 if(age<.28){for(let a of [.785,2.356,3.927,5.498]){g.beginPath();g.moveTo(x+11*Math.cos(a),y+11*Math.sin(a));g.lineTo(x+17*Math.cos(a),y+17*Math.sin(a));g.stroke()}}
 let text=(e.dead?'击毁 · ':'')+label+(e.amount?'  −'+e.amount:'');
 g.font='bold 16px system-ui';g.textAlign='center';let width=g.measureText(text).width+24;
 g.fillStyle='#172921e8';g.fillRect(x-width/2,y+33,width,28);g.fillStyle=col;g.fillText(text,x,y+53);g.restore()
}
