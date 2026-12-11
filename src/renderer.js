// Shared mesh batches keep the simulation free of GPU objects.
const geometries={box:new THREE.BoxGeometry(1,1,1),drum:new THREE.CylinderGeometry(.5,.5,1,10),cone:new THREE.ConeGeometry(.5,1,6),stone:new THREE.IcosahedronGeometry(.5,0)};
const temp=new THREE.Object3D(), tint=new THREE.Color(),point3=new THREE.Vector3();
function viewport(id,background){
 const renderer=new THREE.WebGLRenderer({canvas:$(id),antialias:true,alpha:false});
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const scene=new THREE.Scene(); scene.background=new THREE.Color(background);
 const sky=new THREE.HemisphereLight(0xfff2d6,0x777c65,1.8),sun=new THREE.DirectionalLight(0xffe3b0,2);
 scene.add(sky,sun,sun.target);sun.castShadow=true;sun.shadow.bias=-.0005;
 Object.assign(sun.shadow.camera,{left:-130,right:130,top:130,bottom:-130,far:500});sun.shadow.camera.updateProjectionMatrix();
 const batches={};for(const [key,geo] of Object.entries(geometries)){
 let mesh=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({flatShading:true,roughness:.87}),2600);mesh.count=0;mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);batches[key]=mesh}
 return {id,renderer,scene,sun,batches,cam:new THREE.PerspectiveCamera(54,1,.25,2000),top:new THREE.OrthographicCamera(-300,300,175,-175,.5,1200)}
}
function frame(v){let el=$(v.id),w=el.clientWidth||440,h=el.clientHeight||210,q=$('quality').selectedIndex,r=Math.min(window.devicePixelRatio||1,[.8,1,1.5,2][q]);if(v.size!==[w,h,r,q].join()){v.size=[w,h,r,q].join();v.renderer.setPixelRatio(r);v.renderer.setSize(w,h,false);v.renderer.shadowMap.enabled=q>=2;v.cam.aspect=w/h;v.cam.updateProjectionMatrix();v.top.left=-240*w/h;v.top.right=-v.top.left;v.top.top=240;v.top.bottom=-240;v.top.updateProjectionMatrix()}for(let m of Object.values(v.batches))m.count=0}
function part(v,x,y,z,l,h,w,color,angle=0,shape='box',roll=0){let mesh=v.batches[shape],i=mesh.count;if(i>=2600)return;temp.position.set(x,z+(v===world&&B?.steel?groundZ(x,y):0),y);temp.scale.set(l,h,w);temp.rotation.set(0,-angle,roll,'YXZ');temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix);mesh.setColorAt(i,tint.set(color));mesh.count++}
function paint(v,cam){for(let m of Object.values(v.batches)){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}v.renderer.render(v.scene,cam)}
function light(v,x,y){v.sun.position.set(x-85,175,y+75);v.sun.target.position.set(x,0,y)}
let bay,world,spin=.5,firstDrag=null;
function tank(v,u,time){
 const classId=u.type,dead=u.hp<=0,base=dead?'#545448':u.team?'#b97961':cars[classId][9],dark='#394940',steel='#657166';
 const length=[21,19,25,21,23,25][classId],wide=[14,11,18,13,15,17][classId];
 function local(f,side,z,l,h,w,col,yaw=u.body,shape='box',roll=0){part(v,u.x+f*Math.cos(yaw)-side*Math.sin(yaw),u.y+f*Math.sin(yaw)+side*Math.cos(yaw),z,l,h,w,col,yaw,shape,roll)}
 let trackPhase=history.get(u.id)?.travel||0;
 for(let side of [-1,1]){local(0,side*wide*.46,2.6,length,4.8,3.5,dark);for(let k=0;k<5;k++){let f=(k-2)*length*.18;local(f,side*wide*.55,2.5,3,3,3,steel,u.body,'stone',trackPhase)}}
 local(0,0,5,length-1,5,wide,base,u.body,'box',(history.get(u.id)?.lean||0)+(B?.steel?Math.atan(grade(u.x,u.y,u.body)):0));local(0,0,8,length*.73,2,wide*.88,base);
 local(-length*.33,0,9,4,.7,wide*.6,dark);for(let k=-2;k<=2;k++)local(-length*.34,k*1.4,9.5,3,.5,.6,steel);local(-3,1,13.8,3,.6,2,'#e4d3a1',u.aim);
 let a=u.aim,recoil=Math.max(0,u.tf||0)*13;
 local(0,0,10,wide*.85,5,wide*.8,base,a,classId===2?'box':'drum');local(-2,0,13,4,1,4,steel,a,'drum');
 for(let y of classId===3?[-2,2]:[0])local(10-recoil,y,10.7,classId===5?21:16,classId===2?2.8:1.7,2,dark,a,'box',B?.steel?u.pitch:0);
 if(classId===4)local(-6,4,11,4,4,4,'#e7dbb5');if(classId===1)local(-5,-3,14,.6,8,.6,dark);
 if(u.tf>0)local(20,0,10.7,5,3,3,'#ffe088',a,'stone');
}
function renderGarage(){if(!bay){bay=viewport('hangar',0x31463a);let el=$('hangar');el.style.touchAction='none';el.onpointerdown=e=>{firstDrag=e.clientX;el.setPointerCapture(e.pointerId)};el.onpointermove=e=>{if(firstDrag!==null){spin+=(e.clientX-firstDrag)*.012;firstDrag=e.clientX}};el.onpointerup=el.onpointercancel=()=>firstDrag=null}
 frame(bay);light(bay,0,0);part(bay,0,0,-2,75,4,54,'#536054');for(let i=-3;i<=3;i++)part(bay,i*8,24,.2,4,.5,2,'#dcba73');tank(bay,{type:preview,x:0,y:0,hp:1,body:0,aim:-.12},0);let t=spin+performance.now()*.00009;bay.cam.position.set(Math.cos(t)*43,23,Math.sin(t)*43);bay.cam.lookAt(0,6,0);paint(bay,bay.cam)}
function drawSteelReticle(g,u,cam){
 const x=g.canvas.width/2,y=g.canvas.height/2;
 const focal=y/Math.tan(THREE.MathUtils.degToRad(cam.fov/2));
 const gap=4+focal*Math.tan(shotSpread(u)/2);
 g.save();g.lineCap='round';g.beginPath();
 for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){
  g.moveTo(x+dx*gap,y+dy*gap);
  g.lineTo(x+dx*(gap+6),y+dy*(gap+6));
 }
 g.strokeStyle='#283028';g.lineWidth=3.5;g.stroke();
 g.strokeStyle='#fff4cd';g.lineWidth=1.5;g.stroke();
 g.fillStyle='#fff4cd';g.fillRect(x-1,y-1,2,2);g.restore();
}
function renderBattle(){world??=viewport('field',0xc5c7b7);let v=world;frame(v);let u=player(),a=u.aim,cs=Math.cos(a),sn=Math.sin(a),zone=B.m%6;light(v,u.x,u.y);v.scene.fog??=new THREE.FogExp2(0xc5c7b7,.0017);
 part(v,W/2,H/2,-5,3400,3,3400,map[1]);for(let k=0;k<40;k++){let angle=k*Math.PI/20;part(v,W/2+920*Math.cos(angle),H/2+800*Math.sin(angle),-10,230,100+100*hash(k+6),210,'#83958a',angle,'cone')}
 if(B.steel)basinMesh(v);else{if(steelTerrain)steelTerrain.visible=false;part(v,W/2,H/2,-1,W,2,H,map[1])}for(let y of B.steel?[]:[48,208,400])part(v,W/2,y,.05,W,.15,25,map[4]);
 for(let i=0;i<150;i++){let x=hash(i+17)*W,y=hash(i+75)*H;part(v,x,y,.1,2+hash(i)*6,.3,1,map[2])}
 for(let i=0;i<grid.length;i++){let x=(i%C+.5)*T,y=(Math.floor(i/C)+.5)*T,d=B.walls[i]!==undefined;if(!grid[i]){if(d)part(v,x,y,1,15,3,12,map[3],i,'stone');continue}
 let h=d?11:18+hash(i)*9;part(v,x,y,h/2,31,h,31,map[3]);part(v,x,y,h,32,2,32,map[4]);for(let side of [-1,1]){part(v,x+side*15.6,y,h*.45,1.2,1.4,31,map[2]);part(v,x,y+side*15.6,h*.45,31,1.4,1.2,map[2])}if(d){part(v,x+15.6,y,h*.55,.6,6,2,'#463e36',0,'box',.4);continue}
 if(B.steel&&i%3===0){part(v,x,y,h+2,30,14,26,'#7c8070',i,'stone')}else if(zone===0){for(let k=0;k<3;k++){let tx=x+(hash(i+k*19)-.5)*19,ty=y+(hash(i+k*33+8)-.5)*19;part(v,tx,ty,h+5,3,9,3,'#655940');part(v,tx,ty,h+13,12,20,12,k%2?'#657a55':'#4c6755',i,'cone')}}else if(zone===2){part(v,x,y,h+4,19,14,18,'#b5cec8',i,'stone')}else if(zone===3){part(v,x,y,h+4,37,10,36,'#ab7356',Math.PI/4,'cone')}else if(zone===5){part(v,x,y,h+5,20,15,20,'#b0aaa4',0,'stone')}else{part(v,x,y,h+2,21,4,16,zone===4?'#d5e1d6':'#8b7250');for(let k=-1;k<=1;k++)part(v,x+k*5,y,h+4.2,2,1,11,map[3])}}
 for(let [p,col] of B.campaign?(B.rule===0?[[objectives.home,'#68a792'],[objectives.away,'#d9a54c']]:[[missionGoal(0),'#e6c87e']]):B.steel?[]:[[goal(0),'#d9a54c'],[flagA,'#68a792']]){if(B.campaign)for(let i=0;i<20;i++){let a=i*Math.PI/10;part(v,p.x+34*Math.cos(a),p.y+34*Math.sin(a),.6,6,1,2,col,a+Math.PI/2)}part(v,p.x,p.y,17,1,34,1,'#505e54');part(v,p.x,p.y+5,30,1,8,10,col)}
 if(B.drop)part(v,B.drop.x,B.drop.y,7,9,15,9,'#a6ceac',B.elapsed,'stone');
 effects(v,Math.min(.05,Math.max(0,B.elapsed-fxTime)));let top=B.camera===2;for(let t of B.units)if((t!==u||!first||top)&&(!B.steel||t.team===u.team||canSee(u,t)))tank(v,t,B.elapsed);
 for(let b of B.bullets)part(v,b.x,b.y,B.steel?b.z-groundZ(b.x,b.y):10,b.core?16:8,b.core?3:1,b.core?3:1,b.core?'#abfff6':'#ffe08c',Math.atan2(b.vy,b.vx));
 for(let f of sparks)part(v,f.x,f.y,2+f.t*16,2,2,2,f.col,f.t*5,'stone');
 if(B.steel)impactModels(v);let cam=top?v.top:v.cam;if(top){cam.position.set(W/2,550,H/2+.01);cam.lookAt(W/2,0,H/2)}else{let back=0;if(!first)for(let k=2;k<=48;k+=2){if(block(u.x-k*cs,u.y-k*sn))break;back=k}cam.position.set(u.x-back*cs,first?13:14+back*.27,u.y-back*sn);cam.lookAt(u.x+160*cs,10,u.y+160*sn)}
 if(B.steel){if(top){cam.zoom=.4;cam.updateProjectionMatrix()}else{cam.position.y+=groundZ(u.x,u.y);cam.lookAt(u.x+cs*160,groundZ(u.x,u.y)+11+160*Math.tan(u.pitch),u.y+sn*160)}}else if(top){cam.zoom=1;cam.updateProjectionMatrix()}if(!top&&u.tf>0)cam.position.y+=Math.sin(u.tf*120)*u.tf*4;paint(v,cam);let g=$('overlay3').getContext('2d');g.clearRect(0,0,W,H);
 if($('quality').selectedIndex>=2&&$('bloom').checked){g.save();g.globalCompositeOperation='lighter';for(let b of B.bullets){if(!sight(u,b))continue;point3.set(b.x,10,b.y).project(cam);if(Math.abs(point3.z)>1)continue;let x=(1+point3.x)*W/2,y=(1-point3.y)*H/2;let halo=g.createRadialGradient(x,y,0,x,y,7);halo.addColorStop(0,'#ffcb7899');halo.addColorStop(1,'#ffcb7800');g.fillStyle=halo;g.fillRect(x-7,y-7,14,14)}g.restore()}
 for(let t of B.units){if(!t.hp||t===u||!sight(u,t))continue;point3.set(t.x,19+(B.steel?groundZ(t.x,t.y):0),t.y).project(cam);if(Math.abs(point3.z)>=1)continue;let x=(point3.x+1)*384,y=(1-point3.y)*224;rect(g,x-15,y,30,4,'#273839');rect(g,x-14,y+1,28*t.hp/t.max,2,t.team?'#ffa684':'#aaf4d0')}
 if(B.steel)impactHud(g);if(!top){if(B.steel)drawSteelReticle(g,u,cam);else ring(g,384,224,8,'#fff8d8',1.5)}rect(g,16,405,160,29,'#21372edc');rect(g,22,427,147*u.hp/u.max,4,'#a8d4a8');g.fillStyle='#fff0cb';g.font='bold 12px monospace';g.fillText(cars[u.type][0]+'  '+Math.ceil(u.hp)+' / '+u.max,22,421)}
