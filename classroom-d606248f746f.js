/* Procedural fan-art classroom. Three.js MIT; character references in CREDITS.md. */
'use strict';
window.startNingClassroom = function () {
  const T=window.THREE,stage=document.getElementById('classroom-stage'),canvas=document.getElementById('classroom-canvas'),bubble=document.getElementById('classroom-bubble');
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<650?1.25:1.65));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-7,7,5,-5,.1,80);scene.background=new T.Color('#fbedf4');
  scene.add(new T.HemisphereLight(0xfff7fc,0xa696b4,1.8));const sun=new T.DirectionalLight(0xfff5e5,2.3);sun.position.set(-4,9,8);scene.add(sun);
  const room=new T.Group();scene.add(room);const students=[],clickables=[],mats=new Map();
  function material(color,rough=.68){const key=color+rough;if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color,roughness:rough}));return mats.get(key)}
  const sphereGeo=new T.SphereGeometry(1,24,16),boxGeo=new T.BoxGeometry(1,1,1);
  function ball(parent,color,pos,scale,rough){const m=new T.Mesh(sphereGeo,material(color,rough));m.position.set(...pos);m.scale.set(...scale);parent.add(m);return m}
  function box(parent,color,pos,scale,r=0){const m=new T.Mesh(boxGeo,material(color));m.position.set(...pos);m.scale.set(...scale);m.rotation.y=r;parent.add(m);return m}
  function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
  function cylinder(parent,color,pos,radius,height){const m=new T.Mesh(new T.CylinderGeometry(radius,radius,height,24),material(color));m.position.set(...pos);parent.add(m);return m}
  function curve(parent,color,points,r=.025){const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const m=new T.Mesh(new T.TubeGeometry(c,20,r,7,false),material(color));parent.add(m);return m}
  function eyes(head,y,z,x=.21,size=.13){const lids=[];for(const side of [-1,1]){ball(head,'#fffaf4',[side*x,y,z],[size*1.05,size*1.23,size*.58],.35);const eye=ball(head,'#372c29',[side*x,y,z+.067],[size*.70,size*.86,size*.48],.16);ball(eye,'#ffffff',[-.25,.35,.65],[.23,.23,.13]);lids.push(eye)}return lids}
  function smile(head,y,z,width=.22){ball(head,'#713d3e',[0,y,z],[width,.145,.065]);ball(head,'#ed929f',[0,y-.065,z+.05],[width*.6,.055,.025]);box(head,'#fff7e9',[0,y+.077,z+.058],[width*1.25,.055,.018])}
  function cheek(head,y,z,x=.32){for(const s of [-1,1])ball(head,'#efabc0',[s*x,y,z],[.10,.052,.024])}
  function catTexture(head,file,crop,width,height,z){new T.TextureLoader().load(file,texture=>{texture.colorSpace=T.SRGBColorSpace;texture.offset.set(crop[0],1-crop[1]-crop[3]);texture.repeat.set(crop[2],crop[3]);const geo=new T.CircleGeometry(1,48);const positions=geo.attributes.position;for(let i=0;i<positions.count;i++)positions.setZ(i,.045*(1-positions.getX(i)**2-positions.getY(i)**2));geo.computeVertexNormals();const face=new T.Mesh(geo,new T.MeshBasicMaterial({map:texture}));face.scale.set(width,height,1);face.position.set(0,0,z);head.add(face);render()},undefined,()=>{});}
  // Soft architectural shell, checker floor and three desk rows.
  box(room,'#e5b2ca',[0,-.22,0],[10.8,.38,7.8]);box(room,'#fff5fa',[0,-.005,0],[10.5,.08,7.5]);
  for(let x=-5;x<5;x++)for(let z=-3;z<4;z++)if((x+z)%2===0)box(room,'#f7dfeb',[x+.5,.045,z-.2],[.99,.022,.99]);
  box(room,'#edc5db',[0,2.25,-3.8],[10.6,4.5,.16]);box(room,'#f5dbea',[-5.3,2.1,-.5],[.16,4.2,6.6]);
  box(room,'#fff3f8',[0,.32,-3.65],[10.6,.17,.14]);box(room,'#dfaac4',[-5.2,.34,-.5],[.15,.17,6.6]);
  // Board canvas is a texture on a real framed board.
  const boardCanvas=document.createElement('canvas');boardCanvas.width=1024;boardCanvas.height=420;const ctx=boardCanvas.getContext('2d'),boardTexture=new T.CanvasTexture(boardCanvas);boardTexture.colorSpace=T.SRGBColorSpace;
  function board(text='今天也要闪闪发光 ♡'){ctx.fillStyle='#856e87';ctx.fillRect(0,0,1024,420);ctx.strokeStyle='#e6d5e3';ctx.lineWidth=3;ctx.strokeRect(22,22,980,376);ctx.fillStyle='#fff3e8';ctx.textAlign='center';ctx.font='bold 66px "Microsoft YaHei",sans-serif';ctx.fillText('一粒小宁子的课堂',512,157);ctx.font='34px "Microsoft YaHei",sans-serif';ctx.fillStyle='#f7c7de';ctx.fillText(text,512,258);ctx.font='24px sans-serif';ctx.fillStyle='#e5d9e4';ctx.fillText('ENJOY EVERY LITTLE LESSON',512,332);boardTexture.needsUpdate=true}
  board();box(room,'#fff0de',[.1,2.65,-3.64],[5.7,2.4,.15]);const boardMesh=new T.Mesh(new T.PlaneGeometry(5.35,2.15),new T.MeshBasicMaterial({map:boardTexture}));boardMesh.position.set(.1,2.65,-3.55);room.add(boardMesh);
  box(room,'#e1a9c3',[.1,1.44,-3.49],[5.9,.10,.25]);box(room,'#fff7fa',[1.7,1.53,-3.46],[.27,.05,.07]);
  // Sky windows on the left, a clock and a leafy classroom plant.
  for(const z of [-2.1,.5]){box(room,'#fff9ef',[-5.18,2.65,z],[.12,2.4,1.8]);box(room,'#cde7f1',[-5.10,2.65,z],[.06,2.1,1.52]);box(room,'#fff9ef',[-5.04,2.65,z],[.04,.075,1.55]);box(room,'#fff9ef',[-5.04,2.65,z],[.04,2.1,.075]);ball(room,'#fffaf9',[-5.02,2.98,z-.25],[.025,.16,.32]);}
  const clock=cylinder(room,'#fff6eb',[4.1,3.4,-3.63],.42,.08);clock.rotation.x=Math.PI/2;const clockFace=new T.Group();clockFace.position.set(4.1,3.4,-3.56);room.add(clockFace);box(clockFace,'#b67b99',[0,.11,.04],[.035,.25,.025]);box(clockFace,'#b67b99',[.09,0,.04],[.20,.035,.025]);
  cylinder(room,'#e9afc8',[4.6,.34,-2.8],.29,.6);for(let i=0;i<7;i++){const a=i*2.4;curve(room,'#8fae91',[[4.6,.5,-2.8],[4.6+Math.sin(a)*.2,1.1,-2.8],[4.6+Math.sin(a)*.4,1.4+Math.cos(a)*.2,-2.8+Math.cos(a)*.2]],.025);const leaf=ball(room,'#a8c29e',[4.6+Math.sin(a)*.4,1.4+Math.cos(a)*.2,-2.8+Math.cos(a)*.2],[.15,.35,.07]);leaf.rotation.z=-Math.sin(a)*.65}
  const names=['熊喵喵','噜噜','草地牛','咚咚羊','蛋小黄','兔耳小猫'];
  const quotes=['熊喵喵：小宁老师，我有认真听哦！','噜噜：这道题我会啦，开心！','草地牛：虽然皱着眉，但我在认真思考。','咚咚羊：软乎乎的掌声送给你 ♡','蛋小黄：老师老师，选我回答！','兔耳小猫：再讲一遍嘛，我还想听。'];
  function makeStudent(index,x,z){
    const root=group(room,x,.15,z),body=group(root,0,.72,0),head=group(body,0,.57,.025),limbs=[],lid=[];
    const colors=['#f5f1e8','#f4b548','#fffaf0','#fff8f2','#f5ce59','#f9e5ce'],color=colors[index];
    ball(body,color,[0,-.10,0],[.53,.56,.40]);
    for(const s of [-1,1]){const arm=group(body,s*.46,.17,0);const mesh=ball(arm,index===0?'#282b2c':index===3?'#efb0bc':color,[s*.09,-.20,.05],[.16,.31,.17]);mesh.rotation.z=s*.3;limbs.push(arm);ball(body,index===0?'#292b2b':index===4?'#fff8ef':color,[s*.25,-.49,.22],[.21,.19,.30]);}
    if(index===0){
      ball(head,'#f1ede7',[0,0,0],[.52,.48,.42]);for(const s of [-1,1]){ball(head,'#252a2d',[s*.36,.36,-.06],[.19,.20,.14]);ball(body,'#282b2c',[s*.41,-.08,.10],[.20,.34,.28]);}
      catTexture(head,'panda-reference.png',[.31,.07,.40,.43],.345,.31,.416);
      ball(body,'#fff8f1',[0,-.15,.36],[.34,.28,.065]);for(const s of [-1,1])ball(body,'#2f3536',[s*.12,-.15,.426],[.055,.065,.02]);ball(body,'#d2a5ab',[0,-.23,.43],[.05,.035,.02]);
    }else if(index===1){
      ball(head,color,[0,0,0],[.55,.47,.43]);for(const s of [-1,1])ball(head,'#dfa03b',[s*.45,.29,-.02],[.14,.16,.11]);lid.push(...eyes(head,.10,.398,.21,.105));ball(head,'#e49d38',[0,-.03,.423],[.17,.09,.08]);smile(head,-.20,.42,.26);cheek(head,-.08,.40,.39);
      ball(head,'#f09335',[0,.51,-.01],[.20,.18,.18]);const leaf=ball(head,'#8baa62',[.10,.66,0],[.13,.035,.065]);leaf.rotation.z=.4;ball(body,'#ffdb8e',[0,-.17,.35],[.35,.33,.08]);
    }else if(index===2){
      ball(head,color,[0,0,0],[.54,.47,.43]);ball(head,'#333536',[.24,.28,-.02],[.25,.27,.37]);ball(head,'#fffaf1',[0,.14,.30],[.18,.32,.17]);
      for(const s of [-1,1]){const e=ball(head,'#3b3936',[s*.51,.22,-.04],[.21,.11,.13]);e.rotation.z=s*.45;ball(head,'#e7cca5',[s*.29,.43,-.12],[.07,.17,.07]);lid.push(ball(head,'#292a2c',[s*.20,.08,.411],[.065,.06,.035]));const brow=box(head,'#343536',[s*.20,.20,.42],[.24,.07,.04]);brow.rotation.z=s*.27;}
      ball(head,'#f1d9bc',[0,-.20,.37],[.47,.24,.20]);for(const s of [-1,1])ball(head,'#b69a87',[s*.16,-.17,.56],[.049,.034,.016]);curve(head,'#775e53',[[-.18,-.34,.53],[0,-.30,.575],[.18,-.34,.53]],.017);ball(body,'#343536',[-.17,-.13,.34],[.20,.23,.08]);
    }else if(index===3){
      ball(head,'#fffaf5',[0,-.04,-.06],[.59,.59,.44]);for(let k=0;k<13;k++){const a=k/13*Math.PI*2;ball(head,'#fffaf5',[Math.sin(a)*.48,Math.cos(a)*.48,.08],[.17,.17,.18]);}
      ball(head,'#efb9c2',[0,-.045,.34],[.43,.37,.15]);for(const s of [-1,1]){const ear=ball(head,'#eeb5bd',[s*.51,.38,-.01],[.105,.24,.10]);ear.rotation.z=-s*.55;curve(head,'#6f4b51',[[s*.25,.09,.49],[s*.18,.12,.50],[s*.23,.04,.50]],.021)}
      smile(head,-.16,.491,.15);cheek(head,-.10,.47,.30);ball(head,'#fffaf5',[-.14,.42,.23],[.20,.13,.15]);
    }else if(index===4){
      ball(head,'#f3cc50',[0,0,0],[.57,.59,.43]);ball(head,'#ffedbe',[0,-.01,.31],[.44,.45,.16]);lid.push(...eyes(head,.06,.457,.19,.14));smile(head,-.22,.469,.12);ball(head,'#ffe46f',[0,.70,-.04],[.12,.12,.12]);cylinder(head,'#d9ad3e',[0,.58,-.04],.025,.20);cheek(head,-.13,.46,.33);
    }else{
      ball(head,'#d9cce6',[0,0,-.025],[.57,.53,.43]);for(const s of [-1,1]){const ear=ball(head,'#dbcee7',[s*.30,.62,-.05],[.15,.43,.12]);ear.rotation.z=-s*.25;const inner=ball(head,'#eab9c9',[s*.30,.65,.045],[.075,.30,.025]);inner.rotation.z=-s*.25;}
      ball(head,'#fff1de',[0,-.06,.28],[.46,.42,.18]);catTexture(head,'kitty-reference.png',[.20,.24,.70,.65],.415,.355,.469);ball(body,'#d9cce6',[0,.12,.34],[.23,.10,.055]);for(const s of [-1,1]){const bow=ball(body,'#ccb8dd',[s*.11,.15,.37],[.12,.07,.035]);bow.rotation.z=s*.3;}
    }
    // Little chairs and desks stay separate from animated bodies.
    box(root,'#e5acc7',[0,.40,-.20],[1.12,.12,.85]);box(root,'#edbbd2',[0,.83,-.54],[1.13,.86,.14]);for(const s of [-1,1])box(root,'#cf98b4',[s*.41,.18,-.26],[.08,.45,.08]);
    box(root,'#fff1e4',[0,.87,.85],[1.65,.14,.92]);box(root,'#e4aec7',[0,.77,.85],[1.59,.08,.86]);for(const s of [-1,1])box(root,'#d09ab4',[s*.62,.38,.84],[.08,.77,.08]);
    const book=box(root,['#d7d8ee','#b9d4d0','#f2cba6'][index%3],[0,.96,.78],[.58,.045,.37],-.1);box(root,'#fffdfa',[.0,.987,.78],[.51,.012,.32],-.1);box(root,'#c68aa8',[.42,.975,.85],[.025,.025,.28],.30);
    root.traverse(obj=>{if(obj.isMesh){obj.userData.student=index;clickables.push(obj)}});students.push({root,body,head,limbs,lid,seed:index*1.7});
  }
  [[-3.25,.0],[0,.0],[3.25,.0],[-3.25,2.25],[0,2.25],[3.25,2.25]].forEach((p,i)=>makeStudent(i,...p));
  let azimuth=.18,closeup=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true,expanded=true,mode='listen',modeEnd=0,frame=0,last=0,time=0,selected=-1;
  const pauseButton=document.getElementById('classroom-pause');function pauseLabel(){pauseButton.textContent=paused?'继续动画':'暂停动画';pauseButton.setAttribute('aria-pressed',String(paused))}pauseLabel();
  function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);const span=Math.max(6.3,3.95*w/h);camera.left=-span;camera.right=span;camera.top=span*h/w;camera.bottom=-span*h/w;camera.updateProjectionMatrix();render()}
  function render(){camera.position.set(Math.sin(azimuth)*13,8,Math.cos(azimuth)*13);camera.zoom=closeup?1.5:1;camera.updateProjectionMatrix();camera.lookAt(0,closeup?.7:1.65,closeup?1.0:-.05);renderer.render(scene,camera)}
  function update(t){students.forEach((s,i)=>{const p=t+s.seed;s.body.position.y=.72+Math.sin(p*1.8)*.022;s.head.rotation.z=Math.sin(p*.8)*.035;s.head.rotation.x=Math.sin(p*1.3)*.035;s.lid.forEach(e=>e.scale.y=(Math.sin(p*1.03)> .994?.10:1)* (i===2?.06:i===1?.0903:.1204));s.limbs.forEach((a,j)=>{const sign=j?1:-1;let angle=sign*.10;if(mode==='raise')angle=sign*(2.3+Math.sin(p*4)*.10);if(mode==='clap')angle=sign*(.75+Math.sin(t*8)*.32);if(selected===i&&mode==='listen')angle=sign*(1.7+Math.sin(t*5)*.20);a.rotation.z=angle;a.rotation.x=mode==='clap'?-.9:0});});}
  function tick(stamp){frame=0;if(!visible||!expanded||paused||document.hidden)return;if(stamp-last>=1000/30){time+=Math.min((stamp-last)/1000,.06);last=stamp;if(modeEnd&&performance.now()>modeEnd){setMode('listen');modeEnd=0}update(time);render()}frame=requestAnimationFrame(tick)}
  function resume(){if(frame)cancelAnimationFrame(frame);frame=0;last=performance.now();if(visible&&expanded&&!paused&&!document.hidden)frame=requestAnimationFrame(tick);else{update(time);render()}}
  function say(text){bubble.textContent=text}
  function select(i){selected=i;document.querySelectorAll('[data-student]').forEach((b,k)=>b.classList.toggle('selected',k===i));say(quotes[i]);update(time);render()}
  function setMode(next){mode=next;selected=-1;document.querySelectorAll('[data-class-action]').forEach(b=>b.classList.toggle('active',b.dataset.classAction===next));document.querySelectorAll('[data-student]').forEach(b=>b.classList.remove('selected'));say(next==='raise'?'老师老师，我们准备好回答啦！':next==='clap'?'讲得真好！全班为小宁老师鼓掌 ♡':'同学们坐好啦，开始你的课堂吧 ♡');board(next==='raise'?'大胆开口，我们都在听！':next==='clap'?'今天的你，比昨天更棒 ♡':'今天也要闪闪发光 ♡');update(time);render()}
  document.querySelectorAll('[data-class-action]').forEach(b=>b.onclick=()=>{modeEnd=0;setMode(b.dataset.classAction)});document.querySelectorAll('[data-student]').forEach(b=>b.onclick=()=>select(+b.dataset.student));
  document.getElementById('classroom-zoom').onclick=e=>{closeup=!closeup;e.currentTarget.setAttribute('aria-pressed',String(closeup));e.currentTarget.textContent=closeup?'教室全景':'同学特写';render()};
  pauseButton.onclick=()=>{paused=!paused;pauseLabel();resume()};document.addEventListener('visibilitychange',resume);
  const intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;resume()},{threshold:.03});intersection.observe(stage);
  new ResizeObserver(resize).observe(stage);document.addEventListener('ning:classroom-toggle',e=>{expanded=e.detail;resize();resume()});
  document.addEventListener('ning:question',()=>{setMode('raise');modeEnd=performance.now()+5500});document.addEventListener('ning:complete',()=>{setMode('clap');modeEnd=performance.now()+8000});document.addEventListener('ning:timer',()=>setMode('listen'));
  let down=null,moved=false;canvas.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,angle:azimuth};moved=false});canvas.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-down.x;if(Math.abs(dx)>8){moved=true;azimuth=T.MathUtils.clamp(down.angle+dx*.004,-.50,.65);render()}});function end(e){if(down&&!moved){const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);const hit=ray.intersectObjects(clickables)[0];if(hit)select(hit.object.userData.student)}down=null}canvas.addEventListener('pointerup',end);canvas.addEventListener('pointerleave',()=>down=null);canvas.addEventListener('pointercancel',()=>down=null);canvas.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();azimuth=T.MathUtils.clamp(azimuth+(e.key==='ArrowLeft'?-.10:.10),-.5,.65);render()}});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();paused=true;pauseLabel();say('课堂画面暂时休息了，请刷新恢复。题库可以继续使用。');resume()});
  document.getElementById('classroom-loading').hidden=true;resize();resume();
};
