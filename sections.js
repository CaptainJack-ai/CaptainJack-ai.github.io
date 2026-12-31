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
let projectCursor = 0,
  noteCursor = 0,
  overviewObserver;
const noteGroups = [...new Set(posts.map((p) => p.category))].map(
  (category) => ({
    category,
    indices: posts.flatMap((p, i) => (p.category === category ? [i] : [])),
  }),
);
function projectSketch(i) {
  const drawings = [
    `<g transform="rotate(-8 200 137)"><rect x="106" y="23" width="188" height="229" rx="4" fill="#fffdf6"/><path stroke="#203672" d="M134 57h90M134 80h133M134 96h120M134 113h133M134 172h125M134 189h132M134 206h66"/><path stroke="#ffad22" stroke-width="16" opacity=".7" d="M135 81h88"/></g>
 <path d="M83 91V56h32M285 56h32v35M83 183v35h32M285 218h32v-35"/>
 <path class="scan" stroke="#ffca36" stroke-width="6" d="M57 139h286"/>
 <g stroke="#122657" fill="#ffca36"><circle cx="284" cy="172" r="48"/><path stroke-width="16" d="m319 207 36 36"/></g>
 <path stroke="#122657" d="M252 172h8l5-12 6 25 6-40 7 53 7-38 6 22 8-10h10"/>`,
    `<g transform="rotate(-20 185 140)" fill="#fffdf6" stroke="#142653"><rect x="45" y="68" width="290" height="144" rx="6"/><path d="M115 69v143"/><path d="M60 105h39M60 122h30"/><path fill="#ff9789" d="M174 111q48-56 87 1t-12 64q-89 22-75-65Z"/></g>
 <circle cx="251" cy="113" r="79" fill="#ffca36" stroke="#132458"/><path stroke="#132458" stroke-width="22" d="m307 170 56 62"/>
 <g fill="#e87264" stroke="#132458">${[
   [219, 87, 21],
   [264, 129, 27],
   [283, 78, 14],
   [210, 144, 12],
 ]
   .map(
     ([x, y, r]) =>
       `<circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x + 4}" cy="${y}" r="4" fill="#132458"/>`,
   )
   .join("")}</g>`,
    `<g transform="rotate(6 200 135)" fill="#fffdf6" stroke="#172651"><rect x="52" y="37" width="296" height="202" rx="12"/><path d="M52 73h296M75 55h1m13 0h1m13 0h1"/><g transform="translate(91 60) scale(4)">${brandEgg.slice(brandEgg.indexOf("<path"), -6)}</g></g>`,
  ];
  return `<svg class="workSketch" viewBox="0 0 400 275" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="200" cy="143" rx="191" ry="77" transform="rotate(-18 200 143)" stroke-width="1.6" opacity=".55"/>${drawings[i]}<path fill="#ffca36" stroke="none" d="M53 15Q55 43 82 45Q55 48 53 75Q50 48 23 45Q50 43 53 15"/></svg>`;
}
function projectPreview() {
  const [key, , zh, en, stack, q, eq] = workList[projectCursor];
  return `<a href="/projects/#${key}" class="featureLink"><div><small>0${projectCursor + 1} / 0${workList.length}　${stack}</small><h3>${t(zh, en)}${arrow}</h3><p>${t(q, eq)}</p></div>${projectSketch(projectCursor)}</a>`;
}
function notePreview() {
  const { category, indices } = noteGroups[noteCursor];
  const priority = featured.filter((i) => indices.includes(i));
  const items = [...new Set([...priority, ...indices])].slice(0, 4);
  return (
    items.map(row).join("") +
    `<a class="action openGroup" href="/archives/?category=${encodeURIComponent(category)}">${t("查看本类全部 " + indices.length + " 篇", "View all " + indices.length + " notes")}${arrow}</a>`
  );
}
function overview() {
  return `<section class="showcase">${heading("projects", t("精选项目", "Selected projects"), t("全部项目", "All projects"))}
 <div id="projectPreview" aria-live="polite">${projectPreview()}</div>
 <div class="turn"><button aria-label="${t("上一个项目", "Previous project")}">←</button><button aria-label="${t("下一个项目", "Next project")}">→</button></div></section>
 <section class="notebook">${heading("archives", t("笔记", "Notes"), t("全部笔记", "All notes"))}
 <div class="notebookGrid"><div class="subjects" role="group" aria-label="${t("分类", "Categories")}">${noteGroups.map(({ category, indices }, i) => `<button aria-pressed="${i === noteCursor}">${esc(category)}<small>${indices.length}</small></button>`).join("")}</div>
 <div id="notePreview" aria-live="polite">${noteGroups.length ? notePreview() : ""}</div></div></section>
 <section class="souvenirs">${heading("photography", t("旅行照片", "Travel photos"), t("浏览相册", "All albums"))}
 <div class="prints">${[0, 3, 1].map((i, j) => `<a href="/photography/#album-${names[i]}"><img loading="lazy" decoding="async" width="480" height="360" data-src="/thumbs/${albums[names[i]][[1, 0, 3][j]] || albums[names[i]][0]}.webp" alt=""><span>${cn(i)}<i lang="en-US" aria-hidden="true">${en ? "" : names[i]}</i></span></a>`).join("")}</div></section>`;
}
let printObserver;
function bindOverview() {
  printObserver?.disconnect();
  const loadPrints = () => {
    printObserver?.disconnect();
    document.querySelectorAll(".prints img[data-src]").forEach((img) => {
      img.src = img.dataset.src;
      delete img.dataset.src;
    });
  };
  if ("IntersectionObserver" in window) {
    printObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) loadPrints();
      },
      { rootMargin: "480px" },
    );
    printObserver.observe($(".prints"));
  } else loadPrints();

  overviewObserver?.disconnect();
  const play = (el, frames, duration = 350) => {
    if (!paused && !reduce.matches)
      el?.animate?.(frames, { duration, easing: "cubic-bezier(.2,.8,.2,1)" });
  };
  document.querySelectorAll(".turn button").forEach(
    (btn, i) =>
      (btn.onclick = () => {
        projectCursor =
          (projectCursor + (i ? 1 : -1) + workList.length) % workList.length;
        $("#projectPreview").innerHTML = projectPreview();
        play(
          $(".workSketch"),
          [
            {
              transform: "translateX(" + (i ? 24 : -24) + "px) rotate(5deg)",
              opacity: 0.5,
            },
            { transform: "none", opacity: 1 },
          ],
          550,
        );
      }),
  );
  const tabs = document.querySelectorAll(".subjects button");
  tabs.forEach(
    (btn, i) =>
      (btn.onclick = () => {
        if (noteCursor === i) return;
        noteCursor = i;
        tabs.forEach((b, k) => b.setAttribute("aria-pressed", i === k));
        $("#notePreview").innerHTML = notePreview();
        play($("#notePreview"), [
          { opacity: 0.45, transform: "translateY(7px)" },
          { opacity: 1, transform: "none" },
        ]);
      }),
  );
  if (!("IntersectionObserver" in window) || reduce.matches) return;
  overviewObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          overviewObserver.unobserve(entry.target);
          if (entry.target.matches(".prints")) {
            entry.target.querySelectorAll("a").forEach((card, i) =>
              play(
                card,
                [
                  {
                    transform:
                      "translate(" + (1 - i) * 52 + "%, 24px) rotate(0deg)",
                  },
                  { transform: getComputedStyle(card).transform },
                ],
                780,
              ),
            );
          } else
            play(
              $(".scan"),
              [
                { transform: "translateY(-66px)" },
                { transform: "translateY(56px)" },
                { transform: "none" },
              ],
              1350,
            );
        }
    },
    { threshold: 0.24 },
  );
  overviewObserver.observe($(".prints"));
  overviewObserver.observe($("#projectPreview"));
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
function albumHash(name) {
  return "#album-" + encodeURIComponent(name);
}
function switchTrip(delta = 0) {
  const stops = [
    ...stopsOnFilm,
    ...names.flatMap((name, i) =>
      !xy[i] && name !== "Gallery"
        ? [
            [
              i,
              albums[name][0],
              albums[name].length + " 张照片",
              albums[name].length + " photos",
            ],
          ]
        : [],
    ),
  ];
  tripIndex = (tripIndex + delta + stops.length) % stops.length;
  const [i, k, zh, en] = stops[tripIndex],
    link = $("#postcard a"),
    group = albums[names[i]];
  link.href = albumHash(names[i]);
  link.innerHTML = `<img width="1400" height="650" fetchpriority="high" src="/media/${group.includes(k) ? k : group[0]}.webp" alt=""><span><small>${String(tripIndex + 1).padStart(2, "0")} / ${String(stops.length).padStart(2, "0")}　${group.includes(k) ? t(zh, en) : cn(i)}</small><strong>${cn(i)}${arrow}</strong></span>`;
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
 <div class="locations"><a href="/photography/" data-album="-1">${t("全部相册", "Albums")}</a>${names.map((n, i) => `<a data-album="${i}" href="${albumHash(n)}">${cn(i)}</a>`).join("")}</div>
 <div id="shelf"></div>`;
}
function loadAlbum() {
  const i = names.findIndex((n) => location.hash === albumHash(n));
  document.querySelectorAll("[data-album]").forEach((a) => {
    if (+a.dataset.album === i) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
  $("#openMap").hidden = i >= 0 && !xy[i];
  $("#openMap").onclick = () => gallery(i >= 0 ? i : 0, true);
  const shelf = $("#shelf");
  $("#postcard").hidden = i >= 0;
  if (i < 0) switchTrip();
  if (i < 0) {
    shelf.className = "covers";
    shelf.innerHTML = names
      .map(
        (n, k) =>
          `<a href="${albumHash(n)}"><img loading="lazy" decoding="async" src="/thumbs/${albums[n][[1, 3, 4, 0, 0, 1, 1, 0][k]] || albums[n][0]}.webp" alt=""><div class=line><strong>${cn(k)}</strong><small>${albums[n].length} ${t("张", "photos")}</small></div></a>`,
      )
      .join("");
  } else {
    shelf.className = "contactSheet";
    shelf.innerHTML = albums[names[i]]
      .map(
        (id, j) =>
          `<button onclick="gallery(${i},false,${j})"><img loading="lazy" decoding="async" src="/thumbs/${id}.webp" alt="${cn(i)} · ${j + 1}"></button>`,
      )
      .join("");
  }
  if (location.hash === "#map" && !dlg.open) gallery(0, true);
}
