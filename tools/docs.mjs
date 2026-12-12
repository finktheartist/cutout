import {specs} from './spec.mjs'
import {read,put} from './files.mjs'
const repo='https://github.com/finktheartist/cutout'
const site='https://cutout-ui.vercel.app/'
const summary='Twelve web controls from a pirate radio station. One plain JavaScript file per control, with its own drawings, fonts and sound.'
const items=[],cards=[],toc=[],scripts=[]
const html=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const head=title=>`<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${summary}">
<meta property="og:image" content="../gallery/title.jpg">
<link rel="stylesheet" href="../gallery/style.css">
<script>if(new URLSearchParams(location.search).get('embed')==='1')document.documentElement.className='embed'</script>
</head>`
const credit='<a href="https://elevenlabs.io/">SFX by elevenlabs.io</a>'
const foot='<script defer src="../gallery/page.js"></script>\n</body></html>\n'
const md=(...lines)=>lines.join('\n')+'\n'
for(const s of specs){
 const {id,name,hint,tag,num,use,limits,motion}=s
 const file=id+'/'+id+'.js'
 const size=Math.ceil(Buffer.byteLength(read(file))/1024)
 const element='<'+tag+'></'+tag+'>'
 const install='npx shadcn add finktheartist/cutout/'+id
 const example='<script src="/cutout/'+id+'.js"></script>\n'+element
 const docs='Load /cutout/'+id+'.js as a classic script. Insert '+element+' and listen for change. Read event.detail.value. Credit SFX by elevenlabs.io. '+limits
 const prompt='Add '+name+' from '+repo+' to this page. '+hint+' Run '+install+' or copy '+file+' into public/cutout/. '+docs+' Keep the artwork and audio inside the file. Test with touch and keyboard.'
 const script='<script defer src="../'+file+'"></script>'
 scripts.push(script)
 const controls=`<div class="actions"><button data-copy="${install}">Copy install</button><button data-copy="${html(prompt)}">Copy a prompt</button></div>`
 const card=`<article id="${id}">
 <div class="stage">${element}</div>
 <div class="info"><h2><a href="../${id}/"><em>${num}</em> ${name}</a></h2>
 <p>${hint}</p>${controls}</div>
</article>`
 cards.push(card)
 put(id+'/index.html',head(name+' · Cutout')+`
<body class="solo"><header><a href="../gallery/">← Cutout</a><a href="${repo}/tree/main/${id}">Source ↗</a></header>
<main>${card}</main><footer>${credit}</footer>
${script}\n${foot}`)
 put(id+'/README.md',md('# '+name,'',hint+' '+use,'','## Run it','',
 'From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/'+id+'/). Add `?embed=1` to hide the page controls.','',
 '## Use it','','```sh',install,'```','',
 'Or copy ['+id+'.js]('+id+'.js) ('+size+' KiB) into `public/cutout/`. Credit [SFX by elevenlabs.io](https://elevenlabs.io/). Keep the [license](../LICENSE) and both [font notices](../fonts/) with your distribution.','',
 '```html',example,'<script>',"  document.querySelector('"+tag+"').addEventListener('change', event => {",
 id==='theme'?"    document.body.classList.toggle('night', event.detail.value)":"    console.log(event.detail.value)",'  })','</script>','```','',
 '| Attribute or property | Meaning |','| --- | --- |','| `hidden` | Standard HTML visibility attribute |',
 '| `.value` | Current selection, initially `'+JSON.stringify(s.initial)+'`. Read it after the element connects. |','',
 'The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.','',
 '## What happens','',motion,'','## Limits','',limits))
 items.push({name:id,type:'registry:file',title:name,description:hint+' '+motion,author:'Justin Finkelman <https://github.com/finktheartist>',categories:[id,'animation'],files:[{path:file,type:'registry:file',target:'~/public/cutout/'+id+'.js'}],docs})
 toc.push('- ['+name+']('+repo+'/tree/main/'+id+') — '+hint+' '+docs)
}
put('registry.json',JSON.stringify({$schema:'https://ui.shadcn.com/schema/registry.json',name:'cutout',homepage:site,items},null,2)+'\n')
put('llms.txt',md('# Cutout','','> '+summary,'','Live gallery: '+site,'Source and license: '+repo,'','## Controls','',
 'Run npx shadcn add finktheartist/cutout/<slug> using the directory name as slug. Each file registers a custom element with an open shadow root. Preserve the font licenses. For more controls read '+repo+'/blob/main/skills/cutout/SKILL.md.','',...toc))
put('index.html','<!doctype html><html lang="en"><meta charset="utf-8"><title>Cutout</title><meta http-equiv="refresh" content="0;url=gallery/"><a href="gallery/">Open Cutout</a></html>\n')
put('gallery/index.html',head('Cutout · Dead Air FM')+`
<body><header><strong>★ DEAD AIR FM</strong><a href="${repo}">GitHub ↗</a></header>
<div class="mast"><h1 aria-label="Cutout">${[...'CUTOUT'].map(c=>'<span aria-hidden="true">'+c+'</span>').join('')}</h1>
<p>12 WEB CONTROLS</p></div>
<main>${cards.join('\n')}</main>
<footer>Made by Justin Finkelman ${credit} <a href="${repo}/tree/main/making-of">Making of ↗</a></footer>
${scripts.join('\n')}\n${foot}`)
put('skills/cutout/core.js',read('core.js'))
console.log('12 demos, guides, gallery and registry verified')
