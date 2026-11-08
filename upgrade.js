(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const section=document.createElement('section'); section.className='motion-story';
 section.innerHTML=`<div class="story-stage"><canvas aria-hidden="true"></canvas><div class="story-top mono">THE INTERSECTION OF CODE & POSSIBILITY <span class="chapter-count">01 / 03</span></div><div class="story-chapters"><article><p class="eyebrow">01 — OBSERVE</p><h2>Teach machines<br>to <em>see.</em></h2><p>Menemukan pola. Memahami dunia.<br>Computer vision, YOLO & OpenVINO.</p></article><article><p class="eyebrow">02 — CONNECT</p><h2>Turn intelligence<br>into <em>movement.</em></h2><p>Dari persepsi ke aksi.<br>Robotika, ROS2 & sistem otonom.</p></article><article><p class="eyebrow">03 — CREATE</p><h2>Make the complex<br>feel <em>simple.</em></h2><p>Ide yang bisa disentuh dan digunakan.<br>Creative code & pengalaman web.</p></article></div><div class="story-bottom mono"><span>SCROLL TO TRANSFORM ↓</span><div class="chapter-lines"><i></i><i></i><i></i></div><span>EXPERIMENT / RF.2026</span></div></div>`;
 document.querySelector('#work').before(section);
 const canvas=section.querySelector('canvas'),ctx=canvas.getContext('2d');
 const articles=[...section.querySelectorAll('article')];
 const stage=section.firstElementChild;
 const points=Array.from({length:420},(_,i)=>{const t=i/420;const a=i*2.399963;return {a,t,z:1-2*t,r:Math.sqrt(1-(1-2*t)**2)};});
 let width=0,height=0,phase=0,last=0,raf=0,visible=false,lenis;
 const paused=()=>reduced.matches||document.body.classList.contains('motion-paused');
 function size(){width=stage.clientWidth;height=stage.clientHeight;const d=Math.min(devicePixelRatio,1.5);canvas.width=width*d;canvas.height=height*d;ctx.setTransform(d,0,0,d,0,0);render(0);}
 function render(now){const dt=last?Math.min((now-last)/1000,.05):0;last=now;if(!paused())phase+=dt*.22;
  const rect=section.getBoundingClientRect();const p=Math.max(0,Math.min(1,-rect.top/Math.max(1,section.offsetHeight-height)));const chapter=Math.min(2,Math.floor(p*3));
  articles.forEach((el,i)=>{el.classList.toggle('active',i===chapter);el.setAttribute('aria-hidden',String(!reduced.matches && i!==chapter));});section.querySelector('.chapter-count').textContent=`0${chapter+1} / 03`;
  section.querySelectorAll('.chapter-lines i').forEach((el,i)=>el.style.background=i<=chapter?'#c1f66b':'#4a5043');
  ctx.clearRect(0,0,width,height);const radius=Math.min(width*.31,height*.38);const cx=width*(width>760?.72:.56),cy=height*(width>760?.48:.67);const morph=p*2;
  const projected=points.map(({a,t,z,r},i)=>{const sphere=[Math.cos(a)*r,Math.sin(a)*r,z];const angle=t*Math.PI*18;const helix=[Math.cos(angle)*.65,(t-.5)*2,Math.sin(angle)*.65];const torus=[(1+.3*Math.cos(a))*Math.cos(t*Math.PI*2),(1+.3*Math.cos(a))*Math.sin(t*Math.PI*2),.3*Math.sin(a)];const from=morph<1?sphere:helix,to=morph<1?helix:torus,f=morph<1?morph:morph-1;let [x,y,q]=from.map((v,k)=>v+(to[k]-v)*f);const spin=phase+p*3;const rx=x*Math.cos(spin)-q*Math.sin(spin),rz=x*Math.sin(spin)+q*Math.cos(spin);const scale=2.9/(2.9+rz);return {x:cx+rx*radius*scale,y:cy+y*radius*scale,z:rz,s:scale,i};}).sort((a,b)=>b.z-a.z);
  for(const dot of projected){ctx.fillStyle=`rgba(${chapter===1?'192,167,246':'193,246,107'},${.3+(1-dot.z)*.25})`;ctx.beginPath();ctx.arc(dot.x,dot.y,Math.max(.8,2.4*dot.s),0,Math.PI*2);ctx.fill();if(dot.i%7===0){ctx.strokeStyle='#c1f66b16';ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(dot.x,dot.y);ctx.stroke();}}
 }
 function loop(now){raf=0;if(document.hidden||!visible)return;render(now);if(!paused())raf=requestAnimationFrame(loop);}
 function wake(){last=0;if(!raf&&visible&&!document.hidden)raf=requestAnimationFrame(loop);}
 new ResizeObserver(size).observe(stage);new IntersectionObserver(e=>{visible=e[0].isIntersecting;wake();}).observe(section);
 addEventListener('scroll',()=>{if(paused()&&visible)render(0);wake();},{passive:true});document.addEventListener('visibilitychange',wake);
 const grid=document.querySelector('.project-grid');const cards=[...grid.children];
 cards.forEach((card,i)=>{card.style.setProperty('--card-index',i);});
 async function setupScroll(){try{const {default:Lenis}=await import('./assets/vendor/lenis.mjs');if(!paused())lenis=new Lenis({autoRaf:true,lerp:.085,smoothWheel:true,anchors:true});}catch{}}
 const observer=new MutationObserver(()=>{if(paused()){lenis?.destroy();lenis=null;render(0);}else{if(!lenis)setupScroll();wake();}});observer.observe(document.body,{attributes:true,attributeFilter:['class']});
 reduced.addEventListener('change',()=>{if(reduced.matches){lenis?.destroy();lenis=null;}else if(!lenis)setupScroll();wake();});setupScroll();
})();

(() => {
 const grid=document.querySelector('.project-grid');
 const cards=[...grid.querySelectorAll('.project-card')];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let index=0,animations=[];
 const controls=document.createElement('div');controls.className='showcase-controls';
 controls.innerHTML='<button class="slide-prev" aria-label="Proyek sebelumnya">←</button><div class="slide-tabs"></div><span class="slide-status sr-only" role="status" aria-live="polite"></span><button class="slide-next" aria-label="Proyek berikutnya">→</button>';
 grid.after(controls);
 const tabs=controls.querySelector('.slide-tabs');
 cards.forEach((card,i)=>{card.id=`project-slide-${i+1}`;card.classList.remove('reveal');const b=document.createElement('button');b.textContent=`0${i+1} / ${card.querySelector('h3').textContent}`;b.setAttribute('aria-controls',card.id);b.addEventListener('click',()=>show(i));tabs.append(b);});
 function show(next,announce=true){const previous=index;index=(next+cards.length)%cards.length;animations.forEach(a=>a.cancel());animations=[];
  cards.forEach((card,i)=>{card.hidden=i!==index;card.inert=i!==index;});
  [...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  if(announce)controls.querySelector('.slide-status').textContent=`Proyek ${index+1} dari ${cards.length}: ${cards[index].querySelector('h3').textContent}`;
  if(announce&&!reduced.matches&&!document.body.classList.contains('motion-paused'))animations.push(cards[index].querySelector('.project-art').animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],{duration:650,easing:'cubic-bezier(.25,.46,.45,.94)'}));
  if(!reduced.matches&&!document.body.classList.contains('motion-paused')&&announce){const direction=next>previous?1:-1;const card=cards[index];[[card.querySelector('.poster-bottom'),30,0],[card.querySelector('.optic-object,.chat-visual,.encode-visual'),90,100],[card.querySelector('.project-info'),20,140]].forEach(([el,distance,delay])=>{if(el)animations.push(el.animate([{opacity:0,transform:`translateX(${direction*distance}px) rotate(${direction*3}deg)`},{opacity:1,transform:'translateX(0) rotate(0)'}],{duration:750,delay,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'}));});}
 }
 controls.querySelector('.slide-prev').addEventListener('click',()=>show(index-1));controls.querySelector('.slide-next').addEventListener('click',()=>show(index+1));
 grid.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1));}});
 let start=null,suppress=false;
 grid.addEventListener('pointerdown',e=>{if(e.button===0)start={x:e.clientX,y:e.clientY};});
 grid.addEventListener('pointerup',e=>{if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4){suppress=true;show(index+(dx<0?1:-1));setTimeout(()=>suppress=false,0);}});
 grid.addEventListener('pointercancel',()=>start=null);grid.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopPropagation();}},true);grid.addEventListener('dragstart',e=>e.preventDefault());
 reduced.addEventListener('change',()=>{animations.forEach(a=>a.cancel());});
 show(0,false);
})();
