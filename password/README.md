# No Peeking

Pull the star across the eyes to reveal the demo password. Click Show or press Space. Drag the star back to hide the text.

## Run it

From the repository root, run `python3 -m http.server 8000` and open [the demo](http://localhost:8000/password/). Add `?embed=1` to hide the page controls.

## Use it

```sh
npx shadcn add finktheartist/cutout/password
```

Or copy [password.js](password.js) (875 KiB) into `public/cutout/`. Keep the [license](../LICENSE) and both [font notices](../fonts/) with your distribution.

```html
<script src="/cutout/password.js"></script>
<cutout-password></cutout-password>
<script>
  document.querySelector('cutout-password').addEventListener('change', event => {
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

One wipe exchanges two prints as the password becomes readable.

## Limits

Read-only demonstration. Never use the example as a credential.
