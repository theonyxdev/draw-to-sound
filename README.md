# Draw to Sound

Draw on the canvas and the image is turned into sound (additive synthesis: each row
is a frequency, brightness is its loudness over time). The spectrogram then reveals the
drawing back out of the audio, in sync with playback.

The Onyx Dev.

## Development

```
npm install
npm run dev
```

## Build

```
npm run build
```

Output goes to `dist/`.

## Deploy

CI/CD via GitHub Actions (`.github/workflows/deploy.yml`): every push to `main` builds
the app and deploys it to GitHub Pages automatically.

One-time setup: **Settings → Pages → Source: GitHub Actions**.

Live: https://theonyxdev.github.io/draw-to-sound/
