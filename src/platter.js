function installPlatter(){
class Platter extends AudioWorkletProcessor{
 constructor({processorOptions}){
  super()
  this.audio=processorOptions.layers
  this.weights=[1,0,0,0,0]
  this.state={level:0,rate:0,volume:0,grab:false}
  this.port.onmessage=e=>{this.state=e.data;if(e.data.reset)this.phase=0}
  this.phase=0;this.speed=0;this.amp=0
 }
 process(inputs,outputs){
  const out=outputs[0][0],n=this.audio[0].length,s=this.state
  const damp=1-Math.exp(-1/(sampleRate*(s.grab?.009:.023)))
  const ease=1-Math.exp(-1/(sampleRate*.006))
  for(let i=0;i<out.length;i++){
   this.speed+=(s.rate-this.speed)*damp
   this.amp+=((s.rate===0?0:s.volume)*Math.min(1,Math.abs(this.speed)*5)-this.amp)*ease
   const a=Math.floor(this.phase),b=(a+1)%n,k=this.phase-a
   let y=0
   for(let j=0;j<5;j++){
    this.weights[j]+=((j<=s.level?1:0)-this.weights[j])*ease
    const buf=this.audio[j]
    y+=(buf[a]*(1-k)+buf[b]*k)*this.weights[j]
   }
   out[i]=Math.tanh(y*1.24)*this.amp*.75
   this.phase=(this.phase+this.speed+n)%n
  }
  return true
 }
}
registerProcessor('platter',Platter)
}
