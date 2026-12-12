# Cutout

Twelve everyday web controls with paper masks, moving type and a hip-hop soundtrack. Drag a bookmark to change a record sleeve. Shred a track, then crank it back together. Pull a cord and the station fox falls asleep.

<img src="docs/day.png" alt="The masked fox celebrates in light mode" width="49%"> <img src="docs/night.png" alt="The fox asleep on the desk in dark mode" width="49%">

## Run it

Use Node.js 20 or newer. The build has no npm dependencies. Serve the result over localhost with Python 3 or another static file server.

```sh
node build.mjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Open [the player](http://localhost:8000/) in a current browser. To open a specific control, append its number to the URL, like [#06](http://localhost:8000/#06). On a phone, use an HTTPS origin for microphone and clipboard access.

| Side A | Gesture | Side B | Gesture |
| --- | --- | --- | --- |
| 01 Cast Call | Slide through the cast to assign a host | 07 Carbon Copy | Pull a duplicate ticket to copy a sample link |
| 02 No Peeking | Slide the star to reveal a demo password | 08 Hot Mic | Hold to record, slide left to cancel |
| 03 Save for Later | Pull the bookmark down | 09 Cut in Line | Drag a track and pause to audition the edit |
| 04 Night Circuit | Play and scratch the vinyl | 10 Close Up | Swipe or tap a portrait, then save the crop |
| 05 Sound Check | Slide the switch to ring the bell | 11 Star Power | Drag across the stars to rate the mix |
| 06 Paper Jam | Shred the ticket and reverse the crank | 12 Night Shift | Pull or tap the light cord |

The demo keeps state in memory. Photos and voice recordings stay in the browser. Voice recording requires microphone permission and stops after one minute. Copy writes an example.org URL. The password field is for demonstration only. Use the SFX switch to mute interaction cues. The record player has separate transport controls.

## Use a control

The first six controls are custom elements. Copy the built `dist/elements.js` into your page alongside the license notices. The standalone script includes its portraits, audio cues and Anton font.

```html
<cutout-save></cutout-save>
<script src="elements.js"></script>
<script>
  document.querySelector('cutout-save').addEventListener('change', event => {
    console.log('Saved', event.detail.value)
  })
</script>
```

The other tags are `cutout-assignee`, `cutout-password`, `cutout-scratch`, `cutout-mute` and `cutout-undo`. They use Shadow DOM by default. The player uses scoped light DOM where supported to make frame capture easier.

Side B uses six scene functions and a shared SVG stage. Start with `src/index.html` for routing, `src/actions.js` for copy, mic and queue, and `src/studio.js` for crop, rating and theme. Each scene returns a cleanup function. Motion lives in `src/common.js` and `src/motion.js`. The scene helpers expect one player per document.

## Make changes

Edit the files in `src/`, then run `node build.mjs` again. The output folder is disposable. Run `node tools/check.mjs` after building for a quick check of scripts, embedded resources and player assets.

The Web Audio deck uses `src/platter.js` and `src/sound.js`. The checked-in cue kit and beat are generated locally from oscillators and seeded noise. To remake them, run `python3 tools/synthesize.py` with NumPy, SciPy and SoundFile installed, then rebuild. No samples or API keys are required.

## Credits and license

Made by Justin Finkelman. The character artwork was created with AI assistance for this project. The code, project illustrations and original audio are distributed under the [MIT license](LICENSE). The bundled [Anton](fonts/anton-OFL.txt) and [Archivo Black](fonts/archivoblack-OFL.txt) fonts retain their SIL Open Font License notices.
