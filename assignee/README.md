# Cast Call

Slide down the list to choose a host. Press the name, browse with the arrow keys and press Enter. Escape closes the list.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/assignee/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn add finktheartist/cutout/assignee
```

Or copy [assignee.js](assignee.js) (885 KiB) into `public/cutout/`. Keep the [license](../LICENSE) and both [font notices](../fonts/) with your distribution.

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

The card lifts, each candidate puts on a mask, then the selected portrait flies into the byline.

## Limits

Three fixed sample people.
