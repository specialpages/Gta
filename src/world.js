import * as THREE from 'three';
const mat=(c,r=.88,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const box=(p,x,y,z,w,h,d,m,cast=true)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;p.add(o);return o;};
const group=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g;};
function building(scene,x,z,w,d,seed){
 const b=group(scene,x,0,z),wood=mat(seed%2?0x493023:0x5b3b29),old=mat(0x765239),dark=mat(0x211d19),plaster=mat(0x8c8980),glass=mat(0x283a40,.25),tin=mat(0x343638,.55,.25);
 // Lower masonry/shop level
 box(b,0,1.45,0,w,2.9,d,plaster);
 for(let xx=-w/2+.35;xx<w/2;xx+=1.35){
  box(b,xx,1.45,-d/2-.07,.11,2.8,.14,wood);
 }
 box(b,0,2.9,-d/2-.1,w+.25,.18,.25,old);
 // Upper timber floor: open veranda, posts and diagonal carved balustrade.
 box(b,0,3.15,0,w+.35,.22,d+.3,wood);
 box(b,0,4.65,0,w,2.8,d,wood);
 // Deep dark recessed gallery behind the railing
 box(b,0,4.55,-d/2-.08,w-.35,2.2,.08,dark,false);
 for(let xx=-w/2+.25;xx<=w/2;xx+=1.15){
  box(b,xx,4.65,-d/2-.28,.14,2.9,.18,old);
  box(b,xx,3.95,-d/2-.55,.09,1.15,.09,wood);
 }
 box(b,0,3.45,-d/2-.55,w,.14,.16,old);
 box(b,0,4.55,-d/2-.55,w,.16,.16,old);
 // Repeated diagonal timber lattice panels across the balcony front
 for(let xx=-w/2+.6;xx<w/2-.3;xx+=1.1){
  const slash=box(b,xx,4.02,-d/2-.49,.075,.95,.08,old);slash.rotation.z=-.72;
  const backslash=box(b,xx+.48,4.02,-d/2-.49,.075,.95,.08,old);backslash.rotation.z=.72;
 }
 // Side veranda rails and timber uprights
 for(const side of [-1,1]){
  for(let zz=-d/2+.25;zz<d/2;zz+=1.1){box(b,side*(w/2-.05),4.55,zz,.12,2.8,.12,wood);box(b,side*(w/2-.05),3.95,zz,.09,1.1,.09,old);}
  box(b,side*(w/2-.05),3.45,0,.15,.13,d,old);box(b,side*(w/2-.05),4.55,0,.15,.15,d,old);
 }
 // Traditional steep pitched roof with exposed rafters and corrugated metal sheets.
 const roofY=6.2,half=w/2+.8,run=d/2+.9,ridge=8.15;
 const left=box(b,-half/2,7.15,0,w/1.4,.12,d+2,tin);left.rotation.z=-.42;
 const right=box(b,half/2,7.15,0,w/1.4,.12,d+2,tin);right.rotation.z=.42;
 box(b,0,ridge,0,.22,.25,d+2,wood);
 for(let xx=-w/2;xx<=w/2;xx+=1.2){
  const r1=box(b,xx,7.05,0,.12,2.1,d+.4,wood);r1.rotation.z=-.42;
  const r2=box(b,xx,7.05,0,.12,2.1,d+.4,wood);r2.rotation.z=.42;
 }
 // Corrugation ribs along the roof slopes
 for(let xx=-w/2-.6;xx<=w/2+.6;xx+=.32){
  const rib1=box(b,xx,7.14,0,.035,.035,d+1.8,tin,false);rib1.rotation.z=-.42;
  const rib2=box(b,xx,7.14,0,.035,.035,d+1.8,tin,false);rib2.rotation.z=.42;
 }
 // Shopfront openings and weathered timber shutters.
 for(let xx=-w/2+1;xx<w/2;xx+=2.4){
  box(b,xx,1.4,-d/2-.12,1.55,2.25,.12,wood);
  box(b,xx,1.4,-d/2-.2,1.28,1.95,.035,glass,false);
  box(b,xx,2.55,-d/2-.3,1.8,.12,.35,old);
 }
 // Rough timber grain-like narrow boards on the balcony fascia
 for(let xx=-w/2;xx<w/2;xx+=.22)box(b,xx,3.12,-d/2-.2,.045,.12,.1,old,false);
 return b;
}
function streetLamp(scene,x,z){const iron=mat(0x25292a,.5,.4),bulbmat=new THREE.MeshStandardMaterial({color:0xffe2ae,emissive:0xffbd6a,emissiveIntensity:1.1});box(scene,x,2.2,z,.12,4.4,.12,iron);box(scene,x,4.3,z-.3,.8,.09,.09,iron);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.15,12,10),bulbmat);bulb.position.set(x,4.05,z-.45);scene.add(bulb);}
export function buildWorld(scene){
 scene.background=new THREE.Color(0x9aafbc);scene.fog=new THREE.Fog(0x9aafbc,55,145);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220),mat(0x858a84));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
 box(scene,0,.025,0,18,.05,120,mat(0x303638));box(scene,0,.055,0,6,.025,120,mat(0x363d3e));
 for(const x of [-10.2,10.2]){box(scene,x,.12,0,2.2,.2,120,mat(0x9a9488));for(let z=-55;z<60;z+=2.2)box(scene,x,.225,z,2.15,.025,.035,mat(0x77766f),false);}
 for(let z=-55;z<60;z+=6)box(scene,0,.085,z,.12,.018,2.5,mat(0xd7c9a7),false);
 let seed=0;for(let z=-42;z<=42;z+=10){building(scene,-15,z,8,8,seed++);building(scene,15,z,8,8,seed++);}
 for(let z=-42;z<=42;z+=14){streetLamp(scene,-8.4,z);streetLamp(scene,8.4,z+6);}
 // Distant snow covered mountain ridge.
 for(let i=0;i<28;i++){const x=-100+i*7.5,z=-94-(i%4)*5,h=22+(i%6)*5,r=12+(i%5)*2;const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,6),mat(0x687f89));m.position.set(x,h/2-2,z);m.rotation.y=i*.47;scene.add(m);const cap=new THREE.Mesh(new THREE.ConeGeometry(r*.58,h*.48,6),mat(0xe2e8e7));cap.position.set(x,h*.78,z);cap.rotation.y=m.rotation.y;scene.add(cap);}
 const snow=mat(0xe0e7e6);for(let i=0;i<85;i++){const x=(Math.random()>.5?1:-1)*(9+Math.random()*14),z=-55+Math.random()*110,p=new THREE.Mesh(new THREE.CircleGeometry(.25+Math.random()*1.15,10),snow);p.rotation.x=-Math.PI/2;p.position.set(x,.09,z);scene.add(p);}
 return {};
}