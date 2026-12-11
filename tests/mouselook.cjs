const vm=require('vm'),fs=require('fs'),noop=()=>{},ctx=new Proxy({},{get:()=>noop}),els={};
function el(){return {setPointerCapture:noop,getContext:()=>ctx,append:noop,replaceChildren:noop,addEventListener:noop}}
let js=['storage','steel','game'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n').split("garage();let last=0,acc=0;")[0];
const env={console,document:{getElementById:k=>els[k]??=el(),createElement:el,addEventListener:noop,querySelectorAll:()=>[]},window:{addEventListener:noop},localStorage:{getItem:noop,setItem:noop},renderGarage:noop,renderBattle:noop,plume:noop};

vm.runInNewContext(js+`
headless=true;startSteel(0);let u=player(),a=u.want;
field.onpointermove({pointerType:'mouse',movementX:18,movementY:-9});
if(u.want<=a||u.pitch<=0||shotTap)throw Error('hover');
field.onpointerdown({pointerType:'mouse',button:0,pointerId:1});if(!shotTap)throw Error('click');shotTap=false;
field.onpointerup({pointerId:1});if(shotTap)throw Error('duplicate');
let ev={pointerType:'touch',button:0,pointerId:2,clientX:20,clientY:20};
field.onpointerdown(ev);field.onpointermove({...ev,clientX:40});field.onpointerup(ev);if(shotTap)throw Error('drag');
field.onpointerdown(ev);field.onpointerup(ev);if(!shotTap)throw Error('tap');
paused=true;a=u.want;field.onpointermove({pointerType:'mouse',movementX:88});if(u.want!==a)throw Error('pause');console.log('PASS hover yaw/pitch, single click, touch drag/tap, pause')
`,env)
