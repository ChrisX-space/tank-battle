function basinMesh(v){
 if(steelTerrain&&steelTerrain.userData.zone!==map[0]){v.scene.remove(steelTerrain);steelTerrain.geometry.dispose();steelTerrain.material.dispose();steelTerrain=null}
 if(!steelTerrain){let geo=new THREE.PlaneGeometry(1536,1152,144,108);geo.rotateX(-Math.PI/2);geo.translate(768,0,576);let p=geo.attributes.position,col=[],c=new THREE.Color();for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getZ(i),z=groundZ(x,y);p.setY(i,z);c.set(grove(x,y)?'#626f51':z>32?map[4]:z<0?map[3]:map[1]);c.multiplyScalar(.93+.09*hash(i));col.push(c.r,c.g,c.b)}geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();steelTerrain=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true}));steelTerrain.userData.zone=map[0];steelTerrain.receiveShadow=true;v.scene.add(steelTerrain)}
 steelTerrain.visible=true;
 for(let j=0;j<5;j++){let y=STEEL.lanes[j];for(let i=0;i<48;i++){let x=i*32+16;part(v,x,y+Math.sin(i*.23+j)*23,.35,31,.5,8,'#aaac83',0);if(i===24&&!B.campaign){part(v,x,y,10,1,20,1,'#635b49');part(v,x,y+4,17,1,6,8,'#ddba73')}}}
 
 for(let i=0;i<650;i++){let x=hash(i+81)*W,y=hash(i+211)*H;if(grove(x,y)){part(v,x,y,4,2,8,2,'#695742');part(v,x,y,15,15,23,15,'#536c51',i,'cone')}}
}
