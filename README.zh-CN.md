<p>
<a href="https://yqchen8.github.io/YQChen8/?lang=zh-CN"><picture>
  <source media="(prefers-reduced-motion: reduce) and (max-width: 600px) and (prefers-color-scheme: dark)" srcset="./assets/street-mobile.webp">
  <source media="(prefers-reduced-motion: reduce) and (max-width: 600px)" srcset="./assets/street-light-mobile.webp">
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="./assets/street.webp">
  <source media="(prefers-reduced-motion: reduce)" srcset="./assets/street-light.webp">
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="./assets/patrol-mobile.webp">
  <source media="(max-width: 600px)" srcset="./assets/patrol-light-mobile.webp">
  <source media="(prefers-color-scheme: dark)" srcset="./assets/patrol.webp">
  <img src="./assets/patrol-light.webp" width="100%" alt="陈胤淇与轮式人形机器人一起演示避障，街道点云中可见车辆轨迹。打开三维学术主页。">
</picture></a>
</p>

[**三维学术主页 ↗**](https://yqchen8.github.io/YQChen8/?lang=zh-CN) &nbsp; · &nbsp; [English](./README.md)

我是**陈胤淇**，[南方科技大学计算机科学与工程系](https://cse.sustech.edu.cn/)博士生。我研究自动驾驶中的**三维场景流**和**世界模型**，用激光雷达点云分析车辆转弯、行人摆臂等运动。在[**具身智能**](https://yqchen8.github.io/YQChen8/?lang=zh-CN#embodied)方向，我做轮式人形机器人的感知融合与激光雷达导航避障。

## 代表论文与预印本

<p>
  <a href="https://yqchen8.github.io/YQChen8/?lang=zh-CN#semanticflow"><picture>
    <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="./assets/semanticflow.png">
    <source media="(prefers-reduced-motion: reduce)" srcset="./assets/semanticflow-light.png">
    <source media="(prefers-color-scheme: dark)" srcset="./assets/semanticflow.webp">
    <img align="left" width="14%" src="./assets/semanticflow-light.webp" alt="SemanticFlow">
  </picture></a>
  <strong>SemanticFlow</strong> &ensp; <sub>IROS&nbsp;2026 &nbsp;·&nbsp; 第一作者</sub><br>
  <a href="https://doi.org/10.1109/IROS61738.2026.11776641">论文</a> &nbsp;·&nbsp; <a href="https://arxiv.org/pdf/2503.14837">PDF</a> &nbsp;·&nbsp; <a href="https://github.com/YQChen8/SemanticFlow">代码</a> &nbsp;·&nbsp; <a href="https://github.com/YQChen8/SemanticFlow/releases/tag/av2-v2-e17">AV2 推理权重</a><br>
  从无标注点云中联合学习逐点运动和实例分割。<br clear="left">
</p>

<p>
  <a href="https://yqchen8.github.io/YQChen8/?lang=zh-CN#meshbind"><picture>
    <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="./assets/meshbind.png">
    <source media="(prefers-reduced-motion: reduce)" srcset="./assets/meshbind-light.png">
    <source media="(prefers-color-scheme: dark)" srcset="./assets/meshbind.webp">
    <img align="left" width="14%" src="./assets/meshbind-light.webp" alt="MeshBind">
  </picture></a>
  <strong>MeshBind</strong> &ensp; <sub>arXiv&nbsp;2026 &nbsp;·&nbsp; 第一作者</sub><br>
  <a href="https://arxiv.org/abs/2610.12895">预印本</a> &nbsp;·&nbsp; <a href="https://arxiv.org/pdf/2610.12895">PDF</a> &nbsp;·&nbsp; <a href="https://github.com/YQChen8/MeshBind">代码</a> &nbsp;·&nbsp; <a href="https://github.com/YQChen8/SF-Studio/blob/main/README.zh-CN.md">SF-Studio 标注工具</a> &nbsp;·&nbsp; <a href="https://github.com/YQChen8/MeshBind/blob/main/LICENSE">许可条款</a><br>
  将激光雷达点绑定到人体网格，自动标注行人摆臂、迈步时的逐点运动。<br clear="left">
</p>

<p>
  <a href="https://yqchen8.github.io/YQChen8/?lang=zh-CN#benchmark"><img align="left" width="14%" src="./docs/assets/benchmark-preview.jpg" alt="SUScape-Flow Benchmark"></a>
  <a href="https://yqchen8.github.io/YQChen8/?lang=zh-CN#benchmark"><strong>SUScape-Flow Benchmark</strong></a> &ensp; <sub>MeshBind &nbsp;·&nbsp; 31 秒演示</sub><br>
  查看排行榜、训练曲线和激光雷达点云中的行人网格。<br clear="left">
</p>

<p>
  <a href="https://yqchen8.github.io/YQChen8/?lang=zh-CN#ssf-pan"><picture><source media="(prefers-color-scheme: dark)" srcset="./assets/ssf-pan.png"><img align="left" width="14%" src="./assets/ssf-pan-light.png" alt="SSF-PAN"></picture></a>
  <strong>SSF-PAN</strong> &ensp; <sub>IEEE&nbsp;RA-L&nbsp;2025 &nbsp;·&nbsp; 第一作者</sub><br>
  <a href="https://doi.org/10.1109/LRA.2025.3619749">论文</a> &nbsp;·&nbsp; <a href="https://arxiv.org/pdf/2501.16754">PDF</a> &nbsp;·&nbsp; <a href="https://github.com/YQChen8/SSF-PAN">主代码</a> &nbsp;·&nbsp; <a href="https://github.com/YQChen8/SSF-SLAM">SSF-SLAM 定位</a><br>
  用静态点估计自车位姿，用动态障碍物的运动信息规划避障路径。<br clear="left">
</p>

<p>
  <a href="https://yqchen8.github.io/YQChen8/?lang=zh-CN#bitrack"><picture><source media="(prefers-color-scheme: dark)" srcset="./assets/bitrack.png"><img align="left" width="14%" src="./assets/bitrack-light.png" alt="BiTrack"></picture></a>
  <strong>BiTrack</strong> &ensp; <sub>ICRA&nbsp;2025 &nbsp;·&nbsp; 共同第一作者</sub><br>
  <a href="https://doi.org/10.1109/ICRA55743.2025.11128796">论文</a> &nbsp;·&nbsp; <a href="https://arxiv.org/pdf/2406.18414">PDF</a> &nbsp;·&nbsp; <a href="https://github.com/Kemo-Huang/BiTrack">合作代码</a><br>
  结合相机与激光雷达，前后双向跟踪，补全因遮挡而中断的轨迹。<br clear="left">
</p>

## 产业经历

<p>
  <a href="https://yqchen8.github.io/YQChen8/?lang=zh-CN#embodied"><picture><source media="(prefers-reduced-motion: reduce)" srcset="./docs/assets/tour/clearance.webp"><img align="left" width="17%" src="./assets/navigation.webp" alt="研究员和轮式人形机器人在同一座微缩场景中演示避障"></picture></a>
  <a href="https://yqchen8.github.io/YQChen8/?lang=zh-CN#embodied"><strong>轮子能过去，头和手呢？</strong></a><br>
  <strong>某具身智能公司</strong> · 感知融合与激光雷达导航避障。轮式人形机器人转身或收臂时，头和手肘需要的通行空间也会改变。<br>
  <sub>首页自动循环演示，每次往返 22 秒。</sub><br clear="left">
</p>

**华为技术有限公司 · 云核心**　2019 年 7–10 月，我在东莞担任通用软件开发实习生，参与通信核心业务模块的 Java 开发与调试。

[查看产业经历、教育与项目 ↗](https://yqchen8.github.io/YQChen8/?lang=zh-CN#about)

<!-- Layout reference: [Personal Homepage Skill](https://github.com/shengjidaguai-china/personal-homepage-skill) by powerycy. Original LiDAR illustrations. -->
