// SFX by elevenlabs.io, mixed with original synthesis. See tools/remix.py.
const samples=/* KIT */
const buffers=new Map(), voices=new Map()
let audio,quietTimer
function cue(key,gain=.48,rate=1,group=key){
 if(!window.AudioContext||document.hidden||document.documentElement.hasAttribute('data-quiet'))return
 if(!audio)audio=new AudioContext({latencyHint:'interactive'})
 if(audio.state!=='running')audio.resume().catch(()=>{})
 clearTimeout(quietTimer)
 quietTimer=setTimeout(()=>audio.suspend(),1900)
 if(!buffers.has(key)){
  const bytes=Uint8Array.from(atob(samples[key]),c=>c.charCodeAt(0))
  const pcm=new Int16Array(bytes.buffer)
  const buf=audio.createBuffer(1,pcm.length,32000)
  buf.copyToChannel(Float32Array.from(pcm,x=>x/32768),0)
  buffers.set(key,buf)
 }
 const now=audio.currentTime,old=voices.get(group)
 if(old){
  old.vol.gain.setTargetAtTime(0,now,.006)
  old.src.stop(now+.033)
 }
 const src=audio.createBufferSource(),vol=audio.createGain()
 src.buffer=buffers.get(key);src.playbackRate.value=rate
 vol.gain.value=gain
 src.connect(vol).connect(audio.destination)
 voices.set(group,{src,vol})
 src.onended=()=>{if(voices.get(group)?.src===src)voices.delete(group)}
 src.start()
}
function silenceCues(){
 for(const {src} of voices.values())src.stop()
 voices.clear()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silenceCues()})
document.addEventListener('cutout-silence',silenceCues)
