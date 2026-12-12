import {mkdirSync,readFileSync,writeFileSync,copyFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const out=resolve(process.argv[2] || 'dist')
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
mkdirSync(out,{recursive:true})
const source=name=>readFileSync('src/'+name,'utf8')
const put=(file,body)=>writeFileSync(out+'/'+file,body)
const copy=file=>copyFileSync(file,out+'/'+file.split('/').pop())
const embed=(file,type)=>'data:'+type+';base64,'+readFileSync(file).toString('base64')
const sampleFiles=readdirSync('sounds').filter(f=>f.endsWith('.wav')&&f!=='beat.wav').sort()
function sample(file){
 const wav=readFileSync('sounds/'+file)
 if(wav.toString('ascii',8,12)!=='WAVE'||wav.readUInt16LE(20)!==1||
    wav.readUInt16LE(22)!==1||wav.readUInt32LE(24)!==32000||wav.readUInt16LE(34)!==16)
  throw Error('Expected 32 kHz mono PCM16 WAV for '+file)
 for(let i=12;i+8<=wav.length;){
  const len=wav.readUInt32LE(i+4)
  if(wav.toString('ascii',i,i+4)==='data')return wav.subarray(i+8,i+8+len).toString('base64')
  i+=8+len+(len%2)
 }
 throw Error('Missing PCM data for '+file)
}
const samples=Object.fromEntries(sampleFiles.map(f=>[f.slice(0,-4),sample(f)]))
const cues=source('cues.js').replace('/* KIT */',()=>JSON.stringify(samples))
const more=source('more.js').replace('/* UNDO */',()=>source('undo.js'))
 .replace('/* AUDIO_ENGINE */',()=>source('platter.js')+'\n'+source('sound.js'))
// Side A also works as a standalone script. Inline its images, cues and type.
let elements=source('elements.js').replace('/* CUES */',()=>cues)
 .replace('/* MORE_CONTROLS */',()=>more)
 .replace('ASSET_FONT',embed('fonts/anton.woff2','font/woff2'))
for(const [token,filename] of Object.entries({
 ASSET_GAZE:'dj',ASSET_CREW:'crew',ASSET_POSES:'poses',
 MASKED_DJ:'mask-dj',MASKED_CREW:'mask-crew',MASKED_LOUD:'mask-loud'
}))elements=elements.replace(token,embed('assets/'+filename+'.webp','image/webp'))
put('elements.js',elements)
put('cues.js',cues)
for(const name of ['index.html','style.css','common.js','lettering.js','motion.js','masks.js','actions.js','fox.js','studio.js'])copy('src/'+name)
for(const name of ['voices','objects','avengers','fox-mask'])copy('assets/'+name+'.webp')
for(const file of readdirSync('fonts'))copy('fonts/'+file)
copy('sounds/beat.wav')
copy('LICENSE')
console.log('Built Cutout in '+out)
