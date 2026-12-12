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
 await page.goto(gallery.href)
 await check()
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
 await control('assignee').locator('.toggle').tap()
 await control('assignee').locator('.list button').nth(1).tap()
 await value('assignee','Rue Bell')
 for(const id of ['password','save','mute','undo']){
  const button=control(id).locator(id==='undo'?'.action':'button').first()
  await button.tap()
  await value(id,true)
  await page.waitForTimeout(650)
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
 assert.equal(await page.evaluate(()=>seen.size),12)
 await check()
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.setViewportSize({width:320,height:630})
 for(const s of specs){
  await page.goto(new URL('../'+s.id+'/?embed=1',gallery).href)
  assert.equal(await page.locator('header').isVisible(),false)
  assert.ok(await control(s.id).evaluate(el=>el.shadowRoot.querySelector('button')!==null))
  await check()
 }
 console.log('12 demos and gallery passed')
}finally{await browser.close()}
