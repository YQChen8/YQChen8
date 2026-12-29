# Research homepage

[English](https://yqchen8.github.io/YQChen8/?lang=en) · [中文](https://yqchen8.github.io/YQChen8/?lang=zh-CN) · [GitHub profile](../README.md)

The site pairs each publication with a figure, a short explanation, a paper link and its implementation. Select a label next to the 3D character to explore a synthetic illustration of the idea. Drag to rotate, or use the arrow keys and Home. Tap the figure or press Enter for a wink. With reduced motion enabled the figure stays still until rotated. The keyboard and touch controls also work with the research illustrations. Still images cover browsers without WebGL.

In the [embodied AI demo](https://yqchen8.github.io/YQChen8/?lang=en#embodied), compare opening a cabinet door and pulling a drawer. The slider moves the same gripper along an arc or a line. The orange mark shows the handle’s projection on the table. This is an independent kinematic illustration. The papers section only lists works with a public record.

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
- The model in [researcher.glb](../docs/assets/researcher.glb) includes separate left and right lids with three shape keys per side. [blink.mjs](src/blink.mjs) interpolates the lid positions for a blink and a wink.
- [mechanism.mjs](src/mechanism.mjs) defines the hinge, slide and two-link inverse kinematics. [workbench.js](src/workbench.js) draws the tabletop scene on demand. [controls.js](src/controls.js) ties the slider to the renderer or to six matching stills per motion in [arm](../docs/assets/arm/). One scene unit represents 10 cm. Update the stills if you change the geometry.
- Keep the model, fonts, paper figures and tour in [docs/assets](../docs/assets/). The build reads those files directly. A local illustration stands in for the BiTrack figure when arXiv is unavailable.
- Commit the source and rebuilt [docs](../docs/) together. GitHub Pages serves `main` from `/docs`.

The interactive studies illustrate the methods. See the linked papers for experimental results. [Credits and licenses](../docs/assets/NOTICE.txt) identify the media, fonts and dependencies. The layout workflow uses [Personal Homepage Skill](https://github.com/shengjidaguai-china/personal-homepage-skill) by powerycy.
