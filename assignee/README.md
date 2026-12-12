# Cast Call

Click a name or drag to choose a host. Click the header to open the list. Click a row or its portrait, or drag from the header and release. Arrow keys preview candidates, Enter selects and Escape closes.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/assignee/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn add finktheartist/cutout/assignee
```

Or copy [assignee.js](assignee.js) (885 KiB) into `public/cutout/`. Credit [SFX by elevenlabs.io](https://elevenlabs.io/). Keep the [license](../LICENSE) and both [font notices](../fonts/) with your distribution.

```html
<script src="/cutout/assignee.js"></script>
<cutout-assignee></cutout-assignee>
<script>
  document.querySelector('cutout-assignee').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `"Kit Mori"`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

The card lifts, each candidate puts on a mask, then the matching portrait slides into place within the header.

## Limits

Three fixed sample people.
