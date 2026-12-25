import * as THREE from 'three';

const mat=(color,roughness=.86,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const box=(parent,x,y,z,w,h,d,material,cast=true)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m;};
const group=(parent,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;};

function signTexture(title,subtitle){
 const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d');
 ctx.fillStyle='#203b3c';ctx.fillRect(0,0,512,128);ctx.fillStyle='#d8bd86';ctx.fillRect(8,8,496,112);
 ctx.fillStyle='#243536';ctx.fillRect(14,14,484,100);ctx.textAlign='center';ctx.fillStyle='#f0dfb7';ctx.font='bold 48px Georgia';ctx.fillText(title,256,64);
 ctx.font='22px sans-serif';ctx.fillStyle='#d0c4a8';ctx.fillText(subtitle,256,94);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:t,roughness:.75});
}
function windowUnit(parent,x,y,z,scale=1,balcony=false){
 const frame=mat(0x4a3023),glass=mat(0x253e48,.28),sill=mat(0x806047);
 box(parent,x,y,z,.88*scale,1.12*scale,.12,frame);
 box(parent,x,y,z-.071,.68*scale,.91*scale,.025,glass,false);
 box(parent,x,y,z-.095,.045*scale,1.0*scale,.035,sill,false);
 box(parent,x,y,z-.095,.68*scale,.045*scale,.035,sill,false);
 box(parent,x,y,z-.115,.045*scale,.92*scale,.035,sill,false);
 box(parent,x,y,z-.115,.045*scale,.92*scale,.035,sill,false);
 box(parent,x,y,z-.13,.035*scale,.9*scale,.035,frame,false);
 box(parent,x,y,z-.13,.045*scale,.9*scale,.035,frame,false);
 box(parent,x,y,z-.145,.045*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.16,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.17,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.18,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.19,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.20,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.21,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.22,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.23,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.24,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.25,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.26,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.27,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.28,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.29,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.30,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.31,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.32,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.33,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.34,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.35,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.36,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.37,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.38,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.39,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.40,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.41,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.42,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.43,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.44,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.45,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.46,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.47,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.48,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.49,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.50,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.51,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.52,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.53,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.54,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.55,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.56,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.57,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.58,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.59,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.60,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.61,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.62,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.63,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.64,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.65,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.66,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.67,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.68,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.69,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.70,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.71,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.72,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.73,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.74,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.75,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.76,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.77,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.78,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.79,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.80,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.81,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.82,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.83,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.84,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.85,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.86,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.87,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.88,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.89,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.90,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.91,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.92,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.93,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.94,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.95,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.96,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.97,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.98,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.99,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-1,.035*scale,.94*scale,.035,frame,false);
 box(parent,x,y,z-.12,.045*scale,.92*scale,.035,frame,false);
 box(parent,x,y,z-.12,.045*scale,.035*scale,.035,frame,false);
 if(balcony){box(parent,x,y-.62*scale,z-.42,.98*scale,.07,.72,sill);for(let i=-2;i<=2;i++)box(parent,x+i*.19*scale,y-.35*scale,z-.7,.035,.55,.035,frame,false);box(parent,x,y-.08*scale,z-.7,.98*scale,.05,.05,frame,false);}
}
function detailedWindow(parent,x,y,z,balcony=false){
 const wood=mat(0x593b28),glass=mat(0x253b43,.24),stone=mat(0x8a745d);
 box(parent,x,y,z,.98,1.2,.18,wood);box(parent,x,y,z-.105,.72,.94,.035,glass,false);
 box(parent,x-.19,y,z-.14,.045,1.02,.04,stone,false);box(parent,x+.19,y,z-.14,.045,1.02,.04,stone,false);
 box(parent,x,y+.49,z-.14,.82,.06,.05,wood,false);box(parent,x,y-.49,z-.14,.82,.06,.05,wood,false);
 box(parent,x,y,z-.16,.035,.94,.04,wood,false);
 if(balcony){box(parent,x,y-.67,z-.42,1.16,.08,.68,stone);for(let i=-2;i<=2;i++)box(parent,x+i*.22,y-.38,z-.69,.035,.5,.035,wood,false);box(parent,x,y-.13,z-.69,1.16,.045,.045,wood,false);}
}
function building(scene,x,z,w,d,h,seed){
 const b=group(scene,x,0,z),palette=[0xc9bda7,0xb9a58d,0xd0c5b2,0xa99c89,0xc2b39b],wall=mat(palette[seed%palette.length]),wood=mat(0x5c3d2a),roof=mat(0x34302b),stone=mat(0x81715e);
 box(b,0,h/2,0,w,h,d,wall);
 box(b,0,h*.42,-d/2-.035,w+.12,.14,.12,wood);box(b,0,h*.82,-d/2-.035,w+.12,.12,.12,wood);
 const floors=Math.floor(h/2.25);
 for(let f=0;f<floors;f++){
  const y=1.25+f*2.25;
  for(let c=0;c<Math.max(1,Math.floor(w/1.65));c++){
   const xx=-w/2+.9+c*1.65;
   detailedWindow(b,xx,y,-d/2-.11, f>0 && (c+f)%2===0);
  }
 }
 // Traditional projecting timber eaves and carved gable
 box(b,0,h+.08,-d/2-.18,w+.55,.18,.35,wood);
 const gable=new THREE.Mesh(new THREE.ConeGeometry(w*.72,2.2,4),roof);gable.rotation.y=Math.PI/4;gable.scale.z=.8;gable.position.set(0,h+1.15,0);gable.castShadow=true;b.add(gable);
 box(b,0,h+.32,0,w+.35,.16,d+.35,roof);
 for(let xx=-w/2+.35;xx<w/2;xx+=.7){box(b,xx,h*.82,-d/2-.13,.07,.23,.2,wood,false);}
 // Shopfront and hanging sign
 const shop=group(b,0,0,-d/2-.12);
 box(shop,0,1.2,0,w*.66,2.25,.12,wood);box(shop,0,1.22,-.08,w*.57,1.8,.035,mat(0x263e43,.28),false);
 box(shop,0,2.48,-.15,w*.8,.12,.35,wood);
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w*.78,5),.9),signTexture(['KASHMIR CRAFTS','DRY FRUITS','VALLEY MART','PASHMINA HOUSE'][seed%4],'SRINAGAR  •  KASHMIR'));
 sign.position.set(0,3.12,-.23);shop.add(sign);
 for(let i=0;i<3;i++){const aw=box(shop,(-1+i)*.72,2.1,-.42,.7,.07,.55,mat(i%2?0x7b4938:0x8a6d45));aw.rotation.z=.06;}
 // Roof-edge gutters and corner timber posts
 for(const xx of [-w/2+.16,w/2-.16])box(b,xx,h/2,-d/2-.11,.12,h,.16,wood);
 return b;
}
function streetLamp(scene,x,z){
 const iron=mat(0x22292a,.45,.55),glow=new THREE.MeshStandardMaterial({color:0xffe3ae,emissive:0xffbd6a,emissiveIntensity:1.4});
 box(scene,x,2.2,z,.12,4.4,.12,iron);box(scene,x,4.35,z-.28,.85,.09,.09,iron);
 const bulb=new THREE.Mesh(new THREE.SphereGeometry(.16,14,10),glow);bulb.position.set(x,4.1,z-.45);scene.add(bulb);
 const light=new THREE.PointLight(0xffc77c,.7,9);light.position.copy(bulb.position);scene.add(light);
}
export function buildWorld(scene){
 scene.background=new THREE.Color(0x9aafbc);scene.fog=new THREE.Fog(0x9aafbc,55,145);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(220,220),mat(0x858a84));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
 const asphalt=mat(0x303638),pavement=mat(0x9a9488),line=mat(0xd7c9a7);
 box(scene,0,.025,0,18,.05,120,asphalt);box(scene,0,.055,0,6,.025,120,mat(0x363d3e));
 for(const x of [-10.2,10.2]){box(scene,x,.12,0,2.2,.2,120,pavement);for(let z=-55;z<60;z+=2.2)box(scene,x,.225,z,2.15,.025,.035,mat(0x77766f),false);}
 for(let z=-55;z<60;z+=6)box(scene,0,.085,z,.12,.018,2.5,line,false);
 // Drain covers, curb stones and road markings
 for(const x of [-8.7,8.7])for(let z=-48;z<52;z+=8){box(scene,x,.25,z,.28,.08,1.2,mat(0x343b3b));}
 for(const z of [-22,22]){for(let x=-7;x<=7;x+=3.5)box(scene,x,.09,z,.14,.02,1.1,mat(0xe8dfc6),false);}
 let seed=0;for(let z=-42;z<=42;z+=10){building(scene,-15,z,7.5,7,10+(seed%3)*1.4,seed++);building(scene,15,z,7.5,7,9+(seed%4)*1.2,seed++);}
 for(let z=-42;z<=42;z+=14){streetLamp(scene,-8.4,z);streetLamp(scene,8.4,z+6);}
 // Clock tower landmark at the end of the street
 const tower=group(scene,0,0,-51),stone=mat(0xb9aa91),dark=mat(0x554536),clockFace=mat(0xe6dfc9);
 box(tower,0,4.5,0,4.8,9,4.8,stone);box(tower,0,9.3,0,5.5,.5,5.5,dark);
 box(tower,0,11,0,3.5,3.2,3.5,stone);box(tower,0,12.8,0,4,.22,4,dark);
 for(const side of [[0,0,-1],[0,0,1],[-1,0,0],[1,0,0]]){const face=new THREE.Mesh(new THREE.CircleGeometry(.92,32),clockFace);face.position.set(side[0]*1.78,11.2,side[2]*1.78);face.rotation.y=side[0]===0?0:Math.PI/2;tower.add(face);const ring=new THREE.Mesh(new THREE.TorusGeometry(.92,.055,8,32),dark);ring.position.copy(face.position);ring.rotation.copy(face.rotation);tower.add(ring);}
 // Distant snow-covered Zabarwan-style mountain ridge
 for(let i=0;i<28;i++){const x=-100+i*7.5,z=-94-(i%4)*5,height=22+(i%6)*5,radius=12+(i%5)*2;const mountain=new THREE.Mesh(new THREE.ConeGeometry(radius,height,6),mat(0x687f89));mountain.position.set(x,height/2-2,z);mountain.rotation.y=i*.47;scene.add(mountain);const cap=new THREE.Mesh(new THREE.ConeGeometry(radius*.58,height*.48,6),mat(0xe2e8e7));cap.position.set(x,height*.78,z);cap.rotation.y=mountain.rotation.y;scene.add(cap);}
 // Snow banks and scattered snow patches
 const snow=mat(0xe0e7e6);for(let i=0;i<95;i++){const x=(Math.random()>.5?1:-1)*(9+Math.random()*14),z=-55+Math.random()*110,p=new THREE.Mesh(new THREE.CircleGeometry(.25+Math.random()*1.15,10),snow);p.rotation.x=-Math.PI/2;p.position.set(x,.09,z);p.receiveShadow=true;scene.add(p);}
 return {};
}
