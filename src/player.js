import * as THREE from 'three';
export class Player{
 constructor(scene){this.group=new THREE.Group();this.group.position.set(0,0,5);this.speed=0;this.walkTime=0;this.velocityY=0;this.onGround=true;this.parts={};this.buildAvatar();scene.add(this.group);}
 buildAvatar(){
  const coat=new THREE.MeshStandardMaterial({color:0x46565a,roughness:.95}),skin=new THREE.MeshStandardMaterial({color:0xb98567,roughness:.8}),dark=new THREE.MeshStandardMaterial({color:0x20272b,roughness:.9});
  const make=(n,g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;this.group.add(o);this.parts[n]=o;return o;};
  make('torso',new THREE.CapsuleGeometry(.29,.62,5,10),coat,0,1.22,0);make('head',new THREE.SphereGeometry(.19,16,12),skin,0,1.88,0);make('cap',new THREE.SphereGeometry(.205,16,8,0,Math.PI*2,0,Math.PI/2),dark,0,2.02,0);make('scarf',new THREE.TorusGeometry(.22,.055,8,18),new THREE.MeshStandardMaterial({color:0x9a7548}),0,1.69,0);make('pack',new THREE.BoxGeometry(.42,.48,.18),dark,0,1.3,.22);
  for(const s of [-1,1]){const a=make(s<0?'armL':'armR',new THREE.CapsuleGeometry(.085,.48,4,8),coat,s*.38,1.28,0);a.rotation.z=s*.12;make(s<0?'legL':'legR',new THREE.CapsuleGeometry(.105,.52,4,8),dark,s*.15,.48,0);make(s<0?'bootL':'bootR',new THREE.BoxGeometry(.19,.12,.34),dark,s*.15,.12,-.07);}
 }
 update(dt,input,yaw){
  const f=(input.has('w')||input.has('arrowup')?1:0)-(input.has('s')||input.has('arrowdown')?1:0),s=(input.has('d')||input.has('arrowright')?1:0)-(input.has('a')||input.has('arrowleft')?1:0),moving=Math.hypot(f,s)>0;
  const dir=new THREE.Vector3(s,0,-f).normalize().applyAxisAngle(new THREE.Vector3(0,1,0),yaw),target=moving?(input.has('shift')?5.4:3.1):0;this.speed=THREE.MathUtils.damp(this.speed,target,8,dt);this.group.position.addScaledVector(dir,this.speed*dt);this.group.position.x=THREE.MathUtils.clamp(this.group.position.x,-32,32);this.group.position.z=THREE.MathUtils.clamp(this.group.position.z,-32,32);if(moving)this.group.rotation.y=Math.atan2(dir.x,dir.z)+Math.PI;
  if(input.has(' ')&&this.onGround){this.velocityY=5.2;this.onGround=false;}this.velocityY-=15*dt;this.group.position.y+=this.velocityY*dt;if(this.group.position.y<0){this.group.position.y=0;this.velocityY=0;this.onGround=true;}
  this.walkTime+=dt*(moving?this.speed*2.8:1.2);const swing=moving?Math.sin(this.walkTime)*.58:0;this.parts.armL.rotation.x=swing;this.parts.armR.rotation.x=-swing;this.parts.legL.rotation.x=-swing;this.parts.legR.rotation.x=swing;this.parts.torso.position.y=1.22+(moving?Math.abs(Math.sin(this.walkTime*2))*.025:0);
 }
}