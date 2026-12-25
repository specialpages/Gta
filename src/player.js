import * as THREE from 'three';
export class Player{
 constructor(scene){this.group=new THREE.Group();this.group.position.set(0,0,5);this.speed=0;this.walkTime=0;this.velocityY=0;this.onGround=true;this.parts={};this.buildAvatar();scene.add(this.group);}
 buildAvatar(){
  const M=(c,r=.9)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
  const pheran=M(0xbfc3c4),edge=M(0x8e9698),black=M(0x17191b),skin=M(0xb98262),shoe=M(0x51432c),sole=M(0x28231d),basket=M(0x9a6334),basketLight=M(0xc28b4e);
  const add=(n,g,m,x,y,z,p=this.group)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);this.parts[n]=o;return o;};
  // Loose, long grey Kashmiri pheran with a high collar and broad sleeves.
  add('body',new THREE.CylinderGeometry(.37,.54,1.34,20,1),pheran,0,1.12,0).scale.z=.76;
  add('front',new THREE.BoxGeometry(.055,1.12,.035),edge,0,1.1,-.286);
  add('collar',new THREE.CylinderGeometry(.16,.19,.14,20),edge,0,1.82,0);
  add('neck',new THREE.CylinderGeometry(.09,.1,.15,12),skin,0,1.88,0);
  add('head',new THREE.SphereGeometry(.205,24,18),skin,0,2.07,0);
  add('hair',new THREE.SphereGeometry(.22,20,12,0,Math.PI*2,0,Math.PI/1.8),M(0x211d1b),0,2.17,.015);
  add('nose',new THREE.ConeGeometry(.035,.09,8),skin,0,2.06,-.2).rotation.x=-Math.PI/2;
  for(const s of [-1,1]){add('eye'+s,new THREE.SphereGeometry(.014,8,8),black,s*.07,2.09,-.19);add('brow'+s,new THREE.BoxGeometry(.06,.014,.015),black,s*.07,2.125,-.19);}
  // Sleeves reach forward to hold a traditional woven kangri basket.
  for(const s of [-1,1]){
   const arm=add('arm'+s,new THREE.CapsuleGeometry(.12,.48,6,12),pheran,s*.39,1.32,-.22);arm.rotation.x=-.82;arm.rotation.z=-s*.28;
   add('hand'+s,new THREE.SphereGeometry(.075,12,10),skin,s*.17,1.12,-.56);
   add('leg'+s,new THREE.CapsuleGeometry(.115,.53,6,12),black,s*.16,.37,0);
   add('shoe'+s,new THREE.BoxGeometry(.21,.15,.36),shoe,s*.16,.12,-.06);
   add('sole'+s,new THREE.BoxGeometry(.22,.035,.37),sole,s*.16,.045,-.06);
  }
  // Basket body and woven horizontal/vertical cane strips.
  const basketGroup=add('kangri',new THREE.Group().constructor(),basket,0,.91,-.62);
  basketGroup.geometry?.dispose?.();
  const bg=new THREE.Group();bg.position.set(0,.92,-.63);this.group.add(bg);this.parts.kangri=bg;
  const body=new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(.16,0),new THREE.Vector2(.24,.12),new THREE.Vector2(.31,.42),new THREE.Vector2(.27,.58),new THREE.Vector2(.19,.65)],16),basket);body.castShadow=true;bg.add(body);
  for(let y=.1;y<.58;y+=.09){const rad=y<.42?.24+(y/.42)*.07:.31-(y-.42)*.3;const ring=new THREE.Mesh(new THREE.TorusGeometry(rad,.018,5,28),basketLight);ring.position.y=y;bg.add(ring);}
  for(let i=0;i<12;i++){const a=i*Math.PI*2/12,curve=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.62,5),basketLight);curve.position.set(Math.cos(a)*.25,.32,Math.sin(a)*.25);curve.rotation.z=-Math.cos(a)*.18;curve.rotation.x=Math.sin(a)*.18;bg.add(curve);}
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.2,.025,7,24),basketLight);rim.position.y=.64;bg.add(rim);
  for(const s of [-1,1]){const handle=new THREE.Mesh(new THREE.TorusGeometry(.14,.018,6,18,Math.PI),basketLight);handle.position.set(s*.1,.73,0);handle.rotation.z=Math.PI;bg.add(handle);}
 }
 update(dt,input,yaw){
  const f=(input.has('w')||input.has('arrowup')?1:0)-(input.has('s')||input.has('arrowdown')?1:0),s=(input.has('d')||input.has('arrowright')?1:0)-(input.has('a')||input.has('arrowleft')?1:0),moving=Math.hypot(f,s)>0;
  const dir=new THREE.Vector3(s,0,-f).normalize().applyAxisAngle(new THREE.Vector3(0,1,0),yaw),target=moving?(input.has('shift')?5:2.8):0;
  this.speed=THREE.MathUtils.damp(this.speed,target,7,dt);this.group.position.addScaledVector(dir,this.speed*dt);
  this.group.position.x=THREE.MathUtils.clamp(this.group.position.x,-32,32);this.group.position.z=THREE.MathUtils.clamp(this.group.position.z,-48,48);
  if(moving)this.group.rotation.y=Math.atan2(dir.x,dir.z)+Math.PI;
  if(input.has(' ')&&this.onGround){this.velocityY=5.1;this.onGround=false;}this.velocityY-=15*dt;this.group.position.y+=this.velocityY*dt;
  if(this.group.position.y<0){this.group.position.y=0;this.velocityY=0;this.onGround=true;}
  this.walkTime+=dt*(moving?this.speed*2.4:1);const swing=moving?Math.sin(this.walkTime)*.22:0;
  this.parts.legL.rotation.x=-swing;this.parts.legR.rotation.x=swing;
  this.parts.kangri.position.y=.92+(moving?Math.abs(Math.sin(this.walkTime*2))*.025:0);
 }
}