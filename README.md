<p>
<a href="https://yqchen8.github.io/YQChen8/?lang=en"><picture>
  <source media="(prefers-reduced-motion: reduce) and (max-width: 600px) and (prefers-color-scheme: dark)" srcset="./assets/street-mobile.webp">
  <source media="(prefers-reduced-motion: reduce) and (max-width: 600px)" srcset="./assets/street-light-mobile.webp">
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="./assets/street.webp">
  <source media="(prefers-reduced-motion: reduce)" srcset="./assets/street-light.webp">
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="./assets/patrol-mobile.webp">
  <source media="(max-width: 600px)" srcset="./assets/patrol-light-mobile.webp">
  <source media="(prefers-color-scheme: dark)" srcset="./assets/patrol.webp">
  <img src="./assets/patrol-light.webp" width="100%" alt="Yinqi Chen and a wheeled humanoid navigate a miniature obstacle course beside a LiDAR street scene. Open the interactive profile.">
</picture></a>
</p>

[**3D homepage ↗**](https://yqchen8.github.io/YQChen8/?lang=en) &nbsp; · &nbsp; [中文版](./README.zh-CN.md)

I’m **Yinqi Chen**, a PhD student in [Computer Science at SUSTech](https://cse.sustech.edu.cn/en/). I study **3D scene flow** and **world models** for autonomous driving. I use LiDAR to track motion, from a turning car to a pedestrian’s swinging arm. My [**embodied AI**](https://yqchen8.github.io/YQChen8/?lang=en#embodied) work focuses on sensor fusion and LiDAR navigation for wheeled humanoids.

## Selected papers and preprints

<p>
  <a href="https://yqchen8.github.io/YQChen8/?lang=en#semanticflow"><picture>
    <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="./assets/semanticflow.png">
    <source media="(prefers-reduced-motion: reduce)" srcset="./assets/semanticflow-light.png">
    <source media="(prefers-color-scheme: dark)" srcset="./assets/semanticflow.webp">
    <img align="left" width="14%" src="./assets/semanticflow-light.webp" alt="SemanticFlow">
  </picture></a>
  <strong>SemanticFlow</strong> &ensp; <sub>IROS&nbsp;2026 &nbsp;·&nbsp; First author</sub><br>
  <a href="https://doi.org/10.1109/IROS61738.2026.11776641">Paper</a> &nbsp;·&nbsp; <a href="https://arxiv.org/pdf/2503.14837">PDF</a> &nbsp;·&nbsp; <a href="https://github.com/YQChen8/SemanticFlow">Code</a> &nbsp;·&nbsp; <a href="https://github.com/YQChen8/SemanticFlow/releases/tag/av2-v2-e17">AV2 weights</a><br>
  We learn point motion and instance masks from unlabeled LiDAR scans.<br clear="left">
</p>

<p>
  <a href="https://yqchen8.github.io/YQChen8/?lang=en#meshbind"><picture>
    <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="./assets/meshbind.png">
    <source media="(prefers-reduced-motion: reduce)" srcset="./assets/meshbind-light.png">
    <source media="(prefers-color-scheme: dark)" srcset="./assets/meshbind.webp">
    <img align="left" width="14%" src="./assets/meshbind-light.webp" alt="MeshBind">
  </picture></a>
  <strong>MeshBind</strong> &ensp; <sub>arXiv&nbsp;2026 &nbsp;·&nbsp; First author</sub><br>
  <a href="https://arxiv.org/abs/2610.12895">Preprint</a> &nbsp;·&nbsp; <a href="https://arxiv.org/pdf/2610.12895">PDF</a> &nbsp;·&nbsp; <a href="https://github.com/YQChen8/MeshBind">Code</a> &nbsp;·&nbsp; <a href="https://github.com/YQChen8/SF-Studio">SF-Studio editor</a> &nbsp;·&nbsp; <a href="https://github.com/YQChen8/MeshBind/blob/main/LICENSE">License</a><br>
  We use body meshes to label the motion of a pedestrian’s arms and legs.<br clear="left">
</p>

<p>
  <a href="https://yqchen8.github.io/YQChen8/?lang=en#benchmark"><img align="left" width="14%" src="./docs/assets/benchmark-preview.jpg" alt="SUScape-Flow Benchmark"></a>
  <a href="https://yqchen8.github.io/YQChen8/?lang=en#benchmark"><strong>SUScape-Flow Benchmark</strong></a> &ensp; <sub>MeshBind &nbsp;·&nbsp; 31-second demo</sub><br>
  Explore the leaderboard, training curves and pedestrian meshes in LiDAR scans.<br clear="left">
</p>

<p>
  <a href="https://yqchen8.github.io/YQChen8/?lang=en#ssf-pan"><picture><source media="(prefers-color-scheme: dark)" srcset="./assets/ssf-pan.png"><img align="left" width="14%" src="./assets/ssf-pan-light.png" alt="SSF-PAN"></picture></a>
  <strong>SSF-PAN</strong> &ensp; <sub>IEEE&nbsp;RA-L&nbsp;2025 &nbsp;·&nbsp; First author</sub><br>
  <a href="https://doi.org/10.1109/LRA.2025.3619749">Paper</a> &nbsp;·&nbsp; <a href="https://arxiv.org/pdf/2501.16754">PDF</a> &nbsp;·&nbsp; <a href="https://github.com/YQChen8/SSF-PAN">Main code</a> &nbsp;·&nbsp; <a href="https://github.com/YQChen8/SSF-SLAM">SSF-SLAM odometry</a><br>
  Static points help localize the car. Moving objects guide path planning.<br clear="left">
</p>

<p>
  <a href="https://yqchen8.github.io/YQChen8/?lang=en#bitrack"><picture><source media="(prefers-color-scheme: dark)" srcset="./assets/bitrack.png"><img align="left" width="14%" src="./assets/bitrack-light.png" alt="BiTrack"></picture></a>
  <strong>BiTrack</strong> &ensp; <sub>ICRA&nbsp;2025 &nbsp;·&nbsp; Co-first author</sub><br>
  <a href="https://doi.org/10.1109/ICRA55743.2025.11128796">Paper</a> &nbsp;·&nbsp; <a href="https://arxiv.org/pdf/2406.18414">PDF</a> &nbsp;·&nbsp; <a href="https://github.com/Kemo-Huang/BiTrack">Team code</a><br>
  We track objects in both directions to bridge gaps caused by occlusion.<br clear="left">
</p>

## Industry experience

<p>
  <a href="https://yqchen8.github.io/YQChen8/?lang=en#embodied"><picture><source media="(prefers-reduced-motion: reduce)" srcset="./docs/assets/tour/clearance.webp"><img align="left" width="17%" src="./assets/navigation.webp" alt="A wheeled humanoid navigating around obstacles beside a miniature researcher"></picture></a>
  <a href="https://yqchen8.github.io/YQChen8/?lang=en#embodied"><strong>How does a wheeled humanoid get under a low bar?</strong></a><br>
  At <strong>an embodied AI company</strong>, I work on sensor fusion and LiDAR navigation. I check how much room the robot’s head and elbows need as it turns or folds its arms.<br>
  <sub>The 22-second animation loops on the homepage.</sub><br clear="left">
</p>

**Huawei · Cloud Core Network**　As a software engineering intern in Dongguan from July to October 2019, I implemented and debugged core telecom features in Java.

[Industry experience, education and projects ↗](https://yqchen8.github.io/YQChen8/?lang=en#about)

<!-- Layout reference: [Personal Homepage Skill](https://github.com/shengjidaguai-china/personal-homepage-skill) by powerycy. Original LiDAR illustrations. -->
