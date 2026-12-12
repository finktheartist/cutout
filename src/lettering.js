// Cut each glyph on its own piece of paper. Fixed advances keep label changes
// inside the same space even while the web fonts are still arriving.
function lettering(word,w,h,paper=K,ink=W){
 const chars=[...word.toUpperCase()]
 const widths=chars.map(c=>c===' '?.44:'I!1'.includes(c)?.57:'WM'.includes(c)?1.26:1)
 const unit=w/widths.reduce((a,b)=>a+b,0)
 let left=0
 return chars.map((c,i)=>{
  const width=unit*widths[i],x=left+width/2
  left+=width
  if(c===' ')return ''
  const n=i%8,invert=n===2||n===6
  const serif=n===1||n===6,wide=n===3
  const family=serif?'Georgia,serif':wide?'Arial,sans-serif':'Anton,sans-serif'
  const height=h*[1.07,.92,.99,.87,1.04,.96,.86,1][n]
  const size=height*(serif?1.08:wide?1.04:.89)
  const glyph='aeinr'.includes(c.toLowerCase())&&n===4?c.toLowerCase():c
  return at(x,h*[.47,.52,.46,.56,.51,.48,.58,.5][n],
   rect(-width*.565,-height/2,width*1.13,height,invert?ink:paper)+
   `<text x="0" y="${height*.36}" fill="${invert?paper:ink}" text-anchor="middle" textLength="${width*.84}" lengthAdjust="spacingAndGlyphs" style="font:${serif||wide?'900':'400'} ${size}px ${family}">${glyph}</text>`,
   [-7,4,-3,6,-2,5,-6,3][n])
 }).join('')
}
function label(x,y,s,w,angle=-7){
 return at(x,y,`<g data-width="${w}">${lettering(s,w,55,'#ffbd08',K)}</g>`,angle)
}
function setLabel(wrapper,s){
 const type=wrapper.querySelector('[data-width]')
 type.innerHTML=lettering(s,+type.dataset.width,55,'#ffbd08',K)
}
function headline(el,title){
 const w=24*title.length
 el.innerHTML=`<svg viewBox="-6 -7 ${w+12} 57" width="${w+12}" aria-hidden="true">${lettering(title,w,41)}</svg>`
 el.setAttribute('aria-label',title)
}
// A lightweight print treatment for live text inside Side A. Observe just
// these labels so changing a track or a switch keeps the new lettering.
function printLabels(root){
 const take=root.querySelector('#print text[textLength]')
 if(take)take.outerHTML=at(139,43,lettering('TAKE 07',121,44),-2)
 const apply=node=>{
  if(node.firstElementChild||!node.textContent)return
  const words=node.textContent.split(' ')
  const pieces=words.map(word=>{
   const block=document.createElement('span')
   block.className='letters'
   for(const c of word){
    const glyph=document.createElement('i')
    glyph.textContent=c
    block.append(glyph)
   }
   return block
  })
  node.replaceChildren(...pieces.flatMap((v,i)=>i?[' ',v]:[v]))
 }
 for(const node of root.querySelectorAll('.toggle strong,.role,.field button,.story h2,.tag,.copy strong,.action>span,.btn')){
  apply(node)
  new MutationObserver(()=>apply(node)).observe(node,{childList:true})
 }
}
