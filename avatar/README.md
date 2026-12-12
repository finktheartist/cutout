# Close Up

Swipe through the cast or crop your own photo. Tap either side or use Left and Right. Press Set to save the crop.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/avatar/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn add finktheartist/cutout/avatar
```

Or copy [avatar.js](avatar.js) (2206 KiB) into `public/cutout/`. Credit [SFX by elevenlabs.io](https://elevenlabs.io/). Keep the [license](../LICENSE) and both [font notices](../fonts/) with your distribution.

```html
<script src="/cutout/avatar.js"></script>
<cutout-avatar></cutout-avatar>
<script>
  document.querySelector('cutout-avatar').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `2`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

Each preview slides into the center and puts on its mask. Set prints the circular crop.

## Limits

Zero-based carousel index, or null for a local photo. Exports a 512 × 512 PNG.
