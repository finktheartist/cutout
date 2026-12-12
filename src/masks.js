// Two complete portrait prints. Each one includes its own opaque paper
// backing so the previous mouth, hair and glasses disappear in the cut.
function queuePortrait(i,active){
 const index=[3,0,1][i]
 const [x,y,w]=[ [80,-17,146],[80,-12,149],[71,-11,148] ][i]
 const photo=(name,paper)=>rect(90,0,133,105,paper)+sprite(name,index,x,y,w)
 return clip(rect(90,0,133,105),photo('voices',active?Y:R)+
   layer('persona',photo('avengers',active?R:Y)))
}
function showPortrait(node,masked){
 const previous=node.dataset.masked
 if(previous===String(masked))return
 node.dataset.masked=String(masked)
 node._wipe?.cancel()
 node.style.opacity=+masked
 if(previous===undefined||reduce.matches)return
 // A slanted edge crosses the portrait. No distortion of the face while
 // the track is moving or when reversing direction mid-drag.
 const edge=x=>'polygon(-20% -20%,'+x+'% -20%,'+(x-27)+'% 120%,-20% 120%)'
 node._wipe=node.animate([0,55,155].map(x=>({clipPath:edge(x),opacity:1})),
  {duration:masked?240:190,direction:masked?'normal':'reverse',easing:'cubic-bezier(.26,.62,.22,1)'})
}
