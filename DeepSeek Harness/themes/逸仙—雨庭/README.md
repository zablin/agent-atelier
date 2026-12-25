# 逸仙—雨庭 · Misty Courtyard

为 DeepSeek Harness 写的本地主题「逸仙—雨庭」：把《碧蓝航线》东煌阵营 **逸仙** 的江南雨景请进工作台。
底图是用户上传的那张“蓝纸伞 · 月白衣 · 白梅雨巷”插画，主题本身只做色彩、层次和材质，不改布局。

## 长什么样

| 区域 | 做法 | 取意 |
| --- | --- | --- |
| 整窗背景 | 用户原图（JPEG q94，内嵌为 data URL），偏右定位，让人物留在视野里 | 画本身才是主角 |
| 左侧栏 | 半透明夜靛蓝、细金线、鎏金选中项、朱砂主按钮 | 雨里的深色纸伞与水流金穗 |
| 中栏会话 | 月白宣纸（半透明 + 柔焦），松烟墨字，朱砂/旧金点缀；迎宾页纸更薄、只留 3px 柔焦，花枝雨巷与纸伞透出来 | 白衣衣襟与雨中园林 |
| 右栏 | 顶部保留一段月白渐变（任务栏、标题和空态仍可读），往下渐隐成一层极轻的玻璃，逸仙的脸、纸伞与衣褶清晰可见 | 雨停时云开见人 |
| 用户气泡 | 朱砂淡印、右下收角 | 画中的红梅与印章 |
| 输入卡 | 暖白瓷面、旧金描边、聚焦泛朱砂光 | 白瓷盏 |
| 代码/语法 | 暖纸底 + 浅色 Shiki，浅色模式下也保持纸面阅读 | 在纸上写批注 |
| 圆角/描边/滚动条等 | 141 个 DSH design token 重铺 | 细金线、纸纤维色 |

具体色：靛蓝 `#132338` / `#1B3A5C`，宣纸 `#FAF6ED`，墨 `#1E2A38`，朱砂 `#A8443A`，旧金 `#E8CA92` / `#B58A3E`，石青 `#4C6D88`。

## 实现

- `index.js`：宿主入口（空实现）。
- `client.js`：Web 客户端模块。`ctx.theme.overrideTokens('dsh-yat-sen-theme', tokens)` 注入 141 个 token 的 `{light, dark}` 双份值（两套偏好都是同一张纸），并往 `<head>` 插入样式表；另用 `MutationObserver` 给 DSH 没有稳定 data 属性的容器打标：`[data-ys-sidebar]`、`[data-ys-center]`、`[data-ys-rightbar]`、`[data-ys-composer]`。类名哈希变了会退回几何判定。
- `src/theme.css`：全部样式，作用域 `html[data-dsh-yat-sen]`。
- `src/overrides.json`：调色板；`src/client.template.js`：客户端源码模板。
- `build.cjs`：把壁纸（base64）、CSS 和 token 表内联进 `client.js`；无第三方依赖。
- `icon.svg`：自带图标（夜蓝、白梅、朱砂印）。
- `assets/`：底图原 PNG 和构建用的 JPEG。
- `preview.png` / `preview-chat.png`：装好后的实机截图（迎宾页 / 会话页，1603×1028）。

## 重新构建

在本目录（包含 `package.json` 的 `逸仙—雨庭` 目录）执行：

```powershell
node build.cjs
```

生成同目录的 `client.js`。只需要 Node.js，不依赖第三方包。

改色改 `src/overrides.json`（tokens）或 `src/theme.css`（质感/容器），改完要重新构建。实测重新构建后，已打开的 DSH 会热采纳新样式（无需重启）；若没有生效，在「插件」里禁用再启用本插件，或重启 DSH。

## 安装与卸载

这是一个本地 Cordis bundle，通过 `dsh.bundle.patch` 把 `dsh-yat-sen-theme` 插进 profile 的插件列表（安装由 DSH 的插件管理器完成，不手改 profile）。

- 安装：插件面板 → 添加 → 选择本目录（`逸仙—雨庭`，包含 `package.json`）；或 `plugin_manager install_bundle` 传入本目录绝对路径。
- 卸载：插件面板移除 `dsh-yat-sen-theme`。样式、token 和注入的容器标记都随客户端模块的 `ctx.effect` 清理，不残留。

## 兼容性

针对 DSH `0.3.0-rc.5` 的 Web UI 编写；`engines.dsh` 为 `>=0.3.0-rc.1 <0.4.0`。因为大量使用稳定 token 与 `data-*`，小版本升级一般不受影响；若是大改版，先看 `[class*="_sidebarCol"]` / `_centerCol` / `_frame` 的类名和 `[data-rightbar-col]` 是否还在。
