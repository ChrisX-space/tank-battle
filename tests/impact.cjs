const vm=require('vm'),fs=require('fs'),noop=()=>{},ctx=new Proxy({},{get:()=>noop}),els={};
function el(){return {getContext:()=>ctx,append:noop,replaceChildren:noop,addEventListener:noop}}
let js=['storage','impact','steel','game'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n').split("garage();let last=0,acc=0;")[0];
const env={console,document:{getElementById:k=>els[k]??=el(),createElement:el,addEventListener:noop,querySelectorAll:()=>[]},window:{addEventListener:noop},localStorage:{getItem:noop,setItem:noop},renderGarage:noop,renderBattle:noop,plume:noop};

vm.runInNewContext(js+`
startSteel(0);let t=B.units[5],u=player();
for(let [kind,angle,roll,type,core,hp,expected] of [['有效命中',1.5,.95,0,false,100,20],['未击穿',0,0,2,false,100,0],['跳弹',.73,0,0,false,100,0],['弱点命中',3,.95,0,false,100,30],['星核贯穿',0,.95,0,true,100,20],['有效命中',1.5,.95,0,false,3,3]]){
 t.x=u.x+60;t.y=u.y;t.body=angle;t.type=type;t.hp=hp;t.max=100;t.guard=0;Math.random=()=>roll;
 steelImpact({vx:-1,vy:0,d:20,slot:10,id:u.id,k:0,team:0,core},t);
 let e=hitEvents.at(-1);if(e.kind!==kind||e.amount!==expected||e.dead!==(t.hp===0))throw Error(kind);
 let label='';impactHud(new Proxy({canvas:{width:768,height:448},measureText:()=>({width:100}),fillText:s=>label=s},{get:(o,k)=>o[k]||(()=>{})}));
 if(!label.includes(hitStyles[kind][0])||(expected&&!label.includes('−'+expected))||(e.dead&&!label.includes('击毁')))throw Error(label);
 console.log(label)
}`,env)
