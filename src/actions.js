function carbon(root){
 const address='example.org/07'
 function ticket(red){
  const bg=red?R:W,fg=red?W:K
  const width=red?515:658
  return rect(8,10,width,174)+rect(0,0,width,174,bg,'stroke="#100f12" stroke-width="6"')+
   clip(rect(0,0,154,174),rect(0,0,154,174,red?Y:R)+rect(0,0,154,174,dots)+sprite(red?'masks':'voices',0,-24,-11,192))+
   txt(172,39,'DEAD AIR FM   /   07',18,fg,'m')+txt(170,108,address,53,fg)+line('M172 124H488',fg,3)+txt(172,153,'PRIVATE LISTENING LINK',16,fg,'m')+
   layer(red?'tear':'code',(red?rect(522,10,144,174)+rect(515,0,143,174,R)+line('M515 0H658V174H515',K,6):'')+
   rep(10,i=>rect(514,i*18,3,10,K))+at(536,27,rep(26,i=>rect(i*4,0,1+i*31%3,61)))+
   (red?txt(586,142,'PULL',31,K,'claim','middle'):at(533,103,lettering('COPY',104,43),-4))+cir(515,0,11,K)+cir(515,174,11,K))
 }
 const $=ui(root,
  layer('copy',layer('secondSheet',ticket(true)))+
  layer('original',layer('topSheet',ticket(false)))+
  layer('zap',path('M0 0L120 -62L109 -17L170 -25L67 64L78 26L12 55Z',Y,K,5))+
  layer('receipt',label(720,40,'ON CLIPBOARD',239,-6)),
  hit('stub','Copy demo link '+address,98,38,744,385)+
  '<input hidden aria-label="Select link to copy" readonly value="'+address+'" style="position:absolute;left:24%;width:52%;top:94%;text-align:center;font:700 16px monospace">')
 let t=0,origin=0,busy=false,reset,disposed=false
 const stub=$('.stub'),claim=$('.claim'),tag=$('.receipt'),copy=$('.copy')
 const draw=v=>{
  t=v
  const lifted=clamp(v*1.65)
  pose($('.original'),142-23*lifted,163-54*lifted,-6)
  const bend=Math.sin(Math.PI*v)
  pose(copy,182-21*v+45*bend,194+59*v,-2+9*v+2*bend)
  if(!busy&&claim.textContent==='PULL')$('.tear').style.rotate=13*bend+'deg'
  // Peel the duplicate from the perforated end.
  const edge=10-45*clamp(v*2)
  const teeth=Array.from({length:19},(_,i)=>(edge+i%2*9)+'px '+(184-i*11)+'px')
  copy.style.clipPath='polygon(700px -20px,700px 204px,'+teeth.join(',')+')'
  copy.style.opacity=1
  pose($('.zap'),866-24*v,279+13*v,-13+13*v,.53+.4*v)
  $('.zap').style.opacity=1
  tag.style.opacity=claim.textContent==='COPIED'?clamp(v*4-2.6):0
 }
 const slide=motor(draw)
 const trail=[[986,314,4],[56,395,51],[932,185,31],[22,223,50],[875,48,4]]
 function retract(){
  if(t>.25)fold(root,trail,true,510)
  slide(t,0,400,()=>{claim.textContent='PULL'})
 }
 function clear(){
  for(const s of ['.topSheet','.secondSheet','.receipt','.tear'])$(s)._action?.cancel()
  clearFold(root);clearTimeout(reset);slide.stop();$('input').hidden=true;announce($,'');claim.textContent='PULL';tag.style.opacity=0}
 async function commit(){
  if(busy)return
  busy=true
  const lag=t>.6?0:115
  fold(root,trail)
  action($('.topSheet'),[[0],[.19,18,12,1,.98,1.04],[.44,-39,-19,-3,1.05,.96],[.72,5,3,1],rest],565)
  action($('.secondSheet'),[[0],[.22,-31,-15,-4,1.06,.9],[.52,16,18,2,.96,1.08],[.77,-4,-7,-1],rest],525)
  $('.tear').style.rotate='0deg'
  action($('.tear'),[[0],[.22,3,0,-17],[.43,53,12,18],[.69,-4,-1,-6],rest],565,lag,'0% 50%')
  slide(t,1)
  try{
   await navigator.clipboard.writeText('https://'+address)
   if(disposed)return
   changed(root,'https://'+address);claim.textContent='COPIED';draw(t);action(tag,[[0,80,-62,20,1.72,1.72,0],[.35,-4,6,-3,.95,.72],[.59,2,-2,1,1.04,1.13],rest],430,lag+93);cue('carbon',.55)
   announce($,'Link copied')
  }catch{
   if(disposed)return
   claim.textContent='SELECT'
   const input=$('input');input.value='https://'+address;input.hidden=false;input.focus();input.select()
   announce($,'')
  }finally{busy=false}
  if($('input').hidden)reset=setTimeout(()=>{retract();announce($,'')},2300)
 }
 grab(stub,{
  start(){if(!busy){clear();origin=t}},
  move(dx,dy){if(!busy)draw(clamp(origin+(dy+.25*dx)*1000/(root.clientWidth*164)))},
  end(cancel,moved){if(!busy&&(cancel||moved)){if(!cancel&&t>=.58)commit();else retract()}},
  tap(){if(!busy){clear();commit()}}
 })
 draw(0)
 return ()=>{disposed=true;clearTimeout(reset);slide.stop()}
}

function mic(root){
 // The strip carries a VU meter. The band, scale marks and levels all
 // share one baseline, running behind the singer and the mic button.
 const meter=at(25,317,rect(0,9,938,128,K)+rect(0,0,938,128,R)+rect(0,0,938,128,dots)+
  at(657,24,rect(-9,-10,271,100,K)+
   layer('prompt',at(8,13,lettering('HOLD TO REC',234,52,K,W)))+
   layer('levels',rep(17,i=>rect(i*15,8,10,64,'#423940')+
    rect(i*15,8,10,64,i<11?W:i<15?Y:R,'class="level"')))),-5)
 const $=ui(root,layer('voiceBack',meter)+
  clip(path('M0 0H470V407L0 448Z'),layer('mc',voice(1,-9,21,442)))+
  layer('speech',at(456,173,path('M-11 24L77 -94L508 -124L488 48L84 56L64 1Z')+
    at(95,-44,rep(49,i=>rect(i*8,-8,5.5,16,i>43?Y:W,'class="bar"')))+
    txt(109,26,'HOLD TO RECORD',18,W,'m message')+txt(471,26,'0:00',32,Y,'clock','end'),-4))+
  layer('mouth',layer('micHead',cir(0,0,98)+cir(0,0,90,Y)+prop(0,-98,-111,191)))+
  layer('recTag',at(746,14,rect(0,0,183,61)+cir(30,32,12,R,'class="dot"')+txt(56,48,'READY',38,W,'state'),6)),
  hit('talk','Hold to record a voice message',448,213,526,231)+
  '<div class="voiceActions"><button class="btn listen" hidden>Play</button><button class="btn discard" hidden>Clear</button></div>')
 const talk=$('.talk'),listen=$('.listen'),trash=$('.discard'),msg=$('.message'),state=$('.state')
 const bars=[...root.querySelectorAll('.bar')],player=new Audio()
 let stream,recorder,analyser,ctx,frame,held=false,left=0,started=0,token=0,preview,disposed=false
 let wave=Array(53).fill(0),deadline
 const levels=[...root.querySelectorAll('.level')]
 function meterLevel(v){
  levels.forEach((el,i)=>el.style.opacity=clamp(v*levels.length-i))
 }
 const head=$('.micHead'),balloon=$('.speech'),mc=$('.mc')
 let power=0
 // The tail pivots just beyond the singer's lips. Neither the tag nor the
 // bubble occupies the idle pose, even if the user declines permission.
 function talkState(open,drop=false){
  $('.prompt').style.opacity=+!open
  $('.levels').style.opacity=+open
  meterLevel(0)
  for(const n of [balloon,$('.recTag')]){
   n._action?.cancel()
   n.style.opacity=open?'1':'0'
  }
  if(open){
   action(balloon,[[0,0,0,6,.012,.03,0],[.19,0,0,5,.31,.22],[.55,0,0,-1,1.025,1.09],[.8,0,0,0,.986,.97],rest],310,0,'0% 84%')
   action($('.recTag'),[[0,33,12,-11,.45,.5,0],[.43,0,-4,4,1.08,1.12],rest],295,118)
  }else if(drop){
   action(balloon,[[0,0,0,0,.78,.9],[.48,0,0,-2,.46,.35],[1,0,0,5,.008,.03,0]],209,0,'0% 84%')
  }
 }
 talkState(false)
 function draw(){
  const v=clamp(left/206)
  power=held&&!reduce.matches?Math.max(wave[0],power*.75):0
  mc.style.transformOrigin='45% 84%'
  mc.style.transformBox='fill-box'
  mc.style.scale=1+power*.024
  mc.style.rotate=(-2*power-v*3)+'deg'
  balloon.style.transformOrigin='0% 84%';balloon.style.transformBox='fill-box'
  balloon.style.scale=(1-.26*v)+' '+(1+power*.06-.18*v)
  $('.recTag').style.translate=(-122*v)+'px '+(18*v)+'px'
  // Resist a cancel drag at the edge of the portrait. The real gesture
  // still tracks the full distance while the physical button stays clear.
  pose($('.mouth'),566-22*v,344+9*v,-23-v*15+power*5,1+(held?.035:0)+power*.02-.16*v)
  if(held)meterLevel((1-v)*(.09+.91*power))
  bars.forEach((b,i)=>{
   const height=(9+wave[i]*102)*clamp((1-v)*50-i)+2
   b.setAttribute('height',height);b.setAttribute('y',-height/2)
  })
 }
 const clear=()=>{
  player.pause();player.removeAttribute('src')
  if(preview){URL.revokeObjectURL(preview);if(!disposed)changed(root,null)}
  preview=null;listen.hidden=trash.hidden=true;listen.textContent='Play'
  state.textContent='READY';msg.textContent='HOLD TO RECORD';$('.clock').textContent='0:00'
  wave.fill(0);draw()
 }
 const stopStream=()=>{
  clearTimeout(deadline);cancelAnimationFrame(frame)
  stream?.getTracks().forEach(t=>t.stop());stream=null
  ctx?.close();ctx=null
 }
 function finish(cancel=false){
  if(!held)return
  held=false
  const drop=cancel||left>=155
  const offset=left
  left=0;draw()
  if(!recorder){
   talkState(!!preview,true);token++;stopStream();state.textContent=preview?'SAVED':'READY';msg.textContent='HOLD TO RECORD'
   if(preview){listen.hidden=trash.hidden=false;msg.textContent='PRIVATE PREVIEW'}
   if(!cancel)announce($,'Hold to record. Allow mic access if prompted.')
   return
  }
  if(drop)token++
  meterLevel(drop?0:1)
  action(head,[[0,-offset*.115,6,-14,.94],[.31,16,9,13,.92,1.04],[.58,-10,-7,-8,1.05],rest],545)
  if(drop)talkState(false,true)
  else {
   action(balloon,[[0],[.32,0,0,1,1.02,.82],[.59,0,0,-1,.99,1.06],rest],330,0,'0% 84%')
   punch($('.recTag'))
  }
  if(recorder.state!=='inactive')recorder.stop()
  recorder=null;stopStream()
  if(drop){clear();announce($,'Canceled');cue('back',.38)}
  else{state.textContent='SAVED';msg.textContent='PRIVATE PREVIEW';announce($,'');cue('saveVoice',.39)}
 }
 async function start(){
  if(held)return
  player.pause()
  listen.hidden=trash.hidden=true
  held=true;left=0
  action(head,[[0,0,20,0,.9],[.31,-4,2,12,1.025],[.64,12,9,-9,.94],rest],430)
  action(mc,[[0],[.36,-8,0,-2,1.03],[.64,1,2,1,.99],rest],410,0,'45% 84%')
  talkState(true)
  state.textContent='WAIT';msg.textContent='ALLOW MIC';announce($,'')
  const id=++token
  try{
   if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error()
   const input=await navigator.mediaDevices.getUserMedia({audio:true})
   if(id!==token||disposed){input.getTracks().forEach(t=>t.stop());return}
   stream=input;clear()
   ctx=new AudioContext();await ctx.resume()
   if(id!==token||disposed)return
   analyser=ctx.createAnalyser();analyser.fftSize=512
   ctx.createMediaStreamSource(input).connect(analyser)
   const data=new Uint8Array(analyser.fftSize),chunks=[]
   recorder=new MediaRecorder(input)
   const mime=recorder.mimeType
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   recorder.onstop=()=>{
    if(id!==token||disposed)return
    if(!chunks.length){clear();talkState(false,true);announce($,'Hold a little longer to record.');return}
    const recording=new Blob(chunks,{type:chunks[0].type||mime})
    preview=URL.createObjectURL(recording);changed(root,recording)
    recordedSeconds=Math.max(.05,(performance.now()-started)/1000)
    player.src=preview;listen.hidden=trash.hidden=false
    for(const [i,b] of [listen,trash].entries())b.animate(reduce.matches?[]:[{opacity:0,translate:'0 -75%',scale:'.54'},{opacity:1,translate:'0 15%',scale:'1.11',offset:.62},{translate:'0 0',scale:'1'}],{duration:365,delay:i*75,fill:'backwards'})
   }
   recorder.onerror=()=>{finish(true);announce($,'Recording failed. Try again.')}
   recorder.start();started=performance.now();deadline=setTimeout(()=>finish(),60000)
   state.textContent='REC';msg.textContent='← SLIDE TO CANCEL'
   let last=0
   function sampleWave(now){
    const dt=Math.max(0,(now-started)/1000)
    if(dt>=60){finish();return}
    if(now-last>34){
     analyser.getByteTimeDomainData(data)
     const rms=Math.sqrt(data.reduce((s,v)=>s+(v-128)**2,0)/data.length)
     wave.unshift(clamp(rms/22));wave.pop()
     $('.clock').textContent='0:'+two(Math.floor(dt))
     $('.dot').style.opacity=.65+.35*Math.cos(dt*10)
     last=now;draw()
    }
    frame=requestAnimationFrame(sampleWave)
   }
   frame=requestAnimationFrame(sampleWave)
  }catch{
   if(disposed||id!==token)return
   held=false;left=0;stopStream();recorder=null;draw();talkState(!!preview,true)
   state.textContent='OFF';msg.textContent='TRY AGAIN'
   if(preview)listen.hidden=trash.hidden=false
   announce($,'Allow microphone access or open the demo in its own tab.')
  }
 }
 grab(talk,{start,move(dx){if(held){
  left=clamp(-dx*1000/root.clientWidth,0,225)
  msg.textContent=left>=155?'LET GO TO CANCEL':'← SLIDE TO CANCEL';draw()
 }},end:cancel=>finish(cancel)})
 talk.onkeydown=e=>{
  if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)start()}
  if(e.key==='Escape')finish(true)
 }
 talk.onkeyup=e=>{if([' ','Enter'].includes(e.key))finish()}
 talk.onblur=()=>finish(true)
 listen.onclick=()=>{if(player.paused)player.play().catch(()=>announce($,'Preview unavailable.'));else player.pause()}
 let playback,recordedSeconds=1
 player.onplay=()=>{
  listen.textContent='Pause';state.textContent='PLAY'
  punch(head)
  function progress(){
   if(!preview||player.paused||disposed)return
   const elapsed=player.currentTime
   meterLevel(elapsed/(Number.isFinite(player.duration)&&player.duration||recordedSeconds))
   bars.forEach((bar,i)=>{
    const d=i-49*elapsed/(Number.isFinite(player.duration)&&player.duration||recordedSeconds)
    bar.style.fill=d<0?Y:W
    if(!reduce.matches)bar.setAttribute('transform','scale(1 '+(1+1.5*Math.exp(-d*d/6))+')')
   })
   playback=requestAnimationFrame(progress)
  }
  progress()
 }
 player.onpause=()=>{
  cancelAnimationFrame(playback)
  meterLevel(1)
  bars.forEach(b=>{b.style.fill='';b.removeAttribute('transform')})
  listen.textContent='Play';if(preview)state.textContent='SAVED'}
 trash.onclick=()=>{token++;clear();talkState(false,true);announce($,'Preview cleared');cue('mute',.28)}
 const hide=()=>{if(document.hidden){finish(true);player.pause()}}
 document.addEventListener('visibilitychange',hide);draw()
 return ()=>{disposed=true;token++;finish(true);stopStream();clear();document.removeEventListener('visibilitychange',hide)}
}

const songs=['NIGHT BUS','SIDE STREET','OFF THE AIR']
let lineup=[0,1,2]
function queue(root){
 const row=(i,active=false)=>rect(7,8,674,105)+rect(0,0,674,105,active?R:W,'stroke="#100f12" stroke-width="5"')+
  txt(21,74,'0'+(i+1),51,active?W:K)+queuePortrait(i,active)+
  at(245,28,lettering(songs[i],205,48,active?W:K,active?K:W),-2)+txt(active?473:489,65,['2:48','3:16','2:24'][i],25,active?W:K)+rep(3,j=>rect(607,37+j*14,39,6,active?W:K))
 const $=ui(root,
  txt(140,49,'UP NEXT   /   03',21,K,'m legend')+
  layer('gap',rect(0,0,674,105,'none','stroke="#100f12" stroke-dasharray="14 8" stroke-width="3"')+rect(2,2,670,101,stripe)+path('M-25 52L-77 92V12Z',R)+path('M699 52L752 92V12Z',R))+
  rep(3,i=>layer('song'+i,layer('printed'+i,row(i))))+
  layer('carry',layer('chosen','')+layer('gripper',
    layer('cable',line('M625 -595V-147',K,12)+line('M625 -595V-147',W,4))+
    layer('claw',prop(1,490,-178,270))))+
  layer('next',label(680,426,'PLAY NEXT',186,-5)),
  rep(3,i=>hit('handle songHit'+i,'Move '+songs[i]+', or tap to preview',135,0,690,117)))
 let active=null,slot=0,staged=[],timer,clean=false,context,sample,voices=[],previewId=0
 const y=i=>72+i*127,handles=songs.map((_,i)=>$('.songHit'+i))
 const beatTimers=[]
 const print=i=>$('.printed'+i)
 const grip=$('.gripper'),carrier=$('.carry')
 let heldY=0
 const sweep=(pos,back=false)=>{
  const y0=y(pos)
  fold(root,[[46,y0+112,4],[905,y0+86,49],[86,y0+12,24],[967,y0-46,6]],back,560)
 }
 const stop=()=>{beatTimers.splice(0).forEach(clearTimeout);previewId++;voices.forEach(s=>{try{s.stop()}catch{}});voices=[]}
 function load(){
  if(!window.AudioContext)return
  context??=new AudioContext()
  context.resume().catch(()=>{})
  sample??=fetch('beat.wav').then(r=>r.arrayBuffer()).then(b=>context.decodeAudioData(b)).catch(()=>null)
 }
 async function preview(from,to){
  stop()
  const id=previewId,buf=await sample
  if(id!==previewId||clean)return
  if(!buf){announce($,'Preview unavailable. The queue still works.');return}
  const now=context.currentTime+.013,beat=60/90
  const segment=(i,at,where,len)=>{
   const source=context.createBufferSource(),vol=context.createGain()
   source.buffer=buf;source.connect(vol).connect(context.destination)
   vol.gain.setValueAtTime(0,at);vol.gain.linearRampToValueAtTime(.78,at+.017)
   vol.gain.setValueAtTime(.78,at+len-.05);vol.gain.linearRampToValueAtTime(0,at+len)
   source.start(at,(i*4+where)*beat,len);voices.push(source)
  }
  if(from===null)segment(to,now,0,beat*2)
  else{segment(from,now,3,beat);segment(to,now+beat,0,beat)}
  ;[from??to,to].forEach((index,j)=>{
   beatTimers.push(setTimeout(()=>{
    if(id!==previewId||clean)return
    const target=active===index?$('.chosen'):print(index)
    action(target,[[0],[.18,18,2,-2,1.065,.9],[.45,-9,-4,1,.99,1.07],rest],426)
    if(active===null||index===active)sweep((active===null?lineup:staged).indexOf(index),!!j)
   },j*beat*1000+13))
  })
  announce($,from===null?songs[to]:songs[from]+' → '+songs[to])
 }
 function layout(animateRows=false){
  const order=active===null?lineup:staged
  order.forEach((i,j)=>{
   const g=$('.song'+i),b=handles[i],old=+g.dataset.y
   const changed=j!==i
   showPortrait(g.querySelector('.alterEgo'),changed)
   if(active===i)showPortrait($('.chosen .alterEgo'),changed)
   pose(g,140,y(j));g.dataset.y=y(j);g.style.opacity=i===active?0:1
   if(animateRows&&Number.isFinite(old)&&old!==y(j)&&i!==active)
    action(print(i),[[0,0,old-y(j)],[.24,-42,(old-y(j))*.5,-4,.97,1.06],[.55,13,Math.sign(y(j)-old)*11,1,1.035,.92],rest],380)
   b.style.top=(y(j)-4)/5.1+'%';b.style.zIndex=active===i?5:3
   b.setAttribute('aria-pressed',i===active)
   b.setAttribute('aria-label',songs[i]+', position '+(j+1)+' of 3')
   b.style.pointerEvents=active===null||active===i?'auto':'none'
  })
  for(const s of ['.gap','.next','.carry'])$(s).style.visibility=active===null?'hidden':'visible'
  pose($('.gap'),140,y(slot))
 }
 function carry(py){
  heldY=clamp(py,86,355)+33
  pose(carrier,177,heldY,-6)
 }
 function choose(j){
  j=clamp(j,0,2)
  if(j===slot)return
  slot=j;staged=lineup.filter(i=>i!==active);staged.splice(slot,0,active)
  layout(true)
  action($('.chosen'),[[0],[.28,5,0,4,1.015,.94],[.59,-9,-3,-3],rest],405,0,'91% 50%')
  punch($('.next'),350)
  cue('slot',.23,.88+j*.16)
  clearTimeout(timer);stop();announce($,'')
  if(j!==lineup.indexOf(active)){
   const next=staged[j+1],prev=staged[j-1]
   timer=setTimeout(()=>j===0?preview(active,next):preview(prev,active),timing.hover)
  }
 }
 function pick(i){
  if(active!==null)return
  stop()
  active=i;staged=[...lineup];slot=lineup.indexOf(i)
  $('.chosen').style.visibility=''
  $('.chosen').innerHTML=row(i,true)
  layout();carry(y(slot))
  action(grip,[[0,0,-230,7,.94,1,0],[.32,0,18,-2,1,.93],[.55,0,-7,2],rest],385,0,'50% 90%')
  action($('.chosen'),[[0,-37,-6,6],[.26,-27,8,7,1.025,.88],[.49,13,-15,-5,.99,1.05],rest],545,0,'91% 50%')
  punch($('.next'));sweep(slot)
  cue('lift',.36);announce($,'')
 }
 function finish(cancel){
  clearTimeout(timer)
  if(active===null)return
  const next=!cancel&&slot!==lineup.indexOf(active),i=active
  if(next){lineup=staged;changed(root,lineup.slice())}
  if(cancel||!next)stop()
  active=null;layout(true)
  if(!reduce.matches){
   // Retract the real claw. A cloned atlas fragment would reference the
   // original clip path under a hidden parent until the next pickup.
   $('.chosen').style.visibility='hidden'
   carrier.style.visibility='visible'
   action(grip,[[0],[.21,0,9,-2],[.38,2,-20,3],[.83,-30,-430,4,1,1,1],[1,-51,-640,7,1,1,0]],514,0,'50% 90%').onfinish=()=>{
    if(active===null)carrier.style.visibility='hidden'
   }
  }else $('.chosen').style.visibility='hidden'
  const dest=lineup.indexOf(i)
  const diff=heldY-y(dest)-33
  action(print(i),[[0,40,diff,-6],[.26,18,-19,-4,1.035,.98],[.47,-3,7,1.2,1.085,.76],[.66,0,-6,-1,.98,1.12],rest],515)
  if(next)sweep(dest,true)
  if(next){
   cue('drop',.4)
   for(const j of lineup)if(j!==i){
    const sign=Math.sign(lineup.indexOf(j)-dest)
    action(print(j),[[0],[.29,0,sign*13,sign*.9],[.59,0,-sign*3],rest],340,197)
   }
   announce($,songs[i]+' moved to '+(lineup.indexOf(i)+1))
  }else announce($,'')
 }
 handles.forEach((b,i)=>{
  let origin
  grab(b,{
   start(){load();origin=lineup.indexOf(i)},
   move(dx,dy){
    if(active===null)pick(i)
    if(active!==i)return
    const py=y(origin)+dy*1000/root.clientWidth
    choose(Math.round((py-72)/127));carry(py)
   },
   end(cancel,moved){if(moved)finish(cancel)},
   tap(){load();if(active===null)preview(null,i);else finish(false)}
  })
  b.onkeydown=e=>{
   if(e.key==='Escape'){finish(true);return}
   if(!['ArrowUp','ArrowDown',' ','Enter'].includes(e.key))return
   e.preventDefault();load()
   if(e.key===' '||e.key==='Enter'){if(active===null)pick(i);else finish(false);return}
   pick(i);choose(slot+(e.key==='ArrowUp'?-1:1));carry(y(slot))
  }
  b.onblur=()=>{if(active===i)finish(true)}
 })
 layout()
 const hide=()=>{if(document.hidden){clearTimeout(timer);stop()}}
 document.addEventListener('visibilitychange',hide)
 return ()=>{clean=true;clearTimeout(timer);stop();context?.close();document.removeEventListener('visibilitychange',hide)}
}
