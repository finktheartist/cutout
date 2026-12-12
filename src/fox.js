// A two-cell ink sheet. Clip inside the centre gutter so the tail on the
// second print can't bleed into the first during the blind transition.
function stationFox(sleep){
 const [x,y,w]=sleep?[255,-27,349]:[50,31,408]
 const art=clip(rect(x,y,w,w),
  `<image href="fox-mask.webp" x="${sleep?x-w:x}" y="${y}" width="${w*2}" height="${w}"/>`)
 return sleep?layer('landing',layer('dream',art)):layer('cheer',art)
}
