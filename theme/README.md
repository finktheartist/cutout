# Night Shift

Pull the light cord to put the station fox to sleep. Tap the handle or press Space. Drag up to wake the fox.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/theme/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn add finktheartist/cutout/theme
```

Or copy [theme.js](theme.js) (631 KiB) into `public/cutout/`. Credit [SFX by elevenlabs.io](https://elevenlabs.io/). Keep the [license](../LICENSE) and both [font notices](../fonts/) with your distribution.

```html
<script src="/cutout/theme.js"></script>
<cutout-theme></cutout-theme>
<script>
  document.querySelector('cutout-theme').addEventListener('change', event => {
    document.body.classList.toggle('night', event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `false`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

The shade closes in nine strips. The fox lands on the desk, breathes and snores.

## Limits

True means night. Set the surrounding theme in your change listener.
