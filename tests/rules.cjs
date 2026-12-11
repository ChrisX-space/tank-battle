const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let harness=fs.readFileSync('tests/sim.cjs','utf8').split('vm.runInNewContext(js+')[0];
eval(harness+`
env.assert=assert;vm.runInNewContext(js+\`
headless=true;startSteel(0);let u=player();driveSteel(u,1,0,.1);assert(u.velocity>0&&u.velocity<u.speed);
let forward=u.velocity;driveSteel(u,0,0,.01);assert(u.velocity>0&&u.velocity<forward);
assert(!canSee({x:540,y:296},{x:850,y:296,exposed:2}));assert(solidAt(700,296,12));assert(!solidAt(700,296,90));
assert(!canSee({x:300,y:380},{x:562,y:380,exposed:0}));assert(canSee({x:300,y:380},{x:562,y:380,exposed:2}));
B.reserve[10]=2;for(let i=0;i<2;i++){u.reload=0;B.charges[10]=0;assert(prepareCore(u));u.prep=0;u.aim=Math.PI;fireSteel(u,true);assert.equal(B.reserve[10],1-i)}
u.reload=0;B.charges[10]=0;assert(!prepareCore(u));console.log('PASS acceleration, braking, ridge height/LOS, grove/reveal, missed rounds spend shared player stock');
\`,env)`)
