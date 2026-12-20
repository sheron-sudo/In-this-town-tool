import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $ = id => document.getElementById(id);
const scripts = {
  secret: {
    title: 'In This Town, Nobody Could Lie',
    script: `In this town, nobody could lie. Every word you said appeared above your head in bright red letters. At first, everyone thought it was amazing. No secrets. No fake promises. No more pretending. But one morning, a new student arrived at Maple Hill School. His name was Noah, and there was something strange about him. Nothing appeared above his head. Not one word. The teachers tried to question him, but he stayed silent. Then the principal walked into the classroom and suddenly every screen in the school turned black. A message appeared: “The truth is coming.” Noah finally spoke. He said the town had been built on one enormous lie. And the person who started it was standing right behind them.`,
    places:['town','school','classroom','hall','street','reveal']
  },
  midnight: {
    title: 'The School That Only Appeared at Midnight',
    script: `Every night at exactly midnight, a school appeared at the end of our street. During the day, there was nothing there. Just an empty field. My friends said it was an old legend, until we saw the lights turn on by themselves. One night, we decided to go inside. The front doors opened before we even touched them. Every classroom was full of students, but nobody moved. Their faces all looked exactly the same. Then the bell rang. A teacher stepped out of the darkness and called my name. I had never seen her before, but she knew everything about me. She pointed to an empty desk in the front row. On it was a notebook with tomorrow’s date. The first sentence said: “You should never have come back.”`,
    places:['street','school','hall','classroom','classroom','reveal']
  },
  shadow: {
    title: 'Everyone Had a Second Shadow',
    script: `In this town, everyone had two shadows. The first one followed you like normal. The second one moved on its own. Nobody knew why, and nobody talked about it. Until one Friday, the second shadows all disappeared at the exact same time. People panicked when they noticed something missing from their feet. That night, I looked outside and saw hundreds of shadows running through the streets without their owners. They were all heading toward the old train station. My brother told me to stay inside, but his shadow was still standing beside the door. It turned around and waved at me. Then it pointed toward the basement. I opened the door and found a message written on the wall: “One of you is not real.”`,
    places:['town','street','street','night','station','basement']
  },
  memory: {
    title: 'The Day Our Memories Disappeared',
    script: `At 8 AM, everyone in town forgot the name of their best friend. By lunch, nobody remembered their own birthday. The strange part was that nobody seemed worried. They just kept going to school and work like nothing had happened. I was the only person who remembered everything. Then I found a photograph in my locker. It showed me standing beside a girl I had never met. On the back, someone had written: “Do not let them remember.” I searched the whole school until I found her sitting alone in the gym. The moment she looked at me, every clock stopped. She whispered that our memories had not disappeared. Someone had taken them. And they were keeping them under the town hall.`,
    places:['school','classroom','hall','locker','gym','townhall']
  }
};

let renderer, scene, camera, world, actors=[], props=[], currentStory=scripts.secret, voiceURL=null, voiceAudio=null, musicContext=null, previewing=false, recording=false, raf=0, previewStart=0, videoURL=null;
const W=540,H=960, FPS=30;
const color = hex => new THREE.Color(hex);

function toast(msg){const t=$('toast');t.textContent=msg;t.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.hidden=true,3500)}
function init3D(){
  scene=new THREE.Scene();scene.background=color('#8fc7e9');scene.fog=new THREE.Fog('#8fc7e9',24,70);
  camera=new THREE.PerspectiveCamera(39,W/H,.1,150);camera.position.set(0,5,14);
  renderer=new THREE.WebGLRenderer({canvas:$('sceneCanvas'),antialias:true,alpha:false,preserveDrawingBuffer:true});renderer.setPixelRatio(2);renderer.setSize(W,H,false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;
  const hemi=new THREE.HemisphereLight(0xdceeff,0x5b644d,2.0);scene.add(hemi);
  const sun=new THREE.DirectionalLight(0xfff0d5,3.1);sun.position.set(-8,15,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
  buildWorld('town');
  animate();
}
function mat(c,rough=.88){return new THREE.MeshStandardMaterial({color:c,roughness:rough})}
function box(parent,w,h,d,c,x=0,y=0,z=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function buildWorld(place='town'){
  if(world){scene.remove(world);world.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
  world=new THREE.Group();scene.add(world);actors=[];props=[];
  const night=['night','station','basement','reveal'].includes(place);const sky=night?'#10182f':'#8fc7e9';scene.background=color(sky);scene.fog.color=color(sky);
  const ground=box(world,55,.5,55,night?'#303643':'#75a75d',0,-.35,0);ground.receiveShadow=true;
  if(place==='school'||place==='classroom'||place==='hall'||place==='gym'||place==='townhall'){
    const wall=place==='school'?'#b85d4c':'#d7d2c6';box(world,18,8,2,wall,0,3.7,-8);box(world,18,.55,2,'#8e3e35',0,7.95,-8);
    for(let x=-7;x<=7;x+=3){box(world,1.45,1.8,.12,'#8fc7e7',x,4.8,-6.94);box(world,1.55,.16,.2,'#f1eee5',x,4.8,-6.8)}
    if(place==='classroom'||place==='hall'||place==='gym'){box(world,18,8,.35,'#e2ded4',0,3.7,-8);for(let x=-5;x<=5;x+=3)box(world,1.5,.9,1.1,'#8b5a3c',x,.4,-3);}
    if(place==='gym'){box(world,15,.12,13,'#bd9c6b',0,.02,0);for(let x=-6;x<=6;x+=3)box(world,.08,.03,11,'#fff1d1',x,.1,0)}
  } else if(place==='basement'){
    box(world,18,8,.4,'#50515a',0,3.7,-7);box(world,18,.4,14,'#45444b',0,7,0);for(let x=-6;x<=6;x+=4)box(world,.25,6,.25,'#33343a',x,3,-4);
    box(world,2,.2,2,'#795f43',0,1,-1);
  } else if(place==='station'){
    box(world,16,1,2,'#454b55',0,4,-8);box(world,16,.3,2,'#202936',0,4.7,-8);for(let x=-6;x<=6;x+=3){box(world,.2,4,.2,'#3d4652',x,2,-8);box(world,1,.12,.12,'#f4e7ad',x,4.2,-7.8)}
    box(world,20,.25,1.3,'#575e68',0,.1,0);
  } else {
    // town street, houses and trees
    box(world,9,.18,30,'#555a63',0,-.05,0);for(let z=-12;z<15;z+=5)box(world,.16,.025,1.6,'#e9dfb3',0,.06,z);
    for(let side of [-1,1])for(let z=-10;z<=10;z+=9){const x=side*8;box(world,5,3.7,5,z%2?'#d8a27b':'#e0d5b9',x,1.6,z);box(world,5.3,.5,5.3,'#9d4d43',x,3.65,z);box(world,1.2,2,.15,'#6a8fa1',x,1.8,z+2.57);for(let wx of [-1.6,1.6])box(world,.9,.9,.14,'#9bc6d7',x+wx,2.1,z+2.6)}
    for(let x of [-13,13])for(let z of [-9,0,9]){const trunk=box(world,.45,2.2,.45,'#765139',x,1,z);const crown=new THREE.Mesh(new THREE.SphereGeometry(1.45,8,6),mat(night?'#243c39':'#3f8b53'));crown.position.set(x,2.8,z);crown.castShadow=true;world.add(crown)}
  }
  // place-specific dramatic prop
  if(place==='school'){box(world,5,.55,.4,'#24528a',0,6.9,-6.7);}
  if(place==='townhall'){box(world,5,4,5, '#c4b9a2',0,1.7,-7);box(world,5.3,.4,5.3,'#6b5360',0,3.8,-7)}
  // create 3 story avatars
  const palette=[['#2868a9','#e8b68d','#26374d'],['#b64a54','#e4ad83','#282c3d'],['#6e55a5','#c98f68','#34324b']];
  for(let i=0;i<3;i++){const a=createAvatar(...palette[i],i);a.position.set((i-1)*2.6,.0,i===1?-.5:1);world.add(a);actors.push(a)}
  // cinematic street lights at night
  if(night){for(let x of [-7,7]){box(world,.18,5,.18,'#343d4a',x,2.4,-1);const lamp=new THREE.Mesh(new THREE.SphereGeometry(.22,8,8),new THREE.MeshBasicMaterial({color:'#ffe59a'}));lamp.position.set(x,5,-1);world.add(lamp)}}
}
function createAvatar(shirt,skin,pants,index){
 const g=new THREE.Group();g.userData.index=index;const torso=box(g,1.05,1.25,.55,shirt,0,1.65,0);const head=box(g,.82,.82,.78,skin,0,2.72,0);head.userData.head=true;
 box(g,.9,.13,.86,index===0?'#30251f':index===1?'#49302a':'#2b2523',0,3.13,0);
 const eyeMat=new THREE.MeshBasicMaterial({color:'#171717'});for(let x of [-.19,.19]){const eye=new THREE.Mesh(new THREE.BoxGeometry(.07,.08,.025),eyeMat);eye.position.set(x,2.78,.405);g.add(eye)}
 const mouth=box(g,.18,.045,.025,'#6d3029',0,2.53,.405);mouth.castShadow=false;
 const arms=[];for(let x of [-.72,.72]){const pivot=new THREE.Group();pivot.position.set(x,2.05,0);g.add(pivot);box(pivot,.35,1.05,.4,shirt,0,-.48,0);arms.push(pivot)}
 const legs=[];for(let x of [-.27,.27]){const pivot=new THREE.Group();pivot.position.set(x,1.05,0);g.add(pivot);box(pivot,.42,1,.48,pants,0,-.5,0);legs.push(pivot)}
 g.userData={...g.userData,arms,legs,torso,head};return g;
}
function animate(){raf=requestAnimationFrame(animate);if(!renderer)return;const t=performance.now()/1000;actors.forEach((a,i)=>{const phase=t*3+i*1.7;a.userData.legs[0].rotation.x=Math.sin(phase)*.18;a.userData.legs[1].rotation.x=-Math.sin(phase)*.18;a.userData.arms[0].rotation.x=-Math.sin(phase)*.13;a.userData.arms[1].rotation.x=Math.sin(phase)*.13;a.position.y=Math.abs(Math.sin(phase))*.035});if(camera.userData.base){const b=camera.userData.base,amp=camera.userData.amp||.18;camera.position.set(b.x+Math.sin(t*.28)*amp,b.y+Math.sin(t*.21)*.12,b.z+Math.cos(t*.19)*amp);camera.lookAt(camera.userData.target)}renderer.render(scene,camera)}

const chunks = text => {const sentences=text.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[text];return sentences.map(s=>s.trim()).filter(Boolean)};
function distributeSentences(text,count){const sentences=chunks(text);const out=Array.from({length:count},()=>[]);sentences.forEach((s,i)=>out[Math.min(count-1,Math.floor(i*count/sentences.length))].push(s));return out}
function distributeStory(text,count){return distributeSentences(text,count).map(a=>a.join(' ')).filter(Boolean)}
function updateWordCount(){const n=$('storyText').value.trim().split(/\s+/).filter(Boolean).length;$('wordCount').textContent=`${n} words · approx. ${Math.round(n/2.25)} sec`}
function loadStory(key){if(!scripts[key])return;currentStory=scripts[key];$('storyTitle').value=currentStory.title;$('storyText').value=currentStory.script;updateWordCount();setCaption(currentStory.title.toUpperCase(),'EVERYONE HAD A SECRET.');}
function setCaption(title,sub){$('viewportCaption').textContent=title;$('viewportSubtitle').textContent=sub}
function placeForScene(i){return currentStory.places?.[i]||['town','school','classroom','street','night','reveal'][i%6]}
function cameraPose(i,style){const poses=[[[0,5,17],[0,2,0]],[[5,4,10],[0,2,0]],[[-5,3.8,8],[0,2.3,0]],[[0,3,7],[0,2,0]],[[3,3,5],[0,2.4,0]],[[-2,4,9],[0,2,0]]];let p=poses[i%poses.length];if(style==='dynamic')p=poses[(i*2+1)%poses.length];if(style==='dramatic')p=poses[(i+2)%poses.length];camera.userData.base={x:p[0][0],y:p[0][1],z:p[0][2]};camera.userData.target=new THREE.Vector3(...p[1]);camera.userData.amp=style==='dynamic'?.48:style==='dramatic'?.1:.24;camera.position.set(...p[0]);camera.lookAt(...p[1]);}
function sceneSetup(i,style){const place=placeForScene(i);buildWorld(place);cameraPose(i,style);$('sceneCounter').textContent=`SCENE ${String(i+1).padStart(2,'0')} / 06`;const active=[...$('timelineTrack').children];active.forEach((el,j)=>el.classList.toggle('active',j<=i));return place}
function updateSceneTime(sec,total){$('timelineTime').textContent=`${fmt(sec)} / ${fmt(total)}`}
function fmt(s){const n=Math.max(0,Math.floor(s));return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`}
function captionFor(text){const words=text.split(/\s+/);return words.length>15?words.slice(0,15).join(' ')+'…':text}
function sleep(ms){return new Promise(r=>setTimeout(r,ms))}
async function previewScenes(){if(recording)return;previewing=true;const style=$('cameraStyle').value;const total=Number($('videoLength').value);const groups=distributeSentences($('storyText').value,6);const each=total/6;const start=performance.now();$('renderStatus').innerHTML='<i style="background:#f5d34f"></i> PREVIEWING';for(let i=0;i<6&&previewing;i++){sceneSetup(i,style);const lines=groups[i].length?groups[i]:['The story takes an unexpected turn.'];const durations=lines.map(x=>Math.max(1.8,each*(x.split(/\s+/).length/Math.max(1,lines.join(' ').split(/\s+/).length))));let used=0;for(let j=0;j<lines.length&&previewing;j++){setCaption(i===0&&j===0?$('storyTitle').value.toUpperCase():'',captionFor(lines[j]));const until=performance.now()+durations[j]*1000;while(previewing&&performance.now()<until){updateSceneTime((performance.now()-start)/1000,total);await sleep(80)}used+=durations[j]}}previewing=false;$('renderStatus').innerHTML='<i></i> READY';updateSceneTime(0,total)}
function createAmbientTrack(ctx,dest){const master=ctx.createGain();master.gain.value=.10;master.connect(dest);const osc=ctx.createOscillator();osc.type='sine';osc.frequency.value=55;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=130;osc.connect(filter);filter.connect(master);osc.start();const osc2=ctx.createOscillator();osc2.type='sine';osc2.frequency.value=82.4;const g2=ctx.createGain();g2.gain.value=.24;osc2.connect(g2);g2.connect(master);osc2.start();return ()=>{try{osc.stop();osc2.stop()}catch{}}}
async function renderVideo(){
 if(recording||previewing){toast('Bitte zuerst die Vorschau stoppen.');return}
 if(!$('voiceFile').files[0]){toast('Bitte zuerst die englische Erzähler-Audiodatei hochladen.');$('voiceFile').focus();return}
 const file=$('voiceFile').files[0];const groups=distributeSentences($('storyText').value,6);const parts=groups.map(a=>a.join(' '));if(parts.filter(Boolean).length<3){toast('Bitte eine längere Story eingeben.');return}
 const total=Number($('videoLength').value);const style=$('cameraStyle').value;const stream=renderer.domElement.captureStream(FPS);let audioCtx,source,audioStream,cleanupMusic;
 try{
   voiceAudio=new Audio();voiceURL=URL.createObjectURL(file);voiceAudio.src=voiceURL;voiceAudio.preload='auto';await new Promise((resolve,reject)=>{voiceAudio.onloadedmetadata=resolve;voiceAudio.onerror=reject});
   audioCtx=new AudioContext();await audioCtx.resume();source=audioCtx.createMediaElementSource(voiceAudio);const dest=audioCtx.createMediaStreamDestination();const voiceGain=audioCtx.createGain();voiceGain.gain.value=1;source.connect(voiceGain);voiceGain.connect(dest);if($('musicToggle').checked)cleanupMusic=createAmbientTrack(audioCtx,dest);audioStream=dest.stream;
   audioStream.getAudioTracks().forEach(t=>stream.addTrack(t));
 }catch(e){toast('Audio konnte nicht vorbereitet werden. Bitte MP3 oder WAV testen.');console.error(e);return}
 const mime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m))||'';let recorder;
 try{recorder=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:6500000}:undefined)}catch(e){toast('Dein Browser unterstützt die Videoaufnahme nicht. Bitte Chrome oder Edge verwenden.');return}
 const data=[];recorder.ondataavailable=e=>{if(e.data.size)data.push(e.data)};
 recorder.onstop=()=>{const blob=new Blob(data,{type:recorder.mimeType||'video/webm'});if(videoURL)URL.revokeObjectURL(videoURL);videoURL=URL.createObjectURL(blob);$('downloadLink').href=videoURL;$('resultBox').hidden=false;$('resultMeta').textContent=`${W*2} × ${H*2} · ${Math.round(blob.size/1024/1024*10)/10} MB · WebM`;$('renderStatus').innerHTML='<i></i> VIDEO READY';$('generateBtn').disabled=false;$('generateBtn').innerHTML='<span>▶</span> GENERATE 3D STORY VIDEO';$('progressBox').hidden=true;recording=false;try{cleanupMusic?.();audioCtx.close()}catch{};toast('Dein 3D-Storyvideo ist fertig.');};
 recording=true;$('generateBtn').disabled=true;$('generateBtn').textContent='RENDERING…';$('resultBox').hidden=true;$('progressBox').hidden=false;$('renderStatus').innerHTML='<i style="background:#f5d34f"></i> RENDERING';recorder.start(250);
 const sceneDur=total/6;const start=performance.now();voiceAudio.currentTime=0;voiceAudio.play().catch(()=>{});
 for(let i=0;i<6;i++){
   const place=sceneSetup(i,style);const lines=groups[i].length?groups[i]:[parts.filter(Boolean).at(-1)||'The story takes an unexpected turn.'];const weights=lines.map(x=>Math.max(1,x.split(/\s+/).length));const sum=weights.reduce((a,b)=>a+b,0);let sceneElapsed=0;
   for(let j=0;j<lines.length;j++){
     const segmentDuration=sceneDur*weights[j]/sum;setCaption(i===0&&j===0?$('storyTitle').value.toUpperCase():'', $('captionsToggle').checked?captionFor(lines[j]):'');const until=performance.now()+segmentDuration*1000;
     while(performance.now()<until){const elapsed=(performance.now()-start)/1000;const pct=Math.min(100,elapsed/total*100);$('progressFill').style.width=pct+'%';$('progressPercent').textContent=Math.round(pct)+'%';$('progressLabel').textContent=`Rendering scene ${i+1} of 6 · ${place}`;updateSceneTime(elapsed,total);await sleep(70)}sceneElapsed+=segmentDuration;
   }
 }
 if(voiceAudio.duration>total+.5){/* voice can run longer than chosen video; user gets a clear clip duration */}
 voiceAudio.pause();recorder.stop();stream.getTracks().forEach(t=>{if(t.kind==='video')t.stop()});
}

$('storySelect').addEventListener('change',e=>{if(e.target.value==='custom'){ $('storyTitle').value='My new story';$('storyText').value='Write your original English story here. Give it a strong opening, build suspense, and end with an unexpected twist.';updateWordCount()}else loadStory(e.target.value)});
$('refreshStory').addEventListener('click',()=>{const keys=Object.keys(scripts);const key=keys[Math.floor(Math.random()*keys.length)];$('storySelect').value=key;loadStory(key);toast('A different original story is ready.')});
$('storyText').addEventListener('input',updateWordCount);
$('voiceFile').addEventListener('change',e=>{$('voiceFileName').textContent=e.target.files[0]?.name||'Choose narration audio'});
$('previewBtn').addEventListener('click',previewScenes);$('stopPreviewBtn').addEventListener('click',()=>{previewing=false;$('renderStatus').innerHTML='<i></i> READY'});$('generateBtn').addEventListener('click',renderVideo);
loadStory('secret');init3D();
