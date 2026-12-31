function crumbs() {
  const current = sections.find(([id]) => id === page);
  return `<div class="trail"><a href="/">${t("首页", "Home")}</a><span>/</span>${t(current[1], current[2])}</div>`;
}
function heading(id, label, more) {
  return `<div class="line heading"><h2><a href="${route(id)}">${label}</a></h2><a href="${route(id)}">${more}${arrow}</a></div>`;
}
function overview() {
  const studies = [
    [
      t("情感计算", "Affective computing"),
      t(
        "听一句话时，语调和停顿透露了什么？",
        "What can pitch and pauses tell us about emotion?",
      ),
      "affect",
    ],
    [
      t("视觉语言动作模型", "Vision–language–action"),
      t(
        "机器人怎么把一句指令变成动作？",
        "How does a robot turn instructions into actions?",
      ),
      "vla",
    ],
  ];
  return `<div class="digest">
 <section>${heading("research", t("研究", "Research"), t("研究方向", "Explore research"))}
 ${studies.map(([name, question, key]) => `<a class="question" href="/research/#${key}"><strong>${name}</strong><span>${question}</span></a>`).join("")}</section>
 <section>${heading("projects", t("项目", "Projects"), t("项目详情", "View project"))}
 <a class="projectIntro" href="/projects/"><strong>${t("悲伤虾滑蛋 · 个人网站", "Building this site")}</strong>
 <p>${t("把 Obsidian 里的阅读笔记整理成专题，把旅行照片放回地图上的城市。", "A publishing workflow for my Obsidian notes and a travel map for my photographs.")}</p>
 <small>Three.js　/　Markdown　/　GitHub Pages</small></a></section></div>
 <section class="picks">${heading("archives", t("精选笔记", "Selected writing"), t("全部文章", "All posts"))}
 ${featured.map(row).join("")}</section>
 <section>${heading("photography", t("摄影", "Photography"), t("浏览相册", "All albums"))}
 <div class="panels">${[0, 3, 1].map((i, j) => `<a href="/photography/#album-${names[i]}"><img loading="lazy" src="/media/${albums[names[i]][[1, 0, 3][j]] || albums[names[i]][0]}.webp" alt=""><span>${cn(i)}${arrow}</span></a>`).join("")}</div></section>`;
}
function projectPage() {
  const areas = [
    [
      t("阅读与写作", "Publishing notes"),
      t(
        "我在 Obsidian 里写笔记。选中准备分享的文章后，网站会处理本地插图、数学公式和笔记间的链接。读一篇论文时，也能顺着关联笔记继续读下去。",
        "I draft notes in Obsidian. The site imports selected notes, processes their images and equations, and connects related reading.",
      ),
      "/archives/",
      t("打开文章目录", "Browse the archive"),
    ],
    [
      t("照片与城市", "Photographs and places"),
      t(
        "同一批旅行照片，可以按城市翻看，也可以在地图上找到。图片随站点托管，上传时自动压缩并移除拍摄位置等元数据。",
        "Browse photographs by city or locate them on the map. Images are compressed and stripped of metadata before being hosted here.",
      ),
      "/photography/#map",
      t("打开旅行地图", "Open the map"),
    ],
    [
      t("首页的虚拟分身", "The interactive portrait"),
      t(
        "首页的角色由 Three.js 实时绘制。它会跟随视线、眨眼，轻点时点头。暂停动效后可以静静阅读。",
        "The Three.js portrait follows the pointer, blinks and nods when tapped. Motion can be paused.",
      ),
      "/",
      t("回首页试试", "Try the portrait"),
    ],
  ];
  return `<div class="case"><aside><h1>${t("个人网站", "Personal site")}</h1><p>${t("持续开发中", "In development")}</p><a class=action href="https://github.com/CaptainJack-ai/CaptainJack-ai.github.io/tree/site-source">${t("查看源码", "View source")}${arrow}</a></aside>
 <article><h2>${t("从一篇笔记，到一座城市", "From notes to places")}</h2>
 <p>${t("这个网站从一个 Hexo 博客开始。重构时，我想解决两个日常问题。怎样让笔记写完就能预览？怎样让照片和拍下它的地方联系起来？", "This started as a Hexo blog. I wanted to preview notes straight from my notebook and connect my photographs to the places where I took them.")}</p>
 ${areas.map(([title, body, url, label]) => `<section><h3>${title}</h3><p>${body}</p><a class=action href="${url}">${label}${arrow}</a></section>`).join("")}</article></div>`;
}
function photoPage() {
  return `<div class="photoTitle line"><h1>${t("摄影", "Photography")}</h1><button class=action id="openMap">${t("旅行地图", "Travel map")}${arrow}</button></div>
 <div class="locations"><a href="/photography/" data-album="-1">${t("全部相册", "Albums")}</a>${names.map((n, i) => `<a data-album="${i}" href="#album-${n}">${cn(i)}</a>`).join("")}</div>
 <div id="shelf"></div>`;
}
function loadAlbum() {
  const i = names.findIndex((n) => location.hash === "#album-" + n);
  document.querySelectorAll("[data-album]").forEach((a) => {
    if (+a.dataset.album === i) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
  $("#openMap").onclick = () => gallery(i >= 0 ? i : 0, true);
  const shelf = $("#shelf");
  if (i < 0) {
    shelf.className = "covers";
    shelf.innerHTML = names
      .map(
        (n, k) =>
          `<a href="#album-${n}"><img loading="lazy" src="/media/${albums[n][[1, 3, 4, 0, 0, 1, 1, 0][k]] || albums[n][0]}.webp" alt=""><div class=line><strong>${cn(k)}</strong><small>${albums[n].length} ${t("张", "photos")}</small></div></a>`,
      )
      .join("");
  } else {
    shelf.className = "contactSheet";
    shelf.innerHTML = albums[names[i]]
      .map(
        (id, j) =>
          `<button onclick="gallery(${i},false,${j})"><img loading="lazy" src="/media/${id}.webp" alt="${cn(i)} · ${j + 1}"></button>`,
      )
      .join("");
  }
  if (location.hash === "#map" && !dlg.open) gallery(0, true);
}
