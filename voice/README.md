# Hot Mic

Hold the microphone to record a voice message. Hold the mic or Space to record. Release to preview. Slide left or press Escape to cancel.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/voice/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn add finktheartist/cutout/voice
```

Or copy [voice.js](voice.js) (1982 KiB) into `public/cutout/`. Credit [SFX by elevenlabs.io](https://elevenlabs.io/). Keep the [license](../LICENSE) and both [font notices](../fonts/) with your distribution.

```html
<script src="/cutout/voice.js"></script>
<cutout-voice></cutout-voice>
<script>
  document.querySelector('cutout-voice').addEventListener('change', event => {
    console.log(event.detail.value)
  })
</script>
```

| Attribute or property | Meaning |
| --- | --- |
| `hidden` | Standard HTML visibility attribute |
| `.value` | Current selection, initially `null`. Read it after the element connects. |

The host emits a bubbling `change` event. It has no custom configuration attributes or automatic form submission.

## What happens

The speech balloon grows out of the singer’s mouth. Its bars follow the input level.

## Limits

Needs microphone permission on HTTPS or localhost. The value is a local audio Blob or null. Recordings stop after 60 seconds.
