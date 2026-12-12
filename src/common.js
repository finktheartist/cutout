const K='#100f12',W='#faf6eb',R='#f00624',Y='#ffe030',G='#adaaa3'
const group=(t,s,extra='')=>'<g transform="'+t+'" '+extra+'>'+s+'</g>'
const at=(x,y,s,r=0,z=1)=>group('translate('+x+' '+y+') rotate('+r+') scale('+z+')',s)
const rect=(x,y,w,h,c=K,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" '+extra+'/>'
const cir=(x,y,r,c=K,extra='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" '+extra+'/>'
const path=(d,c=K,stroke='none',width=0)=>'<path d="'+d+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'
const line=(d,c=K,w=4)=>path(d,'none',c,w)
const txt=(x,y,t,size,c=K,cl='',anchor='start')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" class="'+cl+'" text-anchor="'+anchor+'" style="font-size:'+size+'px">'+t+'</text>'
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const star=(x,y,r,c=Y,a=0)=>at(x,y,path('M0 -100L24 -31L101 -31L40 14L65 90L0 44L-65 90L-40 14L-101 -31L-24 -31Z',c),a,r/100)
const dots='url(#dots)',stripe='url(#stripe)'
let id=0
function clip(mask,s){const i='mask'+id++;return '<clipPath id="'+i+'">'+mask+'</clipPath><g clip-path="url(#'+i+')">'+s+'</g>'}
function sprite(sheet,i,x,y,w){
 const img='<image href="'+sheet+'.webp" x="'+(x-i%2*w)+'" y="'+(y-Math.floor(i/2)*w)+'" width="'+2*w+'" height="'+2*w+'"/>'
 return clip(rect(x,y+(i>1?.022*w:0),w,w*.978),img)
}
const voice=(...args)=>sprite('voices',...args)
const prop=(...args)=>sprite('objects',...args)
const two=n=>String(n).padStart(2,'0')
const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(x,max))
const ease=t=>1-(1-t)**3
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const timing={settle:410,hover:240,fold:810,sweep:720,depth:1}
const layer=(name,s)=>'<g class="'+name+'">'+s+'</g>'
function ui(root,art,controls=''){
 root.innerHTML='<svg class="art" aria-hidden="true" viewBox="0 0 1000 510"><defs><pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.55" fill="#110913" opacity=".32"/></pattern><pattern id="stripe" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path stroke="#100f12" stroke-width="6" d="M0 0V12"/></pattern></defs>'+art+'</svg>'+controls+'<div class="status" role="status"></div>'
 printLabels(root)
 return s=>root.querySelector(s)
}
const hit=(cls,name,x,y,w,h)=>`<button class="hit ${cls}" aria-label="${name}" style="left:${x/10}%;top:${y/5.1}%;width:${w/10}%;height:${h/5.1}%"></button>`
function pose(el,x=0,y=0,r=0,z=1){el.setAttribute('transform',`translate(${x} ${y}) rotate(${r}) scale(${z})`)}
function animate(el,frames,duration=timing.settle){
 if(!reduce.matches)return el.animate(frames,{duration,easing:'cubic-bezier(.17,.68,.23,1)'})
}
function stamp(el){
 animate(el,[{scale:'1.24 .66'},{scale:'.96 1.12',offset:.63},{scale:'1'}])
}
function motor(paint){
 let frame
 function move(from,to,ms=timing.settle,done){
  cancelAnimationFrame(frame)
  const start=performance.now()
  function step(now){
   const t=reduce.matches?1:clamp((now-start)/ms)
   paint(from+(to-from)*ease(t))
   if(t<1)frame=requestAnimationFrame(step)
   else done?.()
  }
  step(start)
 }
 move.stop=()=>cancelAnimationFrame(frame)
 return move
}
// Capture one pointer, preserve keyboard clicks and abort on OS touch cancellation.
function grab(el,{start,move,end,tap}){
 let held,swallow=false
 el.style.touchAction='none'
 el.addEventListener('pointerdown',e=>{
  if(held||!e.isPrimary||e.button!==0)return
  held={id:e.pointerId,x:e.clientX,y:e.clientY}
  swallow=false
  el.setPointerCapture(e.pointerId)
  start?.(e)
 })
 el.addEventListener('pointermove',e=>{
  if(held?.id!==e.pointerId)return
  const dx=e.clientX-held.x,dy=e.clientY-held.y
  if(!swallow&&Math.hypot(dx,dy)<4)return
  swallow=true;move?.(dx,dy,e)
 })
 function finish(e){
  if(held?.id!==e.pointerId)return
  held=null;end?.(e.type!=='pointerup',swallow,e)
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,finish)
 el.addEventListener('click',e=>{if(!swallow||!e.detail)tap?.(e);swallow=false})
}
const X=(el,e)=>(e.clientX-el.getBoundingClientRect().left)*1000/el.clientWidth
const Ypos=(el,e)=>(e.clientY-el.getBoundingClientRect().top)*510/el.getBoundingClientRect().height
function announce($,text){$('.status').textContent=text}

// The original single-scene player mounts directly in the document.
function changed(root,value){
 const host=root.getRootNode().host
 if(host)window.Cutout.change(host,value)
}
