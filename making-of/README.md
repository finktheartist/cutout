# Drawing Dead Air FM

The station started with a DJ, a sampler and a few portraits. The useful constraint was that the listener should be able to tell what changed with the volume off.

![Twelve controls in motion](../gallery/title.jpg)

## Cut two prints

The first pass placed a mask over a face. It slipped as soon as the head turned. The second pass redrew each expression and its mask together, keeping the same hair and camera angle. Compare the [cast](../assets/voices.webp) and the [masked cast](../assets/masks.webp). In [Close Up](../src/studio.js), the portrait at either edge has to be the person who arrives in the middle.

The art was generated with AI assistance. [Production prompts](prompts.md) cover the ten final sheets, including edits based on earlier station drawings. The [asset folder](../assets/) holds the processed WebP sheets. It excludes unused rounds, outside references and generation logs.

## Give the paper a path

The red strip in [the first six controls](../src/elements.js) follows one fold at a time. Splitting the strip across two layers lets it pass behind a head and return in front. Paper Jam takes that idea literally. Five clips of the same ticket move past the rollers at different rates. The crank reads the same motion backwards.

## Put the sound on the gesture

[The cue generator](../tools/synthesize.py) builds a beat and short sounds from oscillators and seeded noise. The record deck synthesizes its own layers and [reads the buffers](../src/platter.js) in either direction. The [remix](../tools/remix.py) layers the recordings from [ElevenLabs](https://elevenlabs.io/) over the synths. In the queue the claw lifts, clicks into a slot and drops with a kick. The rating uses one pitched hit per star. The live controls make no audio service requests. The microphone records a local preview only.

## Pack one file

[The build](../tools/build.mjs) selects the code, pictures, fonts and sounds each control needs. It writes a classic script with the license notices inside. The gallery loads those exact files. [The test](../tools/test.mjs) checks a value change on each host, then opens each demo separately at 320 pixels wide.
