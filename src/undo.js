// Both sides of the rollers reference the same print. The five slits divide
// the original image, including its type, at fixed coordinates on the sheet.
class Undo extends Widget{
 static observedAttributes=['hidden']
 constructor(){
  super()
  if(this.printClone)return
  const cuts=[0,53,112,158,227,280]
  const strips=cuts.slice(1).map((right,i)=>({left:cuts[i],right,mid:(cuts[i]+right)/2,
   delay:[.085,.01,.125,0,.065][i],length:[.88,1,.8,.97,.9][i],
   angle:[8,4,-1,-4,-8][i]}))
  const mask=strips.map(({left:l,right:r,mid:m},i)=>`
   <clipPath id="cut${i}"><path d="M${l} 0H${r}V132L${m+7} 131 ${m+2} 126 ${m-2} 132 ${l} 129Z"/></clipPath>`).join('')
  const scraps=strips.map((_,i)=>`
   <g class="strip"><g class="slip" clip-path="url(#cut${i})">
    <use href="#print"/><use href="#reverse"/><rect width="280" height="132" fill="url(#curl)"/>
   </g></g>`).join('')
  const peaks=Array.from({length:25},(_,i)=>{
   const h=3+Math.round(12*Math.abs(Math.cos(i*2.5)*Math.sin(i*.47)))
   return 'M'+(164+i*3)+' '+(107-h/2)+'v'+h
  }).join('')
  this.ui(`
   .stage{aspect-ratio:400/300;user-select:none;-webkit-user-select:none;isolation:isolate}
   .machine{position:absolute;width:100%;height:100%;inset:0;pointer-events:none;overflow:visible;transform:rotate(-2deg)}
   .paper,.slot,.strip,.slip,.arm,.roller{will-change:transform}
   .touch{position:absolute;inset:0;transform:rotate(-2deg);pointer-events:none}
   button,.feed{pointer-events:auto;position:absolute;-webkit-tap-highlight-color:transparent}
   .feed{left:6%;width:70%;cursor:grab;touch-action:none}
   .feed:active,.crank:active{cursor:grabbing}
   .preview{left:36.5%;width:36%;height:15%;min-height:36px;cursor:pointer}
   .preview:hover{outline:2px solid var(--red);outline-offset:-4px}
   .action{left:43%;width:33%;height:15.5%;min-height:36px;transform:skew(-9deg);font:italic 6.25cqw/1 Cutout,sans-serif;letter-spacing:.02em;display:flex;align-items:center;justify-content:center;gap:2.4cqw;background:var(--red);color:white;box-shadow:0 3px #9f071b}
   .action svg{width:17%;fill:currentColor}
   .action.undo{background:var(--yellow);color:var(--ink);box-shadow:0 3px #c49a07}
   .action:hover,.action:focus-visible{color:var(--ink);background:var(--w)}
   .action:active{translate:0 2px;box-shadow:none}
   .crank{left:75%;width:25%;aspect-ratio:1;border-radius:50%;touch-action:none;cursor:grab}
   .status{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
   .machine text{font-family:Cutout,sans-serif}
   @media(prefers-reduced-motion:reduce){.stage *{will-change:auto}}
  `,`<div class="stage">
   <svg class="machine" viewBox="0 0 400 300" aria-hidden="true">
    <defs>
     <pattern id="dots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1.35" fill="#950014"/></pattern>
     <pattern id="grip" width="10" height="12" patternUnits="userSpaceOnUse" patternTransform="skewX(-24)"><path stroke="#626064" stroke-width="5" d="M3 0V12"/></pattern>
     <linearGradient id="curl" x2="0" y2="1">
      <stop offset="0" stop-color="#080509" stop-opacity=".5"/><stop offset=".29" stop-color="#080509" stop-opacity="0"/>
      <stop offset=".61" stop-color="white" stop-opacity=".07"/><stop offset=".83" stop-color="#080509" stop-opacity=".18"/><stop offset="1" stop-color="white" stop-opacity=".12"/>
     </linearGradient>
     <clipPath id="cover"><path d="M0 0H150L113 132H0Z"/></clipPath>
     <clipPath id="top"><rect x="-10" y="-165" width="344" height="168"/></clipPath>
     <clipPath id="out"><rect x="-4" y="46" width="347" height="162"/></clipPath>
     <clipPath id="song"><rect class="played" x="162" y="95" width="0" height="24"/></clipPath>
     <g id="reverse" clip-path="url(#cover)">
      <rect width="150" height="132" fill="var(--yellow)"/>
      <image href="${maskedDJ}" x="-158" y="-41" width="306" height="204"/>
      <path d="M2 2H150M2 130H117M2 0V132" fill="none" stroke="var(--ink)" stroke-width="4"/>
     </g>
     <g id="print">
      <rect width="280" height="132" fill="var(--w)"/>
      <g clip-path="url(#cover)">
       <rect width="150" height="132" fill="var(--red)"/>
       <path fill="url(#dots)" d="M0 0H135L0 132Z"/>
       <path fill="var(--ink)" d="M0 114L148 5 0 84 0 67 128 20 151 132 0 132Z"/>
       <image href="${djArt}" x="-158" y="-41" width="306" height="204"/>
       <path fill="var(--red)" d="M0 106L93 128 0 117Z"/>
      </g>
      <path fill="var(--ink)" d="M148 0H280V35L137 40Z"/>
      <text x="155" y="25" style="font:900 10.5px monospace;letter-spacing:1.3px" fill="var(--yellow)">DEAD AIR FM</text>
      <path fill="var(--yellow)" d="M258 9L261 16 270 16 263 21 265 29 258 24 251 29 253 21 246 16 255 16Z"/>
      <text style="font:italic 49px Cutout,Impact,sans-serif" transform="translate(137 88) scale(.87 1)" textLength="142" lengthAdjust="spacingAndGlyphs" fill="var(--ink)">TAKE 07</text>
      <g transform="translate(136 96) skewX(-7)">
       <rect width="22" height="22" fill="var(--red)"/>
       <path class="playIcon" fill="white" d="M7 4L18 11 7 18Z"/>
      </g>
      <path d="${peaks}" stroke="var(--ink)" stroke-width="2"/>
      <path d="${peaks}" stroke="var(--red)" stroke-width="2" clip-path="url(#song)"/>
      <text class="seconds" style="font:900 11.5px monospace" x="243" y="111" fill="var(--ink)">09s</text>
      <path d="M2 2H278V130H2Z" fill="none" stroke="var(--ink)" stroke-width="4"/>
     </g>
     ${mask}
    </defs>
    <g class="slot">
     <g clip-path="url(#top)">
      <g class="paper" transform="translate(24 -132)">
       <use href="#print"/><use href="#reverse" class="liveCover" visibility="hidden"/>
       <g class="creases">${cuts.slice(1,-1).map(x=>`<path d="M${x} 3V128" stroke="#100e11" stroke-width="2" opacity=".25"/><path d="M${x+2} 3V128" stroke="white" opacity=".75"/>`).join('')}</g>
       <g class="roller">
        <path d="M-5 5H7V126H-5Z" fill="#100e11" opacity=".32"/>
        <rect x="-7" y="-2" width="12" height="135" fill="var(--ink)" rx="3"/>
        <rect x="-5" width="4" height="131" fill="var(--red)"/>
        <path d="M-1 3V128" stroke="var(--w)" stroke-width="2"/>
       </g>
      </g>
     </g>
     <g clip-path="url(#out)">${scraps}</g>
     <path class="shadow" d="M21 49H312L294 65H30Z" fill="var(--ink)" opacity=".35"/>
     <g class="housing">
      <path d="M12 0H324L338 16V48L317 62H15L5 52V12Z" fill="var(--red)"/>
      <path d="M11-4H317L340 13V43L312 56H10L1 48V5Z" fill="var(--ink)"/>
      <path d="M18 0H310L316 4H12Z" fill="#706e70"/>
      <path d="M23 3H305" stroke="#fffaf0" stroke-width="1.5"/>
      <path d="M17 12H149V44H17Z" fill="url(#grip)"/>
      <path d="M14 18H156L148 39H14Z" fill="var(--ink)"/>
      <g class="track" fill="var(--w)">${Array.from({length:5},(_,i)=>`<path transform="translate(${24+i*26} 20)" d="M0 0L9 6 18 0V6L9 13 0 6Z"/>`).join('')}</g>
      <path d="M22 51H307" stroke="var(--w)" stroke-width="1.5"/>
      <path d="M${cuts.slice(1,-1).map(x=>(x+19)+' 52l5 8 5-8').join('M')}" fill="var(--ink)"/>
     </g>
     <g transform="translate(350 26)">
      <circle r="38" fill="var(--ink)" stroke="var(--w)" stroke-width="3"/>
      <circle r="31" fill="#29272a" stroke="#595457" stroke-width="4" stroke-dasharray="3 4.49"/>
      <g class="arrow"><path class="arc" d="M-27 21A34 34 0 1 1 34 4" pathLength="100" stroke-dasharray="100" fill="none" stroke="var(--red)" stroke-width="10"/>
       <path class="tip" d="M-12 32L-43 25 -20 4Z" fill="var(--red)"/></g>
      <g class="arm">
       <path d="M-10-6L36-8 36 8 -10 6Z" fill="var(--red)" stroke="var(--ink)" stroke-width="3"/>
       <circle r="11" fill="var(--red)" stroke="var(--ink)" stroke-width="3"/>
       <circle r="4" fill="var(--w)"/>
       <circle cx="35" cy="3" r="13" fill="var(--ink)"/>
       <circle cx="35" r="12" fill="var(--yellow)" stroke="var(--ink)" stroke-width="3"/>
       <circle cx="35" r="5" fill="none" stroke="#a88b05" stroke-width="2"/>
      </g>
     </g>
    </g>
   </svg>
   <div class="touch">
    <div class="feed" aria-hidden="true"></div>
    <button class="preview" aria-label="Play Take 07" aria-pressed="false"></button>
    <button class="action trash" aria-label="Shred Take 07"><span>SHRED</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M1 0L10 5 19 0V6L10 11 1 6ZM1 9L10 14 19 9V15L10 20 1 15Z"/></svg></button>
    <button class="crank" aria-label="Turn crank to shred Take 07"></button>
   </div>
   <span class="status" role="status"></span>
  </div>`)
  const $=this.$,stage=$('.stage'),paper=$('.paper'),slot=$('.slot'),feed=$('.feed')
  const seams=[...$('.creases').children],roller=$('.roller')
  const preview=$('.preview'),action=$('.action'),crank=$('.crank'),arm=$('.arm')
  const arc=$('.arc'),tip=$('.tip'),shadow=$('.shadow'),housing=$('.housing'),trackMarks=$('.track')
  const marks=[...this.surface.querySelectorAll('.track path')]
  const slices=[...this.surface.querySelectorAll('.strip')].map((el,i)=>({
   ...strips[i],el,slip:el.querySelector('.slip')
  }))
  const part=(t,a,b)=>clamp((t-a)/(b-a),0,1)
  const ease=x=>x*x*(3-2*x)
  const pose=(el,v)=>el.setAttribute('transform',v)
  const moveY=(el,y)=>el.style.top=y/3+'%'
  const loopMs=16000*60/108
  const mix=createMix(()=>{this.stop();$('.status').textContent='Audio unavailable'})
  mix.volume=.45
  this.value=false
  let pos=0,raf,manual,startedAt,playing=false,resume=false,clock=0,elapsed=0,audioFrame,idle
  let direction=0,lastTooth=0,head=155
  const center=t=>155-47*ease(part(t,.18,.95))
  const soundOffLater=()=>{
   clearTimeout(idle)
   if(!playing)idle=setTimeout(()=>mix.ctx?.suspend(),1500)
  }
  const enable=()=>{
   clearTimeout(idle)
   if(window.AudioContext)mix.enable().catch(()=>this.stop())
  }
  const play=on=>{
   playing=on
   $('.liveCover').setAttribute('visibility',on?'visible':'hidden')
   cancelAnimationFrame(audioFrame)
   preview.setAttribute('aria-pressed',on)
   preview.setAttribute('aria-label',(on?'Pause':'Play')+' Take 07')
   $('.playIcon').setAttribute('d',on?'M5 4H10V18H5ZM13 4H18V18H13Z':'M7 4L18 11 7 18Z')
   mix.playing=on;mix.send()
   if(!on){soundOffLater();return}
   enable()
   clock=performance.now()
   function tick(now){
    if(mix.node&&mix.ctx.state==='running'){
     elapsed=(elapsed+Math.max(0,now-clock))%loopMs
     $('.seconds').textContent='0'+Math.ceil((loopMs-elapsed)/1000)+'s'
     $('.played').setAttribute('width',elapsed/loopMs*76)
    }
    clock=now
    if(playing)audioFrame=requestAnimationFrame(tick)
   }
   audioFrame=requestAnimationFrame(tick)
  }
  preview.onclick=()=>play(!playing)

  // The ratchet clicks at actual gear positions, even when back-driven.
  const click=(backward,lock=false)=>{
   const ctx=mix.ctx
   if(!ctx||ctx.state!=='running'||this.hidden||document.hidden||document.documentElement.hasAttribute('data-quiet'))return
   const at=ctx.currentTime
   const tone=ctx.createOscillator(),gain=ctx.createGain()
   tone.type=lock?'triangle':'square'
   const hz=lock?185:backward?960:505
   tone.frequency.setValueAtTime(hz,at)
   tone.frequency.exponentialRampToValueAtTime(hz*.34,at+(lock?.095:.024))
   gain.gain.setValueAtTime(lock?.05:.009,at)
   gain.gain.exponentialRampToValueAtTime(.0001,at+(lock?.13:.029))
   tone.connect(gain).connect(ctx.destination);tone.start(at);tone.stop(at+.14)
  }
  const draw=(t,y=head)=>{
   const previous=pos
   pos=clamp(t,0,1)
   const delta=pos-previous
   if(delta){
    if(manual&&direction!==Math.sign(delta))cue(delta<0?'back':'forth',.4,1,'paper')
    direction=Math.sign(delta)
   }
   const tooth=Math.round(pos*16)
   if(tooth!==lastTooth){
    if(manual&&tooth%3===0)cue('tick',.24,.85+tooth*.025)
    click(direction<0);lastTooth=tooth
   }
   const k=part(pos,.125,.98)
   head=y
   pose(slot,`translate(0 ${head})`)
   pose(paper,`translate(24 ${-132+136*k})`)
   const open=part(pos,.08,.55)
   pose(arm,`rotate(${-249+pos*282}) scale(${.62+.38*open})`)
   // The arm paints the reverse arrow as it turns clockwise.
   arc.setAttribute('stroke-dashoffset',100*(1-part(pos,.09,.93)))
   pose(tip,`translate(-27 21) scale(${ease(part(pos,.14,.36))}) translate(27 -21)`)
   shadow.style.opacity=.35*open
   for(const [i,mark] of marks.entries()){
    mark.setAttribute('fill',pos*5>i?'var(--yellow)':'var(--w)')
   }
   pose(trackMarks,`translate(0 26.5) scale(1 ${1-2*ease(part(pos,.43,.57))}) translate(0 -26.5)`)
   // Each ribbon travels a unique distance through its own pair of rollers.
   for(const [i,{el,slip,mid,delay,length,angle}] of slices.entries()){
    const v=part(k,delay,1)
    const ribbon=v*length
    const fan=ease(part(v,.16,.95))
    const flutter=reduce.matches?0:Math.sin(v*9+i*.75)*Math.sin(v*Math.PI)*3.7
    pose(el,`translate(${24+(i-2)*fan*2.3} 56) rotate(${angle*fan+flutter} ${mid} 0)`)
    pose(slip,`translate(0 ${-141+140*ribbon})`)
    el.style.visibility=v<.02?'hidden':'visible'
   }
   const flatten=part(pos,0,.175)
   roller.style.visibility=direction<0&&pos>0&&pos<.175?'visible':'hidden'
   pose(roller,`translate(${-12+flatten*304} 0)`)
   seams.forEach((line,i)=>{
    line.style.opacity=direction<0&&flatten>cuts[1+(i>>1)]/280?'1':'0'
   })
   moveY(action,head+2)
   moveY(crank,head-24)
   moveY(preview,head-48+136*k)
   preview.hidden=pos>.14
   moveY(feed,head-132+136*k)
   feed.style.height=(pos>.5?60:44)+'%'
   if(reduce.matches)return
   const nudge=Math.sin(pos*32*Math.PI)*Math.sin(pos*Math.PI)
   pose(housing,`translate(0 ${nudge*1.1})`)
  }
  const setAction=deleted=>{
   action.classList.toggle('trash',!deleted);action.classList.toggle('undo',deleted)
   action.querySelector('span').textContent=deleted?'UNDO':'SHRED'
   action.querySelector('path').setAttribute('d',deleted?'M9 0L0 8 9 15V10Q16 10 18 20Q22 5 9 5Z':'M1 0L10 5 19 0V6L10 11 1 6ZM1 9L10 14 19 9V15L10 20 1 15Z')
   action.setAttribute('aria-label',deleted?'Undo shredding Take 07':'Shred Take 07')
   crank.setAttribute('aria-label',deleted?'Turn crank to restore Take 07':'Turn crank to shred Take 07')
  }
  function pauseMusic(){
   if(playing){resume=true;play(false)}
  }
  const settle=deleted=>{
   cancelAnimationFrame(raf)
   const from=pos,to=+deleted,changed=this.value!==deleted,originY=head
   this.value=deleted
   setAction(deleted)
   if(changed){
    cue(deleted?'shred':'wind',.45,1,'paper')
    $('.status').textContent=deleted?'Take 07 shredded. Turn the crank to undo.':'Take 07 restored.'
    this.emit(deleted)
   }
   pauseMusic()
   enable()
   const start=performance.now(),ms=feel.duration*(.34+.99*Math.abs(to-from))
   function step(now){
    const u=reduce.matches?1:part(now-start,0,ms)
    // Reserve a beat at the end of the return for the smoothing roller.
    const phase=deleted?ease(u):.47*u+.53*ease(u)
    draw(from+(to-from)*phase,originY+(center(to)-originY)*ease(u))
    if(u<1){raf=requestAnimationFrame(step);return}
    raf=null
    click(!deleted,true)
    if(changed)cue(deleted?'stamp':'lock',.4,deleted?.82:1,'finish')
    if(!deleted&&resume){resume=false;play(true)}
    else soundOffLater()
   }
   step(start)
  }
  const toggle=()=>{if(!manual)settle(!this.value)}
  action.onclick=toggle
  let consumed=false
  crank.onclick=e=>{
   if(consumed&&e.detail){consumed=false;return}
   toggle()
  }
  function begin(){
   cancelAnimationFrame(raf)
   pauseMusic();enable();startedAt=pos
  }
  // Hold the axle in place until release. Unwrap at ±π and clamp each
  // increment so reversing immediately drives the rollers the other way.
  const angleAt=e=>{
   const r=crank.getBoundingClientRect()
   const x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2)
   return Math.hypot(x,y)<r.width*.105?null:Math.atan2(y,x)
  }
  crank.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||manual)return
   consumed=false
   crank.setPointerCapture(e.pointerId)
   manual={id:e.pointerId,x:e.clientX,y:e.clientY,angle:angleAt(e)}
  }
  crank.onpointermove=e=>{
   if(manual?.id!==e.pointerId)return
   if(!consumed){
    if(Math.hypot(e.clientX-manual.x,e.clientY-manual.y)<4)return
    consumed=true;begin()
   }
   const angle=angleAt(e)
   if(angle!=null&&manual.angle!=null){
    const d=angle-manual.angle
    draw(pos+Math.atan2(Math.sin(d),Math.cos(d))/(282*Math.PI/180))
   }
   manual.angle=angle
  }
  crank.onpointerup=crank.onpointercancel=crank.onlostpointercapture=e=>{
   if(e.pointerId!==manual?.id)return
   manual=null
   if(consumed)settle(e.type==='pointerup'?pos>=.5:this.value)
  }
  track(feed,'y',{
   start(){if(!manual){manual={paper:true};begin()}},
   move(dy){if(manual?.paper)draw(startedAt+dy/(stage.clientWidth*.34))},
   end(cancel){if(manual?.paper){manual=null;settle(cancel?this.value:pos>=.5)}}
  })
  crank.onkeydown=e=>{
   if(manual)return
   if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)){
    e.preventDefault()
    settle(['ArrowRight','ArrowDown','End'].includes(e.key))
   }
  }
  this.stop=()=>{
   resume=false;play(false)
   clearTimeout(idle);mix.ctx?.suspend()
   cancelAnimationFrame(raf);manual=null
   draw(+this.value,center(+this.value))
  }
  this.visibility=()=>{if(document.hidden)this.stop()}
  draw(0)
 }
 attributeChangedCallback(){if(this.hidden)this.stop()}
 connectedCallback(){document.addEventListener('visibilitychange',this.visibility)}
 disconnectedCallback(){this.stop();document.removeEventListener('visibilitychange',this.visibility)}
}
