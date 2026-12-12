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
