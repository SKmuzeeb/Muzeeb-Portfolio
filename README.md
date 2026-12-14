# Muzeeb Shaik, portfolio

React 19, Vite, React Router, Three.js and plain CSS.

```bash
npm install
npm run dev      # local site
npm run build    # production build in dist/
npm run lint
```

## Where things are

| Path | What it holds |
| --- | --- |
| `src/data/projects.js` | Every project and the parts it is split into. Each part gets its own page. Edit words here. |
| `src/components/figures.jsx` | The small interactive figure on each part's page. |
| `src/data/site.js` | Name, links, work history. Set `email` to show it on the contact page. |
| `src/data/logos.js` | Official tool marks. Rebuild with `node tools/build-logos.mjs`. |
| `src/stage/` | The live 3D hero, the object models and the drawn device screens. |
| `public/objects/` | Pre-rendered turntable frames, one folder per project (`s/` is the phone size). |
| `public/media/` | The showreel and product films. |
| `tools/` | Renderers for the turntables and the showreel. |

## Rendering again

Both renderers need Chrome and `puppeteer-core`; the reel also needs ffmpeg.

```bash
node tools/serve.mjs                                  # leave running
PORT=4181 node tools/render-objects.mjs hita hirenzo  # or no names for all
node tools/reel-music.mjs track.wav
node tools/render-reel.mjs public/media/showreel.mp4 track.wav
```
