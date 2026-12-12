"""Resynthesize the Cutout audio library from oscillators and seeded noise.
Optional. The default build uses the checked-in sounds.
"""
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
root=Path(__file__).resolve().parents[1]/"sounds"
R=48000
rng=np.random.default_rng(872)
def filt(x,c,kind='lowpass'):
 return sosfilt(butter(2,c,fs=R,btype=kind,output='sos'),x,axis=0)
def time(d):return np.arange(round(d*R))/R
def env(t,a=.002,r=.04):return np.clip(t/a,0,1)*np.clip((t[-1]-t)/r,0,1)
def norm(x):return x/(max(abs(x))+.00001)
def add(buf,at,s,g=1,pan=0):
 i=round(at*R)
 if i<0:s=s[-i:];i=0
 s=s[:len(buf)-i]
 if buf.ndim==2 and s.ndim==1:s=s[:,None]*np.sqrt([1-pan,1+pan])
 buf[i:i+len(s)]+=s*g
def scratch(length,reverse=False,base=152):
 t=time(length)
 p=t/length
 v=np.sin(p*np.pi)**.68*(.84+.28*np.sin(5*p))
 phase=2*np.pi*np.cumsum(v*base*2.45)/R
 buzz=np.sin(phase+1.7*np.sin(2*phase))+.26*np.sin(phase*3.02)+.16*np.sin(phase*5.01)
 grit=filt(rng.normal(size=len(t)),3400)
 mix=filt((buzz+.45*grit)*v,5700)
 out=norm(mix*env(t,.004,.02))
 return out[::-1] if reverse else out

def paper(length,rate,decay):
 t=time(length)
 n=filt(filt(rng.normal(size=len(t)),700,'highpass'),6700)
 pulses=(.16+.84*(.5+.5*np.cos(2*np.pi*rate*t+np.sin(t*25)))**4)
 return norm(n*pulses*np.exp(-t*decay)*env(t,.001,.025))

def tone(f,t):return np.sin(2*np.pi*f*t)
def kick():
 t=time(.41)
 a=np.sin(2*np.pi*(50*t+2.55*(1-np.exp(-45*t))+.5*(1-np.exp(-280*t))))*np.exp(-10*t)
 a+=.17*rng.normal(size=len(t))*np.exp(-280*t)
 return np.tanh(a*1.65)*env(t,.0006)
def snare():
 t=time(.29)
 n=filt(filt(rng.normal(size=len(t)),880,'highpass'),8800)
 a=(.73*tone(183,t)+.34*tone(322,t))*np.exp(-28*t)+n*np.exp(-21*t)
 return np.tanh(1.36*a)*env(t,.0007)
def hat(rate=62):
 t=time(.33)
 return norm(filt(rng.normal(size=len(t)),7500,'highpass')*np.exp(-rate*t)*env(t,.0004))
def rhodes(notes,dur,decay=4):
 t=time(dur);out=np.zeros(len(t))
 for i,n in enumerate(notes):
  f=440*2**((n-69)/12)
  phase=2*np.pi*f*(t+.00032*np.sin(t*19))+i*.42
  out+=(np.sin(phase+.79*np.sin(phase*2)*np.exp(-12*t))+.12*np.sin(phase*3.01))*np.exp(-decay*t)
 return norm(filt(out,3300)*env(t,.008,.055))
def make(recordings=None,render=None):
 k,s,h=kick(),snare(),hat()
 if recordings:
  a,b,c,d,rip,slap,grind=recordings
 else:
  a,b=scratch(.36),scratch(.27,True,195)
  c,d=scratch(.5,True,105),scratch(.46,False,124)
  rip,slap=paper(.32,49,4),paper(.18,14,34)
  grind=paper(.68,30,1)
 def cue(name,*events):
  mix=np.zeros(round(R*1.6))
  for event in events:add(mix,*event)
  n=np.flatnonzero(abs(mix)>.0005)[-1]+200
  mix=norm(np.tanh(mix[:n]*1.46))
  pcm=resample_poly(mix*.87,2,3)
  if render:render(name,pcm)
  else:sf.write(root/(name+'.wav'),pcm,32000)
 cue('open',(0,slap,.46),(0,a,.52),(.035,k,.58))
 cue('flip',(0,b[:5400]*env(time(.1125)),.57),(0,h,.36))
 cue('lock',(0,k,.65),(0,s,.47),(0,slap,.5),(.01,rhodes([50,57,60,65,69],.46,7),.41))
 cue('peek',(0,rip,.46),(.016,c,.64),(.1,rhodes([69,76],.34,8),.19))
 cue('hide',(0,d[::-1],.57),(.16,slap,.4),(.17,k,.55))
 cue('pull',(0,rip[::-1],.56),(0,b[::-1],.62),(.194,s,.38))
 cue('stamp',(0,slap,.54),(0,k,.59),(.032,rhodes([57,60,65,72],.5),.38))
 cue('back',(0,a,.82),(0,hat(),.16))
 cue('forth',(0,b,.72),(.015,h,.22))
 cue('ring',(0,slap,.35),(0,rhodes([74,81],.58,6),.54),(.16,rhodes([77,84],.46,8),.36),(.01,c[:6500]*env(np.arange(6500)/R),.31))
 cue('mute',(0,b[::-1],.48),(0,k,.52),(.02,slap,.57))
 cue('shred',(0,k,.69),(0,s,.29),(.05,rip,.36),(.12,grind,.38),(.075,c,.65),(.53,b,.45))
 cue('wind',(0,d[::-1],.47),(.035,grind[::-1],.3),(.19,a,.43),(.46,b[::-1],.48))
 cue('tick',(0,slap[:2400]*env(time(.05),.0005,.014),.65),(0,h[:2400]*env(time(.05)),.5))
 if render:
  # Side B. Match the transients to the physical part that moves.
  def cut(x,seconds):
   t=time(seconds)
   return x[:len(t)]*env(t,.001,.021)
  cue('carbon',(0,rip,.56),(.04,cut(b[::-1],.17),.47),(.18,slap,.68),(.197,s,.38))
  cue('saveVoice',(0,slap,.53),(.022,cut(a,.13),.26),(.05,rhodes([62,69,72],.32,10),.51))
  cue('lift',(0,slap,.48),(.025,cut(a[::-1],.19),.51),(.012,cut(k,.19),.38))
  cue('slot',(0,cut(b,.086),.46),(0,cut(h,.08),.54))
  cue('drop',(0,slap,.57),(0,k,.63),(.016,cut(s,.19),.28))
  cue('swipe',(0,cut(d,.19),.52),(.101,cut(slap,.085),.53))
  cue('shutter',(0,cut(slap,.085),.59),(.074,cut(rip,.097),.48),(.085,k,.38),(.11,rhodes([57,64,72],.33,8),.38))
  cue('star',(0,cut(slap,.061),.35),(0,cut(b,.075),.25),(.015,rhodes([74,81],.37,9),.72))
  cue('dim',(0,slap,.56),(.042,d[::-1],.41),(.08,k,.44),(.19,rhodes([45,53,60],.58,6),.49))
  cue('wake',(0,slap,.52),(.03,a,.45),(.06,rhodes([57,65,72],.42,8),.56),(.17,rhodes([76,81],.32,9),.4))
  return
 # 90 BPM, a staggered snare and alternating off-beat hats.
 beat=60/90
 song=np.zeros((round(16*beat*R),2))
 def put(bt,sig,g,pan=0):
  i=round(bt*beat*R)
  s=sig[:,None]*g*np.sqrt([1-pan,1+pan])
  n=min(len(song)-i,len(s));song[i:i+n]+=s[:n]
  if n<len(s):song[:len(s)-n]+=s[n:]
 for bar,(rootnote,chord) in enumerate([(38,[53,57,60,64,69]),(43,[53,57,59,64,67]),(36,[52,55,59,62,67]),(33,[52,55,58,61,65])]):
  base=bar*4
  for at,vol in [(0,.86),(.82,.35),(1.55,.75),(2.04,.57),(2.79,.69),(3.58,.40)]:
   if at==.82 and bar%2==0:continue
   put(base+at,k,vol)
  for at in (1.018,3.014):
   put(base+at,s,.53);put(base+at+.008,slap,.35,.07)
  put(base+2.34,s,.12,-.13)
  for j in range(16):
   if j%2 and j%5!=0:continue
   put(base+j/4+(.045 if j%2 else 0)+rng.uniform(.001,.01),hat(22 if j==14 else 75),[.16,.059,.22,.08][j%4],(.14 if j%4 else -.21))
  for at,dur,amp in [(0,.48,.48),(.83,.23,.24),(1.55,.42,.39),(2.77,.34,.4),(3.56,.22,.22)]:
   sample=rhodes(chord,dur,3.8)
   put(base+at,sample,amp,-.1);put(base+at+.019,sample,.15,.55)
   put(base+at+.074,sample,.07,.4)
  for at,offset,dur in [(0,0,.45),(1.55,0,.29),(2.05,7,.26),(2.79,12,.28),(3.57,7,.23)]:
   t=time(dur);f=440*2**((rootnote+offset-69)/12)
   bass=np.tanh(1.28*(tone(f,t)+.32*tone(2*f,t)+.11*tone(3*f,t)))*env(t,.012,.09)*np.exp(-1.7*t)
   put(base+at,bass,.38)
  if bar in (1,3):
   for j,n in enumerate([76,74,69,65] if bar==1 else [69,67,64,61]):
    put(base+[.52,1.32,2.55,3.29][j],rhodes([n,n-12],.26,5.2),.16,.19)
 song=np.tanh(1.35*song)*.84
 sf.write(root/'beat.wav',song,R)
if __name__=='__main__':make()
