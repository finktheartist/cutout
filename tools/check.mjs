import {readFileSync,readdirSync} from 'node:fs'
import {Script} from 'node:vm'
import assert from 'node:assert/strict'
const dist=new URL('../dist/',import.meta.url)
const files=readdirSync(dist)
const read=name=>readFileSync(new URL(name,dist),'utf8')
const html=read('index.html')
for(const file of files.filter(name=>name.endsWith('.js'))){
 const source=read(file)
 new Script(source,{filename:file})
 assert.doesNotMatch(source,/ASSET_[A-Z]+|MASKED_[A-Z]+|\/\* (KIT|CUES|MORE_CONTROLS|UNDO|AUDIO_ENGINE) \*\//)
 assert(html.includes('src="'+file+'"'),file)
}
for(const [,js] of html.matchAll(/<script>([^]*?)<\/script>/g))new Script(js)
for(const name of ['voices.webp','objects.webp','avengers.webp','fox-mask.webp','beat.wav',
 'anton.woff2','archivo.woff2','anton-OFL.txt','archivoblack-OFL.txt','LICENSE','style.css']){
 assert(files.includes(name),name)
}
const tags=[...read('elements.js').matchAll(/customElements.define\('([^']+)'/g)]
assert.equal(tags.length,6)
for(const [,tag] of tags)assert(html.includes('<'+tag+' '))
assert.equal((read('elements.js').match(/data:image\/webp;base64,/g)||[]).length,6)
console.log('Checked player scripts, six custom elements and static assets.')
