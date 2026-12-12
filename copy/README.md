# Carbon Copy

Pull a duplicate ticket to copy the link. Tap, drag down or press Enter.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/copy/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn add finktheartist/cutout/copy
```

Or copy [copy.js](copy.js) (2184 KiB) into `public/cutout/`. Credit [SFX by elevenlabs.io](https://elevenlabs.io/). Keep the [license](../LICENSE) and both [font notices](../fonts/) with your distribution.

```html
<script src="/cutout/copy.js"></script>
<cutout-copy></cutout-copy>
<script>
  document.querySelector('cutout-copy').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `""`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

A second ink print peels away. A receipt confirms the clipboard write.

## Limits

Copies an example.org link. A selectable fallback appears when access is denied.
