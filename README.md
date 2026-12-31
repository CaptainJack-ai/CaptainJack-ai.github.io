# 悲伤虾滑蛋 · 个人网站

源码分支为 `site-source`。使用 Node.js 22，运行 `npm ci`、`npm test`、`npm run preview`。浏览器打开 http://127.0.0.1:4173/ ，结束服务用 Ctrl+C。可设置 PORT 切换本机端口。静态文件生成到 dist，生产域名为 https://captainjack-ai.github.io/ 。

## 日常使用

在 Mac 终端的任意目录运行。文件名不用手打，先输入命令及末尾的空格，再从 Finder 拖入文件或文件夹并回车。下方的文件名只是示例。

```sh
blog-publish preview
blog-publish note "我的笔记.md"
blog-publish photo 南京 "旅行照片.jpg"
blog-publish status
blog-publish publish --dry-run
blog-publish publish
```

笔记和照片可分别导入，导入后会自动构建本地预览。如果终端正在运行预览服务，可另开一个终端继续操作，或看完后按 Ctrl+C 关闭服务。重新导入后，刷新打开的浏览器标签即可。只有最后的 publish 命令会把网站推到线上，首次正式发布会将旧站替换为新版，包含当前准备好的全部笔记和照片。

首页可以点击人物或拖动转头，右下角暂停或启用互动。按 ⌘ K 或 Ctrl K 搜索。点击笔记分类，再点击「查看本类全部」进入对应目录，复制地址即可分享筛选结果。旅行照片可按城市浏览，点击大图后用方向键翻页，Esc 关闭。

## 从 Obsidian 发布

全局命令可以在任意目录执行。也可以在项目根目录用 `npm run blog --` 替代 `blog-publish`。本机默认读取 iCloud Obsidian 的 JacksonChen 笔记库，其他环境用 BLOG_VAULT 指定包含 Note 的笔记库根目录。

- 单篇直接输入 `blog-publish note `，留一个空格，把选好的 .md 文件从 Finder 拖进终端，回车。可同时选多篇。手选表示同意将这些文件导入本地公开内容区，显式设置 publish 为 false 的笔记仍会被拒绝。
- 批量用 `blog-publish note --marked`，只导入 Note 中明确设为 publish 为 true 的笔记。日记目录 Dailynotes 和隐藏目录跳过。未选中的文章保持原样。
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
summary: 这篇论文如何检验模型换一套规则后还能不能完成任务？
featured: true
---

这里写正文。
![[示意图.png]]
[[另一篇已发布笔记|相关阅读]]
```

笔记列表在标题下显示一行导读。新笔记省略 `summary` 时会自动摘取正文。已填写的导读会保留，设为 `summary: ""` 可以恢复自动摘取。

首页每个分类显示最多 4 篇，全站精选列表最多 5 篇，所在分类会优先显示精选。新分类随笔记自动建立，未填写分类的新笔记默认归入随笔。支持 Markdown 表格、行内和块级公式、代码块、Mermaid、Obsidian 常用图片及笔记链接。未公开的内部链接保留显示文字，链接文字本身可能含有隐私。不要将私密信息写进准备发布的文稿。改名或移动笔记前检查本地 .sources.json，保留原有映射才能沿用旧网址。请私下备份该文件和 .local 里的撤回记录，不提交仓库。

## 新旅行目的地

一次导入多地，在终端输入 `blog-publish trips `，从 Finder 多选并拖入各个目的地文件夹，回车。每个拖入的文件夹独立成册，目录名就是相册名。下级目录会合并进所属相册。例如要分别展示东京、京都和大阪，请选择这三个文件夹，不要选它们共同的父目录「日本」。同名相册追加去重，一批只构建一次。

```sh
blog-publish trips ~/Pictures/西北大环线 ~/Pictures/日本/东京 ~/Pictures/日本/京都 ~/Pictures/日本/大阪
```

输入 `blog-publish trip 成都 `，将地名替换成实际目的地，留一个空格，再从 Finder 拖入照片文件夹，回车。支持多个文件夹，会递归导入子文件夹中支持的图片，跳过隐藏目录、日记目录、node_modules、符号链接和重复照片。请只选择准备公开的照片目录。再次使用同一地名会向现有相册追加。新相册会出现在旅行照片、城市明信片和搜索中，未配置坐标时没有地图标点。先在终端输出的相册链接预览，再执行 `blog-publish publish --dry-run` 和 `blog-publish publish`。

## 照片与附件

文章中的图片直接放在库内，支持 ![[图片.png]] 和 Markdown 相对路径。找不到图片、重名无法定位、外链图片、本机路径都会阻止导入。外部图片先保存到笔记库。用相对路径区分同名文件。图片会自动旋转、缩放、移除 EXIF，按原始内容去重并转成 WebP。建议使用 JPG、PNG 或 WebP。HEIC 取决于本机解码能力。

```sh
blog-publish albums
blog-publish photo 南京 ~/Pictures/南京精选
blog-publish publish --dry-run
```

在终端中导入会自动开启或复用预览服务。可传一张、多张或一个文件夹，文件夹只取第一层，按城市加入相册。支持南京、上海、杭州、苏州、北京、大同、扬州和随拍，也可用 albums 里显示的英文名。用 `blog-publish unphoto 南京 原片.jpg` 并拖入导入时完全相同的原文件即可撤回照片，再检查预览并发布。不能一次撤空整个相册。撤回不删除原片、其他相册、笔记中的引用、Git 历史或外部缓存。原片另行保留。输出目录 media 随网站部署，无需另付图床费用。地图使用 Natural Earth 海岸线数据。新地点用 trip 创建，无需修改代码。

## 维护

- src/home.js 管理首页、双语介绍、搜索和旅行照片。src/avatar.js 是 Three.js 角色和动画。样式在 src/home.css 与 src/reader.css。
- tools/build.mjs 生成文章、目录、RSS、专题图谱与旧地址。tools/blog.mjs 管理导入、预览和发布。content 内只存公开 Markdown，assets/media 存优化图片。
- 通过 SSH 使用 GitHub。首次从远程克隆时需有 origin/main 引用。本机全局命令指向当前项目目录，移动项目后需更新路径。网站本身可独立构建，无需接入 Obsidian。
- 正式发布前检查 `git status`。main 保留线性历史。回退可对上次部署提交执行 git revert 后推送，切勿覆盖历史。旧版 Hexo 未再参与新站构建。
