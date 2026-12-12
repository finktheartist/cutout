---
name: cutout
description: Add a Cutout custom element to a page or design a new paper-cut control in the Dead Air FM set.
---

# Cutout

## Use a control

Check the registry for a control that already does the job. Copy its single script into the app or run `npx shadcn add finktheartist/cutout/save`, substituting the registry slug for save. Load the file once as a classic script. Put the matching element in a responsive container. Listen for `change` on the host and read `event.detail.value`. Wrap browser-only code in a client boundary if your framework renders on the server.

## Sound

[SFX by elevenlabs.io](https://elevenlabs.io/). Credit the source in the UI and in exported videos. Pair a short physical sound with a musical hit, mark the exact moment the action commits and use a related reverse sound when it is undone. Give repeated moves one voice group so they interrupt cleanly. Keep recording starts silent. Test sound off as well as on. See the [sound and license notes](../../README.md#license).

## Draw a new one

Open [starter.html](starter.html) and [core.js](core.js). The starter contains one real button, one accessible name and two visual states. The shared helper registers fonts once and publishes a value. Keep the host's focus target still when the artwork moves.

1. Choose the everyday verb. Show how to reverse it. Paper Jam feeds paper between rollers, then turns those same rollers backwards.
2. Draw the stationary layers in ink (#100f12) on paper (#faf6eb). Use signal red (#f00624) for a handle or the path it travels. Reserve gold (#ffe030) for an active state. Give the selected row one continuous outline.
3. Match the character's eye line in both prints. Draw a second expression with a mask fitted to the cheekbones. Give every mask a different silhouette. Compare at 50% opacity before aligning the two layers.
4. Tie motion to the interaction. A moving strip passes behind a shoulder and reappears in front along the same path. Anchor a speech bubble just in front of the mouth. Let the gesture end with the control in its useful state.
5. Use a real button or input, Space and Enter, visible focus, touch cancellation and a reduced-motion path. Make the small label readable without sound. Keep the user in control of microphone access and playback.
6. Run `node look.mjs http://localhost:8000/skills/cutout/starter.html` with playwright-core and Chromium installed. Examine the resting frame, midpoint and landing at phone width. Reverse the action quickly and check for disappearing edges and stranded focus.

When contributing to the set, edit the source and add a row to tools/spec.mjs. Regenerate scripts and docs and extend tools/test.mjs for the new interaction.
