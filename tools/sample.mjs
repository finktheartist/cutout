import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {specs} from './spec.mjs'
import {read,put} from './files.mjs'

// The mixes stay inside the finished controls. A fresh remix starts from
// the original sources. Routine code builds reuse the verified embedded audio.
export function soundtrack(){
 const cues={}
 if(process.argv.includes('--remix')){
  Object.assign(cues,JSON.parse(execFileSync(process.env.PYTHON||'python3',['tools/remix.py'],{maxBuffer:4e6})))
 }else{
  for(const {id} of specs){
   const found=read(id+'/'+id+'.js').match(/^const samples=(.*)$/m)
   if(!found)throw Error('Missing cue data for '+id+'. Rebuild with --remix.')
   Object.assign(cues,JSON.parse(found[1]))
  }
 }
 const hashes={}
 for(const key of Object.keys(cues).sort()){
  hashes[key]=createHash('sha256').update(Buffer.from(cues[key],'base64')).digest('hex')
 }
 const manifest=JSON.stringify(hashes,null,2)+'\n'
 if(process.argv.includes('--remix'))put('tools/audio.json',manifest)
 else if(read('tools/audio.json')!==manifest)throw Error('Sound data changed. Rebuild with --remix.')
 return cues
}

// Queue auditions use bars 0, 1 and 2. Keep those PCM samples verbatim.
// The full four-bar master remains available to the station player.
export function queueBeat(){
 const wav=readFileSync('sounds/beat.wav')
 const bytes=3*4*60/90*48000*4
 if(wav.toString('ascii',0,4)!=='RIFF'||wav.toString('ascii',8,16)!=='WAVEfmt '||
    wav.readUInt16LE(20)!==1||wav.readUInt16LE(22)!==2||wav.readUInt32LE(24)!==48000||
    wav.readUInt16LE(34)!==16||wav.toString('ascii',36,40)!=='data'||wav.length<44+bytes)
  throw Error('Expected 48 kHz stereo PCM16 with a 44-byte WAV header')
 wav.writeUInt32LE(bytes+36,4)
 wav.writeUInt32LE(bytes,40)
 return 'data:audio/wav;base64,'+wav.subarray(0,44+bytes).toString('base64')
}
