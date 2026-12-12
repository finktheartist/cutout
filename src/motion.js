// Offset the printed layer, leaving the hit area and its SVG pose untouched.
// Local keyframes are [time, x, y, degrees, scaleX, scaleY, alpha].
const rest=[1,0,0,0,1,1,1]
function action(node,keys,ms=timing.settle,delay=0,origin='50% 50%'){
 if(!node||reduce.matches)return
 node._action?.cancel()
 node.style.transformBox='fill-box'
 node.style.transformOrigin=origin
 const frames=keys.map(([offset,x=0,y=0,r=0,sx=1,sy=sx,opacity=1])=>({
  offset,opacity,transform:'translate('+x+'px,'+y+'px) rotate('+r+'deg) scale('+sx+','+sy+')',
  easing:'cubic-bezier(.24,.61,.34,1)'
 }))
 node._action=node.animate(frames,{duration:ms,delay,fill:'backwards'})
 return node._action
}
const punch=(el,ms=380,delay=0)=>action(el,[[0,0,0,0,.93,1.07],[.24,0,4,-3,1.12,.84],[.52,0,-4,2,.98,1.06],rest],ms,delay)
function clearFold(root){
 root.querySelectorAll('.ribbon').forEach(el=>el.remove())
}
// The two faces share their folds. A travelling head and tail cut each
// quadrilateral along the same edge while the subject occludes every other run.
function fold(root,points,reverse=false,duration=timing.sweep,transition=false){
 clearFold(root)
 if(reduce.matches)return
 const ns='http://www.w3.org/2000/svg'
 const planes=[0,1].map(front=>{
  // Pass across the body of the control, then under the moving prop.
  const over=front&&!transition&&root.querySelector('.original,.carry')
  if(over){
   const g=document.createElementNS(ns,'g')
   g.setAttribute('class','ribbon')
   over.before(g)
   return g
  }
  const svg=document.createElementNS(ns,'svg')
  svg.setAttribute('class','art ribbon')
  svg.setAttribute('viewBox','0 0 1000 510')
  svg.setAttribute('aria-hidden',true)
  const film=front&&!transition&&root.querySelector(':scope > .picture')
  if(film)film.before(svg)
  else if(front)root.append(svg)
  else root.prepend(svg)
  return svg
 })
 const pieces=points.slice(1).map((_,i)=>{
  const p=document.createElementNS(ns,'polygon')
  p.setAttribute('fill',i%2?R:'#af001a')
  planes[i%2].append(p)
  return p
 })
 const start=performance.now()
 function step(now){
  if(!planes[0].isConnected)return
  const t=clamp((now-start)/duration)
  if(t===1){planes.forEach(s=>s.remove());return}
  const tip=1-(1-clamp(t/.84))**1.68,tail=clamp((t-.22)/.78)**1.55
  pieces.forEach((p,i)=>{
   const a=clamp((reverse?1-tip:tail)*pieces.length-i)
   const b=clamp((reverse?1-tail:tip)*pieces.length-i)
   if(b<=a){p.removeAttribute('points');return}
   const section=f=>points[i].map((v,k)=>v+(points[i+1][k]-v)*f)
   const [x,y,w]=section(a),[X,Y,W]=section(b)
   p.setAttribute('points',[x,y,X,Y,X,Y+W*timing.depth,x,y+w*timing.depth].join(' '))
  })
  requestAnimationFrame(step)
 }
 requestAnimationFrame(step)
}
// Save the outgoing artwork for just the overlap. No live media or controls.
function outgoing(root){
 root.querySelector('.outgoing')?.remove()
 clearFold(root)
 if(reduce.matches||!root.children.length)return
 const last=document.createElement('div')
 last.className='outgoing'
 last.setAttribute('aria-hidden','true')
 for(const node of root.querySelectorAll(':scope > .art:not(.ribbon),:scope > .picture')){
  const copy=node.cloneNode(true)
  if(node.tagName==='CANVAS')copy.getContext('2d').drawImage(node,0,0)
  for(const el of copy.querySelectorAll('[class]')){
   if(el.tagName!=='text')el.removeAttribute('class')
  }
  if(copy.tagName==='svg'){
   for(const el of copy.querySelectorAll('[id]'))el.id='prev-'+el.id
   for(const el of copy.querySelectorAll('[clip-path],[fill^="url"]')){
    for(const k of ['clip-path','fill']){
     const v=el.getAttribute(k)
     if(v?.startsWith('url'))el.setAttribute(k,v.replace('#','#prev-'))
    }
   }
  }
  last.append(copy)
 }
 return last
}
function exchange(root,old,dir,i){
 if(!old)return
 root.prepend(old)
 const wipe=old.animate([{clipPath:'polygon(0 0,100% 0,100% 100%,0 100%)',translate:'0 0'},
  {clipPath:dir>0?'polygon(0 0,0 0,0 100%,0 100%)':'polygon(100% 0,100% 0,100% 100%,100% 100%)',translate:(-dir*18)+'% 5%'}],
  {duration:238,easing:'cubic-bezier(.53,.02,.75,.67)'})
 wipe.onfinish=()=>old.remove()
 const pieces=[['.secondSheet','.topSheet'],['.voiceBack'],['.printed0','.printed1','.printed2'],['.strip','.picture'],['.book','.caption'],['.blind','.lampTag']][i]
 const enter='polygon('+(dir>0?'100% 0,100% 0,100% 100%,100% 100%':'0 0,0 0,0 100%,0 100%')+')'
 for(const el of root.querySelectorAll(':scope > svg.art,:scope > .btn,:scope > .picture')){
  el.animate([{clipPath:enter},{clipPath:dir>0?'polygon(37% 0,100% 0,100% 100%,57% 100%)':'polygon(0 0,63% 0,43% 100%,0 100%)',offset:.46},{clipPath:'polygon(-10% -20%,110% -20%,110% 120%,-10% 120%)'}],{duration:245,fill:'backwards'})
 }
 pieces.forEach((s,j)=>{
  if(s==='.picture')return
  action(root.querySelector(s),[[0,dir*(150+31*j),28-j*33,dir*6,1.11,.89],[.47,-dir*17,2,-dir*1.8,.99,1.03],rest],timing.settle+45,24*j)
 })
 action(document.querySelector('h1'),[[0,dir*34,0,0,1,.44,0],[.42,-3,1,-2,1,1.12],rest],330)
 if(i===0||i===2)fold(root,[[12,365,9],[980,265,65],[55,133,24],[992,20,5]],dir>0,505,true)
}
