import * as THREE from 'three';
import {buildWorld} from './world.js';import {Player} from './player.js';import {Vehicle} from './vehicle.js';
const canvas=document.querySelector('#scene'),renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.outputColorSpace=THREE.SRGBColorSpace;
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,260);
camera.position.set(0,5,12);scene.add(new THREE.HemisphereLight(0xe3efff,0x52534b,1.65));
const sun=new THREE.DirectionalLight(0xffe5c1,2.7);sun.position.set(-22,35,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-55;sun.shadow.camera.right=55;sun.shadow.camera.top=55;sun.shadow.camera.bottom=-55;sun.shadow.bias=-.00015;scene.add(sun);
buildWorld(scene);
// Self-contained Kashmir river and winter-wind ambience.
// Kept inside this entry module so it has no unresolved imports.
let ambienceStarted=false, ambienceOn=true, ambienceContext=null, ambienceGain=null;
const ambienceButton=document.querySelector('#ambienceBtn');
function toggleAmbience(){
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC){ambienceButton.textContent='×';return;}
  if(!ambienceStarted){
    try{
      ambienceContext=new AC();ambienceGain=ambienceContext.createGain();ambienceGain.gain.value=.22;ambienceGain.connect(ambienceContext.destination);
      const buffer=ambienceContext.createBuffer(1,ambienceContext.sampleRate*2,ambienceContext.sampleRate),data=buffer.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.22;
      const noise=ambienceContext.createBufferSource();noise.buffer=buffer;noise.loop=true;
      const low=ambienceContext.createBiquadFilter();low.type='lowpass';low.frequency.value=430;
      const wind=ambienceContext.createBiquadFilter();wind.type='bandpass';wind.frequency.value=260;wind.Q.value=.55;
      const windGain=ambienceContext.createGain();windGain.gain.value=.42;
      noise.connect(low);low.connect(ambienceGain);noise.connect(wind);wind.connect(windGain);windGain.connect(ambienceGain);noise.start();
      ambienceStarted=true;
    }catch(error){console.warn('Ambience unavailable',error);ambienceButton.textContent='×';return;}
  }else{ambienceOn=!ambienceOn;ambienceGain.gain.setTargetAtTime(ambienceOn ? 0.22 : 0,ambienceContext.currentTime,.12);}
  ambienceButton.classList.toggle('muted',!ambienceOn);ambienceButton.textContent=ambienceOn?'♫':'♪';
}
ambienceButton?.addEventListener('click',toggleAmbience);
// Lightweight winter snowfall, tuned for mobile.
const snowCount=850,snowPositions=new Float32Array(snowCount*3),snowSpeeds=new Float32Array(snowCount);
for(let i=0;i<snowCount;i++){snowPositions[i*3]=(Math.random()-.5)*95;snowPositions[i*3+1]=Math.random()*34;snowPositions[i*3+2]=(Math.random()-.5)*95;snowSpeeds[i]=1.2+Math.random()*2.1;}
const snowGeometry=new THREE.BufferGeometry();snowGeometry.setAttribute('position',new THREE.BufferAttribute(snowPositions,3));
const snow=new THREE.Points(snowGeometry,new THREE.PointsMaterial({color:0xeaf4ff,size:.095,transparent:true,opacity:.78,depthWrite:false}));
scene.add(snow);
const player=new Player(scene),car=new Vehicle(scene),keys=new Set(),clock=new THREE.Clock();let driving=false,yaw=0,pitch=.12,drag=false,lastX=0,lastY=0;
const $=s=>document.querySelector(s),ui={mode:$('#mode'),hint:$('#hint'),mobile:$('#mobileControls'),vehicle:$('#vehicleControls'),loading:$('#loading')};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();keys.add(k);if(k==='e')toggleVehicle();});addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key,down=e=>{e.preventDefault();keys.add(k);},up=e=>{e.preventDefault();keys.delete(k);};b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up);b.addEventListener('pointercancel',up);});
$('#jumpBtn').addEventListener('pointerdown',()=>keys.add(' '));$('#jumpBtn').addEventListener('pointerup',()=>keys.delete(' '));$('#enterBtn').onclick=toggleVehicle;$('#exitBtn').onclick=toggleVehicle;
function toggleVehicle(){if(!driving&&player.group.position.distanceTo(car.group.position)<4.5){driving=true;player.group.visible=false;ui.mode.textContent='DRIVING';ui.hint.textContent='W GAS • S BRAKE • A/D STEER • E EXIT';}else if(driving){driving=false;player.group.visible=true;player.group.position.copy(car.group.position).add(new THREE.Vector3(2.3,0,0));ui.mode.textContent='ON FOOT';ui.hint.textContent='WASD / ARROWS TO MOVE • E ENTER VEHICLE';}ui.mobile.classList.toggle('hidden',driving);ui.vehicle.classList.toggle('hidden',!driving);}
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen'){drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);}});canvas.addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-lastX)*.004;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-lastY)*.002,-.15,.55);lastX=e.clientX;lastY=e.clientY;});canvas.addEventListener('pointerup',()=>drag=false);canvas.addEventListener('pointercancel',()=>drag=false);
let tx=0,ty=0;canvas.addEventListener('touchstart',e=>{if(e.touches.length===1){tx=e.touches[0].clientX;ty=e.touches[0].clientY;}},{passive:true});canvas.addEventListener('touchmove',e=>{if(e.touches.length===1){const t=e.touches[0];yaw-=(t.clientX-tx)*.004;pitch=THREE.MathUtils.clamp(pitch+(t.clientY-ty)*.002,-.15,.55);tx=t.clientX;ty=t.clientY;}},{passive:true});
$('#mapBtn').onclick=()=>$('#mapPanel').classList.toggle('hidden');$('#closeMap').onclick=()=>$('#mapPanel').classList.add('hidden');
function cameraFollow(target,dt){const dist=driving?10:7.2,focus=target.clone().add(new THREE.Vector3(0,driving?1.25:1.45,0)),offset=new THREE.Vector3(Math.sin(yaw)*dist,2.2+pitch*5,Math.cos(yaw)*dist);camera.position.lerp(focus.clone().add(offset),1-Math.exp(-5*dt));camera.lookAt(focus);}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);if(driving){car.update(dt,keys);cameraFollow(car.group.position,dt);}else{player.update(dt,keys,yaw);cameraFollow(player.group.position,dt);}const sp=snowGeometry.attributes.position;for(let i=0;i<snowCount;i++){const j=i*3;sp.array[j+1]-=snowSpeeds[i]*dt;sp.array[j]+=.16*dt;if(sp.array[j+1]<0){sp.array[j+1]=32;sp.array[j]=(Math.random()-.5)*95;sp.array[j+2]=(Math.random()-.5)*95;}}sp.needsUpdate=true;renderer.render(scene,camera);}
setTimeout(()=>ui.loading.classList.add('done'),1200);animate();setInterval(()=>{$('#clock').textContent=new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:false});},10000);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));});
