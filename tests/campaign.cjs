const vm=require('vm'),fs=require('fs'),noop=()=>{},ctx=new Proxy({},{get:()=>noop}),els={};
function el(){return {classList:{add:noop,remove:noop},getContext:()=>ctx,append:noop,replaceChildren:noop,addEventListener:noop}}
let js=['storage','steel','campaign','game'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n').split("garage();let last=0,acc=0;")[0];
const env={console,document:{getElementById:k=>els[k]??=el(),createElement:el,addEventListener:noop,querySelectorAll:()=>[]},window:{addEventListener:noop},localStorage:{getItem:noop,setItem:noop},renderGarage:noop,renderBattle:noop,plume:noop};

vm.runInNewContext(js+`
headless=true;let layouts=new Set();
for(let m=0;m<12;m++){launch(m);if(B.m!==m||!B.campaign||B.units.length!==10)throw Error('start');layouts.add(grid.join(''));
 for(let n=0;n<120;n++)tickSteel(1/60);checkpoint();let d=migrateSave(JSON.parse(JSON.stringify(db)));launch(m,d.saved);
 if(B.elapsed<1.9||B.rule!==modeOf(m))throw Error('restore');
 if(m>=6){B.elapsed=12;campaignRelay();if(!B.drop)throw Error('relay')}
 if(B.rule===2){B.clock=.01;tickSteel(.02)}else{let u=player(),g=missionGoal(0);u.x=g.x;u.y=g.y;B.cap[0]=99.99;cap(.1)}
 if(mode!=='result'||!db.stars[m]||db.saved!==null)throw Error('settlement '+m);garage()}
 if(layouts.size!==6||db.pick!==11)throw Error('maps/progression');console.log('PASS 12 normal starts, six distinct layouts, save migration & resume, 3 victory modes, six relay missions, rewards & unlocks.')
`,env)
