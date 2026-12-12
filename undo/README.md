# Paper Jam

Shred Take 07 and wind the five pieces back together. Press Shred. Turn the crank counterclockwise, press Left on the crank or tap Undo.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/undo/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn add finktheartist/cutout/undo
```

Or copy [undo.js](undo.js) (1064 KiB) into `public/cutout/`. Credit [SFX by elevenlabs.io](https://elevenlabs.io/). Keep the [license](../LICENSE) and both [font notices](../fonts/) with your distribution.

```html
<script src="/cutout/undo.js"></script>
<cutout-undo></cutout-undo>
<script>
  document.querySelector('cutout-undo').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `false`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

The rollers feed the paper through five slits. Turn the crank to line the strips up again.

## Limits

True means shredded. The ticket is a sample track and no files are deleted.
