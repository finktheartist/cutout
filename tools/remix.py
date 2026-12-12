"""Rebuild the audio inside the UI. No separate sound files are exported."""
from pathlib import Path
import base64,hashlib,json,os,urllib.request
from synthesize import make,np,sf,time,filt,norm,env
cache=Path(os.environ.get('CUTOUT_SOURCES',Path.home()/'.cache/cutout/sources'))
cache.mkdir(parents=True,exist_ok=True)
urls={
 'dj-scratch2':'https://storage.googleapis.com/eleven-public-cdn/audio/sound-effects-library/dj-scratch/11L-dj_scratch_turntablist-37498287.mp3',
 'dj-scratch3':'https://storage.googleapis.com/eleven-public-cdn/audio/sound-effects-library/dj-scratch/11L-dj_scratch_turntablist-90114716.mp3',
 'paper-clip1':'https://eleven-public-cdn.elevenlabs.io/payloadcms/9483pats9r-paper-clip-sfx-1.mp3',
 'paper-clip4':'https://eleven-public-cdn.elevenlabs.io/payloadcms/63essc7glxs-paper-clip-sfx-4.mp3',
 'paper-clip8':'https://eleven-public-cdn.elevenlabs.io/payloadcms/iofuo3z8sc8-paper-clip-sfx-8.mp3'}
digests={
 "dj-scratch2": "25755d03a5fb9f8b20c67c111c98fa8b4cd076a94e39999344b8b5e03752ca36",
 "dj-scratch3": "b50a9a9db2b305643877b83101f56e9de3fc9bdcda0e0788d26305656dc9e59d",
 "paper-clip1": "22ef7de263ea74f5349203bbc43616dcba1d8524bf127647ff9ca6d175899dc9",
 "paper-clip4": "eb4d5b6c0ad12e589339db72c01fcb397ee70137022693f3ec0df2d0acbc7e3d",
 "paper-clip8": "207a0608545549b43a1d0470f869c2719e99030567e706b57712bf22f413398b"
}
def source(k,at,dur,rate=1,lo=90,hi=12000):
 f=cache/(k+'.mp3')
 if not f.exists():
  with urllib.request.urlopen(urls[k],timeout=30) as response:
   data=response.read()
  if hashlib.sha256(data).hexdigest()!=digests[k]:raise ValueError('Source changed: '+k)
  f.write_bytes(data)
 if hashlib.sha256(f.read_bytes()).hexdigest()!=digests[k]:raise ValueError('Check source: '+k)
 a,sr=sf.read(f,always_2d=True);a=a.mean(axis=1)
 t=time(dur)
 audio=np.interp((at+t*rate)*sr,np.arange(len(a)),a,left=0,right=0)
 audio=filt(filt(audio,lo,'highpass'),hi)
 return norm(audio*env(t,.002,min(.033,dur*.3)))

def render(name,pcm):
 data=np.clip(np.floor(pcm*32768),-32768,32767).astype('<i2')
 cues[name]=base64.b64encode(data).decode('ascii')

cues={}
make([source('dj-scratch2',1.79,.36),source('dj-scratch2',2.18,.27),
      source('dj-scratch3',.185,.5,.96),source('dj-scratch3',1.27,.46,1.08),
      source('paper-clip1',.32,.32),source('paper-clip4',.49,.18,1.2),
      source('paper-clip8',.34,.68,.85)],render)
print(json.dumps(cues))
