// Install playwright-core for testing only. Chrome uses generated test audio.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {specs} from './spec.mjs'
const {chromium}=createRequire(import.meta.url)(process.env.PW||'playwright-core')
const gallery=new URL(process.argv[2]||'http://localhost:8000/gallery/')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
 args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
try{
 const page=await browser.newPage({viewport:{width:375,height:810},hasTouch:true,isMobile:true,permissions:['microphone','clipboard-read','clipboard-write']})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message.slice(0,160)))
 page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url().slice(0,100))})
 const check=async()=>{
  await page.evaluate(()=>document.fonts.ready)
  assert.deepEqual(errors,[])
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,'Overflow on '+page.url())
 }
 // A missing CSS variable can leave all the right text in the DOM but
 // render ink on ink. Inspect the actual foreground and paper of each tile.
 const checkLettering=async()=>{
  const tiles=await page.evaluate(()=>Array.from(document.querySelectorAll('article .stage > *')).flatMap(host=>
   Array.from(host.shadowRoot?.querySelectorAll('.letters i:nth-child(5n+3)')||[],glyph=>{
    const style=getComputedStyle(glyph)
    return {tag:host.localName,letter:glyph.textContent,ink:style.color,paper:style.backgroundColor}
   })))
  const light=color=>color.match(/\d+/g).slice(0,3).reduce((sum,n,i)=>{
   const x=n/255
   return sum+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
  },0)
  for(const tile of tiles){
   const [a,b]=[light(tile.ink),light(tile.paper)].sort((x,y)=>x-y)
   assert.ok((b+.05)/(a+.05)>=4.5,'Low contrast in '+JSON.stringify(tile))
  }
  if(await page.locator('cutout-save').count()){
   const letters=tiles.filter(t=>t.tag==='cutout-save').map(t=>t.letter.toUpperCase()).join('')
   assert.equal(letters,'VESCO','Expected the V in SAVE and the four reversed title letters')
  }
 }
 await page.goto(gallery.href)
 await check()
 await checkLettering()
 const control=id=>page.locator('cutout-'+id)
 const value=async(id,expected)=>{
  await page.waitForFunction(([id,v])=>{
   const val=document.querySelector('cutout-'+id).value
   return v==='blob'?val instanceof Blob&&val.size>0:JSON.stringify(val)===JSON.stringify(v)
  },[id,expected],{timeout:3000}).catch(async()=>assert.deepEqual(await control(id).evaluate(el=>el.value),expected,id))
  console.log(id,expected)
 }
 for(const s of specs)assert.deepEqual(await control(s.id).evaluate(el=>el.value),s.initial,s.id)
 await page.evaluate(()=>{
  window.seen=new Set()
  document.addEventListener('change',e=>{if(e.detail?.value===e.target.value)seen.add(e.target.localName)})
 })
 await page.locator('#save .actions button').first().tap()
 assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),'npx shadcn add finktheartist/cutout/save')
 await page.locator('#voice .actions button').last().tap()
 assert.match(await page.evaluate(()=>navigator.clipboard.readText()),/cutout-voice/)
 // Opening inside a centered grid must not move the trigger away from the click.
 const picker=control('assignee'),header=picker.locator('.toggle')
 const rows=picker.locator('.list button')
 await header.scrollIntoViewIfNeeded()
 const before=await header.boundingBox()
 await header.click()
 await page.waitForTimeout(280)
 assert.deepEqual(await header.boundingBox(),before)
 await rows.nth(2).click()
 await value('assignee','Max Ito')
 assert.equal(await picker.locator('.flight').count(),0)
 assert.equal(await picker.locator('.face').count(),1)
 await header.click()
 await rows.first().hover()
 await picker.locator('.stage').click({position:{x:248,y:70}})
 await value('assignee','Kit Mori')
 await header.press('Enter')
 await page.keyboard.press('End')
 await page.keyboard.press('Enter')
 await value('assignee','Max Ito')
 await header.press('Space')
 await page.keyboard.press('Escape')
 assert.equal(await header.getAttribute('aria-expanded'),'false')
 const drag=async input=>{
  const b=await header.boundingBox(),x=b.x+b.width*.54,y=b.y+b.height*.5
  await input.down(x,y)
  await input.move(x,y+16)
  await page.waitForTimeout(270)
  const target=await rows.nth(input.row).boundingBox()
  await input.move(target.x+target.width*.55,target.y+target.height*.5)
  await input.up()
  assert.equal(await header.getAttribute('aria-expanded'),'false')
 }
 await drag({row:1,down:async(x,y)=>{await page.mouse.move(x,y);await page.mouse.down()},
  move:(x,y)=>page.mouse.move(x,y,{steps:9}),up:()=>page.mouse.up()})
 await value('assignee','Rue Bell')
 const cdp=await page.context().newCDPSession(page)
 const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y}]})
 await drag({row:0,down:(x,y)=>touch('touchStart',x,y),move:(x,y)=>touch('touchMove',x,y),up:()=>touch('touchEnd')})
 await value('assignee','Kit Mori')
 await header.tap()
 await rows.nth(1).tap()
 await value('assignee','Rue Bell')
 const password=control('password'),editor=password.locator('input'),show=password.locator('button')
 const example='sample only #42'
 assert.equal(await editor.inputValue(),'')
 await editor.tap()
 await page.keyboard.type(example)
 assert.equal(await editor.getAttribute('type'),'password')
 await editor.evaluate(i=>i.setSelectionRange(3,7))
 await show.click()
 await page.waitForTimeout(690)
 assert.equal(await editor.getAttribute('type'),'text')
 assert.deepEqual(await editor.evaluate(i=>[i.selectionStart,i.selectionEnd]),[3,7])
 assert.equal(await editor.inputValue(),example)
 await editor.fill('edited while visible')
 await show.click()
 await page.waitForTimeout(690)
 assert.equal(await editor.getAttribute('type'),'password')
 assert.equal(await editor.inputValue(),'edited while visible')
 assert.ok(await password.evaluate(el=>!el.shadowRoot.textContent.includes('edited while visible')))
 for(const id of ['password','save','mute','undo']){
  const button=control(id).locator(id==='undo'?'.action':'button').first()
  await button.tap()
  await value(id,true)
  await page.waitForTimeout(650)
  if(id==='save'){
   assert.equal(await control('save').locator('.tag').innerText(),'SAVED!')
   await checkLettering()
  }
  await button.press('Space')
  await value(id,false)
 }
 await control('scratch').locator('.wheel').press('ArrowRight')
 await value('scratch',4)
 await control('copy').locator('.stub').tap()
 await value('copy','https://example.org/07')
 const mic=control('voice').locator('.talk')
 await mic.focus()
 await page.keyboard.down('Space')
 await page.waitForTimeout(1100)
 await page.keyboard.up('Space')
 await value('voice','blob')
 const track=control('queue').locator('.songHit0')
 for(const key of ['Space','ArrowDown','Enter'])await track.press(key)
 await value('queue',[1,0,2])
 const face=control('avatar').locator('.pan')
 await face.press('ArrowLeft')
 await value('avatar',1)
 await page.waitForTimeout(420)
 await face.press('ArrowRight')
 await value('avatar',2)
 await control('rating').locator('[role=radio]').nth(3).press('End')
 await value('rating',5)
 await control('theme').locator('.cord').tap()
 await value('theme',true)
 await page.waitForSelector('body.night')
 await checkLettering()
 assert.equal(await page.evaluate(()=>seen.size),12)
 await check()
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.setViewportSize({width:320,height:630})
 for(const s of specs){
  await page.goto(new URL('../'+s.id+'/?embed=1',gallery).href)
  assert.equal(await page.locator('header').isVisible(),false)
  assert.ok(await control(s.id).evaluate(el=>el.shadowRoot.querySelector('button')!==null))
  await check()
  await checkLettering()
 }
 console.log('12 demos and gallery passed')
}finally{await browser.close()}
