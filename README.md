# Cutout

Twelve web controls from Dead Air FM, a pirate radio station. Scratch a record to change the mix. Pull a cord to put the fox to sleep. Undo sends a ticket backwards through a paper shredder.

Each control is one plain JavaScript file. Its artwork, fonts, audio and license notices travel with it. Load the script and use its custom element in HTML.

![Cutout, all twelve controls](gallery/title.jpg)

## The twelve

| Control | Element | Gesture |
| --- | --- | --- |
| [01 Cast Call](assignee/) | `<cutout-assignee>` | Click a name or drag to choose a host. |
| [02 No Peeking](password/) | `<cutout-password>` | Type a sample password and slide the star to reveal it. |
| [03 Save for Later](save/) | `<cutout-save>` | Pull the bookmark to save the record sleeve. |
| [04 Night Circuit](scratch/) | `<cutout-scratch>` | Play the beat and scratch the vinyl in either direction. |
| [05 Sound Check](mute/) | `<cutout-mute>` | Slide the switch to ring the bell. |
| [06 Paper Jam](undo/) | `<cutout-undo>` | Shred Take 07 and wind the five pieces back together. |
| [07 Carbon Copy](copy/) | `<cutout-copy>` | Pull a duplicate ticket to copy the link. |
| [08 Hot Mic](voice/) | `<cutout-voice>` | Hold the microphone to record a voice message. |
| [09 Cut in Line](queue/) | `<cutout-queue>` | Lift a track to reorder the queue. |
| [10 Close Up](avatar/) | `<cutout-avatar>` | Swipe through the cast or crop your own photo. |
| [11 Star Power](rating/) | `<cutout-rating>` | Slide across the row to rate the mix. |
| [12 Night Shift](theme/) | `<cutout-theme>` | Pull the light cord to put the station fox to sleep. |

## The look

Heavy black ink, off-white paper, red folds and gold stars. Each masked expression is a separate drawing. The [making of](making-of/) shows how the prints line up, how the strips weave around the cast and where the scratch sounds come from.

## Try them

Open the [live gallery](https://cutout-ui.vercel.app/). To run it locally, use the repository root and visit [localhost:8000](http://localhost:8000/).

```sh
python3 -m http.server 8000
```

Every demo also works on its own. Try [Paper Jam](http://localhost:8000/undo/) or [just the control](http://localhost:8000/undo/?embed=1).

## Use one

```sh
npx shadcn add finktheartist/cutout/undo
```

Replace `undo` with any directory name in the table. Or copy [undo.js](undo/undo.js) to `public/cutout/`. Your page needs the script and the element. Include the sound credit shown below.

```html
<script src="/cutout/undo.js"></script>
<cutout-undo></cutout-undo>
<a href="https://elevenlabs.io/">SFX by elevenlabs.io</a>
<script>
  document.querySelector('cutout-undo').addEventListener('change', event => {
    console.log(event.detail.value ? 'Shredded' : 'Restored')
  })
</script>
```

Read the current state from `.value`. Each control uses Shadow DOM. Scripts share `window.Cutout` for font registration and events. The [registry](registry.json) and [text guide](llms.txt) list the files and APIs.

## Make your own

Start with the [Cutout skill](skills/cutout/SKILL.md) and its [working button](skills/cutout/starter.html). The starter shows the focus target, state, animation and change event together.

## Working on this repo

Edit the source in `src/`, the shared helper in `core.js` and the control descriptions in `tools/spec.mjs`. Run these commands with a recent Node.js version.

```sh
node tools/build.mjs
node tools/docs.mjs
node tools/build.mjs --check
node tools/docs.mjs --check
```

With the local server running, install the browser driver for tests and run the suite. Set `CHROME` to your Chromium executable if it lives outside `/usr/bin/chromium`.

```sh
npm install --no-save --package-lock=false playwright-core
node tools/test.mjs http://localhost:8000/gallery/
```

To build the original two-sided player, run `node build.mjs`, then `node tools/check.mjs`. Open [the player](http://localhost:8000/dist/) on the same server. The standalone scripts and the player use the same source drawings. Ordinary builds verify and reuse the mixes embedded in the components. To remix from the source recordings, install NumPy, SciPy and SoundFile for Python 3 and run `node tools/build.mjs --remix`, then rebuild the docs and player. The remix fetches five public recordings into a local cache on first use. Set `CUTOUT_SOURCES` for an existing cache and `PYTHON` for a virtual environment. The original synthesized beat and alternate effects in `sounds/` can be rebuilt with `python3 tools/synthesize.py`.

## Limits

- These are interactive examples. The people, tracks and link are fixtures. The editable password demo starts empty. Supply your own persistence and form integration. Type a made-up password only. The visibility toggle emits a boolean.
- Microphone access, clipboard writes and the audio worklet work best on HTTPS or localhost. The voice control asks permission and stops at one minute. Recordings and photos stay on the device.
- Each script embeds its own assets. The largest is roughly 4.9 MiB. Load only the controls you need. A strict content security policy must allow the embedded media and the deck's blob worklet.
- The automated suite uses Chromium with simulated touch and microphone input. Physical phones, other engines and screen readers need separate testing.

## License

Made by Justin Finkelman with AI-assisted illustrations. The code, original artwork and original synthesis are [MIT licensed](LICENSE). [Anton](fonts/anton-OFL.txt) and [Archivo Black](fonts/archivoblack-OFL.txt) retain their SIL Open Font Licenses.

[SFX by elevenlabs.io](https://elevenlabs.io/). The interactive controls combine original synthesis with edited [DJ Scratch](https://elevenlabs.io/sound-effects/dj-scratch) and [Paper Clip](https://elevenlabs.io/sound-effects/paper-clip) recordings. The ElevenLabs material is excluded from the MIT grant. Keep the credit with your UI or film and use these sounds only as part of a finished work. See the [ElevenLabs terms, Exhibit 4](https://elevenlabs.io/creative-terms).
