let chosenPortrait=2
function crop(root){
 const ids=[3,1,2,0]
 const count=ids.length,step=220
 const wrap=n=>((n%count)+count)%count
 const edges=rep(4,i=>at(205,205,line('M-173 -116V-173H-116',W,9),90*i))
 const film=rect(0,0,891,265)+rep(21,i=>rect(17+i*41,11,23,14,W)+rect(17+i*41,239,23,14,W))+
  rep(count,i=>at(i*step+10,35,clip(rect(0,0,211,195),rect(0,0,211,195,W)+rect(0,0,211,195,dots)+voice(ids[i],-10,-14,230))))
 // The square covers two of the four film cells. Offset the left window
 // by one cell so the visible ends always show pos - 1 and pos + 1.
 const reel='reel'+id++,roll='roll'+id++
 const prints=rep(3,i=>`<use href="#${reel}" x="${(i-1)*count*step}"/>`)
 const windows=`<defs><g id="${reel}">${film}</g><g id="${roll}" class="roll">${prints}</g></defs>`+
  clip(rect(0,0,445,265),`<use href="#${roll}" x="-${step}"/>`)+
  clip(rect(445,0,446,265),`<use href="#${roll}"/>`)
 const $=ui(root,
  layer('strip',at(42,180,windows,-7))+
  at(293,45,rect(-9,-9,429,429)+rect(0,0,411,411,Y),-2),
  '<canvas class="picture" width="768" height="768" aria-hidden="true"></canvas>'+
  '<svg class="art" viewBox="0 0 1000 510" aria-hidden="true">'+at(293,45,
   path('M0 0H411V411H0ZM205 38A167 167 0 1 0 205 372A167 167 0 1 0 205 38Z','#0009')+
   layer('focus',cir(205,205,167,'none','stroke="white" stroke-width="4"')+edges+
   line('M196 38H214M196 372H214',W,4))+
   clip(rect(0,0,411,411),layer('blindA',path('M-10 -370H425V-85L-10 -15Z')+path('M-10 -29L425 -99V-85L-10 -15Z',W))+
     layer('blindB',path('M-10 497L425 427V790H-10Z')+path('M-10 497L425 427V434L-10 504Z',W)))+
   layer('flash',rect(0,0,411,411,W,'opacity="0"')),-2)+'</svg>'+
  hit('pan','Swipe, tap a portrait or use arrow keys to choose an avatar',28,56,933,372)+
  '<button class="btn set" style="left:71%;top:75%">1 : 1 / SET</button><button class="btn import" style="left:8%;top:78%;background:var(--paper)">+ Photo</button><input class="file" type="file" accept="image/*" hidden>')
 const pan=$('.pan'),frame=$('.picture'),set=$('.set'),filmstrip=$('.roll')
 // Centre the crop on each face, including the singer's profile.
 const crops=[[-30,18,411],[-66,17,397],[-5,-18,415],[11,0,405]]
 const atlas=new Image(),custom=new Image()
 set.disabled=true
 const g=frame.getContext('2d')
 let pos=chosenPortrait,origin,panY=0,oldY,own=false,url,dx=0,ox=0,zoom=1,disposed=false
 const draw=t=>{
  pos=t;pose(filmstrip,-step*(wrap(pos)-2),0)
  g.setTransform(768/411,0,0,768/411,0,0)
  if(own){
   g.clearRect(0,0,412,412)
   const w=custom.naturalWidth,h=custom.naturalHeight,s=411*zoom/Math.min(w,h)
   dx=clamp(dx,-(w*s-411)/2,(w*s-411)/2);panY=clamp(panY,-(h*s-411)/2,(h*s-411)/2)
   g.drawImage(custom,(411-w*s)/2+dx,(411-h*s)/2+panY,w*s,h*s)
   return
  }
  if(!atlas.naturalWidth)return
  for(let cell=Math.floor(pos);cell<=Math.ceil(pos);cell++){
   const i=wrap(cell),x=(cell-pos)*411,index=ids[i],w=atlas.naturalWidth/2
   g.save();g.translate(x,0);g.beginPath();g.rect(0,0,412,412);g.clip()
   g.fillStyle=Y;g.fillRect(0,0,412,412)
   g.fillStyle='#100f1240'
   for(let y=0;y<411;y+=8)for(let j=0;j<411;j+=8)g.fillRect(j,y,2.5,2.5)
   // Side frames use the original film. The centre print and its PNG
   // share this single fully inked portrait, even outside the aperture.
   const [sx,sy,size]=crops[index]
   const gutter=Math.ceil(w*.025)
   g.drawImage(atlas,index%2*w,Math.floor(index/2)*w+gutter,w,w-2*gutter,
    sx,sy+panY,size,size*(w-2*gutter)/w)
   g.restore()
  }
 }
 const slide=motor(draw)
 const removePrint=()=>$('.printout')?.remove()
 function shutter(direction=1,print=false){
  const ms=print?460:325
  for(const [i,name] of ['.blindA','.blindB'].entries()){
   const d=i?-1:1
   action($(name),[[0],[.33,0,d*260],[.44,0,d*260],rest],ms)
  }
  action($('.focus'),[[0],[.34,0,0,-7,.75],[.51,0,0,2,1.095],rest],ms+135)
  // Feed along the film's own seven-degree rail, then catch at the next sprocket.
  action($('.strip'),[[0],[.33,-27*direction,3.32*direction],[.62,8*direction,-.98*direction],rest],ms+65)
  if(!reduce.matches){
   const light=$('.flash rect')
   light.getAnimations().forEach(a=>a.cancel())
   light.animate([{opacity:0},{opacity:print?.98:.65,offset:.41},{opacity:0}],{duration:ms})
  }

 }
 const snap=i=>{
  const dir=i<pos?-1:1
  removePrint()
  chosenPortrait=wrap(i);changed(root,chosenPortrait);cue('swipe',.42,1,'portrait')
  shutter(dir)
  slide(pos,i,275,()=>draw(chosenPortrait))
 }
 atlas.onload=()=>{if(!disposed){set.disabled=false;draw(pos)}}
 atlas.onerror=()=>{if(!disposed&&!own)announce($,'Could not load the cast. Try a photo.')}
 atlas.src='masks.webp'
 draw(pos)
 // Keep quick successive gestures on the same unwrapped turn, including
 // when the previous slide is still settling across the end of the reel.
 const selected=()=>chosenPortrait+count*Math.round((pos-chosenPortrait)/count)
 let travel=0,base
 grab(pan,{
  start(){removePrint();slide.stop();travel=0;origin=pos;base=selected();oldY=panY;ox=dx;announce($,'')},
  move(x,y){
   const ratio=1000/root.clientWidth
   if(own){dx=ox+x*ratio;panY=oldY+y*ratio;draw(pos)}
   else{
    travel=clamp(-x*ratio/310,-1,1)
    if(Math.abs(y)>Math.abs(x))panY=clamp(oldY+y*ratio,-45,45)
    draw(origin+travel+(base-origin)*Math.abs(travel))
   }
  },
  end(cancel,moved){
   if(cancel){panY=oldY;dx=ox;draw(chosenPortrait);return}
   if(!moved)return
   if(own){shutter();cue('swipe',.33)}
   else snap(base+(Math.abs(travel)>.22?Math.sign(travel):0))
  },
  tap(e){if(!own)snap(selected()+(e.detail&&X(root,e)<290?-1:1))}
 })
 pan.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault()
  if(e.key==='ArrowUp'||e.key==='ArrowDown'){panY+=e.key==='ArrowDown'?8:-8;if(!own)panY=clamp(panY,-45,45);draw(pos)}
  else if(own){dx+=e.key==='ArrowLeft'?-12:12;draw(pos)}
  else snap(selected()+(e.key==='ArrowRight'?1:-1))
 }
 const file=$('.file'),upload=$('.import')
 upload.onclick=()=>{
  removePrint()
  if(own){own=false;set.disabled=!atlas.naturalWidth;upload.textContent='+ Photo';changed(root,chosenPortrait);panY=dx=0;draw(chosenPortrait);return}
  file.click()
 }
 file.onchange=()=>{
  const f=file.files[0];if(!f)return
  if(url)URL.revokeObjectURL(url)
  custom.onload=()=>{
   if(disposed)return
   slide.stop();own=true;changed(root,null);set.disabled=false;dx=panY=0;zoom=1.16;upload.textContent='Cast';draw(chosenPortrait)
   announce($,'Drag to frame your photo.')
  }
  custom.onerror=()=>announce($,'Choose another image.')
  custom.src=url=URL.createObjectURL(f);file.value=''
 }
 set.onclick=()=>{
  if(!own&&!atlas.naturalWidth)return
  slide.stop();if(!own)draw(chosenPortrait)
  const print=document.createElement('canvas');print.width=print.height=512
  const ctx=print.getContext('2d')
  ctx.beginPath();ctx.arc(256,256,256,0,Math.PI*2);ctx.clip()
  const ratio=768/411
  ctx.drawImage(frame,38*ratio,38*ratio,334*ratio,334*ratio,0,0,512,512)
  const a=document.createElement('a')
  a.download='cutout-avatar.png';a.href=print.toDataURL('image/png');a.click()
  removePrint();shutter(1,true);stamp(set);cue('shutter',.52)
  if(!reduce.matches){
   const card=document.createElement('div')
   card.setAttribute('aria-hidden','true')
   card.className='printout';card.append(print,'CUTOUT / 512')
   root.append(card)
   card.animate([
    {transform:'translate(-143%,46%) rotate(-12deg) scale(.36)',opacity:0},
    {transform:'translate(-143%,46%) rotate(-12deg) scale(.38)',opacity:0,offset:.11},
    {transform:'translate(-135%,30%) rotate(-8deg) scale(1.4)',opacity:1,offset:.2},
    {transform:'translate(8%,-4%) rotate(18deg) scale(1.04)',opacity:1,offset:.33},
    {transform:'translate(0,0) rotate(9deg)',opacity:1,offset:.44},
    {transform:'translate(0,0) rotate(9deg)',opacity:1,offset:.81},
    {transform:'translate(-6%,5%) rotate(3deg)',opacity:1,offset:.87},
    {transform:'translate(64%,105%) rotate(31deg)',opacity:0}
   ],{duration:1750,easing:'linear'}).onfinish=()=>card.remove()
  }
  announce($,'512 × 512 PNG')
 }
 return ()=>{disposed=true;slide.stop();if(url)URL.revokeObjectURL(url)}
}

let starsValue=4
function rating(root){
 const ratingText=['RATE THIS MIX','SKIP IT','NOT BAD','IN ROTATION','ON REPEAT!','ALL TIMER!']
 // Wider targets follow the increasing star size.
 const centers=[91,218,374,566,814],edges=[21,153,293,466,686,981]
 const heights=[300,286,267,246,217],radii=[60,74,91,114,150]
 const vertices=Array.from({length:10},(_,i)=>{
  const a=i*Math.PI/5,r=i%2?41:100
  return [Math.round(Math.sin(a)*r),-Math.round(Math.cos(a)*r)]
 })
 const face=(scale,ink)=>at(0,0,path('M'+vertices.join('L')+'Z',ink),0,scale)
 const gold=['#dc8603','#ffbc04','#ec9503','#ffc422','#e79402','#ffb500','#d88203','#ffb103','#ee9905','#ffcb22']
 const jewel=face(1,'#ffb604')+vertices.map((v,i)=>
  path('M0 0L'+v+'L'+vertices[(i+1)%10]+'Z',gold[i])+
  path('M0 0L'+v.map(n=>n*(i%2?.52:.40))+'L'+vertices[(i+1)%10].map(n=>n*(i%2?.40:.52))+'Z',i%2?'#ffda09':'#fff32a')
 ).join('')
 // Each gold print can flip over its own socket. Its highlight is cut
 // to the star, so no part of the animation floats outside the rating.
 const stars=rep(5,i=>at(centers[i],heights[i],
  layer('socket'+i,face(1.18,K)+face(1.10,'#444144')+face(1.04,K)+
   face(.91,'#777371')+face(.78,K)+face(.62,'#383539')+
   layer('on'+i,jewel+clip(face(1,W),layer('glint'+i,
    path('M-218 100L-151 -100H-124L-190 100Z M-181 100L-114 -100H-104L-170 100Z',W))))),
  [-9,-6,-3,0,5][i],radii[i]/100))
 const board=path('M22 261L962 82L984 407L49 384Z',R)+path('M16 240L973 50L956 385L32 372Z')+
  path('M28 249L960 68L944 369L42 362Z','#333134')+stars
 const $=ui(root,layer('book',board)+
  at(48,74,txt(0,0,'RATE THIS MIX',23,K,'m legend'),-5)+
  layer('caption',label(44,97,'RATE THIS MIX',269,-5))+
  layer('scoreTab',path('M-18 9L0 -23L17 9Z')+
    at(0,2,rect(-77,0,154,62)+txt(0,47,'04  /  05',39,W,'score','middle'),-4)),
  '<div role="radiogroup" aria-label="Rate this mix" class="rating" style="position:absolute;inset:9% 1.9% 8% 2.1%;display:flex;z-index:4;touch-action:none">'+
  rep(5,i=>`<button role="radio" style="width:${(edges[i+1]-edges[i])/9.6}%;align-self:center;translate:0 ${(heights[i]-257)/10}cqw;height:${2*radii[i]/10}cqw;cursor:ew-resize" aria-label="${i+1} ${i?'stars':'star'}" tabindex="-1"></button>`)+'</div>')
 const group=$('.rating'),opts=[...group.children]
 let current=0,origin,position,dragging=false
 const place=x=>{
  position=x
  pose($('.scoreTab'),x,415+(x-91)*.024)
 }
 const follow=motor(place)
 function accent(i,delay=0){
  action($('.glint'+i),[[0,0,0,0,1,1,0],[.45,171,0,0,1,1,.82],[1,328,0,0,1,1,0]],268,delay)
  action($('.socket'+i),[[0],[.28,0,-10,-4,1.08,1.1],[.64,0,3,1,1.03,.95],rest],328,delay)
 }
 function draw(n,silent=false){
  if(n===current&&!silent)return
  const before=current,rising=n>before
  current=n
  opts.forEach((b,i)=>{
   b.setAttribute('aria-checked',n===i+1);b.tabIndex=i===n-1?0:-1
   const face=$('.on'+i)
   face.style.opacity=+(i<n)
   if(silent){
    for(const el of [face,$('.socket'+i),$('.glint'+i)])el._action?.cancel()
   }else if((i<n)!==(i<before)){
    const delay=Math.abs(rising?i-before:i-before+1)*(dragging?18:47)
    if(rising){
     action(face,[[0,0,0,-18,.03,.83],[.42,0,0,4,1.12,1.06],[.7,0,0,-1,.95,.98],rest],235,delay)
     accent(i,delay+60)
    }else{
     action(face,[[0],[.32,0,3,-6,1.05,.94],[1,0,5,13,.01,.65,0]],158,delay)
     action($('.socket'+i),[[0],[.32,0,8,4,.96,.90],rest],270,delay)
    }
   }
  })
  $('.score').textContent=two(n)+'  /  05'
  setLabel($('.caption'),ratingText[n])
  if(silent){follow.stop();place(centers[n-1]);return}
  if(!dragging)follow(position,centers[n-1],200)
  cue(rising?'star':'flip',.34,2**([0,0,3,5,7,10][n]/12),'rating')
  punch($('.caption'),295)
  if(!rising)accent(n-1,80)
 }
 function select(e){
  const x=clamp(X(root,e),centers[0],centers[4])
  const n=edges.findIndex(edge=>x<edge)
  follow.stop();place(x);draw(n)
  if(e.pointerType==='mouse')opts[n-1].focus({preventScroll:true})
 }
 grab(group,{
  start(e){origin=starsValue;dragging=true;select(e);if(origin===current)accent(current-1)},
  move(_,dy,e){select(e)},
  end(cancel){
   dragging=false
   if(cancel)draw(origin,true)
   else {starsValue=current;changed(root,current);follow(position,centers[current-1],185)}
  }
 })
 opts.forEach((b,i)=>{
  b.onclick=e=>{if(e.detail===0){draw(i+1);starsValue=i+1;changed(root,starsValue)}}
  b.onkeydown=e=>{
   const j={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,Home:-5,End:5}[e.key]
   if(!j)return
   e.preventDefault();starsValue=clamp(i+1+j,1,5);draw(starsValue);changed(root,starsValue);opts[starsValue-1].focus()
  }
 })
 draw(starsValue,true)
 return follow.stop
}

let dark=false
function night(root){
 const themeTarget=root.getRootNode().host?root:document.documentElement
 const skyline=rep(12,i=>{
  const h=45+(i*31)%92
  return at(i*66,364-h,rect(0,0,62,h,'#302d3e')+rep(3,k=>rect(9+k*14,12,6,8,'#635967')))
 })
 const snores=rep(3,i=>at(246-i*24,144-42*i,layer('zzz'+i,txt(0,0,'Z',29+10*i,i===2?Y:W)),i===1?-7:12))
 const city=rect(0,0,755,364,K)+path('M0 212L755 15V364H0Z','#23202f')+skyline+
  rep(24,i=>cir(23+i*29,28+(i*71)%140,i%4?1.8:3,W))+
  rep(6,i=>rect(80+i*15,261-i%2*15,6,8,Y,'class="window"'))+
  at(129,47,star(0,0,27,'#ffbd08',15))+at(40,106,star(0,0,14,W,-12))+
  path('M222 289L755 267V364H165Z',K)+path('M173 310L750 282L716 314L247 338Z',R)+
  layer('rooftop',stationFox(true)+snores)
 const party=at(462,84,star(0,0,27,K,13)+star(0,0,18,W,13))+
  at(52,307,star(0,0,26,K,-9)+star(0,0,16,R,-9))+
  path('M383 90L426 28L410 68L435 61L395 107L404 84Z')+
  rep(5,i=>at([44,391,465,609,521][i],[226,54,284,305,338][i],rect(-5,-11,11,24,i%2?K:R),i*49+19))
 const day=rect(15,15,755,364,Y)+rect(15,15,755,364,dots)+
  path('M37 25L207 143L164 18L241 113L283 17L277 107L417 29L301 181L560 295L275 242L381 377H65L147 224L15 271V207L141 163Z','#ffbc08')+
  layer('party',party)+layer('host',stationFox(false))+
  at(493,139,txt(0,79,'08:12',79,K)+txt(5,117,'LIGHT MODE',21,K,'m'),-3)
 const $=ui(root,layer('blind',at(110,74,
  rect(12,12,785,394,R)+rect(0,0,785,394)+
  clip(rect(15,15,755,364),at(15,15,city)+layer('nightTime',at(33,99,txt(0,79,'23:48',85,W)+txt(5,115,'DARK MODE',20,Y,'m'),-4))+
  '<clipPath id="slats">'+rep(9,i=>rect(15,15+i*41,755,41,K,'class="slat"'))+'</clipPath>'+
  '<g clip-path="url(#slats)">'+day+'</g>'+
  rep(9,i=>at(0,15+i*41,layer('edge',path('M15 -3L770 -3V13L15 7Z')+path('M15 0L770 -2V7L15 3Z',R)+rect(15,-3,755,2,W)))))+
  layer('pendulum',layer('string',line('M687 -5V0',K,12)+line('M687 10V0',W,5))+
  layer('handle',cir(0,0,48,K)+cir(0,0,40,Y)+
    layer('moon',path('M-8 -27A28 28 0 1 0 26 8A32 32 0 0 1 -8 -27Z',K))+
    layer('sun',cir(0,0,15)+rep(8,i=>at(0,0,line('M0 -19V-30',K,5),45*i))))),-2))+
    layer('lampTag',label(31,74,'LIGHTS OUT',190,-8)),
    hit('cord','Night mode',742,23,145,435))
 const cord=$('.cord'),strips=[...root.querySelectorAll('.slat')],edges=[...root.querySelectorAll('.edge')],lights=[...root.querySelectorAll('.window')]
 cord.setAttribute('role','switch')
 let t=+dark,origin=t,latched=dark,context,hush
 function roomTone(value){
  if(!window.AudioContext||document.documentElement.hasAttribute('data-quiet'))return
  context??=new AudioContext()
  context.resume().catch(()=>{})
  const now=context.currentTime
  for(const f of (value?[98,146.83,196,293.66]:[196,246.94,293.66,392])){
   const osc=context.createOscillator(),g=context.createGain()
   osc.frequency.value=f
   g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.03,now+.12)
   g.gain.exponentialRampToValueAtTime(.0001,now+1.22)
   osc.connect(g).connect(context.destination);osc.start();osc.stop(now+1.24)
  }
  clearTimeout(hush);hush=setTimeout(()=>context.suspend(),1450)
 }
 const silence=()=>{clearTimeout(hush);context?.suspend()}
 document.addEventListener('cutout-silence',silence)
 const rope=$('.pendulum'),windowFrame=$('.blind')
 // The paws land on the desk. The snore marks follow the rebound.
 function celebrate(lag,enter=false){
  action($('.cheer'),[[0,0,enter?9:88,enter?0:5,enter?1:.95,1],[.36,0,-13,-2,1.02,1.02],[.57,0,12,1],[.76,0,-4,-.5],rest],545,lag,'50% 90%')
  action($('.party'),[[0,0,30,0,.62,.62,0],[.45,0,-4,-2,1.05,1.04],rest],392,lag+51)
 }
 function nodOff(lag){
  action($('.landing'),[[0,-12,-60,-9],[.42,0,4,1,1.025,.95],[.63,0,-5,-1],[.83,0,1],rest],480,lag,'54% 84%')
 }
 function draw(v){
  t=clamp(v)
  const crossed=t>=.5
  if(latched!==crossed){
   themeTarget.classList.toggle('night',crossed)
   latched=crossed;changed(root,crossed);cue(crossed?'dim':'wake',.43,1,'switch');roomTone(crossed)
   const sign=crossed?1:-1
   punch($('.lampTag'),435)
   if(crossed)nodOff(70);else celebrate(50)
   action(windowFrame,[[0],[.21,0,sign*11,sign*1.8,1.032,.95],[.49,0,-sign*6,-sign*.8,.99,1.028],rest],455)
  }
  const top=81+235*t
  if(!reduce.matches){
   const rise=1-t
   pose($('.rooftop'),34*rise,-72*rise,0,1-.06*rise)
   pose($('.nightTime'),-145*rise,57*rise,-9*rise)
   pose($('.host'),19*t,98*t,4*t,1-.09*t)
  }
  $('.string').children[0].setAttribute('d','M687 -5V'+top)
  $('.string').children[1].setAttribute('d','M687 10V'+top)
  pose($('.handle'),687,top,Math.sin(t*Math.PI)*-21)
  $('.moon').style.opacity=t;$('.sun').style.opacity=1-t
  strips.forEach((slat,i)=>{
   const phase=clamp((t*11.6-(8-i))/3.6)
   const closed=phase*phase*(3-2*phase)
   const rise=41*(1-closed)
   slat.setAttribute('height',rise>0?rise+.3:0)
   edges[i].style.opacity=clamp(Math.sin(phase*Math.PI)*4)
   pose(edges[i],0,rise)
  })
  lights.forEach((lit,i)=>lit.style.opacity=clamp(5*t-i*.48-1.8))
 }
 let frame
 function release(goal){
  cancelAnimationFrame(frame)
  const from=t,start=performance.now(),sign=goal?1:-1
  const ms=timing.fold*(.44+.56*Math.abs(goal-from))
  action(rope,[[0],[.19,0,0,sign*13,1,1.105],[.36,0,0,-sign*9,1,.94],[.54,0,0,sign*6,1,1.02],[.76,0,0,-sign*2],rest],ms+240,0,'50% 0%')
  function tick(now){
   const p=reduce.matches?1:clamp((now-start)/ms)
   const k=p<.36?2.6*p*p:1-.66304*((1-p)/.64)**2.45
   draw(from+(goal-from)*k)
   if(p<1)frame=requestAnimationFrame(tick)
  }
  tick(start)
 }
 const commit=(v,immediate=false)=>{
  dark=v;cord.setAttribute('aria-checked',v)
  if(immediate)themeTarget.classList.toggle('night',v)
  setLabel($('.lampTag'),v?'LIGHTS ON':'LIGHTS OUT')
  if(immediate)draw(+dark)
  else release(+dark)
 }
 grab(cord,{
  start(){origin=t;cancelAnimationFrame(frame);rope._action?.cancel()},
  move(dx,dy){
   draw(origin+dy*1000/root.clientWidth/235)
   if(!reduce.matches)rope.style.rotate=clamp(-dx*1000/root.clientWidth/5,-14,17)+'deg'
  },
  end(cancel,moved){rope.style.rotate='';if(cancel||moved)commit(cancel?dark:t>=.5)},
  tap(){commit(!dark)}
 })
 commit(dark,true)
 if(!dark)celebrate(0,true)
 return ()=>{themeTarget.classList.toggle('night',dark);cancelAnimationFrame(frame);silence();context?.close();document.removeEventListener('cutout-silence',silence)}
}
