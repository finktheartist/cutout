// Share the station's synth and variable-speed worklet, with an independent transport per deck.
function createMix(onError){
 /* AUDIO_ENGINE */
 return mix
}
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
class Scratch extends Widget{
 static observedAttributes=['hidden']
 constructor(){
  super()
  if(this.printClone)return
  this.ui(`
  .stage{height:46cqw;user-select:none;-webkit-user-select:none}
  .plate,.plate:before,.plate:after{position:absolute;content:''}
  .plate{inset:17% 0 9% 5%;background:var(--red);transform:skew(-5deg) rotate(-2deg)}
  .plate:before{inset:-5% 1.5% 5% -1%;background:var(--ink)}
  .plate:after{inset:-5% 54% 5% -1%;background:radial-gradient(#8d0015 22%,transparent 24%) 0 0/4px 4px,var(--red);clip-path:polygon(0 0,100% 0,71% 100%,0 100%)}
  .wheel{position:absolute;z-index:2;width:43%;aspect-ratio:1;left:1%;top:5%;cursor:grab;touch-action:none;outline:none;border-radius:50%;background:var(--ink);box-shadow:0 0 0 3px var(--w),0 0 0 6px var(--ink),3px 6px 0 5px var(--red)}
  .wheel:focus-visible{outline:4px solid #1964dd;outline-offset:6px}
  .wheel:active{cursor:grabbing}
  .disc{position:absolute;inset:2%;border-radius:50%;background:repeating-radial-gradient(#161417 0 3%,#454248 3.3% 3.9%,#080708 4.2% 6%);border:2px solid #575453}
  .disc:before,.disc:after{content:'';position:absolute;border-radius:50%}
  .disc:before{inset:0;background:conic-gradient(from 31deg,transparent 0deg 59deg,#ffffff45 60deg 72deg,transparent 73deg 76deg,#ffffff25 77deg 96deg,transparent 97deg 232deg,#ffffff3a 233deg 252deg,transparent 253deg 256deg,#ffffff22 257deg 261deg,transparent 262deg)}
  .disc:after{inset:27%;background:radial-gradient(var(--w) 0 6%,var(--ink) 7% 10%,transparent 11%),linear-gradient(-25deg,#c3001f 30%,var(--red) 30%);border:2px solid var(--ink);box-shadow:0 0 0 1px #a1a0a0}
  .star{position:absolute;inset:31%;z-index:1;transform:rotate(14deg);background:var(--yellow);clip-path:polygon(50% 0,62% 35%,100% 35%,70% 57%,81% 95%,50% 72%,19% 95%,30% 57%,0 35%,38% 35%)}
  .pin{position:absolute;inset:47%;border-radius:50%;background:var(--w);z-index:2;box-shadow:0 0 0 2px var(--ink)}
  .hand{position:absolute;z-index:4;pointer-events:none;left:20%;top:-31%;width:35%;height:96%;overflow:hidden;transform-origin:85% 10%;filter:drop-shadow(-2px 3px 0 #090909)}
  .cameo{pointer-events:none;position:absolute;z-index:1;left:54%;width:43%;height:53%;top:-35%;background:var(--yellow);border:3px solid var(--ink);overflow:hidden;transform:rotate(-5deg);clip-path:inset(100% 0 0)}
  .stage:is([data-grab],[data-playing]) .cameo{clip-path:inset(0)}
  .stage[data-playing] .spectrum{top:88%;height:18%;width:45%;transform:skewX(-10deg) rotate(-2deg) scaleY(-1)}
  .stage[data-grab] .spectrum{opacity:0}
  .hand .printFace:last-child{clip-path:inset(0 0 100%)}
  .stage:is([data-grab],[data-playing]) .hand .printFace:first-child{clip-path:inset(100% 0 0)}
  .stage:is([data-grab],[data-playing]) .hand .printFace:last-child{clip-path:inset(0)}
  @media(prefers-reduced-motion:no-preference){
   .hand .printFace{transition:clip-path .22s cubic-bezier(.23,.8,.35,1)}
   .stage[data-grab] .cameo{translate:0 -7%}
   .cameo{transition:clip-path .22s cubic-bezier(.23,.8,.35,1),translate .17s}
  }
  .copy{position:absolute;z-index:4;left:48%;top:24%;width:46%;color:var(--w);transform:rotate(-3deg)}
  small{display:block;color:var(--yellow);font:900 2.7cqw/1.1 monospace;letter-spacing:.12em}
  strong{display:block;font:italic 8.3cqw/1.2 Cutout,sans-serif;letter-spacing:.01em;margin:1.3cqw 0 1.8cqw;white-space:nowrap}
  .mixes{display:flex;gap:1cqw;align-items:center}
  .play{display:grid;place-items:center;background:var(--w);width:11cqw;aspect-ratio:1;transform:skew(-8deg);margin-right:2cqw}
  .play:hover{background:var(--yellow)}
  .play svg{width:58%;fill:var(--ink)}
  .step{width:5.4cqw;height:11cqw;display:grid;align-items:center}
  .step:before{content:'';height:var(--height);background:#615d63;transform:skewX(-9deg)}
  .step.on:before{background:var(--red)}
  .step[aria-pressed=true]:before,.step:hover:before{background:var(--yellow)}
  .spectrum{position:absolute;bottom:84%;left:49%;width:48%;height:24%;pointer-events:none;transform:skewX(-12deg) rotate(-2deg)}
  .spectrum path{stroke:var(--ink);stroke-width:5}
  .spectrum path+path{stroke:var(--red)}
  .wheel .speed{position:absolute;inset:-11%;width:122%;pointer-events:none;overflow:visible}
  .speed circle{fill:none;stroke:var(--red);stroke-width:4;stroke-dasharray:59 80 37 118 16 180 128 243;transform-origin:center}
  .speed circle+circle{stroke:var(--ink);stroke-width:2;stroke-dasharray:20 202 55 200}
  .reading{position:absolute;top:96%;left:49%;transform:rotate(-4deg);background:var(--yellow);padding:1.4cqw 3cqw;font:900 3cqw/1 monospace;box-shadow:2px 3px var(--ink)}
  .stage[data-grab] .copy strong{color:var(--yellow)}
  .stage[data-grab] .step[aria-pressed=true]:before{background:var(--w)}
  .error{color:#b10016;text-align:center;font:700 14px Arial}
  .error:not(:empty){padding-top:9cqw}
  `,`<div class="stage"><svg class="spectrum" viewBox="0 0 200 48" aria-hidden="true" preserveAspectRatio="none"><path/><path/></svg><div class="plate"></div>
  <div role="slider" tabindex="0" aria-label="Scratch record and choose mix" aria-valuemin="1" aria-valuemax="5" class="wheel"><svg class="speed" viewBox="0 0 200 200" style="display:none" aria-hidden="true"><circle cx="100" cy="100" r="92"/><circle cx="100" cy="100" r="98"/></svg><div class="disc"><div class="star"></div><div class="pin"></div></div></div>
  <div class="cameo" aria-hidden="true">${portrait(maskedDJ,214,96,69)}</div>
  <div class="hand">${prints(216,0,100)}</div><div class="reading" hidden></div>
  <div class="copy"><small></small><strong>NIGHT CIRCUIT</strong><div class="mixes">
  <button class="play" aria-label="Play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 2L22 12 5 22Z"/></svg></button>
  ${Array.from({length:5},(_,i)=>`<button class="step" aria-label="Mix ${i+1}" style="--height:${2.8+i*1.5}cqw"></button>`).join('')}
  </div></div></div><div class="error" role="status"></div>`)
  const wheel=this.$('.wheel'),hand=this.$('.hand'),disc=this.$('.disc'),play=this.$('.play')
  const steps=[...this.surface.querySelectorAll('.step')]
  const failed=()=>{
   // A missing output device shouldn't release the user's grip on the record.
   transport(false)
   this.$('.error').textContent='Audio unavailable in this browser.'
  }
  const mix=createMix(failed)
  let drag,turn=0,last,frame,still,idle
  const stage=this.$('.stage'),title=this.$('strong'),readout=this.$('.reading'),speed=this.$('.speed')
  const bars=this.$('.spectrum').children
  let meter,frequencies,visualFrame,direction
  function meterFrame(){
   visualFrame=null
   if(reduce.matches||!mix.playing&&!drag){
    for(const path of bars)path.removeAttribute('d')
    speed.style.display='none'
    return
   }
   visualFrame=requestAnimationFrame(meterFrame)
   if(!mix.node)return
   if(!meter){
    meter=mix.ctx.createAnalyser();meter.fftSize=512;meter.smoothingTimeConstant=.65
    frequencies=new Uint8Array(meter.frequencyBinCount)
    mix.node.connect(meter)
   }
   meter.getByteFrequencyData(frequencies)
   const strokes=['','']
   for(let i=0;i<28;i++){
    const bin=Math.round(i*.38+i*i*.115),energy=Math.min(1,frequencies[bin]/210)
    const height=Math.round((energy**.92)*46)
    if(height>1)strokes[+(energy>.64)]+='M'+(4+i*7)+' 48v-'+height
   }
   for(let i=0;i<2;i++)bars[i].setAttribute('d',strokes[i])
   speed.style.display='block'
   speed.style.rotate=turn*1.7+'deg'
   speed.style.scale=1+frequencies[1]/5000
  }
  function showSpeed(){
   const dir=Math.sign(mix.rate)
   if(dir!==direction){
    if(dir)cue(dir<0?'back':'forth',.36,clamp(.91+Math.abs(mix.rate)*.07,.9,1.15),'record')
    direction=dir
    title.textContent=dir<0?'REWIND':dir?'FAST FWD':'HOLD'
    motion(title,[{translate:dir*12+'% 0',scale:'1.2 .7'},{translate:'0 0',scale:'1'}],210)
    if(dir)thread(stage,[[204,15,8],[2,60,22],[178,126,9],[10,144,4]],dir<0)
   }
   readout.textContent=(dir<0?'◀◀  ':dir?'▶▶  ':'Ⅱ  ')+Math.abs(mix.rate).toFixed(2)+'×'
  }
  const spin=now=>{
   frame=null
   if(!mix.playing||drag||reduce.matches)return
   turn+=Math.min(64,now-last)*.2
   last=now;disc.style.rotate=turn+'deg'
   frame=requestAnimationFrame(spin)
  }
  function transport(playing){
   stage.toggleAttribute('data-playing',playing)
   mix.playing=playing;mix.send()
   if(!visualFrame)meterFrame()
   clearTimeout(idle)
   if(!playing&&!drag)idle=setTimeout(()=>mix.ctx?.suspend(),300)
   const rest=playing?'translate(8%,-11%) rotate(-5deg)':'none'
   if(!drag&&hand.style.transform!==rest){
    const from=getComputedStyle(hand).transform
    hand.getAnimations().forEach(a=>a.cancel())
    hand.style.transform=rest
    motion(hand,[{transform:from},{transform:rest}],320)
   }
   play.setAttribute('aria-label',playing?'Pause':'Play')
   play.querySelector('path').setAttribute('d',playing?'M4 3H10V21H4ZM14 3H20V21H14Z':'M5 2L22 12 5 22Z')
   cancelAnimationFrame(frame)
   if(playing&&!drag){last=performance.now();frame=requestAnimationFrame(spin)}
  }
  const select=(i,initial=false)=>{
   const old=mix.level
   if(!initial&&i===old)return
   mix.level=i;this.value=i+1
   wheel.setAttribute('aria-valuenow',this.value)
   this.$('small').textContent='MIX 0'+this.value+' / 05'
   steps.forEach((b,j)=>{b.classList.toggle('on',j<i);b.setAttribute('aria-pressed',i===j)})
   if(initial)return
   if(!drag)thread(this.$('.stage'),[[195,10,10],[-5,66,17],[172,125,10],[43,150,6]],i<old)
   mix.send();this.emit(this.value)
  }
  select(mix.level,true)
  play.onclick=()=>{cue(mix.playing?'mute':'open',.36);if(!mix.playing)mix.enable().catch(failed);transport(!mix.playing)}
  steps.forEach((b,i)=>b.onclick=()=>select(i))
  wheel.onkeydown=e=>{
   const target={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,Home:-5,End:5}[e.key]
   if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)play.click()}
   if(!target)return
   e.preventDefault();select(clamp(mix.level+target,0,4))
  }
  wheel.onpointerdown=e=>{
   if(drag||e.button!==0)return
   wheel.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp,start:mix.level,width:wheel.offsetWidth,travel:0}
   clearTimeout(idle);mix.grab=true;mix.rate=0;mix.enable().catch(failed);mix.send()
   hand.getAnimations().forEach(a=>a.cancel())
   hand.style.transform='translate(-12%,8%)'
   stage.setAttribute('data-grab','');readout.hidden=false
   direction=null;showSpeed()
   if(!visualFrame)meterFrame()
  }
  wheel.onpointermove=e=>{
   if(e.pointerId!==drag?.id)return
   const d=((e.clientX-drag.x)-.38*(e.clientY-drag.y))/drag.width
   drag.travel+=d
   mix.rate=clamp(.32*mix.rate+.68*d*520/Math.max(4,e.timeStamp-drag.t),-3,3)
   Object.assign(drag,{x:e.clientX,y:e.clientY,t:e.timeStamp})
   turn+=d*104;disc.style.rotate=turn+'deg'
   hand.style.transform='translate(-12%,8%) rotate('+clamp(-drag.travel*26,-11,18)+'deg)'
   select(clamp(Math.round(drag.start+drag.travel*5),0,4));mix.send()
   showSpeed()
   clearTimeout(still);still=setTimeout(()=>{mix.rate=0;mix.send();showSpeed()},90)
  }
  function release(e){
   if(!drag||e&&e.pointerId!==drag.id)return
   drag=null;clearTimeout(still)
   stage.removeAttribute('data-grab');readout.hidden=true
   title.textContent='NIGHT CIRCUIT'
   motion(title,[{scale:'.78 1.12'},{scale:'1.05 .96'},{scale:'1'}],315)
   mix.grab=false;mix.rate=0;transport(mix.playing)
  }
  wheel.onpointerup=wheel.onpointercancel=wheel.onlostpointercapture=release
  this.stop=()=>{transport(false);release()}
  this.visibility=()=>{if(document.hidden)this.stop()}
 }
 attributeChangedCallback(){if(this.hidden)this.stop()}
 connectedCallback(){document.addEventListener('visibilitychange',this.visibility)}
 disconnectedCallback(){this.stop();document.removeEventListener('visibilitychange',this.visibility)}
}
customElements.define('cutout-scratch',Scratch)

class Mute extends Widget{
 constructor(){
  super()
  if(this.printClone)return
  this.ui(`
  button{display:flex;align-items:center;width:100%;text-align:left;gap:4cqw;padding:4cqw 3cqw 4cqw 0;border-block:3px solid var(--cutout-text,var(--ink))}
  .stage{width:38%;aspect-ratio:1.12;background:radial-gradient(#a80019 19%,transparent 20%) 0 0/4px 4px,var(--red)}
  .pose{position:absolute;inset:0;z-index:2;overflow:hidden}
  .loud{background-color:var(--yellow)}
  .badge{position:absolute;z-index:4;width:39%;aspect-ratio:1;left:2%;bottom:-7%;background:var(--w);border:2px solid;transform:rotate(-8deg);box-shadow:2px 3px var(--ink)}
  .copy{padding-left:1.4cqw;color:var(--cutout-text,var(--ink))}
  button{cursor:ew-resize}
  .bell{position:absolute;width:92%;top:1%;left:3%;z-index:2;transform:rotate(-12deg);transform-origin:50% 12%}
  .clapper{transform-origin:50% 65%}
  .slash{position:absolute;inset:0;z-index:3;background:var(--red);clip-path:polygon(1% 79%,96% 7%,100% 24%,5% 91%)}
  .copy{flex:1}
  strong{display:block;font:italic 8.7cqw/1.14 Cutout,sans-serif}
  small{display:block;font:900 3cqw/1.4 monospace;letter-spacing:.1em;margin-top:1.6cqw}
  .track{width:21%;height:11cqw;transform:skewX(-10deg);background:var(--ink);padding:1.2cqw}
  .knob{display:grid;place-items:center;background:var(--w);height:100%;width:46%;font:900 5cqw/1 Arial;color:var(--ink)}
  [aria-checked=true] .knob{translate:117% 0}
  [aria-checked=true] .track{background:var(--red)}
  [aria-checked=true] .bell{transform:rotate(10deg)}
  [aria-checked=true] .stage{background:radial-gradient(#caaa22 18%,transparent 20%) 0 0/4px 4px,var(--yellow)}
  [aria-checked=false] .rings{display:none}
  button:hover .knob{background:var(--yellow)}
  `,`<button role="switch" aria-checked="false" aria-label="Sound alerts">
  <div class="stage" aria-hidden="true"><div class="pose quiet">${portrait(studioArt,200,100,100,1000)}</div><div class="pose loud">${portrait(maskedLoud,100,0,40,1000)}</div><div class="badge"><svg class="bell" viewBox="0 0 120 120" fill="var(--w)" stroke="var(--ink)" stroke-width="6" stroke-linejoin="round">
  <circle cx="60" cy="17" r="9"/><g class="clapper"><path d="M60 66V98"/><circle cx="60" cy="99" r="12" fill="var(--yellow)"/></g>
  <path d="M14 90C35 74 20 53 37 32Q60 10 83 32C100 52 85 74 106 90V94H14Z"/>
  <path d="M67 25Q90 30 90 62L93 76 101 87H39Q72 78 73 54T67 25" fill="var(--ink)" stroke="none"/>
  <path d="M40 58Q40 45 51 39" fill="none"/>
  <path class="rings" d="M23 26Q9 34 9 53M100 19Q114 28 114 45" fill="none"/></svg><div class="slash"></div></div></div>
  <div class="copy"><strong>ALERTS</strong><small>Sound off</small></div>
  <div class="track" aria-hidden="true"><div class="knob">×</div></div></button>`)
  const button=this.$('button'),slash=this.$('.slash'),knob=this.$('.knob'),bell=this.$('.bell')
  this.value=false
  const chime=()=>{
   const ctx=this.ctx??=new AudioContext()
   ctx.resume().catch(()=>{})
   const time=ctx.currentTime
   for(const [freq,amp,len] of [[784,.14,.76],[1175,.07,.5],[2351,.03,.26]]){
    const tone=ctx.createOscillator(),gain=ctx.createGain()
    tone.frequency.value=freq
    gain.gain.setValueAtTime(0,time)
    gain.gain.linearRampToValueAtTime(amp*.44,time+.006)
    gain.gain.exponentialRampToValueAtTime(.0001,time+len)
    tone.connect(gain).connect(ctx.destination);tone.start(time);tone.stop(time+len)
   }
  }
  const loud=this.$('.loud'),quiet=this.$('.quiet')
  button.onclick=pull(button,'x',()=>button.clientWidth*.18,()=>this.value,t=>{
   const edge=clamp(t,0,1)*125
   loud.style.clipPath=`polygon(0 0,${edge}% 0,${edge-25}% 100%,0 100%)`
   quiet.style.translate=clamp(t,0,1)*15+'% 0'
   quiet.style.clipPath=`inset(0 ${clamp(t,0,1)*15}% 0 0)`
   knob.style.translate=clamp(t,0,1)*117+'% 0'
   slash.style.clipPath=`polygon(1% 79%,${96-95*t}% ${7+72*t}%,${100-95*t}% ${24+67*t}%,5% 91%)`
   bell.style.rotate=(t-.5)*24+'deg'
  },on=>{
   cue(on?'ring':'mute',.46,1,'alerts')
   this.value=on
   button.setAttribute('aria-checked',on)
   knob.textContent=on?'✓':'×'
   this.$('small').textContent=on?'Sound on':'Sound off'
   this.surface.getAnimations({subtree:true}).forEach(a=>a.cancel())
   const ms=feel.duration
   motion(this.$('.badge'),[{scale:'1'},{scale:'1.26',rotate:'11deg',offset:.38},{scale:'.96'},{scale:'1'}],ms*.74)
   motion(this.$('strong'),[{scale:'.92 1.1'},{scale:'1.09 .97'},{scale:'1'}],ms*.7)
   motion(bell,(on?[-12,32,-18,17,6,10]:[10,-19,-12]).map(r=>({rotate:(r-(on?10:-12))+'deg'})),ms*1.32)
   motion(this.$('.clapper'),[0,-28,25,-15,5,0].map(r=>({transform:'rotate('+r+'deg)'})),ms*1.25)
   thread(this.$('.stage'),[[399,124,13],[0,126,19],[397,14,25],[-6,51,10]],on)
   this.emit(on)
   if(on&&window.AudioContext&&!document.documentElement.hasAttribute('data-quiet'))chime()
   else this.silence()
  })
 }
 silence(){this.ctx?.close();this.ctx=null}
 static observedAttributes=['hidden']
 attributeChangedCallback(){if(this.hidden)this.silence()}
 disconnectedCallback(){this.silence()}
}
/* UNDO */
customElements.define('cutout-mute',Mute)
customElements.define('cutout-undo',Undo)
