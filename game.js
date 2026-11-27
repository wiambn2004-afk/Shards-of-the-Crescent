import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const $=id=>document.getElementById(id);
let scene,camera,renderer,player,moon,star,gate,keyObj,levels=[],idx=0,hasKey=false,running=false,dancing=false;
let avatar={name:"Traveler",color:"#8d78d6",hair:"#241b35"},keys={},clock=new THREE.Clock(),audio=null,musicTimer=null,musicOn=true;
const biomeColor={forest:0x183e38,desert:0x8a5730,crystal:0x274b68,shadow:0x211c35,ice:0x4b7596};
const melodies=[[392,440,523,587,523,440],[330,392,440,494,440,392],[440,554,659,740,659,554],[294,349,392,466,392,349],[392,494,587,659,587,494,784,659]];
function panel(id){["menu","custom","puzzle","ending"].forEach(x=>$(x).classList.toggle("hidden",x!==id));}
function notice(s){$("toast").textContent=s;$("toast").classList.remove("hidden");setTimeout(()=>$("toast").classList.add("hidden"),2400);}
function sound(f,d=.2){if(!musicOn)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();let o=audio.createOscillator(),g=audio.createGain();o.type="sine";o.frequency.value=f;g.gain.setValueAtTime(.04,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+d);}catch(e){}}
function music(ch,royal=false){clearInterval(musicTimer);let a=royal?[392,494,587,659,784,659,587,494,523,659,784,880,784,659,587,494]:melodies[ch];let n=0;musicTimer=setInterval(()=>sound(a[n++%a.length],royal?.3:.17),royal?370:270);}
function init(){
 scene=new THREE.Scene();scene.background=new THREE.Color(0x090d20);scene.fog=new THREE.Fog(0x090d20,20,65);
 camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,150);
 renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;$("game").appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xc5d7ff,0x24152d,2));
 let sun=new THREE.DirectionalLight(0xffe7c5,2);sun.position.set(8,15,8);sun.castShadow=true;scene.add(sun);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.MeshStandardMaterial({color:0x15182b}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
 makeAvatar();makeMoon();
 addEventListener("resize",resize);addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true;if(e.key==="Escape"&&running){running=false;$("hud").classList.add("hidden");panel("menu");}});addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
 animate();
}
function makeAvatar(){player=new THREE.Group();let mat=new THREE.MeshStandardMaterial({color:avatar.color});
 let torso=new THREE.Mesh(new THREE.CapsuleGeometry(.4,.85,4,8),mat);torso.position.y=1.05;torso.castShadow=true;player.add(torso);
 let head=new THREE.Mesh(new THREE.SphereGeometry(.32,20,16),new THREE.MeshStandardMaterial({color:0xe5c4ad}));head.position.y=1.83;player.add(head);
 let hair=new THREE.Mesh(new THREE.SphereGeometry(.35,18,12,0,Math.PI*2,0,Math.PI*.55),new THREE.MeshStandardMaterial({color:avatar.hair}));hair.position.y=2;player.add(hair);
 let cape=new THREE.Mesh(new THREE.ConeGeometry(.52,1.35,8),new THREE.MeshStandardMaterial({color:0x44315e,side:THREE.DoubleSide}));cape.position.set(0,.9,.38);cape.rotation.x=Math.PI;player.add(cape);
 player.position.set(0,0,4);scene.add(player);}
function makeMoon(){moon=new THREE.Group();let s=new THREE.Shape();s.absarc(0,0,1.35,0,Math.PI*2,false);let h=new THREE.Path();h.absarc(.55,.12,1.15,0,Math.PI*2,true);s.holes.push(h);
 let m=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.15,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:3}),new THREE.MeshStandardMaterial({color:0xe6d9ff,emissive:0x7862b7,emissiveIntensity:1.4,metalness:.4}));moon.add(m);moon.position.set(0,4,-6);scene.add(moon);
 star=new THREE.Mesh(new THREE.OctahedronGeometry(.25),new THREE.MeshStandardMaterial({color:0xffe7a1,emissive:0xffb52b,emissiveIntensity:2}));scene.add(star);}
function clearWorld(){for(let i=scene.children.length-1;i>=0;i--){let o=scene.children[i];if(o!==player&&o!==moon&&o!==star&&o.type!=="HemisphereLight"&&o.type!=="DirectionalLight")scene.remove(o);}}
function world(){
 clearWorld();let l=levels[idx],b=l.biome;scene.background=new THREE.Color(b==="ice"?0x9bbbd4:b==="desert"?0xb67c48:b==="forest"?0x102b2a:b==="shadow"?0x100d20:0x24445d);scene.fog.color.copy(scene.background);
 let ground=new THREE.Mesh(new THREE.CircleGeometry(28,64),new THREE.MeshStandardMaterial({color:biomeColor[b]}));ground.rotation.x=-Math.PI/2;ground.position.y=-.03;scene.add(ground);
 for(let i=0;i<28;i++){let a=i/28*Math.PI*2,r=11+(i%4)*1.6,x=Math.cos(a)*r,z=Math.sin(a)*r,g,m;
 if(b==="forest"){g=new THREE.ConeGeometry(.8,4+i%3,7);m=0x285943;}
 else if(b==="desert"){g=new THREE.ConeGeometry(1.4,2+i%3,5);m=0xb17a45;}
 else if(b==="crystal"||b==="ice"){g=new THREE.OctahedronGeometry(1+i%3*.25);m=b==="ice"?0xc8edff:0x78d9ed;}
 else{g=new THREE.BoxGeometry(1.2,4+i%3,1.2);m=0x302744;}
 let o=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:m,metalness:b==="ice"?.45:0,roughness:.35}));o.position.set(x,b==="ice"||b==="crystal"?1.1:2,z);o.castShadow=true;scene.add(o);}
 gate=new THREE.Group();let ring=new THREE.Mesh(new THREE.TorusGeometry(2.1,.2,12,48),new THREE.MeshStandardMaterial({color:b==="ice"?0xe8f7ff:0xc8a7ff,emissive:0x65449c,emissiveIntensity:1,metalness:.6}));ring.position.y=2.2;gate.add(ring);
 let portal=new THREE.Mesh(new THREE.CircleGeometry(1.9,48),new THREE.MeshBasicMaterial({color:0x5b3b91,transparent:true,opacity:.4,side:THREE.DoubleSide}));portal.position.y=2.2;gate.add(portal);gate.position.set(0,0,-12);scene.add(gate);
 keyObj=new THREE.Mesh(new THREE.TorusGeometry(.35,.09,8,20),new THREE.MeshStandardMaterial({color:0xffd76b,emissive:0xffb52b,emissiveIntensity:1.5}));keyObj.position.set(2,1,0);keyObj.rotation.x=Math.PI/2;keyObj.visible=false;scene.add(keyObj);
 player.position.set(0,0,5);hasKey=false;updateHud();}
function updateHud(){let l=levels[idx];$("chapter").textContent=`الفصل ${l.chapter}: ${l.chapter_name}`;$("level").textContent=`البوابة ${String(l.id).padStart(2,"0")} / 20`;$("objective").textContent=hasKey?"المفتاح معك! اقتربي من البوابة واضغطي E.":"استكشفي العالم، ثم اقتربي من البوابة واضغطي F لحل اللغز.";}
function opening(){let t=0;const step=()=>{if(t<5){t+=.016;moon.position.set(0,3.6,-1.5);let a=t*3.4,r=3.3-t*.35;star.position.set(Math.cos(a)*r,2.1+Math.sin(a)*r*.65,Math.sin(a)*r-1);requestAnimationFrame(step);}else{star.position.set(1.3,2.4,3.8);notice("استقرت شظية الهلال... بدأت الرحلة.");}};step();}
function start(){idx=0;running=true;panel("");$("hud").classList.remove("hidden");world();music(0);opening();}
function openPuzzle(){if(hasKey){notice("المفتاح معك بالفعل! افتحي البوابة.");return;}let l=levels[idx];$("pTitle").textContent=l.title;$("question").textContent=l.riddle;$("answer").value="";$("hint").textContent="";$("feedback").textContent="";panel("puzzle");}
function norm(s){return s.toLowerCase().trim().replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/[^a-z0-9\u0600-\u06ff]/g,"");}
function check(){let l=levels[idx],v=norm($("answer").value);if(v===norm(l.answer)||v===norm(l.answer_ar)){hasKey=true;keyObj.visible=true;keyObj.position.set(player.position.x+1,1,player.position.z-1);$("feedback").textContent="إجابة صحيحة! ظهر المفتاح. أغلقي النافذة وخذيه.";updateHud();sound(880,.3);setTimeout(()=>panel(""),850);}else $("feedback").textContent="ليست الإجابة الصحيحة. حاولي مجدداً.";}
function next(){if(idx===19){running=false;$("hud").classList.add("hidden");panel("ending");music(4,true);return;}idx++;world();music(Math.floor(idx/4));notice("انفتحت البوابة التالية!");}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);}
function animate(){requestAnimationFrame(animate);let dt=Math.min(clock.getDelta(),.05),t=performance.now()*.001;
 if(running){let x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+touchMove.x,z=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+touchMove.z,n=Math.hypot(x,z)||1;
 player.position.x=THREE.MathUtils.clamp(player.position.x+x/n*dt*5,-10,10);player.position.z=THREE.MathUtils.clamp(player.position.z+z/n*dt*5,-10,10);if(x||z)player.rotation.y=Math.atan2(x,z);
 camera.position.lerp(new THREE.Vector3(player.position.x,player.position.y+5,player.position.z+9),.08);camera.lookAt(player.position.x,1,player.position.z-1);
 if(gate)gate.rotation.y=Math.sin(t)*.06;if(keyObj&&keyObj.visible){keyObj.rotation.z+=dt*2;keyObj.position.y=1+Math.sin(t*2)*.15;if(Math.hypot(player.position.x-keyObj.position.x,player.position.z-keyObj.position.z)<1.3){keyObj.visible=false;notice("التقطتِ المفتاح! توجهي إلى البوابة واضغطي E.");}}
 if((keys.f||keys.e)&&Math.hypot(player.position.x,player.position.z+12)<5){if(keys.f)openPuzzle();else if(hasKey)next();keys.f=false;keys.e=false;}
 }if(dancing&&player){player.rotation.y+=dt*1.5;player.position.y=Math.abs(Math.sin(t*4))*.13;}renderer.render(scene,camera);}
$("new").onclick=start;$("continue").onclick=()=>{let s=JSON.parse(localStorage.getItem("crescentSave")||"null");if(!s){notice("لا يوجد حفظ سابق.");return;}start();idx=s.idx||0;world();};
$("customOpen").onclick=()=>panel("custom");$("back").onclick=()=>panel("menu");$("save").onclick=()=>{avatar={name:$("name").value,color:$("color").value,hair:$("hair").value};if(player)scene.remove(player);makeAvatar();notice("تم حفظ مظهر الشخصية.");panel("menu");};
$("hintBtn").onclick=()=>{$("hint").textContent=levels[idx].hint;};$("check").onclick=check;$("close").onclick=()=>panel("");
$("sound").onclick=()=>{musicOn=!musicOn;if(!musicOn)clearInterval(musicTimer);else music(Math.floor(idx/4));$("sound").textContent="♫ الصوت: "+(musicOn?"تشغيل":"إيقاف");};
$("dance").onclick=()=>{panel("");world();running=true;dancing=true;player.position.set(0,0,0);music(4,true);notice("الرقصة الملكية بدأت!");};$("endBack").onclick=()=>{dancing=false;running=false;panel("menu");};
fetch("./data/levels.json").then(r=>r.json()).then(d=>{levels=d.levels;init();setupMobileControls();addEventListener("resize",setupMobileControls);camera.position.set(0,6,13);camera.lookAt(0,1,0);});
addEventListener("beforeunload",()=>localStorage.setItem("crescentSave",JSON.stringify({idx})));

// Touchscreen support: virtual joystick and action buttons
let touchMove={x:0,z:0},stickPointer=null;
function setupMobileControls(){
 const controls=$("mobileControls"),base=$("stickBase"),knob=$("stickKnob");
 const coarse=window.matchMedia("(pointer:coarse)").matches || innerWidth<850;
 controls.classList.toggle("hidden",!coarse);
 if(!coarse)return;
 const reset=()=>{touchMove={x:0,z:0};stickPointer=null;knob.style.transform="translate(0px,0px)";};
 base.addEventListener("pointerdown",e=>{stickPointer=e.pointerId;base.setPointerCapture(e.pointerId);moveStick(e);});
 base.addEventListener("pointermove",e=>{if(e.pointerId===stickPointer)moveStick(e);});
 base.addEventListener("pointerup",reset);base.addEventListener("pointercancel",reset);
 function moveStick(e){
  const r=base.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  let dx=e.clientX-cx,dy=e.clientY-cy,dist=Math.hypot(dx,dy),max=48;
  if(dist>max){dx=dx/dist*max;dy=dy/dist*max;}
  knob.style.transform=`translate(${dx}px,${dy}px)`;
  touchMove.x=dx/max;touchMove.z=dy/max;
 }
 const bind=(id,key)=>{const b=$(id);b.addEventListener("pointerdown",e=>{e.preventDefault();keys[key]=true;});["pointerup","pointercancel","pointerleave"].forEach(ev=>b.addEventListener(ev,()=>keys[key]=false));};
 bind("mobileInteract","e");bind("mobilePuzzle","f");
 $("mobileJump").addEventListener("pointerdown",e=>{e.preventDefault();keys[" "]=true;setTimeout(()=>keys[" "]=false,180);});
 $("mobileFullscreen").onclick=()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.();};
}
