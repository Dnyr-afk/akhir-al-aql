import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const root=document.getElementById('islandRoot');
if(root){
 const canvas=document.getElementById('islandCanvas'), scene=new THREE.Scene();
 scene.background=new THREE.Color(0x9aaeb5); scene.fog=new THREE.Fog(0x9aaeb5,75,190);
 const camera=new THREE.PerspectiveCamera(62,1,.1,350);
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 const lowEnd=(navigator.deviceMemory||4)<=4; renderer.setPixelRatio(Math.min(devicePixelRatio||1,lowEnd?1.15:1.45)); renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.05;
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 const hemi=new THREE.HemisphereLight(0xd8e9f0,0x344039,1.55);scene.add(hemi);const daySky=new THREE.Color(0x9aaeb5),nightSky=new THREE.Color(0x101c30);
 const sun=new THREE.DirectionalLight(0xffe1b7,2.35);sun.position.set(-55,85,35);sun.castShadow=true;sun.shadow.mapSize.set(lowEnd?768:1024,lowEnd?768:1024);sun.shadow.camera.left=-75;sun.shadow.camera.right=75;sun.shadow.camera.top=75;sun.shadow.camera.bottom=-75;scene.add(sun);
 const fill=new THREE.DirectionalLight(0x7896b6,.55);fill.position.set(45,25,-50);scene.add(fill);
 // Cinematic anime art direction: stepped toon lighting with clean color bands.
 const toonSteps=new Uint8Array([28,28,28,255,112,112,112,255,205,205,205,255,255,255,255,255]);
 const toonGradient=new THREE.DataTexture(toonSteps,4,1,THREE.RGBAFormat);toonGradient.magFilter=THREE.NearestFilter;toonGradient.minFilter=THREE.NearestFilter;toonGradient.generateMipmaps=false;toonGradient.needsUpdate=true;
 const mat=(c,r=.82,m=0)=>new THREE.MeshToonMaterial({color:c,gradientMap:toonGradient});
 const groundMat=mat(0x58634b),rockMat=mat(0x59615d),concrete=mat(0x737a78,.9),darkMetal=mat(0x202b32,.42,.72),glass=new THREE.MeshPhysicalMaterial({color:0x284d5a,roughness:.16,metalness:.48,transparent:true,opacity:.82});
 const water=new THREE.Mesh(new THREE.PlaneGeometry(500,500,1,1),new THREE.MeshStandardMaterial({color:0x174657,roughness:.25,metalness:.25}));water.rotation.x=-Math.PI/2;water.position.y=-4;scene.add(water);
 const island=new THREE.Group();scene.add(island);
 // sculpted terrain: a broad natural island with uneven shoreline and grassy plateau
 const geo=new THREE.CylinderGeometry(52,59,13,96,5,false);
 const pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i);const edge=Math.max(Math.abs(x),Math.abs(z));pos.setY(i,y+(Math.sin(x*.21)*Math.cos(z*.18)*.8)+(edge>42?Math.sin(x*.7+z*.3)*.9:0));}
 geo.computeVertexNormals();
 const land=new THREE.Mesh(geo,mat(0x4d5145));land.position.y=0;land.receiveShadow=true;land.castShadow=true;island.add(land);
 const plateau=new THREE.Mesh(new THREE.CylinderGeometry(45,49,2.5,96,2),groundMat);plateau.position.y=6.3;plateau.receiveShadow=true;island.add(plateau);
 function mesh(parent,g,m,x,y,z){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
 function box(p,x,y,z,w,h,d,m,ry=0){const o=mesh(p,new THREE.BoxGeometry(w,h,d),m,x,y,z);o.rotation.y=ry;return o}
 function cyl(p,x,y,z,rt,rb,h,m,n=16){return mesh(p,new THREE.CylinderGeometry(rt,rb,h,n),m,x,y,z)}
 // Grass scatter, rocks and coastal detail
 const grassMat=[mat(0x65704d),mat(0x747654),mat(0x485b43)];
 // GPU instancing keeps dense grass detail with a fraction of the draw calls.
 const grassGeo=new THREE.ConeGeometry(.055,.34,3);
 for(let c=0;c<grassMat.length;c++){const count=lowEnd?180:360,batch=new THREE.InstancedMesh(grassGeo,grassMat[c],count),dummy=new THREE.Object3D();let used=0;
  for(let i=0;i<count*3&&used<count;i++){const a=Math.random()*Math.PI*2,r=8+Math.random()*39,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x)<15&&z>-29&&z<16)continue;
   dummy.position.set(x,7.62,z);dummy.rotation.set((Math.random()-.5)*.5,Math.random()*Math.PI*2,(Math.random()-.5)*.5);dummy.scale.setScalar(.65+Math.random()*.8);dummy.updateMatrix();batch.setMatrixAt(used++,dummy.matrix);}
  batch.count=used;batch.instanceMatrix.needsUpdate=true;island.add(batch);}
 for(let i=0;i<85;i++){const a=Math.random()*Math.PI*2,r=43+Math.random()*10,x=Math.cos(a)*r,z=Math.sin(a)*r;const b=mesh(island,new THREE.DodecahedronGeometry(.55+Math.random()*2,1),rockMat,x,2+Math.random()*2,z);b.rotation.set(Math.random(),Math.random(),Math.random());}
 // road network with shoulders
 const asphalt=mat(0x343b3d,.96),lineMat=mat(0xd2c9a7);
 function road(x,z,w,d,rot=0){const r=mesh(island,new THREE.PlaneGeometry(w,d),asphalt,x,7.57,z);r.rotation.x=-Math.PI/2;r.rotation.z=rot;for(let i=-d/2+2;i<d/2-1;i+=5){const dash=mesh(island,new THREE.PlaneGeometry(.12,2),lineMat,x,7.59,z+i);dash.rotation.x=-Math.PI/2;dash.rotation.z=rot;}}
 road(0,0,7,67);road(-9,-7,24,4,Math.PI/2);road(13,-8,21,4,Math.PI/2);road(14,13,4,26);
 // Facility with layered architecture, glass bands, vents and entrance canopy
 const fac=new THREE.Group();fac.position.set(0,7.5,-16);island.add(fac);
 box(fac,0,3.4,0,27,6.8,17,mat(0x59636a,.72,.18));
 box(fac,0,7,0,28,.65,18,mat(0x252f38,.42,.45));
 box(fac,0,1.8,8.65,10,3.6,.5,darkMetal);
 for(let x=-11;x<=11;x+=3.7){box(fac,x,4.1,8.72,2.7,3.2,.12,glass);box(fac,x,2.35,8.8,2.8,.08,.2,darkMetal);}
 for(let x=-10;x<=10;x+=4){box(fac,x,6.1,-8.65,2.5,.28,.12,mat(0x9aa9ae,.28,.4));}
 // Entrance portal and illuminated NEXUS sign
 box(fac,0,2.3,9.05,3.2,4.6,.35,mat(0x111b22,.35,.4));
 const neon=mat(0x7ed8e8,.3,.4);neon.emissive=new THREE.Color(0x1a91ad);neon.emissiveIntensity=1.5;
 box(fac,0,5.5,9.12,5,.12,.08,neon);
 // rooftop machinery
 for(let x=-9;x<=9;x+=6){box(fac,x,7.65,-2,2.5,.65,3,mat(0x3d484e,.65,.35));}
 // side buildings
 function building(x,z,w,d,h,color){box(island,x,7.5+h/2,z,w,h,d,mat(color,.78,.15));box(island,x,7.5+h+.22,z,w+.5,.45,d+.5,darkMetal);for(let xx=x-w/2+1.3;xx<x+w/2-1;xx+=2.7)box(island,xx,8.4,z+d/2+.03,1.3,1.2,.08,glass);}
 building(-18,-4,10,9,4.3,0x697276);building(18,-8,10,9,3.5,0x626d72);building(-20,15,8,8,3.1,0x646b68);
 // fence around restricted compound
 for(let x=-17;x<=17;x+=2.2){cyl(island,x,8.3,-27,.055,.055,2.1,darkMetal,8);box(island,x,9.25,-27,.045,.05,.04,mat(0x91a0a1));}
 // helipad and control tower
 const pad=cyl(island,27,7.65,17,8,8,.3,asphalt,64);
 const ring=mesh(island,new THREE.TorusGeometry(6.5,.16,8,64),lineMat,27,7.85,17);ring.rotation.x=Math.PI/2;
 box(island,27,7.86,17,1,.03,7,lineMat);box(island,27,7.86,17,7,.03,1,lineMat);
 cyl(island,-31,14,-21,1.2,1.5,13,darkMetal,16);box(island,-31,21,-21,5,2.5,5,mat(0x3b484d,.5,.35));
 const islandLamps=[];for(const [x,z] of [[-6,3],[6,3],[-14,-4],[14,-8],[18,12],[0,-29],[25,17]]){cyl(island,x,8.7,z,.07,.09,2.4,darkMetal,10);const lamp=new THREE.PointLight(0xffd39b,3.5,10);lamp.position.set(x,10,z);island.add(lamp);islandLamps.push(lamp);mesh(island,new THREE.SphereGeometry(.13,10,8),new THREE.MeshBasicMaterial({color:0xffe1b5}),x,10,z);}
 // Natural trees with branching trunks and layered foliage
 const bark=mat(0x514338),leafM=[mat(0x344d3d),mat(0x405b43),mat(0x52654a)];
 for(let i=0;i<95;i++){const a=Math.random()*Math.PI*2,r=24+Math.random()*18,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x)<15&&z>-28&&z<17)continue;
  const height=3.8+Math.random()*2.8;cyl(island,x,7.5+height/2,z,.22,.34,height,bark,9);
  for(let b=0;b<3;b++){const branch=mesh(island,new THREE.CylinderGeometry(.07,.13,1.8,7),bark,x+(Math.random()-.5)*.8,8.4+height*.48,z+(Math.random()-.5)*.8);branch.rotation.z=(Math.random()-.5)*.8;}
  for(let k=0;k<4;k++){const crown=mesh(island,new THREE.IcosahedronGeometry(1.45+Math.random()*.7,1),leafM[(i+k)%3],x+(Math.random()-.5)*1.4,8.7+height*.48+k*.65,z+(Math.random()-.5)*1.4);crown.scale.y=.9;}
 }
 // Anime character system: expressive faces, layered outfits, distinct silhouettes and toon lighting.
 const skinTones=[0xf2c5a5,0xe8b99b,0xf4cdb0,0xdba987];
 const hairColors=[0x171d2b,0x273044,0x70402e,0x24252d];
 const outfitColors=[0x263b50,0x46536d,0x4b6262,0x5b4147];
 const accentColors=[0x58d5e5,0xe6b85d,0x85c9b1,0xd77a83];
 const skin=mat(0xf0c4a4),fabric=mat(0x202a31),fabric2=mat(0x35434a),vest=mat(0x414b4d),boot=mat(0x111719),red=mat(0x8d333d);
 const eyeWhite=mat(0xfff7ed),irisBlue=mat(0x253e68),ink=mat(0x171925),hairBase=mat(0x171d2b);
 function limb(parent,a,b,r1,r2,m){const v1=new THREE.Vector3(...a),v2=new THREE.Vector3(...b),d=v2.clone().sub(v1);const o=mesh(parent,new THREE.CylinderGeometry(r2,r1,d.length(),10),m,...v1.clone().add(v2).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o;}
 function makeHuman(x,z,isPlayer=false,index=0){
  const g=new THREE.Group();scene.add(g);g.position.set(x,7.55,z);
  const palette=index%4,skinMat=mat(skinTones[palette]),hairMat=mat(isPlayer?0x141a2a:hairColors[palette]),shirt=mat(isPlayer?0x202b42:outfitColors[palette]),coat=mat(isPlayer?0x172333:outfitColors[palette]),accent=mat(isPlayer?0x43c8df:accentColors[palette]),pants=mat(isPlayer?0x202b38:0x303846),shoe=mat(0x111722);
  // Body proportions are intentionally anime-stylized: compact torso, long legs and larger head.
  const torso=mesh(g,new THREE.CapsuleGeometry(.34,.62,5,12),shirt,0,1.34,0);torso.scale.set(1.12,1.12,.82);
  const jacket=mesh(g,new THREE.BoxGeometry(.69,.76,.17),coat,0,1.34,-.055);jacket.scale.set(1,.98,1);
  box(g,0,1.45,-.16,.055,.72,.035,accent);
  // Collar, shoulder panels, belt and small story-specific insignia.
  for(const side of [-1,1]){const lapel=mesh(g,new THREE.ConeGeometry(.16,.43,4),shirt,side*.19,1.68,-.19);lapel.rotation.z=side*.3;box(g,side*.39,1.56,0,.13,.28,.22,accent);}
  box(g,0,1.02,-.03,.65,.13,.48,ink);box(g,.22,1.03,-.285,.13,.13,.035,accent);
  // Neck and oversized expressive anime head.
  cyl(g,0,1.94,0,.12,.13,.25,skinMat,12);
  const head=mesh(g,new THREE.SphereGeometry(.34,24,20),skinMat,0,2.27,-.015);head.scale.set(.92,1.12,.88);
  const headInk=mesh(g,head.geometry,new THREE.MeshBasicMaterial({color:0x171b28,side:THREE.BackSide}),0,2.27,-.015);headInk.scale.copy(head.scale).multiplyScalar(1.045);
  // Ears.
  for(const side of [-1,1])mesh(g,new THREE.SphereGeometry(.075,12,10),skinMat,side*.315,2.25,-.005);
  // Large eyes looking forward (-Z), layered iris and highlights.
  for(const side of [-1,1]){
   const eye=mesh(g,new THREE.SphereGeometry(.095,16,12),eyeWhite,side*.13,2.31,-.294);eye.scale.set(1,.78,.42);
   const iris=mesh(g,new THREE.SphereGeometry(.057,14,12),mat(isPlayer?0x3b8da9:[0x4d8b9e,0x9a7045,0x5d8a72,0x7b536f][palette]),side*.13,2.305,-.333);iris.scale.set(.86,1.12,.38);
   mesh(g,new THREE.SphereGeometry(.026,10,8),ink,side*.13,2.30,-.351);
   mesh(g,new THREE.SphereGeometry(.021,8,8),eyeWhite,side*.105,2.335,-.365);
   const brow=mesh(g,new THREE.BoxGeometry(.15,.027,.035),hairMat,side*.13,2.435,-.31);brow.rotation.z=side*-.12;
  }
  // Tiny nose and expressive mouth.
  mesh(g,new THREE.SphereGeometry(.025,8,8),mat(0xd99d83),0,2.22,-.322);
  mesh(g,new THREE.BoxGeometry(.09,.018,.018),mat(0x9c5360),0,2.145,-.319);
  // Sculpted hair cap and separate swept locks; player has a recognisable spiky silhouette.
  const cap=mesh(g,new THREE.SphereGeometry(.355,20,16,0,Math.PI*2,0,Math.PI*.58),hairMat,0,2.43,.015);cap.scale.set(1.04,.9,1);
  for(let k=0;k<7;k++){const side=(k-3)/3,lock=mesh(g,new THREE.ConeGeometry(.105,.36+(k%3)*.045,7),hairMat,side*.235,2.55-Math.abs(side)*.035,-.025);lock.rotation.z=-side*.52;lock.rotation.x=-.18;}
  // Framing bangs over the forehead.
  for(let k=0;k<3;k++){const bang=mesh(g,new THREE.ConeGeometry(.105,.27,7),hairMat,(k-1)*.16,2.38,-.285);bang.rotation.x=-.22;bang.rotation.z=(k-1)*-.28;}
  if(index===1&&!isPlayer){mesh(g,new THREE.BoxGeometry(.7,.09,.06),mat(0x3d4655),0,2.61,.01);}
  // Long coat tails and shoulder straps add readable anime silhouette.
  for(const side of [-1,1]){const tail=mesh(g,new THREE.BoxGeometry(.22,.58,.13),coat,side*.23,.82,.055);tail.rotation.z=side*.08;const strap=mesh(g,new THREE.BoxGeometry(.075,.63,.035),accent,side*.22,1.42,-.16);strap.rotation.z=side*.28;}
  // Articulated arms with cuffs, hands and visible gloves.
  const arms=[];
  for(const side of [-1,1]){
   const shoulder=[side*.42,1.62,0],elbow=[side*.57,1.12,-.015],hand=[side*.55,.72,-.07];
   const upper=limb(g,shoulder,elbow,.145,.115,coat);const joint=mesh(g,new THREE.SphereGeometry(.115,10,8),shirt,...elbow);
   const lower=limb(g,elbow,hand,.11,.078,shirt);cyl(g,side*.55,.82,-.045,.085,.09,.13,accent,10);
   mesh(g,new THREE.SphereGeometry(.085,10,8),skinMat,...hand);
   arms.push({upper,lower,side});
  }
  // Long anime legs, knee guards and chunky boots.
  const legs=[];
  for(const side of [-1,1]){
   const hip=[side*.19,.88,0],knee=[side*.205,.43,.015],ankle=[side*.22,.13,-.015];
   const upper=limb(g,hip,knee,.17,.125,pants);mesh(g,new THREE.SphereGeometry(.125,10,8),pants,...knee);
   const lower=limb(g,knee,ankle,.125,.085,pants);
   box(g,side*.22,.105,-.115,.24,.17,.39,shoe);box(g,side*.22,.48,-.09,.22,.12,.07,accent);
   legs.push({upper,lower,side});
  }
  // Distinct accessory: player radio; NPCs carry different shoulder badges.
  if(isPlayer){box(g,.39,1.42,.02,.14,.3,.16,ink);box(g,.39,1.55,-.07,.09,.05,.025,accent);}
  else{const badge=mesh(g,new THREE.CircleGeometry(.095,12),accent,-.28,1.56,-.18);badge.rotation.y=0;}
  return {g,legs,arms,phase:index*1.7,x,z,isPlayer};
 }
 const player=makeHuman(0,20,true),npcs=[makeHuman(-8,-5,false,0),makeHuman(8,-10,false,1),makeHuman(16,5,false,2),makeHuman(-19,3,false,3)];
 const markers=[{name:'مبنى NEXUS الرئيسي',x:0,z:-16,desc:'المركز الذي تُدار منه اختبارات الذاكرة. الطابق السفلي يعمل رغم انقطاع الطاقة.'},{name:'وحدة السكن',x:-18,z:-4,desc:'غرف المشاركين. باب الغرفة 011 مفتوح، وعلى الأرض بطاقة ممزقة.'},{name:'المختبر العصبي',x:18,z:-8,desc:'شاشة تعرض جلسة ذاكرة بتاريخ يسبق وصولك إلى الجزيرة.'},{name:'برج المراقبة',x:-31,z:-21,desc:'كل كاميرات الجزيرة متصلة هنا. الكاميرا 02 تتحرك وحدها.'},{name:'منصة الهبوط',x:27,z:17,desc:'المروحية اختفت، لكن آثارها حديثة.'}];
 let surveillance=false,cameraIndex=0,drag=false,lastX=0,lastY=0,yaw=0,pitch=.22,moveX=0,moveY=0,camDist=8.5,sprintHeld=false,stamina=100;
 const hint=document.getElementById('islandHint'),toast=document.getElementById('islandToast'),mode=document.getElementById('islandMode');
 const surveillanceCams=[{p:[0,32,43],t:[0,7,-16],name:'CAM 01 — البوابة'},{p:[-31,25,-21],t:[0,8,-12],name:'CAM 02 — برج المراقبة'},{p:[19,18,-7],t:[18,8,-8],name:'CAM 03 — المختبر'},{p:[27,18,17],t:[0,7,0],name:'CAM 04 — منصة الهبوط'}];
 const interiorCams=[{p:[0,5,13],t:[0,1,0],name:'INT 01 — المدخل'},{p:[-10,4,-8],t:[0,1,0],name:'INT 02 — الخوادم'},{p:[19,5,-8],t:[19,1,7],name:'INT 03 — الأرشيف'}];
 function showHint(t){hint.textContent=t;hint.classList.add('show')}function say(t){toast.textContent=t;toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),3200)}
 // Audio is unlocked by the first touch (mobile browsers block autoplay).
 let audioCtx=null,audioReady=false,lastVoiceAt=0,voiceEnabled=true;
 function unlockAudio(){if(audioReady)return;try{audioCtx=new (window.AudioContext||window.webkitAudioContext)();audioCtx.resume();audioReady=true;
   // Soft cinematic island ambience: filtered wind and distant low ocean rumble.
   const wind=audioCtx.createOscillator(),windGain=audioCtx.createGain(),windFilter=audioCtx.createBiquadFilter();
   wind.type='sawtooth';wind.frequency.value=58;windFilter.type='lowpass';windFilter.frequency.value=180;windGain.gain.value=.012;
   wind.connect(windFilter);windFilter.connect(windGain);windGain.connect(audioCtx.destination);wind.start();
   const ocean=audioCtx.createOscillator(),oceanGain=audioCtx.createGain();ocean.type='sine';ocean.frequency.value=43;oceanGain.gain.value=.009;ocean.connect(oceanGain);oceanGain.connect(audioCtx.destination);ocean.start();
  }catch(e){console.warn('Audio unavailable',e)}}
 function voiceLine(text){if(!voiceEnabled||!audioReady||!('speechSynthesis'in window))return;const now=Date.now();if(now-lastVoiceAt<10500)return;lastVoiceAt=now;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ar';u.rate=.88;u.pitch=.88;u.volume=.78;const vs=window.speechSynthesis.getVoices();const ar=vs.find(v=>/^ar/i.test(v.lang));if(ar)u.voice=ar;window.speechSynthesis.speak(u);}
 const npcLines=[['مش مرتاح للمكان ده... الكاميرات بتراقبنا طول الوقت.','بيقولوا إن المرشح ستاشر اختفى قبل الاختبار.'],['ممنوع الاقتراب من المختبر بعد منتصف الليل.','سمعت صوت جاي من تحت المبنى الرئيسي.'],['أنا فاكر إني جيت هنا قبل كده... بس مستحيل.','السجلات بتقول إننا ستاشر، وأنا شايف سبعتاشر.'],['لو قابلت الدكتور، ما تسألوش عن الغرفة صفر.','في حاجة غلط في تسجيلات اليوم الأول.']];
 let nextAmbientVoice=0;

 function resize(){const w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
 new ResizeObserver(resize).observe(canvas);resize();
 const joy=document.getElementById('joyBase'),knob=document.getElementById('joyKnob');
 const flashlight=new THREE.SpotLight(0xb9e9ff,3.2,22,Math.PI/7,.42,1.35);flashlight.position.set(0,1.9,-.25);flashlight.target.position.set(0,1.2,-9);player.g.add(flashlight);player.g.add(flashlight.target);flashlight.visible=false;let flashlightOn=false,flashBattery=100;
 const flashBtn=document.createElement('button');flashBtn.textContent='مصباح: مغلق';flashBtn.style.cssText='position:absolute;left:16px;bottom:82px;z-index:5;background:#101c28e8;border:1px solid #8bd1dc77;color:white;border-radius:10px;padding:9px 12px;font:inherit;touch-action:manipulation';root.appendChild(flashBtn);flashBtn.addEventListener('click',()=>{unlockAudio();if(!flashlightOn&&flashBattery<3){say('بطارية المصباح فارغة. انتظر قليلًا لإعادة الشحن.');return}flashlightOn=!flashlightOn;flashlight.visible=flashlightOn;flashBtn.textContent=flashlightOn?'مصباح: يعمل':'مصباح: مغلق';say(flashlightOn?'تم تشغيل مصباح الطوارئ.':'تم إطفاء المصباح.');});
 const sprint=document.createElement('button');sprint.textContent='ركض';sprint.style.cssText='position:absolute;left:16px;bottom:132px;z-index:5;background:#101c28e8;border:1px solid #8d9eae65;color:white;border-radius:10px;padding:10px 15px;font:inherit;touch-action:none';root.appendChild(sprint);sprint.addEventListener('pointerdown',e=>{e.preventDefault();sprintHeld=true;sprint.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(v=>sprint.addEventListener(v,()=>sprintHeld=false));
 function setMove(e){const r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),max=r.width*.34,k=Math.min(1,max/(len||1));moveX=dx*k/max;moveY=dy*k/max;knob.style.transform='translate('+moveX*27+'px,'+moveY*27+'px)'}
 joy.addEventListener('pointerdown',e=>{joy.setPointerCapture(e.pointerId);setMove(e)});joy.addEventListener('pointermove',e=>{if(joy.hasPointerCapture(e.pointerId))setMove(e)});
 function stopJoy(){moveX=moveY=0;knob.style.transform='translate(0,0)'}joy.addEventListener('pointerup',stopJoy);joy.addEventListener('pointercancel',stopJoy);
 canvas.addEventListener('pointerdown',e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(!drag)return;yaw-=(e.clientX-lastX)*.006;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-lastY)*.004,-.12,.72);lastX=e.clientX;lastY=e.clientY});canvas.addEventListener('pointerup',()=>drag=false);canvas.addEventListener('pointercancel',()=>drag=false);
 const keys=new Set();window.addEventListener('keydown',e=>keys.add(e.key.toLowerCase()));window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));

 // NEXUS interior: a complete playable investigation wing with physical clue objects.
 const FIELD_SAVE='nexus-field-save-v2';
 let fieldSave={clues:[],archive:false,core:false,relationships:[0,0,0,0],talked:[]};
 try{fieldSave={...fieldSave,...JSON.parse(localStorage.getItem(FIELD_SAVE)||'{}')}}catch{}
 let insideFacility=false, savedOutside=null, cluesFound=new Set(fieldSave.clues||[]);
 const relationships=Array.isArray(fieldSave.relationships)?fieldSave.relationships:[0,0,0,0],talked=new Set(fieldSave.talked||[]);
 function persistField(){fieldSave={...fieldSave,clues:[...cluesFound],relationships,talked:[...talked]};try{localStorage.setItem(FIELD_SAVE,JSON.stringify(fieldSave))}catch{}}
 const interior=new THREE.Group();scene.add(interior);interior.visible=false;
 const interiorMat={floor:mat(0x303b42,.88),wall:mat(0x657078,.82),dark:mat(0x151f27,.5,.28),panel:mat(0x182832,.45,.25),light:mat(0x9bd8df,.28,.15),amber:mat(0xd39a54,.3,.2)};
 function ibox(x,y,z,w,h,d,m){return mesh(interior,new THREE.BoxGeometry(w,h,d),m,x,y,z)}
 ibox(4.5,-.22,0,39,.4,30,interiorMat.floor);
 // sealed room walls, ceiling ribs, observation glass and a real entrance frame
 ibox(0,3,-15,30,6,.5,interiorMat.wall);ibox(-15,3,0,.5,6,30,interiorMat.wall);ibox(15,3,-9,.5,6,12,interiorMat.wall);ibox(15,3,9,.5,6,12,interiorMat.wall);ibox(24,3,0,.5,6,30,interiorMat.wall);
 ibox(-7.5,3,15,15,6,.5,interiorMat.wall);ibox(7.5,3,15,15,6,.5,interiorMat.wall);ibox(4.5,3,-15,39,6,.5,interiorMat.wall);
 ibox(0,6.15,0,30,.3,30,interiorMat.dark);
 for(let z=-11;z<=11;z+=5){ibox(0,5.92,z,29,.16,.22,interiorMat.dark);}
 // observation window, red emergency strips and overhead cold lights
 ibox(0,3,-14.72,9,2.1,.08,glass);
 for(let x=-12;x<=12;x+=8){const l=new THREE.PointLight(0x9bcbd8,1.5,17);l.position.set(x,5.45,-3);interior.add(l);ibox(x,5.72,-3,2.8,.12,1.1,interiorMat.light);}
 for(const z of [-12,12])ibox(0,.12,z,22,.06,.07,interiorMat.amber);
 // server racks, workstations, medical bed and security console
 for(let x=-11;x<=-7;x+=2){ibox(x,1.7,-8,1.25,3.4,2.1,interiorMat.dark);for(let y=.65;y<3;y+=.65){ibox(x,y,-6.91,.72,.08,.04,interiorMat.light);}}
 ibox(8,.65,-8,5,1.3,2.5,interiorMat.panel);ibox(8,1.4,-8,4.7,.18,2.2,interiorMat.dark);
 for(let x=6;x<=10;x+=1.3){ibox(x,1.55,-8.7,.8,.04,.04,interiorMat.light);}
 ibox(-7,.5,5,5,.9,2.2,interiorMat.dark);ibox(-7,1.15,5,4.5,.12,1.8,interiorMat.panel);
 ibox(8,.7,5,4,1.4,2,interiorMat.panel);ibox(8,1.48,5,4.2,.12,2.2,interiorMat.dark);
 // Clue pedestals and readable labels are paired with an interactable proximity system.
 const interiorClues=[
  {id:'log',name:'سجل الجلسة 017',x:-10,z:1,desc:'تسجيل يثبت أن جلسة المرشح 017 بدأت قبل يومين من وصوله الرسمي.'},
  {id:'badge',name:'بطاقة موظف ممزقة',x:3,z:-9,desc:'البطاقة تحمل صورتك القديمة ورقم موظف محذوف.'},
  {id:'tape',name:'شريط ذاكرة ECHO',x:10,z:10,desc:'على الشريط صوتك يقول: لا تسمحوا لنادر بإعادة تشغيل النواة.'}
 ];
 for(const c of interiorClues){ibox(c.x,.18,c.z,1.15,.36,1.15,interiorMat.dark);const orb=mesh(interior,new THREE.IcosahedronGeometry(.28,1),new THREE.MeshStandardMaterial({color:0x75d7e4,emissive:0x1b8293,emissiveIntensity:1.8}),c.x,.75,c.z);orb.userData.clue=c.id;const beam=mesh(interior,new THREE.CylinderGeometry(.025,.025,1.2,8),interiorMat.light,c.x,.95,c.z);beam.material=beam.material.clone();beam.material.transparent=true;beam.material.opacity=.25;}
 const doorGlow=mesh(interior,new THREE.BoxGeometry(3,.12,.12),interiorMat.amber,0,2.5,14.55);
 const archiveDoor=ibox(15,2.7,0,.3,5.3,3.8,interiorMat.dark),archiveDoorClosed=interiorMat.dark.clone(),archiveDoorOpen=interiorMat.light.clone();
 ibox(19.5,-.02,0,9,.22,30,interiorMat.floor);ibox(19.5,3,-15,9,6,.5,interiorMat.wall);ibox(19.5,3,15,9,6,.5,interiorMat.wall);ibox(24,3,0,.5,6,30,interiorMat.wall);ibox(19.5,6.1,0,9,.3,30,interiorMat.dark);
 ibox(19.5,.65,-7,5,1.3,2,interiorMat.panel);ibox(19.5,1.4,-7,4.8,.16,1.8,interiorMat.dark);
 const core=mesh(interior,new THREE.OctahedronGeometry(.9,2),new THREE.MeshStandardMaterial({color:0x71d8e8,emissive:0x147c94,emissiveIntensity:2.2,metalness:.45,roughness:.22}),19.5,2.6,7);
 const coreLight=new THREE.PointLight(0x36c6e2,2.4,12);coreLight.position.set(19.5,3,7);interior.add(coreLight);
 const statusPanel=document.createElement('div');statusPanel.style.cssText='position:absolute;right:12px;bottom:130px;z-index:4;background:#07131de8;border:1px solid #8bc4cf66;border-radius:9px;padding:8px 11px;color:#e9f4f6;font:12px/1.7 sans-serif;min-width:130px;pointer-events:none';
 statusPanel.innerHTML='<b style="color:#8bd1dc">NEXUS // FIELD LOG</b><div id="nexusClueCount">الأدلة الداخلية: '+cluesFound.size+'/3</div><div id="nexusArchiveState">الأرشيف: مغلق</div><div id="nexusTime">الوقت: نهار</div><div id="nexusStamina">القدرة: 100%</div>';root.appendChild(statusPanel);
 const dialogue=document.createElement('div');dialogue.style.cssText='position:absolute;z-index:12;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92%,390px);background:#08131bf2;border:1px solid #8bd1dc88;border-radius:14px;padding:14px;color:#edf5f7;box-shadow:0 12px 45px #000b;display:none;font:13px/1.7 sans-serif';
 dialogue.innerHTML='<div id="nexusTalkName" style="font-weight:800;color:#8bd1dc;margin-bottom:5px"></div><div id="nexusTalkText" style="min-height:60px;margin-bottom:10px"></div><div id="nexusTalkChoices" style="display:grid;gap:7px"></div><button id="nexusTalkClose" style="margin-top:9px;width:100%;padding:9px;background:#263746;color:white;border:1px solid #ffffff33;border-radius:8px">إنهاء الحديث</button>';root.appendChild(dialogue);
 const characterNames=['ميرا','آدم 011','ليلى','رائد'];
 const characterIntel=['رأيتك في غرفة المراقبة قبل وصولك. كانوا يعرضون تسجيلًا لك من العام الماضي.','الممر الشرقي لا يفتح إلا بثلاثة أدلة. لا تلمس النواة قبل أن تعرف من أعاد تشغيلها.','الملف الطبي يقول إن ذاكرتك حُذفت، لكن توقيع الموافقة يحمل خط يدك.','الدكتور نادر لم يغادر الجزيرة. صوته يأتي من غرفة الأرشيف رغم أن المكان مسجل كمهجور.'];
 function openDialogue(index){const name=characterNames[index],trust=relationships[index]||0,already=talked.has(index);dialogue.style.display='block';dialogue.querySelector('#nexusTalkName').textContent=name+' // مستوى الثقة '+trust;dialogue.querySelector('#nexusTalkText').textContent=already?'الشخصية تتذكّر حديثكما السابق. اختر كيف ستتابع التحقيق.':'تتوقف الشخصية عن الحركة وتنظر إليك بحذر. طريقة حديثك ستؤثر في مستوى الثقة.';const choices=dialogue.querySelector('#nexusTalkChoices');choices.innerHTML='';
  const options=[['اسأل بهدوء عن المرشح 016',()=>{relationships[index]=Math.min(5,(relationships[index]||0)+1);talked.add(index);return 'المرشح 016 لم يغادر الجزيرة كما أعلنوا. اسمه ما زال في سجل الإخلاء.'}],['واجهه بتناقضات السجلات',()=>{relationships[index]=Math.max(-3,(relationships[index]||0)-1);talked.add(index);return index===3?'لا تذكر اسم نادر أمام الكاميرات.':'من أين حصلت على هذه المعلومات؟ لا أحد يفترض أن يرى السجل.'}],['اعرض الأدلة التي جمعتها',()=>{if(!cluesFound.size)return 'ليس لديك دليل مادي بعد. افحص الأشياء المضيئة داخل المنشأة أولًا.';relationships[index]=Math.min(5,(relationships[index]||0)+2);talked.add(index);return characterIntel[index];}]];
  options.forEach(([label,action],n)=>{const b=document.createElement('button');b.textContent=label;b.style.cssText='padding:10px;text-align:right;background:#152635;color:#edf5f7;border:1px solid #8bd1dc55;border-radius:8px';b.onclick=()=>{const response=action();dialogue.querySelector('#nexusTalkText').textContent=response;dialogue.querySelector('#nexusTalkName').textContent=name+' // مستوى الثقة '+relationships[index];persistField();if(n===2&&cluesFound.size)window.dispatchEvent(new CustomEvent('nexus-discovery',{detail:'إفادة '+name+': '+response}));};choices.appendChild(b);});
 }
 dialogue.querySelector('#nexusTalkClose').onclick=()=>dialogue.style.display='none';
 function updateArchiveDoor(){const unlocked=cluesFound.size>=3;archiveDoor.visible=true;archiveDoor.material=unlocked?archiveDoorOpen:archiveDoorClosed;archiveDoor.material.transparent=unlocked;archiveDoor.material.opacity=unlocked?.18:1;const n=statusPanel.querySelector('#nexusArchiveState');if(n)n.textContent=unlocked?'الأرشيف: مفتوح':'الأرشيف: مغلق';}
 function updateFieldLog(){const c=statusPanel.querySelector('#nexusClueCount');if(c)c.textContent='الأدلة الداخلية: '+cluesFound.size+'/3';persistField();updateArchiveDoor();}
 function enterFacility(){if(insideFacility)return;updateFieldLog();savedOutside=player.g.position.clone();insideFacility=true;island.visible=false;interior.visible=true;npcs.forEach(n=>n.g.visible=false);player.g.position.set(0,0,11);player.g.rotation.y=Math.PI;surveillance=false;mode.textContent='داخل منشأة NEXUS';yaw=0;pitch=.12;camDist=7;showHint('المنشأة مغلقة خلفك. افحص الأجسام المضيئة الثلاثة واجمع الأدلة قبل الخروج.');say('تم الدخول إلى جناح الأبحاث — لا يوجد اتصال خارجي.');}
 function leaveFacility(){insideFacility=false;interior.visible=false;island.visible=true;npcs.forEach(n=>n.g.visible=true);player.g.position.copy(savedOutside||new THREE.Vector3(0,7.55,-5));mode.textContent='استكشاف الجزيرة';showHint('عدت إلى الجزيرة. الأدلة التي جمعتها محفوظة في سجل الميدان.');say('تم الخروج من جناح الأبحاث.');}

 function interact(){unlockAudio();if(surveillance){surveillance=false;mode.textContent=insideFacility?'داخل منشأة NEXUS':'استكشاف الجزيرة';say('تم إغلاق شاشة المراقبة.');return}
  if(insideFacility){
   const dDoor=Math.hypot(player.g.position.x,player.g.position.z-13.8);
   if(dDoor<4){leaveFacility();return}
   if(player.g.position.x>13.3&&Math.abs(player.g.position.z)<3.8){if(cluesFound.size<3){say('باب الأرشيف مغلق. تحتاج إلى الأدلة الثلاثة المسجلة في ملف الميدان.');return}fieldSave.archive=true;persistField();say('تم فتح جناح الأرشيف. افحص النواة المضيئة في نهاية الممر.');return}
   if(Math.hypot(player.g.position.x-19.5,player.g.position.z-7)<3.4){if(!fieldSave.archive){say('النواة محمية. افتح باب الأرشيف أولًا.');return}if(!fieldSave.core){fieldSave.core=true;persistField();const finalClue='سجل النواة: المرشح 017 هو من طلب إعادة التجربة، لكن ذاكرته لا تتذكر الموافقة.';window.dispatchEvent(new CustomEvent('nexus-discovery',{detail:finalClue}));say('تم استخراج سجل النواة. ظهر دليل حاسم في ملف القضية.');voiceLine('تم فتح سجل النواة.');}else say('تم استخراج سجل النواة بالفعل.');return}
   let clue=null,dist=999;for(const c of interiorClues){const d=Math.hypot(player.g.position.x-c.x,player.g.position.z-c.z);if(d<dist){dist=d;clue=c}}
   if(clue&&dist<3.8){if(cluesFound.has(clue.id)){say('تم فحص هذا الدليل مسبقًا: '+clue.name);return}cluesFound.add(clue.id);updateFieldLog();say('دليل جديد: '+clue.name+' — '+clue.desc);showHint('تم تسجيل الدليل في ملف القضية. '+cluesFound.size+'/3');window.dispatchEvent(new CustomEvent('nexus-discovery',{detail:clue.name+' — '+clue.desc}));voiceLine('تم العثور على دليل جديد.');return}
   say('افحص الأجهزة والأجسام المضيئة. باب الخروج خلفك عند المدخل.');return;
  }
  let closest=-1,npcDistance=999;npcs.forEach((n,i)=>{const d=Math.hypot(player.g.position.x-n.g.position.x,player.g.position.z-n.g.position.z);if(d<npcDistance){npcDistance=d;closest=i}});
  if(closest>=0&&npcDistance<4.8){openDialogue(closest);return}
  let best=null,dist=999;for(const m of markers){const d=Math.hypot(player.g.position.x-m.x,player.g.position.z-m.z);if(d<dist){dist=d;best=m}}
  if(best&&dist<9){if(best.name==='مبنى NEXUS الرئيسي'){enterFacility();window.dispatchEvent(new CustomEvent('nexus-discovery',{detail:'دخل اللاعب منشأة NEXUS'}));return}say(best.name+' — '+best.desc);showHint('اكتشاف ميداني: '+best.name);window.dispatchEvent(new CustomEvent('nexus-discovery',{detail:best.name}))}else say('اقترب من مبنى أو شخصية أو نقطة مضاءة لفحصها.');
 }
 document.getElementById('islandInteract').addEventListener('click',interact);document.getElementById('islandCam').addEventListener('click',()=>{unlockAudio();if(!surveillance){surveillance=true;cameraIndex=0;}else{cameraIndex=(cameraIndex+1)%(insideFacility?interiorCams.length:surveillanceCams.length);}const cams=insideFacility?interiorCams:surveillanceCams;mode.textContent=surveillance?cams[cameraIndex].name:'استكشاف الجزيرة';say(surveillance?'تم الاتصال بنظام المراقبة. اضغط الزر للتنقل بين الكاميرات أو زر التفاعل للعودة.':'تم الرجوع إلى منظور اللاعب.')});document.getElementById('islandExit').addEventListener('click',()=>document.querySelector('[data-view="case"]').click());
 let t=0,last=performance.now();
 function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;t+=dt;const daylight=.5+.5*Math.sin(t/240*Math.PI*2+Math.PI/2);sun.intensity=.18+daylight*2.2;hemi.intensity=.35+daylight*1.2;fill.intensity=.18+daylight*.42;scene.background.copy(nightSky).lerp(daySky,daylight);scene.fog.color.copy(nightSky).lerp(daySky,daylight);islandLamps.forEach(l=>l.intensity=.25+(1-daylight)*3.8);const timeLabel=statusPanel.querySelector('#nexusTime');if(timeLabel)timeLabel.textContent='الوقت: '+(daylight>.68?'نهار':daylight>.35?'غروب':'ليل');
  const forward=(keys.has('w')||keys.has('arrowup')?1:0)-(keys.has('s')||keys.has('arrowdown')?1:0)-moveY;
  const side=(keys.has('d')||keys.has('arrowright')?1:0)-(keys.has('a')||keys.has('arrowleft')?1:0)+moveX;
  if(!surveillance){const len=Math.hypot(forward,side);if(len<=.08)stamina=Math.min(100,stamina+14*dt);if(len>.08){const f=forward/len,s=side/len,speed=(sprintHeld&&stamina>0?8:5.1)*dt; if(sprintHeld)stamina=Math.max(0,stamina-22*dt);const dx=(Math.sin(yaw)*f+Math.cos(yaw)*s)*speed,dz=(-Math.cos(yaw)*f+Math.sin(yaw)*s)*speed;player.g.position.x=THREE.MathUtils.clamp(player.g.position.x+dx,insideFacility?-13.8:-43,insideFacility?22:43);player.g.position.z=THREE.MathUtils.clamp(player.g.position.z+dz,insideFacility?-13.8:-43,insideFacility?13.8:43);player.g.rotation.y=Math.atan2(dx,-dz);player.legs.forEach((l,i)=>{const swing=Math.sin(t*9+(i?Math.PI:0))*Math.min(1,len)*.48;l.upper.rotation.x=swing;l.lower.rotation.x=Math.max(0,-swing)*.85;});player.arms.forEach((a,i)=>{a.upper.rotation.z=Math.sin(t*9+(i?Math.PI:0))*.2*Math.min(1,len);a.lower.rotation.x=Math.max(0,Math.sin(t*9+(i?Math.PI:0)))*.12;});}}
  if(flashlightOn){flashBattery=Math.max(0,flashBattery-3.2*dt);if(flashBattery<=0){flashlightOn=false;flashlight.visible=false;flashBtn.textContent='مصباح: مغلق';say('نفدت بطارية المصباح.');}}else flashBattery=Math.min(100,flashBattery+1.15*dt);flashBtn.textContent=(flashlightOn?'مصباح: يعمل ':'مصباح: مغلق ')+Math.round(flashBattery)+'%';
  const staminaLabel=statusPanel.querySelector('#nexusStamina');if(staminaLabel)staminaLabel.textContent='القدرة: '+Math.round(stamina)+'%';
  if(insideFacility){if(player.g.position.x>16&&cluesFound.size>=3&&!fieldSave.archive){fieldSave.archive=true;persistField();say('تم فتح جناح الأرشيف تلقائيًا.');showHint('وصلت إلى الأرشيف. افحص النواة المضيئة.');}interiorClues.forEach(c=>{const obj=interior.children.find(o=>o.userData&&o.userData.clue===c.id);if(obj)obj.rotation.y+=dt*.8;});core.rotation.y+=dt*.55;core.position.y=2.6+Math.sin(t*1.8)*.18;coreLight.intensity=2+Math.sin(t*2.4)*.45;}
  
  npcs.forEach((n,i)=>{const schedule=(Math.floor(t/38)+i)%3,phase=t*.22+n.phase,targets=[[-8,-5],[8,-10],[16,5],[-19,3]],work=[[-2,-11],[4,-8],[11,2],[-25,-12]],rest=[[-14,8],[12,-1],[18,12],[-12,-2]],dest=schedule===0?targets[i]:schedule===1?work[i]:rest[i],dx=dest[0]-n.g.position.x,dz=dest[1]-n.g.position.z,step=Math.min(1,dt*.28);n.g.position.x+=dx*step+Math.sin(phase)*.006;n.g.position.z+=dz*step+Math.cos(phase)*.006;if(Math.abs(dx)+Math.abs(dz)>.2)n.g.rotation.y=Math.atan2(dx,-dz);n.legs.forEach((l,j)=>{const gait=Math.sin(t*7+n.phase+(j?Math.PI:0))*Math.min(1,(Math.abs(dx)+Math.abs(dz))*.22);l.upper.rotation.x=gait*.42;l.lower.rotation.x=Math.max(0,-gait)*.7;});n.arms.forEach((a,j)=>{a.upper.rotation.z=Math.sin(t*7+n.phase+(j?Math.PI:0))*.12*Math.min(1,(Math.abs(dx)+Math.abs(dz))*.22);});});
  if(audioReady&&voiceEnabled&&now>nextAmbientVoice){const near=npcs.map((n,i)=>({n,i,d:Math.hypot(player.g.position.x-n.g.position.x,player.g.position.z-n.g.position.z)})).filter(v=>v.d<12).sort((a,b)=>a.d-b.d)[0];if(near){const lines=npcLines[near.i];voiceLine(lines[Math.floor(Math.random()*lines.length)]);nextAmbientVoice=now+18000+Math.random()*12000;}}
  if(surveillance){const cams=insideFacility?interiorCams:surveillanceCams,cam=cams[cameraIndex%cams.length];camera.position.lerp(new THREE.Vector3(...cam.p),.06);camera.lookAt(...cam.t)}else{const target=new THREE.Vector3(player.g.position.x+Math.sin(yaw)*camDist*Math.cos(pitch),player.g.position.y+(insideFacility?2.4:2.5)+camDist*Math.sin(pitch),player.g.position.z+Math.cos(yaw)*camDist*Math.cos(pitch));camera.position.lerp(target,.14);camera.lookAt(player.g.position.x,player.g.position.y+(insideFacility?1.25:1.3),player.g.position.z)}
  renderer.render(scene,camera);
 }
 requestAnimationFrame(animate);canvas.addEventListener('pointerdown',unlockAudio,{once:true});joy.addEventListener('pointerdown',unlockAudio,{once:true});showHint('أنت المرشح 017. حرّك العصا للأمام والخلف، واسحب الشاشة لتدوير الكاميرا. افحص المواقع المهمة.');
}
