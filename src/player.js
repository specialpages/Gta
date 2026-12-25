import * as THREE from 'three';

export class Player{
 constructor(scene){this.group=new THREE.Group();this.group.position.set(0,0,5);this.speed=0;this.walkTime=0;this.velocityY=0;this.onGround=true;this.parts={};this.buildAvatar();scene.add(this.group);}
 buildAvatar(){
  const mat=(color,roughness=.88)=>new THREE.MeshStandardMaterial({color,roughness});
  const coat=mat(0x293d42),coatLight=mat(0x40575a),trouser=mat(0x20282c),skin=mat(0xb98262),scarf=mat(0x9b4936),wool=mat(0x252d31),leather=mat(0x33271f),gold=mat(0xb48a4d,.5);
  const add=(name,geo,material,x,y,z,parent=this.group)=>{const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);this.parts[name]=m;return m;};
  // Long winter pheran silhouette with layered hem and padded collar
  add('body',new THREE.CapsuleGeometry(.34,.72,8,16),coat,0,1.18,0).scale.set(1.12,1.12,.78);
  add('front',new THREE.BoxGeometry(.46,.78,.045),coatLight,0,1.12,-.245);
  add('hem',new THREE.CylinderGeometry(.39,.48,.18,16),coat,0,.69,0).scale.z=.78;
  add('collar',new THREE.TorusGeometry(.235,.075,10,24),scarf,0,1.66,0);
  add('scarfTail',new THREE.BoxGeometry(.13,.5,.055),scarf,.12,1.39,-.29).rotation.z=-.16;
  // Head, ears, nose, brows and eyes
  add('neck',new THREE.CylinderGeometry(.105,.12,.2,12),skin,0,1.72,0);
  add('head',new THREE.SphereGeometry(.205,24,18),skin,0,1.94,-.015);
  add('nose',new THREE.ConeGeometry(.045,.12,8),skin,0,1.91,-.215).rotation.x=-Math.PI/2;
  for(const s of [-1,1]){
   add('ear'+s,new THREE.SphereGeometry(.055,12,10),skin,s*.205,1.94,-.005);
   add('eye'+s,new THREE.SphereGeometry(.018,10,8),wool,s*.075,1.97,-.205);
   add('brow'+s,new THREE.BoxGeometry(.065,.018,.018),wool,s*.075,2.015,-.205);
  }
  // Traditional wool cap with folded band
  add('cap',new THREE.SphereGeometry(.22,20,12,0,Math.PI*2,0,Math.PI/2),wool,0,2.08,0);
  add('capBand',new THREE.CylinderGeometry(.205,.215,.07,20),coatLight,0,2.04,0);
  // Arms and articulated hands
  for(const s of [-1,1]){
   const arm=add(s<0?'armL':'armR',new THREE.CapsuleGeometry(.095,.48,6,12),coat,s*.39,1.23,0);arm.rotation.z=-s*.1;
   add(s<0?'cuffL':'cuffR',new THREE.CylinderGeometry(.09,.095,.13,12),coatLight,s*.4,.93,0);
   add(s<0?'handL':'handR',new THREE.SphereGeometry(.075,12,10),skin,s*.4,.83,-.01);
   const leg=add(s<0?'legL':'legR',new THREE.CapsuleGeometry(.115,.48,6,12),trouser,s*.16,.39,0);leg.rotation.z=-s*.025;
   add(s<0?'bootL':'bootR',new THREE.BoxGeometry(.2,.15,.36),leather,s*.16,.12,-.07);
   add(s<0?'soleL':'soleR',new THREE.BoxGeometry(.205,.035,.37),wool,s*.16,.045,-.07);
  }
  // Backpack straps and small stitched seams
  for(const s of [-1,1]){const strap=add('strap'+s,new THREE.BoxGeometry(.065,.72,.045),leather,s*.235,1.25,-.255);strap.rotation.z=-s*.17;}
  for(let y=.86;y<1.55;y+=.16)add('stitch'+y,new THREE.BoxGeometry(.36,.012,.012),gold,0,y,-.275);
 }
 update(dt,input,yaw){
  const f=(input.has('w')||input.has('arrowup')?1:0)-(input.has('s')||input.has('arrowdown')?1:0),s=(input.has('d')||input.has('arrowright')?1:0)-(input.has('a')||input.has('arrowleft')?1:0),moving=Math.hypot(f,s)>0;
  const dir=new THREE.Vector3(s,0,-f).normalize().applyAxisAngle(new THREE.Vector3(0,1,0),yaw),target=moving?(input.has('shift')?5.4:3.1):0;
  this.speed=THREE.MathUtils.damp(this.speed,target,8,dt);this.group.position.addScaledVector(dir,this.speed*dt);
  this.group.position.x=THREE.MathUtils.clamp(this.group.position.x,-32,32);this.group.position.z=THREE.MathUtils.clamp(this.group.position.z,-48,48);
  if(moving)this.group.rotation.y=Math.atan2(dir.x,dir.z)+Math.PI;
  if(input.has(' ')&&this.onGround){this.velocityY=5.2;this.onGround=false;}this.velocityY-=15*dt;this.group.position.y+=this.velocityY*dt;
  if(this.group.position.y<0){this.group.position.y=0;this.velocityY=0;this.onGround=true;}
  this.walkTime+=dt*(moving?this.speed*2.8:1.2);const swing=moving?Math.sin(this.walkTime)*.58:0;
  this.parts.armL.rotation.x=swing;this.parts.armR.rotation.x=-swing;this.parts.legL.rotation.x=-swing;this.parts.legR.rotation.x=swing;
  this.parts.body.position.y=1.18+(moving?Math.abs(Math.sin(this.walkTime*2))*.025:0);
 }
}
