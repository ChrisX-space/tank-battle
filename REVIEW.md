# 星铸装甲 3D · 重制审核版

浏览器直接打开「星铸装甲3D.html」。V 在追车、炮塔和正交战术视角间循环，车库拖动可旋转预览。游戏依赖的 Three.js r160 和 MIT 许可证已内嵌。跨设备接力使用车库的 JSON 导入和导出。

## 构建与回归

从分支根目录运行 python3 build.py，生成内容相同的 index.html 和中文文件名离线版。src/game.js 保留原战役逻辑，renderer.js 管理摄像机、模型和实例批次，effects.js 管理表现状态，storage.js 校验及迁移旧档。WebGL 是此版本的运行条件。

macOS Chrome 回归命令：

    node tests/regression.cjs
    git show c543b51a390eb1d4a898a0262f0cb2235bc8849f:index.html > tests/baseline.html
    node tests/benchmark.cjs

## 实测结果

环境为 macOS 无头 Chrome、ANGLE SwiftShader 软件 WebGL、1180×820 浏览器视口、DPR 1、高画质、辉光关闭。分别启动旧版和新版第一关，各采集 60 个相邻 requestAnimationFrame 间隔。数值包含浏览器调度和绘制，不是 GPU 计时。

| 版本 | 平均 FPS | 平均帧间隔 | P95 帧间隔 |
|---|---:|---:|---:|
| 基准提交 | 20.11 | 49.72 ms | 83.40 ms |
| 重制分支 | 25.71 | 38.89 ms | 50.00 ms |

- 12 关分别启动、推进逻辑并渲染，覆盖 3 种目标规则；6 种车型分别触发主动技能。
- 读取基准版产生的旧格式进度，经过导入处理器加载为 v2，恢复 10 辆车的战场。
- 验证键盘事件、触摸按钮处理器、暂停、回到车库、恢复、座车击毁后接管队友、三种镜头、击穿障碍及读档后缺口通行。
- before-drive.png 与 after-drive.png 为改造前后第一关实机截图；after-garage.png 为重制车库。
- 以上为自动化覆盖。尚未逐关手动通关、对完整战役胜率做统计或在手机真机和独立显卡上测量。collision.js 计算整段运动与网格墙面、车辆碰撞圆的最早交点；辉光是可选的曳光局部光晕。三维模型共享部件并针对车型配置轮廓。阴影与像素比按画质调整。
