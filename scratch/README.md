# Night Circuit

Play the beat and scratch the vinyl in either direction. Use Play, scrub the vinyl or press the arrow keys on the record to change the mix.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/scratch/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn add finktheartist/cutout/scratch
```

Or copy [scratch.js](scratch.js) (914 KiB) into `public/cutout/`. Credit [SFX by elevenlabs.io](https://elevenlabs.io/). Keep the [license](../LICENSE) and both [font notices](../fonts/) with your distribution.

```html
<script src="/cutout/scratch.js"></script>
<cutout-scratch></cutout-scratch>
<script>
  document.querySelector('cutout-scratch').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `3`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

The hand becomes a glove. Playback follows the direction and speed of the drag.

## Limits

AudioWorklet needs HTTPS or localhost. The value is a mix number from 1 to 5.
