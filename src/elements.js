(()=>{
/* CUES */
const font=new FontFace('Cutout','url(ASSET_FONT)')
document.fonts.add(font);font.load()
const maskedDJ='MASKED_DJ',maskedCrew='MASKED_CREW',maskedLoud='MASKED_LOUD'
const djArt='ASSET_GAZE',castArt='ASSET_CREW',studioArt='ASSET_POSES'
// Keep the portrait in the frame when WebKit draws a frozen SVG. A CSS
// background can still be decoding during that first paint.
function portrait(src,width,x,y,h=667,stretch=false){
 return `<svg aria-hidden="true" viewBox="0 0 1000 ${h}" preserveAspectRatio="none" style="position:absolute;pointer-events:none;width:${width}%;height:${stretch?'100%':'auto'};left:${x}%;top:${y}%;translate:${-x}% ${-y}%"><image href="${src}" width="1000" height="${h}" preserveAspectRatio="none"/></svg>`
}
// Register the two complete ink prints to the same frame. Complementary
// clips exchange the paper without letting either expression show through.
function prints(width,x,y){
 return [djArt,maskedDJ].map(src=>`<div class="printFace">${portrait(src,width,x,y)}</div>`).join('')
}
function turnPrint(frame,amount,vertical=false){
 const v=clamp(amount,0,1)*125
 const [base,alter]=frame.children
 if(vertical){
  base.style.clipPath=`polygon(0 ${v}%,100% ${v-25}%,100% 100%,0 100%)`
  alter.style.clipPath=`polygon(0 0,100% 0,100% ${v-25}%,0 ${v}%)`
 }else{
  base.style.clipPath=`polygon(0 0,${100-v}% 0,${125-v}% 100%,0 100%)`
  alter.style.clipPath=`polygon(${100-v}% 0,100% 0,100% 100%,${125-v}% 100%)`
 }
}
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const feel={duration:780,overlap:130,depth:1}
const base=`
 :host{display:block;width:min(100%,400px);font:16px Cutout,Impact,sans-serif;color:#100e11;--ink:#100e11;--red:#ed0623;--w:#fffaf0;--paper:var(--w);--yellow:#ffe32b;container-type:inline-size}
 :host([hidden]),[hidden]{display:none!important}
 *{box-sizing:border-box}button,input{color:inherit;font:inherit;border:0;margin:0;background:none;padding:0}
 button{cursor:pointer;touch-action:manipulation;user-select:none;-webkit-tap-highlight-color:transparent}
 button:focus-visible,input:focus-visible{outline:3px solid #1266de;outline-offset:3px}
 .caption{font:900 13px Arial;letter-spacing:.04em;text-transform:uppercase;margin-bottom:10px;display:block}
 .printFace{position:absolute;inset:0;pointer-events:none}
 .stage{isolation:isolate;position:relative}
 .ink{position:absolute;inset:0;pointer-events:none;width:100%;height:100%;overflow:visible}
 .back{z-index:1}.front{z-index:3}
`
function motion(el,frames,duration=feel.duration){
 if(!reduce.matches)return el.animate(frames,{duration,easing:'cubic-bezier(.18,.74,.26,1)'})
}
// The same folded strip runs behind a subject at z=2 and returns at z=3.
function thread(stage,points,reverse=false){
 stage.querySelectorAll('.ink').forEach(el=>el.remove())
 if(reduce.matches)return
 const ns='http://www.w3.org/2000/svg'
 const planes=['back','front'].map(name=>{
  const svg=document.createElementNS(ns,'svg')
  svg.setAttribute('class','ink '+name)
  svg.setAttribute('viewBox','0 0 400 160')
  svg.setAttribute('aria-hidden','true')
  svg.setAttribute('preserveAspectRatio','none')
  stage.append(svg);return svg
 })
 const strips=points.slice(1).map((_,i)=>{
  const p=document.createElementNS(ns,'polygon')
  p.setAttribute('fill',i%2?'#f40922':'#ad0018')
  planes[i%2].append(p);return p
 })
 const start=performance.now()
 function tick(now){
  if(!planes[0].isConnected)return
  const t=Math.max(0,(now-start)/feel.duration)
  if(t>=1){planes.forEach(el=>el.remove());return}
  const head=1-(1-Math.min(1,t/.81))**1.6,tail=Math.max(0,(t-.27)/.73)**1.45
  strips.forEach((p,i)=>{
   const at=q=>Math.max(0,Math.min(1,q*strips.length-i))
   const lo=at(reverse?1-head:tail),hi=at(reverse?1-tail:head)
   if(hi<=lo){p.removeAttribute('points');return}
   const section=q=>points[i].map((a,k)=>a+(points[i+1][k]-a)*q)
   const [x,y,w]=section(lo),[X,Y,W]=section(hi),d=feel.depth
   p.setAttribute('points',[x,y,X,Y,X,Y+W*d,x,y+w*d].join(' '))
  })
  requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}
// A click still works everywhere. Capture only one pointer and consume its
// synthetic click after a drag, including when a gesture leaves the control.
function track(el,axis,{start,move,end}){
 let held,swallow=false
 el.style.touchAction=axis==='x'?'pan-y':'none'
 el.style.userSelect='none'
 el.style.webkitUserSelect='none'
 el.addEventListener('click',e=>{
  if(swallow&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
  swallow=false
 },true)
 el.addEventListener('pointerdown',e=>{
  if(held||e.button!==0||!e.isPrimary)return
  swallow=false
  held={id:e.pointerId,x:e.clientX,y:e.clientY,dragging:false}
  el.setPointerCapture(e.pointerId)
 })
 el.addEventListener('pointermove',e=>{
  if(e.pointerId!==held?.id)return
  const dx=e.clientX-held.x,dy=e.clientY-held.y
  if(!held.dragging){
   if(Math.abs(axis==='x'?dx:dy)<5)return
   held.dragging=swallow=true;start?.()
  }
  move(axis==='x'?dx:dy,e)
 })
 const finish=e=>{
  if(e.pointerId!==held?.id)return
  const {dragging}=held;held=null
  if(dragging)end(e.type!=='pointerup',e)
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(name,finish)
}
// Ease out from the user's actual release point. A new pull interrupts this one.
function pull(el,axis,distance,read,paint,commit,limit=1){
 let origin,pos,raf
 const settle=to=>{
  cancelAnimationFrame(raf)
  const from=pos,t0=performance.now(),ms=feel.duration*(.32+.49*Math.abs(to-from))
  const step=now=>{
   const t=reduce.matches?1:Math.min(1,(now-t0)/ms)
   // Broad middle stroke with a short, damped settle near the stop.
   const ease=t<.8?(1-Math.cos(t*Math.PI/.8))*.512:1+.024*(1-(t-.8)*5)**2
   pos=t===1?to:from+(to-from)*ease
   paint(pos)
   if(t<1)raf=requestAnimationFrame(step)
  }
  step(t0)
 }
 pos=+read();paint(pos)
 track(el,axis,{
  start(){cancelAnimationFrame(raf);origin=pos},
  move(delta){pos=clamp(origin+delta/distance(),0,limit);paint(pos)},
  end(cancel){
   const before=read(),after=cancel?before:pos>.5
   if(after!==before)commit(after)
   settle(+after)
  }
 })
 return ()=>{commit(!read());settle(+read())}
}
class Widget extends HTMLElement{
 // A detached copy of a printed player already contains the current frame.
 get printClone(){return this.hasAttribute("data-print")&&!this.isConnected}
 ui(css,html){
  // In the combined player, scoped light DOM survives a Canvas frame capture.
  // Embeddable elements keep their own shadow tree by default.
  if(this.hasAttribute('data-print')&&window.CSSScopeRule){
   this.surface=this
   const scoped=(base+css).replaceAll(':host([hidden])',':scope[hidden]').replaceAll(':host',':scope')
   this.innerHTML='<style>@scope ('+this.localName+'){'+scoped+'}</style>'+html
  }else{
   this.surface=this.attachShadow({mode:'open'})
   this.surface.innerHTML='<style>'+base+css+'</style>'+html
  }
  this.$=s=>this.surface.querySelector(s)
 }
 emit(value){this.dispatchEvent(new CustomEvent('change',{bubbles:true,detail:{value}}))}
}
class Assignee extends Widget{
 constructor(){
  super()
  if(this.printClone)return
  const names=['Kit Mori','Rue Bell','Max Ito'],jobs=['Host','Producer','Engineer']
  this.ui(`
  :host{position:relative}
  .toggle{width:100%;background:var(--ink);color:var(--w);position:relative;display:flex;align-items:center;gap:16px;min-height:72px;text-align:left;border-bottom:4px solid var(--red)}
  .toggle{isolation:isolate;overflow:hidden}
  .toggle .mini{z-index:2}
  .toggle span:not(.mini){position:relative;z-index:4}
  .toggle:before{content:'';position:absolute;inset:0 68% 0 0;background:var(--red);clip-path:polygon(0 0,100% 0,75% 100%,0 100%)}
  .mini{width:28%;height:68px;position:relative;overflow:hidden;clip-path:polygon(0 0,100% 0,84% 100%,0 100%)}
  .toggle strong{display:block;font:24px/1.1 Cutout,sans-serif;letter-spacing:.025em}
  .toggle small{font:700 11px/1.5 monospace;color:#ffde31;text-transform:uppercase;letter-spacing:.1em}
  .caret{margin-left:auto;font:900 21px Arial;padding:0 24px 0 0}
  /* Reserve the menu footprint so the trigger stays under the pointer. */
  .slot{height:max(48cqw,160px);margin-top:8px}
  .stage{height:100%;cursor:pointer;overflow:hidden;background:radial-gradient(#99001b 21%,transparent 22%) 0 0/5px 5px,var(--red);box-shadow:4px 5px var(--ink)}
  .stage:before{position:absolute;content:'';inset:0;background:#0d0c0d;clip-path:polygon(0 7%,87% 0,0 68%,100% 21%,100% 36%,0 100%)}
  .face{position:absolute;z-index:2;right:-3%;top:0;width:58%;aspect-ratio:.81;overflow:hidden}
  .mini .face{width:105%;right:0;top:-7%}
  .list{position:absolute;inset:0 48% 0 4%;display:flex;flex-direction:column;justify-content:center;gap:4px;transform:rotate(-5deg);z-index:4}
  .list button{position:relative;height:25%;min-height:43px;font-size:clamp(17px,5.4cqw,23px);text-align:left;text-transform:uppercase;transform:skew(-9deg);padding-left:9%;background:var(--w);color:var(--ink);box-shadow:2px 2px var(--ink)}
  .list button:nth-child(2){left:4%}
  .list span{font:900 12px Arial;margin-right:10px}
  .list svg{display:none;position:absolute;width:110%;height:112%;left:-2%;top:-6%;z-index:-1}
  .list .on{color:white;box-shadow:none;background:none}
  .list .on svg{display:block}
  .list button{touch-action:none}
  .list .on{translate:4% 0}
  .stage .face{filter:drop-shadow(-4px 0 var(--w));transform-origin:50% 60%}
  .burst{position:absolute;inset:-10% -8% -10% 30%;background:var(--yellow);clip-path:polygon(0 61%,48% 50%,12% 9%,50% 33%,47% 0,61% 31%,84% 1%,72% 38%,100% 24%,81% 53%,99% 74%,66% 66%,58% 100%,43% 69%,15% 100%,33% 65%)}
  .role{position:absolute;bottom:7%;right:3%;color:var(--ink);padding:3px 12px;background:var(--yellow);z-index:4;transform:skew(-12deg) rotate(-6deg);font-size:5cqw;letter-spacing:.04em;text-transform:uppercase;box-shadow:3px 3px var(--ink)}
  .caret{transition:transform .25s}
  .toggle[aria-expanded=true] .caret{color:var(--yellow)}
  @media(prefers-reduced-motion:no-preference){.list button{transition:translate .16s}.stage .face{transition:translate .18s}}
  `,`<span class="caption">Assigned to</span><button class="toggle" aria-haspopup="listbox" aria-expanded="false" aria-controls="choices"><span class="mini"></span><span><strong></strong><small></small></span><span class="caret">▾</span></button>
  <div class="slot"><div class="stage" hidden><div class="burst"></div><div class="role"></div><div class="list" role="listbox" aria-label="Assign to" id="choices">${names.map((name,i)=>`<button role="option" tabindex="-1"><svg viewBox="0 0 200 50" preserveAspectRatio="none" aria-hidden="true"><path fill="#ed0623" stroke="#fffaf0" stroke-width="2.5" d="M2 2H175L198 25 175 48H2Z"/></svg><span>0${i+1}</span>${name}</button>`).join('')}</div></div></div>`)
  const trigger=this.$('.toggle'),stage=this.$('.stage'),opts=[...this.$('.list').children]
  let active=0,chosen=0
  let assigned=false,watch
  const face=(i,masked=true)=>'<div class="face">'+portrait(masked?maskedCrew:castArt,[312,284,308][i],[0,49.65,100][i],0,417,true)+'</div>'
  const display=()=>{
   this.value=names[chosen]
   trigger.setAttribute('aria-label','Assigned to '+this.value)
   this.$('strong').textContent=this.value;this.$('small').textContent=jobs[chosen]
   this.$('.mini').innerHTML=face(chosen,assigned)
   opts.forEach((b,i)=>b.setAttribute('aria-selected',String(i===chosen)))
  }
  function point(i){
   if(stage.hidden)return
   const same=active===i,old=[...stage.querySelectorAll('.face')].at(-1)
   const sign=i<active?-1:1
   active=i;opts.forEach((b,k)=>b.classList.toggle('on',k===i))
   if(old&&same)return
   stage.querySelectorAll('.face').forEach(el=>{if(el!==old)el.remove()})
   if(old){
    cue('flip',.32,.86+i*.16,'pick')
    motion(old,[{transform:'translate(0)'},{transform:'translate(-22%,5%)'}],feel.overlap)
    setTimeout(()=>old.remove(),reduce.matches?0:feel.overlap)
   }
   const tag=stage.querySelector('.role')
   tag.textContent=jobs[i]
   motion(tag,[{translate:'120% 12%'},{translate:'-7% 0'},{translate:'0 0'}],feel.duration*.69)
   motion(stage.querySelector('.burst'),[{scale:'.35',rotate:sign*-28+'deg'},{scale:'1.16',offset:.52},{scale:'1',rotate:'0deg'}],feel.duration*.77)
   stage.insertAdjacentHTML('beforeend',face(i))
   motion(stage.lastElementChild,[{transform:'translate(34%,'+sign*34+'%) scale(1.42) rotate('+sign*9+'deg)',clipPath:'polygon(0 37%,100% 18%,100% 38%,0 46%)'},{transform:'translate(-4%,0) scale(1.06)',clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)',offset:.6},{transform:'none'}],feel.duration*.64)
   thread(stage,[[425,4,32],[151,68,8],[380,103,22],[125,155,6]],sign<0)
  }
  const close=refocus=>{
   watch?.abort()
   watch=null
   stage.hidden=true;stage.querySelectorAll('.face,.ink').forEach(el=>el.remove())
   trigger.setAttribute('aria-expanded','false');this.$('.caret').textContent='▾'
   if(refocus)trigger.focus({preventScroll:true})
  }
  const open=()=>{
   if(!stage.hidden)return
   watch=new AbortController()
   const outside=e=>{if(!e.composedPath().includes(this))close(false)}
   for(const type of ['pointerdown','focusin'])document.addEventListener(type,outside,{capture:true,signal:watch.signal})
   cue('open',.41,1,'pick')
   stage.hidden=false;trigger.setAttribute('aria-expanded','true');this.$('.caret').textContent='▴'
   point(chosen);opts[chosen].focus({preventScroll:true})
   motion(stage,[{clipPath:'polygon(0 0,100% 0,100% 0,0 12%)'},{clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)'}],245)
  }
  // The selected print changes inside the clipped header. Never create a
  // floating copy, even when a second selection interrupts the first one.
  const choose=i=>{
   if(stage.hidden)return
   cue('lock',.54,1,'pick')
   chosen=i;assigned=true;display();close(true)
   const mini=this.$('.mini .face')
   motion(mini,[{transform:'translateX(38%) scale(1.18) rotate(6deg)'},{transform:'translateX(-4%) scale(1.04)',offset:.64},{transform:'none'}],310)
   thread(trigger,[[425,60,23],[22,126,15],[212,3,26],[2,92,20]])
   this.emit(this.value)
  }
  opts.forEach((b,i)=>{
   b.onpointerenter=e=>{if(!e.buttons&&e.pointerType!=='touch')point(i)}
   b.onclick=()=>choose(i)
  })
  stage.onclick=e=>{if(!e.target.closest('.list'))choose(active)}
  this.closeMenu=()=>close(false)
  let startedClosed
  for(const handle of [trigger,...opts]){
   track(handle,'y',{
    start(){startedClosed=stage.hidden;if(startedClosed)open()},
    move(_,e){
     const r=stage.getBoundingClientRect()
     if(e.clientY<r.top)return
     const i=clamp(Math.floor((e.clientY-r.top)*3/r.height),0,2)
     point(i)
    },
    end(cancel,e){
     const r=stage.getBoundingClientRect()
     if(!cancel&&e.clientY>=r.top&&e.clientY<r.bottom+24&&e.clientX>r.left-25&&e.clientX<r.right+25)opts[active].click()
     else if(startedClosed)close(true)
     else point(chosen)
    }
   })
  }
  stage.onpointermove=e=>{
   if(reduce.matches)return
   const r=stage.getBoundingClientRect(),art=[...stage.querySelectorAll('.face')].at(-1)
   if(art)art.style.translate=((e.clientX-r.left)/r.width-.5)*8+'% '+((e.clientY-r.top)/r.height-.5)*5+'%'
  }
  trigger.onclick=()=>stage.hidden?open():close(false)
  this.onkeydown=e=>{
   if(e.key==='Escape'&&!stage.hidden)close(true)
   if(!stage.hidden&&['Enter',' '].includes(e.key)&&opts.includes(e.composedPath()[0])){
    e.preventDefault();choose(active);return
   }
   if(['ArrowUp','ArrowDown','Home','End'].includes(e.key)){
    e.preventDefault()
    if(stage.hidden)open()
    else{point(e.key==='Home'?0:e.key==='End'?2:(active+(e.key==='ArrowUp'?2:1))%3);opts[active].focus({preventScroll:true})}
   }
  }
  this.surface.addEventListener('focusout',e=>{
   if(e.relatedTarget&&!this.surface.contains(e.relatedTarget))close(false)
  })
  display()
 }
 disconnectedCallback(){this.closeMenu?.()}
}
class Password extends Widget{
 constructor(){
  super()
  if(this.printClone)return
  this.ui(`
  .stage{padding:12px 0 0}
  .gaze{position:relative;height:23cqw;overflow:hidden;background:var(--red);clip-path:polygon(0 21%,100% 0,100% 100%,0 100%)}
  .eyes{position:absolute;inset:0;overflow:hidden;z-index:2;clip-path:polygon(5% 0,94% 0,83% 100%,15% 100%)}
  .gaze{cursor:ew-resize;touch-action:pan-y}
  .band{position:absolute;inset:0;z-index:3;clip-path:polygon(0 24%,16% 10%,13% 87%,0 94%);background:var(--red)}
  .tail{position:absolute;z-index:1;inset:0;background:var(--yellow);clip-path:polygon(0 60%,100% 10%,95% 81%,0 78%)}
  .band:after{left:1.4%;width:11%;text-align:center}
  .gaze:after{content:'';position:absolute;z-index:3;inset:0;background:var(--ink);clip-path:polygon(0 90%,100% 100%,0 100%)}
  .scan{position:absolute;inset:0;overflow:hidden;pointer-events:none}
  .scan:before{content:'';position:absolute;inset:0;background:linear-gradient(103deg,transparent 43%,var(--red) 43% 47%,var(--yellow) 47% 53%,transparent 53%);transform:translateX(var(--scan))}
  .entry{position:relative;min-width:0;flex:1;height:100%}
  .eyes{transition:translate .16s}
  .band:before{content:'';position:absolute;inset:0;background:radial-gradient(#93051a 23%,transparent 24%) 0 0/4px 4px;clip-path:polygon(0 0,45% 0,22% 100%,0 100%)}
  .band:after{content:'★';color:#110f12;font:900 9cqw/1 Arial;position:absolute;top:28%;color:var(--yellow);transform:rotate(14deg)}
  .field{position:relative;display:flex;align-items:center;z-index:5;height:69px;background:var(--w);border:4px solid var(--ink);box-shadow:4px 5px var(--ink)}
  input{font:700 clamp(16px,4.8cqw,20px) monospace;width:100%;padding:0 12px;color:var(--ink);height:100%}
  input[type=password]{letter-spacing:0}
  input:focus-visible{outline-offset:-4px}
  button{font-size:20px;letter-spacing:.04em;background:var(--ink);height:100%;color:var(--w);padding:0 20px 0 30px;clip-path:polygon(16% 0,100% 0,100% 100%,0 100%)}
  button:hover,button:focus-visible{color:var(--yellow)}
  button:focus-visible{box-shadow:inset 0 0 0 3px #6194ff}
  `,`<label class="caption" for="demo">Demo password</label><div class="stage">
   <div class="gaze" aria-hidden="true"><div class="tail"></div><div class="eyes">${prints(229,93,61)}</div><div class="band"></div></div>
   <div class="field"><div class="entry"><input type="password" autocomplete="off" spellcheck="false" autocapitalize="none" autocorrect="off" id="demo" placeholder="Try typing here"><span class="scan" aria-hidden="true"></span></div><button aria-label="Show password" aria-pressed="false">SHOW</button></div>
  </div>`)
  const button=this.$('button'),input=this.$('input'),band=this.$('.band')
  const gaze=this.$('.gaze'),eyes=this.$('.eyes'),scan=this.$('.scan')
  this.value=false
  const toggle=pull(gaze,'x',()=>-gaze.clientWidth*.68,()=>this.value,t=>{
   turnPrint(eyes,t)
   band.style.translate=(85-85*t)+'% '+(t-1)*12+'%'
   this.$('.tail').style.translate=(80-80*t)+'% 0'
   scan.style.setProperty('--scan',(62-124*t)+'%')
   // Keep the only copy of the text in the native editor.
   const type=t>=.5?'text':'password'
   if(input.type!==type){
    const start=input.selectionStart,end=input.selectionEnd,dir=input.selectionDirection
    const scroll=input.scrollLeft
    input.type=type
    input.setSelectionRange(start,end,dir)
    input.scrollLeft=scroll
   }
  },shown=>{
   cue(shown?'peek':'hide',.42,1,'band')
   this.value=shown
   button.textContent=shown?'HIDE':'SHOW'
   button.setAttribute('aria-pressed',String(shown))
   button.setAttribute('aria-label',shown?'Hide password':'Show password')
   motion(eyes,[{scale:'1'},{scale:'1.12',offset:.35},{scale:'1'}],feel.duration)
   this.emit(shown)
  })
  gaze.onpointermove=e=>{
   if(reduce.matches)return
   const r=gaze.getBoundingClientRect()
   eyes.style.translate=clamp((e.clientX-r.left)/r.width-.5,-.5,.5)*8+'% 0'
  }
  gaze.onpointerleave=()=>eyes.style.translate=''
  // A pointer reveal should not dismiss the keyboard or lose the caret.
  for(const handle of [gaze,button])handle.addEventListener('mousedown',e=>{
   if(input.matches(':focus'))e.preventDefault()
  })
  gaze.onclick=button.onclick=toggle
 }
}
class Save extends Widget{
 constructor(){
  super()
  if(this.printClone)return
  this.ui(`
  .stage{padding:5% 1% 1%;overflow:visible}
  article{position:relative;background:var(--w);border:3px solid;box-shadow:5px 6px #111;display:grid;grid-template-columns:34% 1fr;min-height:137px;align-items:stretch;z-index:2}
  .cover{position:relative;background:radial-gradient(#9e0015 24%,transparent 26%) 0 0/5px 5px,var(--red);overflow:hidden}
  .vinyl{z-index:1;content:'';position:absolute;width:42%;aspect-ratio:1;left:1%;top:12%;border-radius:50%;background:radial-gradient(circle,#fff9ef 0 2%,var(--red) 2% 24%,transparent 24%),repeating-radial-gradient(#0b0b0c 0 4%,#444 4.3% 4.8%);box-shadow:2px -1px #fff}
  .vinyl:after{content:'★';position:absolute;top:15%;left:7%;color:var(--yellow);font:900 10cqw Arial;transform:rotate(10deg)}
  .vinyl{box-shadow:0 0 0 3px var(--w),0 0 0 6px var(--ink);transform-origin:center}
  .vinyl:before{content:'';position:absolute;inset:0;background:conic-gradient(transparent 7%,#fff4 7% 14%,transparent 14% 58%,#fff4 58% 67%,transparent 67%);border-radius:50%}
  .cover:after{content:'';position:absolute;inset:0;background:linear-gradient(120deg,transparent 50%,var(--ink) 50%)}
  .jacket{position:absolute;inset:0;overflow:hidden;z-index:1;transform-origin:50% 80%}
  .story{padding:18px 65px 14px 15px}
  h2{font:clamp(19px,6.3cqw,27px)/1.14 Cutout,sans-serif;margin:9px 0;letter-spacing:.01em;text-transform:uppercase}
  small{display:block;font:900 10px/1.2 Arial,sans-serif;letter-spacing:.05em}
  button{position:absolute;top:0;right:5%;height:88px;width:46px;z-index:5}
  button svg{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(2px 2px 0 #100e11)}
  .tab{fill:var(--w);stroke:#100e11;stroke-width:3;stroke-linejoin:round}
  .mark{stroke:var(--ink);stroke-width:4;fill:none}
  button[aria-pressed=true] .tab{fill:var(--red)}
  button[aria-pressed=true] .mark{stroke:var(--w)}
  button{cursor:ns-resize;touch-action:none}
  .tab{vector-effect:non-scaling-stroke}
  .mark{transform-origin:23px 33px}
  .stage{margin-top:12cqw}
  .status{position:relative;z-index:2}
  button:hover .tab{stroke-width:4px}
  .tag{position:absolute;top:0;right:19%;background:var(--yellow);font:italic 5.2cqw/1 Cutout,sans-serif;padding:1.4cqw 3cqw;transform:rotate(-6deg);border:2px solid;box-shadow:2px 2px var(--ink);z-index:2}
  .status{font:900 13px/1 Arial;text-align:right;margin:20px 2px 0 0}
  `,`<div class="stage"><div class="vinyl"></div><span class="tag" aria-hidden="true">SAVED!</span><article><div class="cover"><div class="jacket">${prints(204,100,50)}</div></div><div class="story"><small>FIELD NOTES &nbsp; / &nbsp; 07</small><h2>The last record store</h2><small>6 MIN READ</small></div></article>
   <button aria-label="Save story" aria-pressed="false"><svg viewBox="0 0 46 88" aria-hidden="true"><path class="tab" d="M3 3H43V83L23 67 3 83Z"/><path class="mark" d="M12 33H34M23 22V44"/></svg></button>
   </div><div class="status" aria-live="polite">Save for later</div>`)
  const button=this.$('button')
  this.value=false
  const record=this.$('.vinyl'),tab=this.$('.tab'),tag=this.$('.tag'),cover=this.$('.jacket')
  button.onclick=pull(button,'y',()=>this.clientWidth*.17,()=>this.value,t=>{
   const tip=83+54*t
   tab.setAttribute('d',`M3 3H43V${tip}L23 ${tip-16} 3 ${tip}Z`)
   this.$('.mark').style.translate='0 '+44*t+'px'
   record.style.visibility=t>.02?'visible':'hidden'
   record.style.transform=`translate(${7*t}%,${-58*t}%) rotate(${t*260}deg)`
   record.style.scale=.58+.42*t
   tag.style.translate='0 '+(35-t*118)+'%'
   tag.style.visibility=t>.28?'visible':'hidden'
   tag.textContent=this.value?'SAVED!':'SAVE'
   turnPrint(cover,t,true)
   cover.style.transform=`scale(${1+.16*t}) rotate(${-7*t}deg)`
  },saved=>{
   cue(saved?'stamp':'pull',.52,1,'mark')
   this.value=saved
   button.setAttribute('aria-pressed',String(saved))
   this.$('.mark').setAttribute('d',saved?'M11 32L20 41 36 24':'M12 33H34M23 22V44')
   this.$('.status').textContent=saved?'Saved to reading list':'Save for later'
   motion(this.$('article'),[{rotate:'0deg'},{rotate:saved?'2deg':'-2deg'},{rotate:'0deg'}],feel.duration*.7)
   this.emit(saved)
  })
 }
}
/* MORE_CONTROLS */
customElements.define('cutout-assignee',Assignee)
customElements.define('cutout-password',Password)
customElements.define('cutout-save',Save)
})()
