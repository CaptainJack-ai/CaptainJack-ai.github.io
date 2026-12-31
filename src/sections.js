function crumbs() {
  const current = sections.find(([id]) => id === page);
  return `<div class="trail"><a href="/">${t("首页", "Home")}</a><span>/</span>${t(current[1], current[2])}</div>`;
}
function heading(id, label, more) {
  return `<div class="line heading"><h2><a href="${route(id)}">${label}</a></h2><a href="${route(id)}">${more}${arrow}</a></div>`;
}
const workList = [
  [
    "tibet",
    "TibetOCR_ASR",
    "藏语 OCR 与语音识别",
    "Tibetan OCR & speech recognition",
    "Apple Silicon · Python",
    "在一台 16 GB 内存的 Mac 上，哪些模型能读懂藏文书页、听懂藏语录音？",
    "Which models can read Tibetan pages and transcribe speech on a 16 GB Mac?",
    "我把书页和录音分成两条评测流程，记录识别误差、推理耗时和内存占用。在 60 页分层抽样的书页上，Yigdzin 1 的平均字符错误率为 2.50%。仓库里可以查看样本、评测步骤和不同模型的结果。",
    "I tracked errors, runtime and memory for OCR and speech recognition. Yigdzin 1 averaged a 2.50% character error rate on a stratified sample of 60 pages. The repository documents the setup and model comparisons.",
  ],
  [
    "patho",
    "PathoInsightBackend",
    "PathoInsight",
    "PathoInsight",
    "FastAPI · OpenSlide",
    "上传一张病理切片之后，怎样知道分析进行到了哪一步？",
    "How do you follow a whole-slide analysis after uploading the image?",
    "后端先检查切片能否读取，再把分析交给异步任务。通过任务 ID 可以追踪阶段进度、按需获取增量日志，查看中间文件，最后导出 JSON 或 PDF 报告。",
    "The backend validates whole-slide images before queuing analysis. Each job has an ID for tracking stages, streaming log updates, reviewing intermediate files and downloading JSON or PDF reports.",
  ],
  [
    "site",
    "CaptainJack-ai.github.io/tree/site-source",
    "悲伤虾滑蛋 · 个人网站",
    "This website",
    "Three.js · Markdown",
    "把 Obsidian 里的笔记整理成专题，把旅行照片放回地图上的城市。",
    "Organizing my Obsidian notes into topics and mapping travel photos by city.",
    "从 Hexo 迁移后，我把笔记发布、图片处理和预览串到了一起。选好要公开的笔记，构建脚本会处理插图、公式和双向链接。首页的虚拟分身由 Three.js 实时绘制。",
    "I moved from Hexo to a publishing workflow that processes images, math and note links before preview. Three.js renders the interactive portrait on the homepage.",
  ],
];
function overview() {
  return `<section class="currentProject">${heading("projects", t("精选项目", "Selected projects"), t("项目详情", "View projects"))}
 ${workList.map(([key, repo, zh, en, stack]) => `<a class="workRow" href="/projects/#${key}"><span>${stack}</span><strong>${t(zh, en)}</strong>${arrow}</a>`).join("")}</section>
 <section class="picks">${heading("archives", t("精选笔记", "Selected writing"), t("全部文章", "All posts"))}
 ${featured.map(row).join("")}</section>
 <section>${heading("photography", t("旅行照片", "Travel photos"), t("浏览相册", "All albums"))}
 <div class="panels">${[0, 3, 1].map((i, j) => `<a href="/photography/#album-${names[i]}"><img loading="lazy" width="480" height="320" src="/media/${albums[names[i]][[1, 0, 3][j]] || albums[names[i]][0]}.webp" alt=""><span>${cn(i)}${arrow}</span></a>`).join("")}</div></section>`;
}
function projectPage() {
  return `<h1 class="workTitle">${t("精选项目", "Selected projects")}</h1>${workList.map(([key, repo, zh, en, stack, q, eq, body, eb]) => `<article class="workDetail" id="${key}"><div><small>${stack}</small><h2>${t(zh, en)}</h2></div><div><h3>${t(q, eq)}</h3><p>${t(body, eb)}</p><a class="action" href="https://github.com/CaptainJack-ai/${repo}">${t("查看源码", "View source")}${arrow}</a>${key === "site" ? `<a class="action" href="/">${t("体验虚拟分身", "Meet the avatar")}${arrow}</a>` : ""}</div></article>`).join("")}`;
}
let tripIndex = 0;
const stopsOnFilm = [
  [0, "09628d0a2744e9eb", "秋林间的一条路", "A road through autumn trees"],
  [1, "cce6293a3634abee", "江面上的船", "Boats on the river"],
  [2, "af14d24aa1369f78", "湖中的倒影", "Reflections on the lake"],
  [3, "b4fdd9c690301eaf", "巷子里的红灯笼", "Red lanterns in the lane"],
  [4, "8c3aa85c8668696a", "夜色下的彩绘", "Painted beams at night"],
  [5, "18125524ce571cb2", "山脊连着山脊", "Ridges on the horizon"],
  [6, "9d819b5fb8a7aabb", "树荫下的小径", "A path in the shade"],
];
function switchTrip(delta = 0) {
  tripIndex = (tripIndex + delta + stopsOnFilm.length) % stopsOnFilm.length;
  const [i, k, zh, en] = stopsOnFilm[tripIndex],
    link = $("#postcard a"),
    group = albums[names[i]];
  link.href = "#album-" + names[i];
  link.innerHTML = `<img width="1400" height="650" fetchpriority="high" src="/media/${group.includes(k) ? k : group[0]}.webp" alt=""><span><small>0${tripIndex + 1} / 07　${group.includes(k) ? t(zh, en) : cn(i)}</small><strong>${cn(i)}${arrow}</strong></span>`;
  if (delta && !reduce.matches)
    link.querySelector("img").animate?.(
      [
        { opacity: 0.6, transform: "scale(1.035)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 480, easing: "ease-out" },
    );
}
function photoPage() {
  return `<div class="photoTitle line"><h1>${t("旅行照片", "Travel photos")}</h1><button class=action id="openMap">${t("旅行地图", "Travel map")}${arrow}</button></div>
 <div id="postcard"><a aria-live="polite"></a><div><button aria-label="${t("上一站", "Previous city")}" onclick="switchTrip(-1)">←</button><button aria-label="${t("下一站", "Next city")}" onclick="switchTrip(1)">→</button></div></div>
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
  $("#postcard").hidden = i >= 0;
  if (i < 0) switchTrip();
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
