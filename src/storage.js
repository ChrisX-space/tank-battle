function migrateSave(d){
 const integer=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
 const finite=(o,keys)=>keys.every(k=>Number.isFinite(o[k]));
 if(!d||!integer(d.version??1,2)||!integer(d.credits,1e9)||!Array.isArray(d.owned)||!d.owned.includes(d.car)||!d.owned.every(x=>integer(x,5))||!integer(d.pick,11)||d.mods?.length!==3||!d.mods.every(x=>integer(x,3))||d.stars?.length!==12||!d.stars.every(x=>integer(x,3)))throw Error('车库数据无效');
 let b=d.saved;if(b){if(!integer(b.m,11)||!integer(b.rule,2)||!integer(b.control,9)||!finite(b,['elapsed','clock'])||b.units?.length!==10||!Array.isArray(b.bullets)||b.bullets.length>2000||b.cap?.length!==2||!b.cap.every(Number.isFinite))throw Error('战场数据无效');
 for(let [i,u] of b.units.entries())if(u.id!==i||!integer(u.team,1)||!integer(u.type,5)||!finite(u,['x','y','hp','max','speed','damage','delay','body','aim','reload','skill'])||u.max<=0||u.hp<0||u.hp>u.max||u.x<0||u.x>=(b.campaign?1536:768)||u.y<0||u.y>=(b.campaign?1152:448))throw Error('车辆数据无效');
 for(let s of b.bullets)if(!finite(s,['x','y','vx','vy','life','d'])||!integer(s.id,9))throw Error('弹道数据无效');
 for(let [key,hp] of Object.entries(b.walls||{}))if(!integer(+key,b.campaign?1727:335)||!Number.isFinite(hp)||hp<0||hp>(b.campaign?75:42))throw Error('地图数据无效');
 if(b.campaign&&(!b.steel||!b.stats||b.reserve?.length!==11||b.charges?.length!==11||!b.reserve.every(x=>integer(x,2))||!b.charges.every(Number.isFinite)))throw Error("战役存档无效");
 b.camera=integer(b.camera,2)?b.camera:Number(!!b.first);b.walls??={}}
 d.version=2;return d
}
function loadGarage(){for(let key of ['sf-3d-campaign','sf-3d-backup']){try{let text=localStorage.getItem(key);if(text)return migrateSave(JSON.parse(text))}catch{}}return defaultDB()}
