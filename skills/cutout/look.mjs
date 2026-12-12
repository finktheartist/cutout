import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)(process.env.PW||'playwright-core')
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'})
try{
 const page=await browser.newPage({viewport:{width:375,height:500}})
 await page.goto(process.argv[2]||'http://localhost:8000/skills/cutout/starter.html')
 await page.evaluate(()=>document.fonts.ready)
 await page.clock.install()
 await page.clock.pauseAt(new Date(Date.now()+1000))
 const shot=name=>page.screenshot({path:name+'.png'})
 await shot('rest')
 await page.locator(process.argv[3]||'button:visible').first().evaluate(b=>b.click())
 await page.clock.runFor(140)
 await shot('hit')
 await page.clock.runFor(800)
 await shot('land')
}finally{await browser.close()}
