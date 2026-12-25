# Agent Atelier

> 给每天工作的 AI 客户端，添一盏灯、一张纸、一场雨。

这里收藏我为不同 AI 软件制作的界面主题与视觉定制。每个作品按软件归档，有自己的预览、说明和可安装文件。

## 作品

| 软件 | 类别 | 主题 | 一句话 |
| --- | --- | --- | --- |
| DeepSeek Harness | 主题 | [逸仙—雨庭](<DeepSeek Harness/themes/逸仙—雨庭/README.md>) | 月白宣纸、雨夜深靛、朱砂与旧金，取自《碧蓝航线》逸仙的江南雨景。 |

![逸仙—雨庭 · 迎宾页](<DeepSeek Harness/themes/逸仙—雨庭/preview.png>)

## 目录

```text
<软件名>/
└── themes/
    └── <主题名>/
```

- **DeepSeek Harness**
  - **themes**
    - [**逸仙—雨庭**](<DeepSeek Harness/themes/逸仙—雨庭/>) — 为 DeepSeek Harness 0.3.0-rc.5 编写的本地主题，不改布局，只换色彩、层次与材质。

每一款主题的目录本身就是可安装的 DSH bundle（含 `package.json`、`client.js`、`cordis.patch.yml`）；源码与重建脚本也放在同一目录里。

## 安装「逸仙—雨庭」

1. 在 DeepSeek Harness 中打开「插件」。
2. 点击「添加插件」→ 选择本地目录 `DeepSeek Harness/themes/逸仙—雨庭`（也就是包含 `package.json` 的那一层）。
3. 安装完成后主题自动生效。卸载或换回默认样式，在「插件」里禁用或移除该插件即可。

主题本身不需要第三方依赖；详细说明、实现与兼容性见[主题 README](<DeepSeek Harness/themes/逸仙—雨庭/README.md>)。

## License

本仓库作品采用 MIT 许可，见 [LICENSE](LICENSE)。

《碧蓝航线》及角色「逸仙」的相关权利归其权利人所有；本仓库为非官方的个人主题作品。
