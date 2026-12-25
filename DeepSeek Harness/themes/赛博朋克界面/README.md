# 赛博朋克界面 · Cyberpunk Interface

给 DeepSeek Harness 的 Web 界面换一套霓虹夜城皮肤：半透明玻璃面板、细窄的 HUD 取景框，以及一张随系统深浅色切换的双面壁纸。不改布局，只换色彩、层次与材质。

![赛博朋克界面 · 深色模式实机预览](preview.png)

> 预览是主题启用后的 DSH 实机截图（1600×1043，深色模式）。

## 长什么样

| 区域 | 做法 |
| --- | --- |
| 深色壁纸 | 用户提供的 SunFragment7_4k 机车夜城插画，压成 1920×1050 WebP 后内嵌进 `client.js`，以 fixed + cover 铺满底层，上面压两层很淡的暗角与渐变保证文字对比。 |
| 浅色壁纸 | 用户提供的 Fragment_4_4k 晨光插画，1920×1096 WebP；叠一层低透明度月白渐变，让浅色界面保持通透。 |
| 玻璃面板 | 深色是一套带透明度的藏蓝玻璃（`bg-base` 0.22 / `bg-layer-1` 0.44 / `bg-layer-2` 0.58），浅色是冷白半透明；每个配色各覆盖 14 个 `--dsw-alias-*` 与 `--dsw-specific-sidebar-fill` 主题令牌。 |
| 点缀 | 深色 focus ring 电光青 `#00e5ff`、品牌紫 `#6a48ff`、警示霓虹粉 `#ff3d6e`；浅色换紫色 `#5b21ff` 与深红 `#d3164a`。文本选区、滚动条也跟着换色。 |
| HUD | 顶部、底部各一条 1px 霓虹轨道，四角 26px 取景框角标；全部 `pointer-events: none`，不挡操作。早期版本的扫描线与网格已移除。 |
| 动效 | 叠层 900ms 淡入，顶部轨道 7s 呼吸；`prefers-reduced-motion: reduce` 时静止。 |

配色会跟随系统深浅色（DSH 的「外观」设置）自动切换，深色和浅色各有一套完整配色，不是只给深色加壁纸。

## 实现

- `index.js`：DSH 宿主入口，只声明包名，没有宿主逻辑。
- `client.js`：Web 客户端模块，文件自带 `window.__ModuleLoader__.load` 声明，不需要打包。
  - 通过 `ctx.theme.overrideTokens('dsh-cyberpunk-ui', …)` 注入每对 `{ light, dark }` 令牌。
  - 往 `<head>` 注入一个带 `data-plugin="dsh-cyberpunk-ui"` 的 `<style>`，所有样式挂在自己的 `.cp-fx` 元素和 `body[data-ds-dark-theme]` / `html:has(…)` 上。
  - 往 `shell.overlay` 槽位注册 `cp-fx` 叠层（上下轨道 + 四个角标）。
  - 监听 `theme/change`，把当前 scheme 写到 `.cp-fx[data-cp-scheme]` 上切换 HUD 点缀色；`ctx.effect` 卸载时清掉样式、令牌和槽位。
  - 两张壁纸以 data URL 内嵌，没有任何网络请求，也不依赖第三方运行时。
- `assets/generated/wallpaper.webp` / `wallpaper-day.webp`：实际内嵌进 `client.js` 的深色 / 浅色处理结果。
- `assets/generated/wallpaper-source.jpg` / `wallpaper-day-source.jpg`：用户提供的两张原图，留作可追溯的素材源。
- `assets/wallpaper.svg`：最初的原创占位天际线（`scripts/make-wallpaper.py` 生成的确定性 SVG），现版本运行时不引用它。
- `icon.svg`：自带图标；`locale/zh.json`、`locale/en.json`：插件面板里的中文 / 英文名称与简介。
- `preview.png`：深色模式实机截图。

## 安装与卸载

这是一个本地 Cordis bundle（包含 `package.json`、`client.js`、`cordis.patch.yml`），通过 `dsh.bundle.patch` 把自己插进 profile 的插件列表。

1. 在 DeepSeek Harness 中打开「插件」。
2. 点击「添加插件」→ 选择本目录（`赛博朋克界面`，也就是包含 `package.json` 的那一层）。
3. 安装完成后主题自动生效；之后打开「外观」为系统时，会随 macOS 的浅色 / 深色模式切换两套壁纸。

如果改了代码没有生效：先在「插件」里禁用再启用本主题，或重启 DSH。卸载也在「插件」里禁用或移除，样式、令牌与 HUD 叠层随客户端模块的 `ctx.effect` 清理，不残留。

## 重建

`client.js` 就是源码，直接用编辑器改即可，没有必须执行的构建步骤。改色：`TOKENS` 里的 `dark` / `light`；改质感：`CSS` 字符串。

只有最初的占位天际线可以重新生成（仅标准库）：

```bash
python3 scripts/make-wallpaper.py
```

它只会重写 `assets/wallpaper.svg`，不会重建两张正在使用的 `.webp` 壁纸。

## 兼容性

为 DeepSeek Harness `0.3.0-rc.5` 的 Web UI 编写，`engines.dsh` 为 `>=0.3.0-rc.1 <0.4.0`，在 macOS Desktop 上实机使用。

依赖稳定的 theme API（`theme.overrideTokens`、`theme/change`）与 `shell.overlay` 槽位；样式选择器依赖 `body[data-ds-dark-theme]`、`html:has(…)` 以及 `--dsw-alias-*` 令牌。大版本改动后如果类名或令牌变了，先检查这几处。

## 素材与许可

代码采用仓库根目录的 MIT 许可。底图来自用户提供的两张插画（SunFragment7_4k、Fragment_4_4k），版权归原作者所有，不在 MIT 许可的覆盖范围内。
