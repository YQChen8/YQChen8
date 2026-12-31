# Research homepage

[English](https://yqchen8.github.io/YQChen8/?lang=en) · [中文](https://yqchen8.github.io/YQChen8/?lang=zh-CN) · [GitHub profile](../README.md)

A wheeled humanoid steers around a cone, ducks under a low bar and waves to the researcher. The researcher follows its path, nods and raises a scanner. The 22-second round trip plays automatically on the homepage. Reduced motion fixes the camera and disables decorative transitions. The robot keeps moving on the landing page, with a pause control. On slow connections a rendered sequence plays while the 3D model loads.

[Open the demonstration](https://yqchen8.github.io/YQChen8/?lang=en#embodied) to land on the same animation. Drag or use the arrow keys to rotate, press Home to reset the camera, and tap the scene or press Enter to greet the researcher. The course and sensor traces illustrate whole-body obstacle avoidance.

The scan follows the dotted surface behind the model. Hover over a paper label or focus it with the keyboard to highlight its connection to the scene. The pause button stops the robot, scan and moving signals together. The [GitHub profile](../README.md) uses looping WebP illustrations with static alternatives for reduced motion.

Choose a paper label to explore its idea in 3D. Each publication links to its paper, figure and code. SemanticFlow also links to the [AV2 v2 inference weights](https://github.com/YQChen8/SemanticFlow/releases/tag/av2-v2-e17). MeshBind links to the [SF-Studio editor](https://github.com/YQChen8/SF-Studio). The [31-second SFB video](https://yqchen8.github.io/YQChen8/?lang=en#benchmark) appears directly below MeshBind, together with benchmark statistics and the flow comparison.

## Reading the papers

The [papers section](https://yqchen8.github.io/YQChen8/?lang=en#papers) has a publication filter and a floating index. Open a figure and use the arrow keys or swipe to browse the selected papers. Select a point on the figure to zoom in and drag to inspect its details. Escape closes the viewer.

The small animations beside the titles illustrate point displacement, a walking mesh, obstacle avoidance and track association. The SFB grid highlights nine of 2,000 dots to show the reported 0.45% share of non-rigid points. The drawings are schematic. The paper figures and the comparison in the video section retain their original sources.

Both pause buttons control the illustrations and the opening scene. The illustrations stop when off screen or behind an open figure. The system setting for reduced motion keeps them static.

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

- Edit papers and the bilingual `industry` and `experience` entries in [papers.mjs](src/papers.mjs). Use `#about` for the full list, `#industry` for roles and `#education` for education and projects. Each stable identifier links a paper to its section and illustration. SSF-SLAM provides odometry for the SSF-PAN experiments.
- Edit the bilingual layout in [view.mjs](src/view.mjs) and the interactive scenes in [scene.js](src/scene.js) and [studies.js](src/studies.js).
- The model in [researcher.glb](../docs/assets/researcher.glb) includes separate left and right lids with three shape keys per side. [blink.mjs](src/blink.mjs) interpolates the lid positions for a blink and a wink.
- [illustrations.mjs](src/illustrations.mjs) generates the inline diagrams. [reading.js](src/reading.js) tracks visible sections and drives the walking figures and routes. [gallery.js](src/gallery.js) handles keyboard and touch input for the figure viewer.
- [figure.js](src/figure.js) plays the Patrol clip from the combined GLB. [sensing.js](src/sensing.js) draws the route from the wheelbase animation and adds illustrative range measurements.
- [controls.js](src/controls.js) runs the same timeline for WebGL and the [eight WebP sheets](../docs/assets/tour/) with 198 frames at nine frames per second. Regenerate those images after changing the animation.
- Keep the model, fonts, paper figures and tour in [docs/assets](../docs/assets/). The build reads those files directly. SSF-PAN and BiTrack use the supplied full-resolution graphical abstracts. The white figure surface keeps transparent labels readable in either theme. Both the live site and the portable edition use local PNGs.
- Commit the source and rebuilt [docs](../docs/) together. GitHub Pages serves `main` from `/docs`.

The interactive studies illustrate the methods. See the linked papers for experimental results. [Credits and licenses](../docs/assets/NOTICE.txt) identify the media, fonts and dependencies. The layout workflow uses [Personal Homepage Skill](https://github.com/shengjidaguai-china/personal-homepage-skill) by powerycy.
