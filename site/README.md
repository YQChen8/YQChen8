# Research homepage

[English](https://yqchen8.github.io/YQChen8/?lang=en) · [中文](https://yqchen8.github.io/YQChen8/?lang=zh-CN) · [GitHub profile](../README.md)

A wheeled humanoid steers around a cone, ducks under a low bar and waves to the researcher. The researcher follows its path, nods and raises a scanner. The 22-second round trip plays automatically on the homepage. Pause it with the motion control. Reduced motion fixes the camera and disables decorative transitions. The robot keeps moving on the landing page, with a pause control. On slow connections a rendered sequence plays while the 3D model loads.

Select the robot or **Step through** to [explore the outward journey](https://yqchen8.github.io/YQChen8/?lang=en#embodied). Scrub the 11-second timeline or select Follow for a closer view. Drag to orbit, use the arrow keys to rotate, and press Home to reset the camera. Press Escape to return. The course and sensor traces illustrate whole-body obstacle avoidance.

Choose a paper label to explore its idea in 3D. Each publication links to its paper, figure and code. The [31-second SFB video](https://yqchen8.github.io/YQChen8/?lang=en#benchmark) appears directly below MeshBind, together with benchmark statistics and the flow comparison.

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
- [figure.js](src/figure.js) samples the Patrol and Navigation clips of one GLB. [sensing.js](src/sensing.js) draws the route from the wheelbase animation and adds illustrative range measurements.
- [controls.js](src/controls.js) runs the same timeline for WebGL and the [eight WebP sheets](../docs/assets/tour/) with 198 frames at nine frames per second. Regenerate those images after changing the animation.
- Keep the model, fonts, paper figures and tour in [docs/assets](../docs/assets/). The build reads those files directly. A local illustration stands in for the BiTrack figure when arXiv is unavailable.
- Commit the source and rebuilt [docs](../docs/) together. GitHub Pages serves `main` from `/docs`.

The interactive studies illustrate the methods. See the linked papers for experimental results. [Credits and licenses](../docs/assets/NOTICE.txt) identify the media, fonts and dependencies. The layout workflow uses [Personal Homepage Skill](https://github.com/shengjidaguai-china/personal-homepage-skill) by powerycy.
