// Four bars at 108 bpm, rendered locally. Each edit adds a layer on the same clock.
function makeLoops(sr){
 const beat=60/108, len=Math.round(sr*beat*16), tau=2*Math.PI
 const layers=Array.from({length:5},()=>new Float32Array(len))
 const hz=n=>440*2**((n-69)/12)
 const sin=Math.sin,exp=Math.exp
 let seed=47
 function noise(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2147483648-1}
 function hit(layer,at,time,gen){
  const start=Math.round(at*beat*sr),n=Math.ceil(time*sr)
  for(let i=0;i<n;i++) layers[layer][(start+i)%len]+=gen(i/sr)*Math.min(1,i/28,(n-i)/180)
 }
 for(let k=0;k<16;k++){
  if(k%4===0||k%4===2)hit(0,k,.37,t=>.78*sin(tau*(50*t+2.2*(1-exp(-38*t))))*exp(-11*t))
  if(k%2)hit(0,k+.012,.29,t=>(.43*noise()+.22*sin(tau*187*t))*exp(-16*t))
  for(let j=0;j<4;j++){
   let prev=0
   hit(0,k+j*.25+(j%2?.025:0),.14,t=>{const s=noise(),y=s-prev;prev=s;return y*[.054,.021,.092,.025][j]*exp(-t*(j===2?31:64))})
  }
 }
 const changes=[[38,53,57,60,64],[43,53,59,62,64],[36,52,55,59,62],[33,49,55,58,64]]
 changes.forEach(([root,...chord],bar)=>{
  const start=bar*4
  for(const [at,offset,dur] of [[0,0,.38],[.78,12,.16],[1.5,7,.25],[2.0,0,.35],[2.55,10,.12],[3.26,12,.18],[3.77,7,.1]]){
   const w=hz(root+offset)*tau
   hit(1,start+at,dur,t=>.35*exp(-t*3.8)*(sin(w*t+.65*sin(2*w*t)*exp(-22*t))+.3*sin(2*w*t)))
  }
  for(const at of [0,.77,2.5,3.25])chord.forEach((note,j)=>{
   const w=hz(note)*tau
   hit(2,start+at+j*.009,at===.77?.86:.34,t=>.093*sin(w*t+1.45*exp(-t*10)*sin(w*t*2.001))*exp(-t*3.7))
  })
  const lick=[[76,72,69,67],[71,74,77,76],[79,76,74,71],[73,70,67,64]][bar]
  lick.forEach((note,j)=>{
   const w=hz(note)*tau
   for(const [echo,vol] of [[0,.15],[.75,.042]])hit(3,start+[.5,1.27,1.5,2.75][j]+echo,.42,t=>{
    const phase=w*t+.08*sin(tau*5*t)
    return vol*(sin(phase)+.31*sin(2*phase)+.14*sin(3*phase))*Math.min(1,40*t)*exp(-6*t)
   })
  })
  for(const at of [0,2.75])hit(4,start+at,.52,t=>.5*sin(tau*(52*t+1.8*(1-exp(-36*t))))*exp(-10*t))
  for(const at of [.5,1.5,2.5,3.5])hit(4,start+at,.29,t=>.085*noise()*exp(-10*t))
  if(bar===3)for(let i=0;i<6;i++)hit(4,15+i/6,.13,t=>.2*(noise()+sin(tau*196*t))*exp(-24*t))
 })
 return layers
}
const mix={
 playing:false,grab:false,rate:0,level:2,volume:.72,
 send(){this.node?.port.postMessage({level:this.level,rate:this.grab?this.rate:this.playing?1:0,volume:this.volume,grab:this.grab})},
 async enable(){
  if(this.ctx){if(this.ctx.state!=='running')await this.ctx.resume();return}
  const ctx=this.ctx=new AudioContext({latencyHint:'interactive'})
  try{
   const url=URL.createObjectURL(new Blob(['('+installPlatter.toString()+')()'],{type:'text/javascript'}))
   try{await Promise.all([ctx.audioWorklet.addModule(url),ctx.resume()])}finally{URL.revokeObjectURL(url)}
   const layers=makeLoops(ctx.sampleRate)
   this.node=new AudioWorkletNode(ctx,'platter',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[1],processorOptions:{layers}})
   this.node.connect(ctx.destination)
   this.send()
  }catch(error){
   this.ctx=null
   ctx.close().catch(()=>{})
   console.warn('Audio engine unavailable',error)
   onError(error)
  }
 }
}
