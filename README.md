# quzhou-play
衢州沉浸式剧本游

《衢州古城：三怪寻踪》是以水亭门为场景的三站式探索游戏。游客在浏览器中选择身份、阅读景点介绍、向三怪领取线索并完成任务。探索进度保存在当前设备的浏览器内。

## 运行

使用 Node.js 22，执行 `npm ci` 和 `npm run dev`。生产构建执行 `npm run build`，纯静态文件位于 `out/`。

## GitHub Pages

在仓库 Settings → Pages 中选择 GitHub Actions。推送到 main 时，工作流会读取 Pages 的实际基础路径、构建静态站并发布。游客入口为站点下的 `play/demo/`，剧本工作台为 `admin/`，制卡工作台为 `admin/pilot/`。
