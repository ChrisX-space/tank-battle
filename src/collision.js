// Find the first collision along the whole frame segment, including grazing hits.
function sweepStar(b,dt){
 const dx=b.vx*dt,dy=b.vy*dt,length2=dx*dx+dy*dy;
 let time=1,target=null,wall=null;
 if(!length2)return {target,wall};
 const x0=Math.floor(Math.min(b.x,b.x+dx)/T),x1=Math.floor(Math.max(b.x,b.x+dx)/T);
 const y0=Math.floor(Math.min(b.y,b.y+dy)/T),y1=Math.floor(Math.max(b.y,b.y+dy)/T);
 function slab(p,d,min,max){return d===0?(p>=min&&p<=max?[-Infinity,Infinity]:[Infinity,-Infinity]):[Math.min((min-p)/d,(max-p)/d),Math.max((min-p)/d,(max-p)/d)]}
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
 const outside=x<0||x>=C||y<0||y>=R;if(!outside&&!grid[y*C+x])continue;
 const a=slab(b.x,dx,x*T,(x+1)*T),c=slab(b.y,dy,y*T,(y+1)*T);
 const entry=Math.max(0,a[0],c[0]);if(entry<=Math.min(a[1],c[1],time)){time=entry;wall=outside?-1:y*C+x}
 }
 for(let u of B.units){if(!u.hp||u.team===b.team)continue;
 const x=b.x-u.x,y=b.y-u.y,along=x*dx+y*dy,offset=x*x+y*y-144,disc=along*along-length2*offset;
 if(disc<0)continue;const t=offset<=0?0:(-along-Math.sqrt(disc))/length2;
 if(t>=0&&(t<time||(t===1&&wall===null&&!target))){time=t;target=u;wall=null}}
 b.x+=dx*time;b.y+=dy*time;return {target,wall}
}
