# Research homepage

[English](https://yqchen8.github.io/YQChen8/?lang=en) · [中文](https://yqchen8.github.io/YQChen8/?lang=zh-CN) · [GitHub profile](../README.md)

Each publication links to its paper, figure and code. Select a label beside the researcher to explore the idea in 3D. Drag to orbit or use the arrow keys. Home resets the camera. Tap the researcher or press Enter to see the researcher wink and the robot wave.

Select the robot to start the [navigation animation](https://yqchen8.github.io/YQChen8/?lang=en#embodied) in the same scene. Watch it steer around a cone, lower its torso under a bar and turn to greet the researcher. Choose a movement, scrub the timeline, or select Follow to ride along. Press Escape to return to the papers. Reduced motion starts the tour on a still frame. The route, obstacle geometry and sensor traces are illustrative.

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
- [figure.js](src/figure.js) samples the Idle, Wave and Navigation clips of one GLB. [sensing.js](src/sensing.js) draws the route from the wheelbase animation and adds illustrative range measurements.
- [controls.js](src/controls.js) runs the same timeline for WebGL and the [four WebP sheets](../docs/assets/tour/) with 100 rendered poses. Regenerate those images after changing the animation.
- Keep the model, fonts, paper figures and tour in [docs/assets](../docs/assets/). The build reads those files directly. A local illustration stands in for the BiTrack figure when arXiv is unavailable.
- Commit the source and rebuilt [docs](../docs/) together. GitHub Pages serves `main` from `/docs`.

The interactive studies illustrate the methods. See the linked papers for experimental results. [Credits and licenses](../docs/assets/NOTICE.txt) identify the media, fonts and dependencies. The layout workflow uses [Personal Homepage Skill](https://github.com/shengjidaguai-china/personal-homepage-skill) by powerycy.
