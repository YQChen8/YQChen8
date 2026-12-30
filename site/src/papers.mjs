// English titles use the publication records. Links to arXiv provide free full text.
export const papers = [
  {
    id:'semanticflow', name:'SemanticFlow', venue:'IROS 2026', year:'2026',
    title:'A Self-Supervised Framework for Joint Scene Flow Prediction and Instance Segmentation in Dynamic Environments',
    location:'IEEE/RSJ IROS 2026 · 10384–10391',
    role:['第一作者','First author'],
    question:['哪些点属于同一辆车？','Which points move together?'],
    summary:['一辆车上的激光雷达点大多一起运动。我们用这种刚性约束学习物体边界，再用边界修正每个点的位移，让模型从无标注的点云中同时学会场景流估计和实例分割。',
      'Points on the same car tend to move together. We use this constraint to learn object boundaries, then use those boundaries to refine each point’s motion. Both tasks learn from unlabeled scans.'],
    image:'semanticflow.png',figure:2,
    caption:['从两帧点云到场景流和实例掩码','From paired scans to flow and instance masks'],
    ref:'2503.14837',version:1, doi:'10.1109/IROS61738.2026.11776641',
    repo:'YQChen8/SemanticFlow'
  },
  {
    id:'meshbind',name:'MeshBind',venue:'arXiv 2026',year:'2026',
    title:'Point-to-Mesh Binding for Non-Rigid Scene Flow Automatic Annotation',
    location:'arXiv · 2610.12895 · 2026',
    role:['第一作者 · 预印本','First author · Preprint'],
    question:['行人摆动的手臂去了哪里？','Where does a swinging arm go?'],
    summary:['一个刚体框很难描述行走时方向不同的手和脚。我们把激光雷达点绑定到人体网格的三角面上，利用相邻帧的网格形变恢复每个点的位移。',
      'A single box misses how hands and feet swing in different directions. MeshBind attaches each LiDAR return to a triangle on a body mesh and follows that triangle as the person moves.'],
    image:'meshbind-pipeline.jpg',figure:2,
    caption:['点与人体网格的绑定和跨帧恢复','Binding LiDAR points to a moving mesh'],
    ref:'2610.12895',version:1, repo:'YQChen8/MeshBind'
  },
  {
    id:'ssf-pan',name:'SSF-PAN',venue:'IEEE RA-L 2025',year:'2025',
    title:'Semantic Scene Flow-Based Perception for Autonomous Navigation in Traffic Scenarios',
    location:'IEEE RA-L · 10(11) · 12173–12180 · 2025',
    role:['第一作者','First author'],
    question:['车辆怎样在车流中定位？','How does a car localize in traffic?'],
    summary:['自车和周围车辆都在运动。我们交替修正场景流和运动分割，用静态点估计自车位姿，把动态障碍物交给规划器，并在 CARLA 中测试导航。',
      'The sensor moves along with the car. We refine scene flow and motion segmentation together, use static points for odometry and pass moving obstacles to the planner in CARLA.'],
    image:'ssf-pan.png',abstract:true,width:2914,height:1612,
    caption:['语义场景流与闭环导航','From semantic scene flow to navigation'],
    alt:'LiDAR scene flow separates obstacles from the background and feeds the ROS and CARLA navigation loop.',
    ref:'2501.16754',version:1,doi:'10.1109/LRA.2025.3619749',
    repo:'YQChen8/SSF-PAN'
  },
  {
    id:'bitrack',name:'BiTrack',venue:'ICRA 2025',year:'2025',
    title:'Bidirectional Offline 3D Multi-Object Tracking Using Camera-LiDAR Data',
    location:'IEEE ICRA 2025 · 3247–3253',
    role:['共同第一作者','Co-first author'],
    question:['遮挡前后还是同一辆车吗？','Is it the same car after occlusion?'],
    summary:['在离线跟踪中，后面的画面也能提供线索。我们融合相机与激光雷达的检测结果，沿时间正反两个方向跟踪目标，再把断开的三维轨迹重新连接起来。',
      'Offline tracking can use what happened next. We combine camera and LiDAR detections, track objects forward and backward in time, and reconnect fragments of the same 3D trajectory.'],
    image:'bitrack.png',abstract:true,width:1903,height:1066,
    caption:['双向跟踪与轨迹优化','Bidirectional tracking and trajectory refinement'],
    alt:'BiTrack combines camera and LiDAR detections, links forward and backward tracks and refines fragmented 3D trajectories.',
    ref:'2406.18414',version:2,doi:'10.1109/ICRA55743.2025.11128796',
    repo:'Kemo-Huang/BiTrack'
  }
];

export const industry=[
  { id: 'robotics', time:['感知与导航','Robot navigation'], title:['某具身智能公司','An embodied AI company'],
    text:['我负责轮式人形机器人的多传感器融合与激光雷达导航避障。车身轮廓相对固定，人形机器人占用的空间却随肢体姿态变化。转身过窄门时，底盘能通过，手肘仍可能碰到门框。我需要沿着路径检查肩、肘和躯干与障碍物之间的距离。',
      'I work on sensor fusion and LiDAR-based navigation for wheeled humanoids. A car’s outline stays fairly constant, but a robot’s reach changes with its pose. As the base turns through a doorway, an elbow can still clip the frame. I check clearance around the shoulders, elbows and torso along the path.'] },
  { id: 'huawei', time:['2019 年 7–10 月','Jul – Oct 2019'], title:['华为技术有限公司 · 云核心','Huawei · Cloud Core Network'],
    text:['在东莞担任通用软件开发实习生，参与通信核心业务模块的 Java 开发与调试。',
      'As a software engineering intern in Dongguan, I implemented and debugged core telecom features in Java.'] }
];

export const experience=[
  { id: 'phd', time:['2022 至今','2022 – present'], title:['南方科技大学 · 计算机科学与技术博士在读','PhD student in Computer Science · SUSTech'],
    text:['研究自动驾驶中的三维场景流和动态场景重建，关注如何从连续点云中估计车辆与行人的运动。',
      'I study 3D scene flow and dynamic scene reconstruction for autonomous driving, estimating how vehicles and pedestrians move across successive LiDAR scans.'] },
  { id: 'lab', time:['2023 至今','2023 – present'], title:['南方科技大学 · 实验室工程师','Laboratory engineer · SUSTech'],
    text:['在全球城市文明典范研究院开发和部署科研智能体，维护信息化平台，为至少五个研究团队提供技术支持。',
      'I build and deploy AI agents for research, maintain the institute’s computing platform and support at least five research teams.'] },
  { id: 'ascend', time:['2022 年 8–10 月','Aug – Oct 2022'], title:['自主巡视机器人 · 华为昇腾平台','Autonomous patrol robot · Huawei Ascend'],
    text:['参与设计一台能检测排队间距并在人群过密时发出提醒的巡视机器人。我开发了图形界面，并完成前后端联调。',
      'I helped design a patrol robot that monitored spacing in queues and warned people when they stood too close together. I built its graphical interface and tested it with the backend.'] },
  { id: 'advising', time:['2020 – 2022','2020 – 2022'], title:['南方科技大学 · 毕业年级辅导员','Student advisor · SUSTech'],
    text:['为两百多名毕业年级学生提供日常支持，指导四个学生组织。',
      'I advised more than 200 students in their final year and worked with four student organizations.'] },
  { id: 'bachelors', time:['2016 – 2020','2016 – 2020'], title:['南方科技大学 · 计算机科学与技术学士','Bachelor’s degree in Computer Science · SUSTech'],
    text:['2019 年参加新加坡国立大学远程机器人与深度学习暑期项目。',
      'In 2019 I joined a summer program in tele-robotics and deep learning at the National University of Singapore.'] }
];
