import {readFileSync} from 'node:fs'
export function sample(file){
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
