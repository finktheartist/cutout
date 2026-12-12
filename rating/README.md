# Star Power

Slide across the row to rate the mix. Tap a star or use arrows, Home and End.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/rating/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn add finktheartist/cutout/rating
```

Or copy [rating.js](rating.js) (106 KiB) into `public/cutout/`. Credit [SFX by elevenlabs.io](https://elevenlabs.io/). Keep the [license](../LICENSE) and both [font notices](../fonts/) with your distribution.

```html
<script src="/cutout/rating.js"></script>
<cutout-rating></cutout-rating>
<script>
  document.querySelector('cutout-rating').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `4`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

The stars flip to gold and the score follows the pointer.

## Limits

Whole scores from 1 to 5.
