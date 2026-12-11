const vm=require('vm'),fs=require('fs'),noop=()=>{},ctx=new Proxy({},{get:()=>noop}),els={};
function el(){return {getContext:()=>ctx,append:noop,replaceChildren:noop,addEventListener:noop}}
let js=['storage','steel','game'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n').split("garage();let last=0,acc=0;")[0];
const env={console,document:{getElementById:k=>els[k]??=el(),createElement:el,addEventListener:noop,querySelectorAll:()=>[]},window:{addEventListener:noop},localStorage:{getItem:noop,setItem:noop},renderGarage:noop,renderBattle:noop,plume:noop};
vm.runInNewContext(js+`
headless=true;
const impact=steelImpact;steelImpact=function(b,u){let hp=u.hp;impact(b,u);if(u.hp<hp){if(b.core)u.coreHit=true;else u.ordinary=(u.ordinary||0)+1;if(!u.hp&&!u.coreHit){B.stats.normalKills=(B.stats.normalKills||0)+1;B.stats.normalHits=(B.stats.normalHits||0)+u.ordinary}}};
let seed=189143;Math.random=()=>{seed=seed*16807%2147483647;return seed/2147483647};
for(let type=0;type<6;type++){startSteel(type);while(mode==='battle')tickSteel(1/30);let s=B.stats;console.log(JSON.stringify({type,time:B.elapsed,contact:s.contact,firstHit:s.firstHit,killingHits:s.killingHits,normalKills:s.normalKills||0,normalHits:s.normalHits||0,playerCore:s.playerCore||0,kills:s.kills,hits:s.hits,core:s.core,cover:s.cover/s.samples,near:s.crowded/s.samples,points:B.points}))}`,env)
