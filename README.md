# 悲伤虾滑蛋 · 个人网站

源码分支为 `site-source`。使用 Node.js 22，运行 `npm ci`、`npm test`、`npm run preview`。浏览器打开 http://127.0.0.1:4173/ ，结束服务用 Ctrl+C。可设置 PORT 切换本机端口。静态文件生成到 dist，生产域名为 https://captainjack-ai.github.io/ 。

## 从 Obsidian 发布

全局命令可以在任意目录执行。也可以在项目根目录用 `npm run blog --` 替代 `blog-publish`。本机默认读取 iCloud Obsidian 的 JacksonChen 笔记库，其他环境用 BLOG_VAULT 指定包含 Note 的笔记库根目录。

- 单篇直接输入 `blog-publish preview `，留一个空格，把选好的 .md 文件从 Finder 拖进终端，回车。可同时选多篇。手选表示同意将这些文件导入本地公开内容区，显式设置 publish 为 false 的笔记仍会被拒绝。
- 批量用 `blog-publish preview --marked`，只导入 Note 中明确设为 publish 为 true 的笔记。日记目录 Dailynotes 和隐藏目录跳过。未选中的文章保持原样。
- 只看已导入的网站用 `blog-publish preview`。用 `blog-publish sync` 只批量导入、构建，不启动预览。
- `blog-publish status` 查看当前项目和改动。导入会修改本地网站内容，不改 Obsidian 原文。每次发布包含所有已导入的待发布内容，务必检查文章、图片和搜索结果。
- `blog-publish publish --dry-run` 只演练。确认后执行 `blog-publish publish`，会提交公开内容、相册和使用中的图片，并将源码及构建结果一起推到同一 GitHub 仓库的 site-source 和 main。发布不会重新扫描私人笔记库。更改程序后须先提交代码并重新预览。如果远端 main 已变化，请先比对远端变动，不要强推。
- 撤回用 `blog-publish withdraw 路径/笔记.md`，预览再发布。只改为 publish 为 false 会停止今后的同步，不会自动下架。撤回会阻止再次批量导入，可通过手选恢复。公开的 Git 历史和外部缓存可能依然有旧副本。

批量发布的笔记示例

```markdown
---
publish: true
title: 我的研究笔记
category: 论文精读
featured: true
---
这里写正文。
![[示意图.png]]
[[另一篇已发布笔记|相关阅读]]
```

精选按日期优先，首页最多 5 篇。支持 Markdown 表格、行内和块级公式、代码块、Mermaid、Obsidian 常用图片及笔记链接。未公开的内部链接保留显示文字，链接文字本身可能含有隐私。不要将私密信息写进准备发布的文稿。改名或移动笔记前检查本地 .sources.json，保留原有映射才能沿用旧网址。请私下备份该文件和 .local 里的撤回记录，不提交仓库。

## 照片与附件

文章中的图片直接放在库内，支持 ![[图片.png]] 和 Markdown 相对路径。找不到图片、重名无法定位、外链图片、本机路径都会阻止导入。外部图片先保存到笔记库。用相对路径区分同名文件。图片会自动旋转、缩放、移除 EXIF，按原始内容去重并转成 WebP。建议使用 JPG、PNG 或 WebP。HEIC 取决于本机解码能力。

```sh
blog-publish photo Nanjing ~/Pictures/南京精选
blog-publish preview
blog-publish publish --dry-run
```

可传一张、多张或一个文件夹，文件夹只取第一层，按城市加入相册。可用 Nanjing、Shanghai、Hangzhou、Suzhou、Beijing、Datong、Yangzhou，或使用 Gallery 放随拍。原片另行保留。输出目录 media 随网站部署，无需另付图床费用。地图使用 Natural Earth 海岸线数据。新城市需在 albums.json 和 src/home.js 添加中英文名与坐标。

## 维护

- src/home.js 管理首页、双语介绍、搜索和摄影。src/avatar.js 是 Three.js 角色和动画。样式在 src/home.css 与 src/reader.css。
- tools/build.mjs 生成文章、目录、RSS、专题图谱与旧地址。tools/blog.mjs 管理导入、预览和发布。content 内只存公开 Markdown，assets/media 存优化图片。
- 通过 SSH 使用 GitHub。首次从远程克隆时需有 origin/main 引用。本机全局命令指向当前项目目录，移动项目后需更新路径。网站本身可独立构建，无需接入 Obsidian。
- 正式发布前检查 `git status`。main 保留线性历史。回退可对上次部署提交执行 git revert 后推送，切勿覆盖历史。旧版 Hexo 未再参与新站构建。
