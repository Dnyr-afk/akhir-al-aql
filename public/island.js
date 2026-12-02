import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const root=document.getElementById('islandRoot');
if(root){
 const canvas=document.getElementById('islandCanvas');
 const scene=new THREE.Scene();
 scene.background=new THREE.Color(0x07121b);
 scene.fog=new THREE.FogExp2(0x07121b,0.012);
 const camera=new THREE.PerspectiveCamera(58,1,0.1,500);
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
 renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.12;
 const hemi=new THREE.HemisphereLight(0x9db9d1,0x17241e,1.35);scene.add(hemi);
 const moon=new THREE.DirectionalLight(0x9ab8e8,2.1);moon.position.set(-45,65,25);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);scene.add(moon);
 const warm=new THREE.PointLight(0xffb66c,35,65);warm.position.set(4,8,-9);scene.add(warm);
 const mat=(color,rough=.8,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
 const waterMat=new THREE.MeshStandardMaterial({color:0x092b3a,roughness:.24,metalness:.35});
 const water=new THREE.Mesh(new THREE.PlaneGeometry(420,420),waterMat);water.rotation.x=-Math.PI/2;water.position.y=-2.7;scene.add(water);
 const island=new THREE.Group();scene.add(island);
 const land=new THREE.Mesh(new THREE.CylinderGeometry(48,54,8,64,1,false),mat(0x283a32));land.position.y=-1.2;land.receiveShadow=true;land.castShadow=true;island.add(land);
 const top=new THREE.Mesh(new THREE.CylinderGeometry(46,48,2,64),mat(0x40513b));top.position.y=3.1;top.receiveShadow=true;island.add(top);
 const inner=new THREE.Mesh(new THREE.CylinderGeometry(31,36,1.4,48),mat(0x354b39));inner.position.y=4.55;inner.receiveShadow=true;island.add(inner);
 function box(parent,x,y,z,w,h,d,m,rot=0){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.y=rot;o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
 function cylinder(parent,x,y,z,rt,rb,h,m,n=12){const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
 // Access road and illuminated research complex
 const road= new THREE.Mesh(new THREE.PlaneGeometry(9,72),mat(0x252b2c));road.rotation.x=-Math.PI/2;road.position.set(0,4.66,0);road.receiveShadow=true;island.add(road);
 for(let z=-31;z<34;z+=8){box(island,0,4.69,z,.12,.025,2.2,mat(0xc4a76e));}
 const facility= new THREE.Group();facility.position.set(0,4.7,-15);island.add(facility);
 box(facility,0,3,0,24,6,15,mat(0x28313a,.62,.25));
 box(facility,0,6.2,0,25,.5,16,mat(0x101a25,.45,.35));
 box(facility,0,2.3,7.7,8,4.6,.45,mat(0x101923,.35,.4));
 const glass= new THREE.MeshStandardMaterial({color:0x173b4a,emissive:0x0b526b,emissiveIntensity:1.1,metalness:.55,roughness:.22});
 for(let x=-9;x<=9;x+=6){box(facility,x,3.3,7.78,3.1,2.7,.12,glass);}
 box(facility,0,1.5,7.9,2.5,3,.25,mat(0x0b131c,.3,.3));
 // Annexes
 box(island,-17,6.3,-4,9,3.5,8,mat(0x303a42,.6,.2));
 box(island,-17,8.2,-4,9.5,.4,8.5,mat(0x111c26,.4,.3));
 box(island,17,5.9,-8,8,2.8,7,mat(0x343d43,.65,.15));
 box(island,17,7.5,-8,8.5,.35,7.5,mat(0x121b25,.4,.3));
 // helipad
 const pad=cylinder(island,25,4.7,17,8,8,.25,mat(0x252d32),48);pad.rotation.x=0;
 const ring=new THREE.Mesh(new THREE.TorusGeometry(6.3,.13,8,64),mat(0xd5d1bd));ring.rotation.x=Math.PI/2;ring.position.set(25,4.9,17);island.add(ring);
 box(island,25,4.92,17,1,.025,7,mat(0xe6e1cb));box(island,25,4.92,17,7,.025,1,mat(0xe6e1cb));
 // paths, forest and cliff rocks
 const pathMat=mat(0x777363);
 function path(x,z,w,d){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),pathMat);p.rotation.x=-Math.PI/2;p.position.set(x,4.68,z);island.add(p)}
 path(0,8,6,23);path(-9,-3,19,3);path(12,-6,15,3);path(17,6,3,19);path(10,19,21,3);
 const trunk=mat(0x3c3025),leaf=mat(0x263d34);
 for(let i=0;i<78;i++){
  const a=Math.random()*Math.PI*2,r=25+Math.random()*18,x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(Math.abs(x)<14&&z>-26&&z<13)continue;
  cylinder(island,x,6.3,z,.22,.32,3.2,trunk,7);
  const crown=new THREE.Mesh(new THREE.ConeGeometry(1.55,4.5,7),leaf);crown.position.set(x,9.7,z);crown.castShadow=true;island.add(crown);
  const crown2=new THREE.Mesh(new THREE.ConeGeometry(1.15,3.3,7),mat(0x314b3a));crown2.position.set(x,11.1,z);island.add(crown2);
 }
 for(let i=0;i<45;i++){const a=Math.random()*Math.PI*2,r=42+Math.random()*9;const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.7+Math.random()*1.6,0),mat(0x29363a));rock.position.set(Math.cos(a)*r,2+Math.random()*2,Math.sin(a)*r);rock.rotation.set(Math.random(),Math.random(),Math.random());rock.castShadow=true;island.add(rock)}
 // lamps
 for(const [x,z] of [[-5,5],[5,5],[-5,-5],[5,-5],[-14,-3],[14,-4],[18,13],[0,-25]]){
  cylinder(island,x,6.2,z,.07,.09,3,mat(0x1c252b,.4,.6),8);
  const bulb=new THREE.PointLight(0xffc47d,7,12);bulb.position.set(x,7.8,z);island.add(bulb);
  const orb=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),new THREE.MeshBasicMaterial({color:0xffd49b}));orb.position.copy(bulb.position);island.add(orb);
 }
 // Watchtower and antenna
 cylinder(island,-30,11,-20,1.1,1.5,13,mat(0x303c42),12);
 box(island,-30,18,-20,4,1.5,4,mat(0x202b33));
 const beacon=new THREE.PointLight(0xff3333,20,22);beacon.position.set(-30,20,-20);island.add(beacon);
 // player model
 const player=new THREE.Group();scene.add(player);
 const suit=mat(0x101820,.7,.15),skin=mat(0x98745d),trim=mat(0x9b2940,.45,.3);
 cylinder(player,0,1.05,0,.48,.38,1.25,suit,12);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.31,16,12),skin);head.position.y=1.95;head.castShadow=true;player.add(head);
 const hood=new THREE.Mesh(new THREE.SphereGeometry(.34,16,12,0,Math.PI*2,0,Math.PI*.56),suit);hood.position.y=2.02;player.add(hood);
 box(player,0,1.05,-.39,.32,.55,.05,trim);
 for(const side of [-1,1]){cylinder(player,side*.2,.37,0,.14,.16,.72,suit,10);cylinder(player,side*.57,1.05,0,.13,.13,.85,suit,10)}
 player.position.set(0,4.7,19);
 // NPCs with simple autonomous patrols
 const npcs=[];
 function makeNpc(x,z,color,phase){const g=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.32,.8,4,8),mat(color));body.position.y=.8;g.add(body);const h=new THREE.Mesh(new THREE.SphereGeometry(.24,12,10),skin);h.position.y=1.55;g.add(h);g.position.set(x,4.7,z);scene.add(g);npcs.push({g,x,z,phase});}
 makeNpc(-8,-4,0x697b87,0);makeNpc(8,-9,0x826c60,2);makeNpc(15,5,0x485c70,4);makeNpc(-18,2,0x6e7470,1);
 const markers=[
  {name:'مبنى NEXUS الرئيسي',x:0,z:-15,desc:'المركز الذي تُدار منه اختبارات الذاكرة. الواجهة مغلقة، لكن الطابق السفلي مضاء.'},
  {name:'وحدة السكن',x:-17,z:-4,desc:'غرف المشاركين. أحد الأبواب يحمل رقم 011.'},
  {name:'المختبر العصبي',x:17,z:-8,desc:'أجهزة قياس الذاكرة. شاشة متروكة تعرض جلسة بتاريخ يسبق وصولك.'},
  {name:'برج المراقبة',x:-30,z:-20,desc:'كاميرات الجزيرة تتجمع هنا. ضوء أحمر يومض كل سبع ثوانٍ.'},
  {name:'منصة الهبوط',x:25,z:17,desc:'المروحية غير موجودة. آثار الإطارات حديثة رغم أن السجل يقول إنها لم تتحرك.'}
 ];
 let surveillance=false,near=null,drag=false,lastX=0,lastY=0,yaw=0,pitch=.28,moveX=0,moveY=0,camDist=9;
 const hint=document.getElementById('islandHint'),toast=document.getElementById('islandToast'),mode=document.getElementById('islandMode');
 function showHint(t){hint.textContent=t;hint.classList.add('show');}
 function say(t){toast.textContent=t;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),3200)}
 function resize(){const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 new ResizeObserver(resize).observe(canvas);resize();
 function setMove(e){const r=document.getElementById('joyBase').getBoundingClientRect();const dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),max=r.width*.34,k=Math.min(1,max/(len||1));moveX=dx*k/max;moveY=dy*k/max;document.getElementById('joyKnob').style.transform='translate('+moveX*27+'px,'+moveY*27+'px)'}
 const joy=document.getElementById('joyBase');
 joy.addEventListener('pointerdown',e=>{joy.setPointerCapture(e.pointerId);setMove(e)});
 joy.addEventListener('pointermove',e=>{if(joy.hasPointerCapture(e.pointerId))setMove(e)});
 function stopJoy(){moveX=moveY=0;document.getElementById('joyKnob').style.transform='translate(0,0)'}
 joy.addEventListener('pointerup',stopJoy);joy.addEventListener('pointercancel',stopJoy);
 canvas.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-lastX)*.006;pitch=Math.max(-.1,Math.min(.8,pitch+(e.clientY-lastY)*.004));lastX=e.clientX;lastY=e.clientY});
 canvas.addEventListener('pointerup',()=>drag=false);canvas.addEventListener('pointercancel',()=>drag=false);
 window.addEventListener('keydown',e=>{if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){keys.add(e.key.toLowerCase());}});
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));const keys=new Set();
 function interact(){
  if(surveillance){surveillance=false;mode.textContent='استكشاف الجزيرة';say('تم إغلاق شاشة المراقبة.');return}
  let best=null,dist=999;
  for(const m of markers){const d=Math.hypot(player.position.x-m.x,player.position.z-m.z);if(d<dist){dist=d;best=m}}
  if(best&&dist<8){say(best.name+' — '+best.desc);showHint('اكتشاف ميداني: '+best.name);window.dispatchEvent(new CustomEvent('nexus-discovery',{detail:best.name}));}
  else say('لا يوجد شيء قريب يمكن فحصه. اقترب من مبنى أو نقطة مضاءة.');
 }
 document.getElementById('islandInteract').addEventListener('click',interact);
 document.getElementById('islandCam').addEventListener('click',()=>{surveillance=!surveillance;mode.textContent=surveillance?'كاميرا المراقبة — CAM 02':'استكشاف الجزيرة';say(surveillance?'تم الاتصال بكاميرات الجزيرة. راقب التحركات حول المنشأة.':'تم الرجوع إلى منظور اللاعب.');});
 document.getElementById('islandExit').addEventListener('click',()=>{document.querySelector('[data-view="case"]').click()});
 let t=0;
 function animate(){
  requestAnimationFrame(animate);t+=.016;
  const forward=(keys.has('w')||keys.has('arrowup')?-1:0)+(keys.has('s')||keys.has('arrowdown')?1:0)-moveY;
  const side=(keys.has('d')||keys.has('arrowright')?1:0)+(keys.has('a')||keys.has('arrowleft')?-1:0)+moveX;
  if(!surveillance){const len=Math.hypot(forward,side);if(len>.08){const f=forward/len,s=side/len;const dx=(Math.sin(yaw)*f+Math.cos(yaw)*s)*.105,dz=(Math.cos(yaw)*f-Math.sin(yaw)*s)*.105;player.position.x+=dx;player.position.z+=dz;player.rotation.y=Math.atan2(dx,dz);player.position.x=THREE.MathUtils.clamp(player.position.x,-39,39);player.position.z=THREE.MathUtils.clamp(player.position.z,-39,39);}}
  npcs.forEach(n=>{n.g.position.x=n.x+Math.sin(t*.35+n.phase)*1.8;n.g.position.z=n.z+Math.cos(t*.3+n.phase)*1.5;n.g.rotation.y=Math.sin(t*.35+n.phase)});
  if(surveillance){camera.position.lerp(new THREE.Vector3(3,30,35),.035);camera.lookAt(0,4,-7);}
  else{const target=new THREE.Vector3(player.position.x+Math.sin(yaw)*camDist*Math.cos(pitch),player.position.y+2+camDist*Math.sin(pitch),player.position.z+Math.cos(yaw)*camDist*Math.cos(pitch));camera.position.lerp(target,.12);camera.lookAt(player.position.x,player.position.y+1.25,player.position.z);}
  water.position.z=Math.sin(t*.18)*.5;
  renderer.render(scene,camera);
 }
 animate();
 showHint('أنت المرشح 017. تحرّك حول الجزيرة وافحص المواقع المضيئة. اسحب الشاشة لتدوير الكاميرا.');
}
