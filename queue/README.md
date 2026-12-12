# Cut in Line

Lift a track to reorder the queue. Drag or use Space, arrows and Enter. Escape cancels the move.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/queue/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn add finktheartist/cutout/queue
```

Or copy [queue.js](queue.js) (4950 KiB) into `public/cutout/`. Credit [SFX by elevenlabs.io](https://elevenlabs.io/). Keep the [license](../LICENSE) and both [font notices](../fonts/) with your distribution.

```html
<script src="/cutout/queue.js"></script>
<cutout-queue></cutout-queue>
<script>
  document.querySelector('cutout-queue').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `[0,1,2]`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

A claw pulls the row out. Pause in a gap to hear two beats before dropping it.

## Limits

Three sample tracks. The value lists their zero-based indices in playback order.
