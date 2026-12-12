document.addEventListener('change',e=>{
 if(e.target.localName==='cutout-theme')document.body.classList.toggle('night',e.detail.value)
})
for(const button of document.querySelectorAll('[data-copy]')){
 const label=button.textContent
 let timer
 button.addEventListener('click',async()=>{
  const text=button.dataset.copy
  button.parentNode.querySelector('textarea')?.remove()
  try{
   await navigator.clipboard.writeText(text)
   button.textContent='Copied!'
   clearTimeout(timer)
   timer=setTimeout(()=>button.textContent=label,1500)
  }catch{
   const box=document.createElement('textarea')
   box.readOnly=true
   box.setAttribute('aria-label',label+' manually')
   box.value=text
   button.parentNode.append(box)
   box.select()
  }
 })
}
