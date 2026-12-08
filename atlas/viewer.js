import { THREE, OrbitControls, GLTFLoader, RoomEnvironment } from './three-runtime.js';

const elements = {
  stage: document.querySelector('#stage'),
  surface: document.querySelector('#surface'),
  pins: document.querySelector('#pins'),
  status: document.querySelector('#status'),
  list: document.querySelector('#parts'),
  label: document.querySelector('#part-label'),
  text: document.querySelector('#part-text'),
  flip: document.querySelector('#flip'),
  flipLabel: document.querySelector('#flip-label'),
  spin: document.querySelector('#spin'),
  menuLabel: document.querySelector('#menu-label'),
};
const front = [0, 0, 1], back = [0, 0, -1], right = [1,0,0], left = [-1,0,0], bottom = [0,-1,0];
const presets = {
  angle: [2.7, 1, 6.7], front: [0, .08, 7], rear: [0, .12, -7],
  left: [-7, .16, 0], wheel: [-5.1, .55, 5.5], right: [7, .16, 0], top: [.05, 7, .08], bottom: [.05,-7,.45],
};
const parts = [
  { id:'screen', name:'Layar', text:'Putaran roda membuka menu yang masuk dari tepi layar. Terra, Camera, Music, dan Album bergulir mengikuti roda.', normal:front, view:'front' },
  { id:'navigation', name:'Tombol navigasi', text:'Tombol silang oranye untuk berpindah arah di antarmuka.', normal:front, view:'front' },
  { id:'shutter', name:'Shutter dan Home', text:'Tombol untuk mengambil foto. Anotasi desain menetapkan dua kali tekan untuk kembali ke Home.', normal:front, view:'front' },
  { id:'terra', name:'Tombol Terra', text:'Tekan untuk menggunakan mikrofon dan berbicara dengan Terra AI.', normal:front, view:'front' },
  { id:'wheel', name:'Roda scroll', text:'Kontrol oranye di sisi kiri. Usap ke atas atau bawah pada roda untuk memutar menu layar. Tekan sekali untuk membuka atau menutup menu.', normal:[-1,0,0], view:'wheel' },
  { id:'keyring', name:'Gantungan kunci', text:'Cincin tetap di pojok bodi untuk memasang gantungan kunci atau tali.', normal:front, view:'front' },
  { id:'power', name:'Tombol daya', text:'Tombol oranye di sisi kanan bodi untuk menyalakan atau mematikan perangkat.', normal:right, view:'right' },
  { id:'camera', name:'Kamera putar 180°', text:'Modul yang sama menghadap belakang saat terlipat dan menghadap depan saat diangkat. Gunakan tombol Putar kamera untuk melihat gerak engselnya.', normal:back, view:'rear' },
  { id:'speaker', name:'Speaker', text:'Kisi radial di bagian belakang bodi menandai posisi speaker.', normal:back, view:'rear' },
  { id:'usb', name:'USB-C', text:'Port di bagian bawah perangkat untuk daya dan audio, sesuai anotasi Figma.', normal:bottom, view:'bottom' },
];

async function start() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden','true');
  elements.surface.append(renderer.domElement);
  const scene = new THREE.Scene();
  const environment = new RoomEnvironment();
  const generator = new THREE.PMREMGenerator(renderer);
  scene.environment = generator.fromScene(environment, .075).texture;
  scene.environmentIntensity = 1.1;
  environment.dispose();
  generator.dispose();

  const camera = new THREE.PerspectiveCamera(39,1,.15,75);
  camera.position.set(...presets.angle);
  const controls = new OrbitControls(camera,renderer.domElement);
  controls.target.set(0,.14,0);
  controls.enablePan=false;
  controls.minDistance=3.4;
  controls.maxDistance=13;
  controls.minPolarAngle=.02;
  controls.maxPolarAngle=Math.PI-.02;
  controls.autoRotateSpeed=1.8;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  controls.enableDamping=!motion.matches;
  controls.update();

  const gltf = await new GLTFLoader().loadAsync(new URL('./atlas-terra.glb', import.meta.url).href);
  const subject=gltf.scene;
  scene.add(subject);

  const rotor=subject.getObjectByName('Scroll_wheel_rotor');
  const display=subject.getObjectByName('Figma_display');
  if(!rotor||!display?.material?.map)throw Error('Scroll wheel or LCD missing');
  const figmaScreen=display.material.map.image;
  const lcd=document.createElement('canvas');
  lcd.width=651;
  lcd.height=495;
  const paint=lcd.getContext('2d');
  paint.scale(3,3);
  const lcdTexture=new THREE.CanvasTexture(lcd);
  lcdTexture.colorSpace=THREE.SRGBColorSpace;
  lcdTexture.flipY=false;
  lcdTexture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  display.material=display.material.clone();
  display.material.map=lcdTexture;
  display.material.needsUpdate=true;
  const menuItems=[
    {name:'Terra', subtitle:'Voice assistant'},
    {name:'Camera', subtitle:'Capture a moment'},
    {name:'Music', subtitle:'Your tracks'},
    {name:'Album', subtitle:'Photos and memories'},
  ];
  const detent=Math.PI/7;
  const reelLength=menuItems.length;
  let menuTarget=1, menuPosition=1, wheelAngle=0, drag=null;
  let menuOpen=false, menuReveal=0, menuDirty=false;

  const menuAt=index=>menuItems[((index%reelLength)+reelLength)%reelLength];

  function drawIcon(index) {
    paint.beginPath();
    if(index===0){
      paint.moveTo(0,-10);paint.lineTo(0,10);
      paint.moveTo(-10,0);paint.lineTo(10,0);
      paint.moveTo(-6,-6);paint.lineTo(6,6);
      paint.moveTo(-6,6);paint.lineTo(6,-6);
    } else if(index===1){
      paint.roundRect(-10,-7,20,14,3);
      paint.moveTo(4,0);paint.arc(0,0,4,0,2*Math.PI);
      paint.moveTo(-4,-7);paint.lineTo(-2,-10);paint.lineTo(3,-10);paint.lineTo(5,-7);
    } else if(index===2){
      paint.moveTo(-3,5);paint.lineTo(-3,-7);paint.lineTo(7,-10);paint.lineTo(7,2);
      paint.moveTo(-3,5);paint.ellipse(-6,5,3,2.2,0,0,2*Math.PI);
      paint.moveTo(7,2);paint.ellipse(4,2,3,2.2,0,0,2*Math.PI);
    } else {
      paint.roundRect(-10,-8,20,16,3);
      paint.moveTo(-8,4);paint.lineTo(-3,-1);paint.lineTo(0,2);paint.lineTo(4,-2);paint.lineTo(8,3);
      paint.moveTo(-2,-4);paint.arc(-4,-4,2,0,2*Math.PI);
    }
    paint.stroke();
  }

  function paintMenu() {
    paint.drawImage(figmaScreen,0,0,217,165);
    paint.save();
    paint.beginPath();
    paint.roundRect(5,5,207,155,8);
    paint.clip();
    const surface=paint.createLinearGradient(0,5,170,155);
    surface.addColorStop(0,'#d8dad2');
    surface.addColorStop(1,'#babfb5');
    paint.fillStyle=surface;
    paint.fillRect(5,5,207,155);
    paint.textBaseline='middle';

    // The idle screen stays readable while the circular menu moves in and out.
    paint.globalAlpha=1-menuReveal;
    paint.fillStyle='#222820';
    paint.font='750 25px system-ui';
    paint.fillText('ATLAS',21,81);
    paint.font='500 8px system-ui';
    paint.fillText('Turn the wheel',23,106);

    // The distance to the selected item controls angle, scale, and edge fade.
    paint.globalAlpha=menuReveal;
    paint.save();
    paint.translate((menuReveal-1)*42,0);
    paint.strokeStyle='#262b233a';
    paint.lineWidth=.8;
    paint.beginPath();
    paint.ellipse(-19,83,60,70,0,-1.22,1.22);
    paint.stroke();
    for(let i=0;i<reelLength;i++){
      const offset=((i-menuPosition+reelLength/2)%reelLength+reelLength)%reelLength-reelLength/2;
      const angle=offset*.61;
      const proximity=1-Math.min(1,Math.abs(offset));
      const edgeOpacity=1-THREE.MathUtils.smoothstep(Math.abs(offset),1.32,1.98);
      if(edgeOpacity<=.001)continue;
      paint.save();
      paint.translate(-21+Math.cos(angle)*61,83+Math.sin(angle)*67);
      paint.rotate(angle*.42);
      paint.scale(.78+.25*proximity,.78+.25*proximity);
      paint.globalAlpha=menuReveal*edgeOpacity;
      paint.font='650 9px system-ui';
      const label=menuItems[i].name;
      paint.fillStyle=proximity>.53?'#fa7043':'#20251f';
      paint.beginPath();
      paint.roundRect(-5,-7,paint.measureText(label).width+10,14,7);
      paint.fill();
      paint.fillStyle=proximity>.53?'#181b16':'#f2f3ec';
      paint.fillText(label,0,0);
      paint.restore();
    }
    paint.restore();

    // Crossfade the current and incoming detail instead of snapping the label.
    const first=Math.floor(menuPosition);
    const mix=menuPosition-first;
    for(const [item,weight,offset] of [[first,1-mix,-mix],[first+1,mix,1-mix]]){
      if(weight<.001)continue;
      const index=((item%reelLength)+reelLength)%reelLength;
      const entry=menuAt(item);
      paint.save();
      paint.translate((1-menuReveal)*12,offset*9);
      paint.globalAlpha=menuReveal*weight;
      paint.fillStyle='#222820';
      paint.font='700 19px system-ui';
      paint.fillText(entry.name,109,87);
      paint.font='500 7px system-ui';
      paint.fillText(entry.subtitle,110,105);
      paint.translate(121,60);
      paint.strokeStyle='#363d31';
      paint.lineWidth=1.2;
      paint.lineCap='round';
      paint.lineJoin='round';
      drawIcon(index);
      paint.restore();
    }
    paint.restore();
    lcdTexture.needsUpdate=true;
  }

  function showMenu(open) {
    menuOpen=open;
    menuDirty=true;
    const label=open?menuAt(Math.round(menuTarget)).name:'Menu ditutup';
    if(elements.menuLabel.textContent!==label)elements.menuLabel.textContent=label;
  }
  function setMenu(position) {
    menuTarget=position;
    showMenu(true);
  }
  function switchMenu(step) {
    setMenu(Math.round(menuTarget)+step);
  }
  function toggleMenu() {
    showMenu(!menuOpen);
  }
  paintMenu();

  const hinge = subject.getObjectByName('Camera_hinge');
  const flipClip = gltf.animations.find(clip => clip.name === 'Camera flip');
  if (!flipClip || !hinge) throw Error('Camera animation missing');
  const mixer = new THREE.AnimationMixer(subject);
  const action = mixer.clipAction(flipClip);
  action.play();
  action.paused=true;
  let flipProgress=0;
  let flipState=false;
  let selected=null;
  let tween=null;
  let resizeScale=1;
  let showPins=true;

  function stopSpin() {
    controls.autoRotate=false;
    elements.spin.textContent='Putar otomatis';
    elements.spin.setAttribute('aria-pressed','false');
  }

  function pose(view) {
    stopSpin();
    tween=null;
    const roomForCamera = flipState && ['angle','front','rear','left','right'].includes(view) ? 1.22 : 1;
    const end = new THREE.Vector3(...presets[view]).sub(controls.target).multiplyScalar(resizeScale*roomForCamera).add(controls.target);
    if (motion.matches) {
      camera.position.copy(end);
      controls.update();
      return;
    }
    const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    const to = new THREE.Spherical().setFromVector3(end.sub(controls.target));
    to.theta = from.theta + Math.atan2(Math.sin(to.theta-from.theta), Math.cos(to.theta-from.theta));
    tween={from,to,started:performance.now()};
  }

  function select(part, move = true) {
    selected=part;
    elements.label.textContent=part.name;
    elements.text.textContent=part.text;
    for(const entry of parts) {
      const state=String(part===entry);
      entry.button.setAttribute('aria-pressed',state);
      entry.pin.setAttribute('aria-pressed',state);
    }
    if(move)pose(part.id==='camera'&&flipState?'front':part.view);
  }

  for(const [i,part] of parts.entries()) {
    part.anchor=subject.getObjectByName('hotspot_'+part.id);
    if(!part.anchor)throw Error('Missing component marker: '+part.id);
    part.vector=new THREE.Vector3(...part.normal);
    part.button=document.createElement('button');
    part.button.type='button';
    part.button.className='part';
    part.button.setAttribute('aria-pressed','false');
    const label=document.createElement('span');
    label.textContent=part.name;
    part.button.append(label);
    part.button.addEventListener('click',()=>select(part));
    elements.list.append(part.button);
    part.pin=document.createElement('button');
    part.pin.type='button';
    part.pin.className='pin';
    part.pin.textContent=String(i+1);
    part.pin.setAttribute('aria-label',part.name);
    part.pin.setAttribute('aria-pressed','false');
    part.pin.hidden=true;
    part.pin.addEventListener('click',()=>select(part,false));
    elements.pins.append(part.pin);
  }

  document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>pose(b.dataset.view)));
  function zoom(factor) {
    stopSpin();
    tween=null;
    const offset=camera.position.clone().sub(controls.target);
    offset.setLength(THREE.MathUtils.clamp(offset.length()*factor,controls.minDistance,controls.maxDistance));
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }
  document.querySelector('#closer').addEventListener('click',()=>zoom(.82));
  document.querySelector('#farther').addEventListener('click',()=>zoom(1.21));
  elements.spin.addEventListener('click',()=>{
    if(controls.autoRotate){stopSpin();return;}
    tween=null;
    controls.autoRotate=true;
    elements.spin.textContent='Jeda putaran';
    elements.spin.setAttribute('aria-pressed','true');
  });
  document.querySelector('#show-pins').addEventListener('click',event=>{
    showPins=!showPins;
    event.currentTarget.setAttribute('aria-pressed',String(showPins));
    event.currentTarget.textContent=showPins?'Sembunyikan penanda':'Tampilkan penanda';
    elements.pins.hidden=!showPins;
  });
  document.querySelector('#wheel-prev').addEventListener('click',()=>switchMenu(-1));
  document.querySelector('#wheel-next').addEventListener('click',()=>switchMenu(1));
  const wheelRay=new THREE.Raycaster();
  const pointer=new THREE.Vector2();
  const detentPixels=15;
  function wheelHit(event) {
    const rect=renderer.domElement.getBoundingClientRect();
    pointer.set((event.clientX-rect.left)*2/rect.width-1,1-(event.clientY-rect.top)*2/rect.height);
    wheelRay.setFromCamera(pointer,camera);
    const first=wheelRay.intersectObject(subject,true)[0]?.object;
    return first?.parent===rotor;
  }
  const canvas=renderer.domElement;
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0||drag||!wheelHit(event))return;
    stopSpin();
    tween=null;
    controls.enabled=false;
    drag={id:event.pointerId,startY:event.clientY,base:Math.round(menuTarget),moved:false};
    canvas.setPointerCapture(event.pointerId);
    event.preventDefault();
    event.stopImmediatePropagation();
  },true);
  canvas.addEventListener('pointermove',event=>{
    if(!drag){
      elements.surface.classList.toggle('wheel-over',wheelHit(event));
      return;
    }
    if(drag.id!==event.pointerId)return;
    const distance=event.clientY-drag.startY;
    drag.moved ||= Math.abs(distance)>4;
    if(drag.moved)setMenu(drag.base+distance/detentPixels);
  });
  function finishWheel(event) {
    if(!drag||drag.id!==event.pointerId)return;
    const variant=drag;
    drag=null;
    if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);
    controls.enabled=true;
    if(event.type==='pointerup'&&!variant.moved)toggleMenu();
    else if(variant.moved)setMenu(Math.round(menuTarget));
    select(parts.find(part=>part.id==='wheel'),false);
  }
  canvas.addEventListener('pointerup',finishWheel);
  canvas.addEventListener('pointercancel',finishWheel);
  canvas.addEventListener('lostpointercapture',finishWheel);
  canvas.addEventListener('wheel',event=>{
    if(!event.deltaY||!wheelHit(event))return;
    event.preventDefault();
    event.stopImmediatePropagation();
    switchMenu(Math.sign(event.deltaY));
  },{capture:true,passive:false});

  controls.addEventListener('start',()=>{tween=null;stopSpin();});
  elements.stage.addEventListener('keydown',event=>{
    if(event.target!==elements.stage)return;
    const angles={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.13],ArrowDown:[0,.13]};
    if(Object.hasOwn(angles,event.key)){
      event.preventDefault();
      tween=null;
      stopSpin();
      const sphere=new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      sphere.theta+=angles[event.key][0];
      sphere.phi=THREE.MathUtils.clamp(sphere.phi+angles[event.key][1],.02,Math.PI-.02);
      camera.position.setFromSpherical(sphere).add(controls.target);
      controls.update();
    } else if(event.key==='+'||event.key==='-'){
      event.preventDefault();
      zoom(event.key==='+'?.82:1.21);
    }
  });

  elements.flip.addEventListener('click',()=>{
    flipState=!flipState;
    elements.flip.setAttribute('aria-pressed',String(flipState));
    elements.flipLabel.textContent=flipState?'Menghadap depan':'Menghadap belakang';
    select(parts.find(p=>p.id==='camera'));
  });

  const sphere=new THREE.Spherical();
  const center=new THREE.Vector3();
  const projected=new THREE.Vector3();
  const normal=new THREE.Vector3();
  const direction=new THREE.Vector3();
  const hingeWorld=new THREE.Quaternion();
  const ray=new THREE.Raycaster();
  function placePins() {
    hinge.getWorldQuaternion(hingeWorld);
    const width=elements.stage.clientWidth,height=elements.stage.clientHeight;
    for(const part of parts) {
      part.anchor.getWorldPosition(center);
      normal.copy(part.vector);
      if(part.id==='camera')normal.applyQuaternion(hingeWorld);
      direction.copy(camera.position).sub(center).normalize();
      const facing=normal.dot(direction)>.16;
      // A near-facing pin can still be concealed by a thicker part of the model.
      let visible=false;
      if(facing){
        projected.copy(center).project(camera);
        if(Math.abs(projected.x)<.95&&Math.abs(projected.y)<.95&&projected.z<1){
          ray.set(camera.position,direction.negate());
          const hit=ray.intersectObject(subject,true)[0];
          visible=!hit || hit.distance>=camera.position.distanceTo(center)-.10;
        }
      }
      part.pin.hidden=!visible;
      if(visible){
        const pinOffsetY=part.id==='wheel'?-37:0;
        part.pin.style.transform='translate('+((projected.x*.5+.5)*width)+'px,'+((.5-projected.y*.5)*height+pinOffsetY)+'px) translate(-50%,-50%)';
      }
    }
  }

  new ResizeObserver(()=>{
    const w=elements.stage.clientWidth,h=elements.stage.clientHeight;
    camera.aspect=w/h;
    const scale=Math.max(1,.68/camera.aspect);
    const offset=camera.position.clone().sub(controls.target).multiplyScalar(scale/resizeScale);
    camera.position.copy(controls.target).add(offset);
    resizeScale=scale;
    camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
    controls.update();
  }).observe(elements.stage);

  document.querySelectorAll('[data-view],#closer,#farther,#spin,#flip,#show-pins,#wheel-prev,#wheel-next').forEach(b=>{b.disabled=false;});
  elements.status.hidden=true;
  select(parts[0],false);
  let last=performance.now();
  renderer.setAnimationLoop(now=>{
    const delta=Math.min(.05,(now-last)/1000);
    last=now;
    if(tween){
      const t=THREE.MathUtils.clamp((now-tween.started)/440,0,1);
      const eased=t*t*(3-2*t);
      sphere.set(THREE.MathUtils.lerp(tween.from.radius,tween.to.radius,eased),THREE.MathUtils.lerp(tween.from.phi,tween.to.phi,eased),THREE.MathUtils.lerp(tween.from.theta,tween.to.theta,eased));
      camera.position.setFromSpherical(sphere).add(controls.target);
      if(t===1)tween=null;
    }
    const destination=Number(flipState);
    if(flipProgress!==destination){
      const step=motion.matches?1:delta/flipClip.duration;
      flipProgress=flipState?Math.min(1,flipProgress+step):Math.max(0,flipProgress-step);
      action.time=flipProgress*flipClip.duration;
      mixer.update(0);
    }
    const oldPosition=menuPosition;
    const oldReveal=menuReveal;
    const revealTarget=Number(menuOpen);
    const immediate=motion.matches;
    menuPosition=immediate||Math.abs(menuTarget-menuPosition)<.001?menuTarget:THREE.MathUtils.damp(menuPosition,menuTarget,12,delta);
    menuReveal=immediate||Math.abs(revealTarget-menuReveal)<.002?revealTarget:THREE.MathUtils.damp(menuReveal,revealTarget,menuOpen?7.5:11,delta);
    const spinAngle=-(menuPosition-1)*detent;
    if(spinAngle!==wheelAngle){
      wheelAngle=spinAngle;
      rotor.rotation.z=wheelAngle;
    }
    if(menuDirty||oldPosition!==menuPosition||oldReveal!==menuReveal){
      menuDirty=false;
      paintMenu();
    }
    controls.update(delta);
    renderer.render(scene,camera);
    if(showPins)placePins();
  });
}

start().catch(error=>{
  console.error(error);
  elements.stage.setAttribute('data-fallback', '');
  document.querySelector('#atlas-fallback').hidden = false;
  document.querySelector('#fallback-link').hidden = false;
  document.querySelector('#tip').hidden = true;
  document.querySelector('.controls').hidden = true;
  elements.status.textContent = 'Model interaktif tidak bisa ditampilkan di browser ini.';
});
