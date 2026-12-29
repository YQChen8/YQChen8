# Research homepage

[English](https://yqchen8.github.io/YQChen8/?lang=en) · [中文](https://yqchen8.github.io/YQChen8/?lang=zh-CN) · [GitHub profile](../README.md)

The site pairs each publication with a figure, a short explanation, a paper link and its implementation. Select a label next to the 3D character to explore a synthetic illustration of the idea. Drag to rotate, or use the arrow keys and Home. The keyboard and touch controls also work with the research illustrations. Still images cover browsers without WebGL.

## Local development

Run these commands from the repository root with Node.js 22 and Python 3.

```bash
cd site
npm ci
npm run build
npm test
cd ..
python3 -m http.server --bind 127.0.0.1 --directory docs 8000
```

Open [localhost](http://127.0.0.1:8000/). Use `?lang=en` or `?lang=zh-CN` to select a language. To build a single HTML file with the media embedded, run `node build.mjs --portable ../portfolio.html` from this directory.

## Updating the site

- Edit paper records and the timeline in [papers.mjs](src/papers.mjs). Each stable identifier links a paper to its section and illustration. SSF-SLAM provides odometry for the SSF-PAN experiments.
- Edit the bilingual layout in [view.mjs](src/view.mjs) and the interactive scenes in [scene.js](src/scene.js) and [studies.js](src/studies.js).
- Keep the model, fonts, paper figures and tour in [docs/assets](../docs/assets/). The build reads those files directly. A local illustration stands in for the BiTrack figure when arXiv is unavailable.
- Commit the source and rebuilt [docs](../docs/) together. GitHub Pages serves `main` from `/docs`.

The interactive studies illustrate the methods. See the linked papers for experimental results. [Credits and licenses](../docs/assets/NOTICE.txt) identify the media, fonts and dependencies. The layout workflow uses [Personal Homepage Skill](https://github.com/shengjidaguai-china/personal-homepage-skill) by powerycy.
