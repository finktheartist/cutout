# Save for Later

Pull the bookmark to save the record sleeve. Click the ribbon or press Space to toggle it.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/save/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn add finktheartist/cutout/save
```

Or copy [save.js](save.js) (868 KiB) into `public/cutout/`. Credit [SFX by elevenlabs.io](https://elevenlabs.io/). Keep the [license](../LICENSE) and both [font notices](../fonts/) with your distribution.

```html
<script src="/cutout/save.js"></script>
<cutout-save></cutout-save>
<script>
  document.querySelector('cutout-save').addEventListener('change', event => {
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

The sleeve flips to its masked cover and the vinyl slides out. A check marks the saved state.

## Limits

The host app handles saving.
