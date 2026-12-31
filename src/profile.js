// The two photographs stay attached to their cities when albums are reordered.
const journey = [
  {
    city: 1,
    shot: "cce6293a3634abee",
    school: ["上海大学", "Shanghai University"],
    program: [
      "智能科学与技术 · 本科",
      "Intelligent Science and Technology · Undergraduate",
    ],
    view: ["黄浦江上", "On the Huangpu River"],
  },
  {
    city: 0,
    shot: "ce5d08faf911a2dc",
    school: ["东南大学", "Southeast University"],
    program: [
      "计算机技术 · 硕士在读",
      "Computer Technology · Master’s student",
    ],
    view: ["暮色中的南京", "Nanjing at dusk"],
  },
];
let selectedCity = location.hash === "#shanghai" ? 0 : 1,
  topic = location.hash === "#vla" ? 1 : 0;
function aboutPage() {
  return `<div class="profileTop">
 <div class="bio"><h1>${t("你好，我是<br><em>周宸宇</em>。", "Hi, I’m<br><em>Zhou Chenyu</em>.")}</h1>
 <p>${t("我用「悲伤虾滑蛋」写笔记，在 GitHub 上叫 CaptainJack。", "I write here as 悲伤虾滑蛋. On GitHub you’ll find me under another name, CaptainJack.")}</p>
 <p>${t("我在东南大学读计算机技术硕士，研究情感计算和视觉语言动作模型。平时喜欢弹吉他、打乒乓球。旅行时，我会带上相机。", "I’m a master’s student in Computer Technology at Southeast University, studying affective computing and vision–language–action models. I also play guitar and table tennis, and take a camera on my travels.")}</p>
 <div class="line"><a class=action href="/research/">${t("我的研究", "My research")}${arrow}</a><a href="https://github.com/CaptainJack-ai">GitHub${arrow}</a></div></div>
 <div class="postcards"><div id=stack aria-live=polite></div>
 <div class="toggleCity">${journey.map(({ city }, i) => `<button data-city="${i}">${cn(city)}</button>`).join("<span aria-hidden=true>⟶</span>")}</div></div></div>
 <section class="journey"><h2>${t("从上海到南京", "From Shanghai to Nanjing")}</h2>
 <div>${journey.map((j, i) => `<button class=school data-city="${i}"><span><b>${t(...j.school)}</b><span>${t(...j.program)}</span></span><span>${t(j.school[1], j.school[0])}</span></button>`).join("")}</div></section>
 <section class="strip"><div class=line><h2>${t("相机里的日常", "Through my lens")}</h2><a href="/#map">${t("旅行地图", "Travel map")}${arrow}</a></div>
 <div class=film>${[3, 2, 6, 4]
   .map((i, k) => {
     let n = [1, 4, 1, 0][k] % albums[names[i]].length;
     return `<button onclick="gallery(${i},false,${n})"><img loading=lazy alt="" src="/media/${albums[names[i]][n]}.webp">${cn(i)}${arrow}</button>`;
   })
   .join("")}</div></section>`;
}
function showCity(i, change = false) {
  if (change) history.replaceState(null, "", i ? "#nanjing" : "#shanghai");
  selectedCity = i;
  let stack = $("#stack");
  stack.innerHTML =
    [1 - i, i]
      .map((k) => {
        let j = journey[k],
          a = albums[names[j.city]],
          n = Math.max(0, a.indexOf(j.shot));
        return `<figure class="print ${k === i ? "front" : "behind"}" ${k !== i ? "aria-hidden=true" : ""}><img src="/media/${a[n]}.webp" alt="${t(...j.view)}"><figcaption><i>${names[j.city]}</i><span>${t(...j.view)}</span></figcaption></figure>`;
      })
      .join("") +
    `<button id=nextPrint aria-label="${t("切换城市照片", "Switch city photograph")}"></button>`;
  $("#nextPrint").onclick = () => {
    showCity(1 - selectedCity, true);
    $("#nextPrint").focus({ preventScroll: true });
  };
  document
    .querySelectorAll("[data-city]")
    .forEach((btn) =>
      btn.setAttribute("aria-pressed", Number(btn.dataset.city) === i),
    );
}
function researchPage() {
  return `<div class="researchTop"><h1>${t("研究方向", "Research")}<em>.</em></h1>
 <div class="questions">${[t("情感计算", "Affective computing"), t("视觉语言动作模型", "Vision–language–action")].map((s, i) => `<button data-topic="${i}">${s}</button>`).join("")}</div></div>
 <div id=focusPanel aria-live=polite></div>
 <div id=readingList></div>`;
}
function figure(vla) {
  let paths = "";
  for (let i = 0; i < 30; i++) {
    let f = i / 29,
      d = "";
    for (let j = 0; j <= 240; j++) {
      let u = j / 240,
        x = 12 + u * 536,
        y;
      if (vla) {
        x = 50 + 445 * u - 90 * Math.sin(Math.PI * u) * Math.cos(f * Math.PI);
        y =
          214 -
          125 * u -
          120 * Math.sin(Math.PI * u) * Math.sin(f * Math.PI + 0.25) +
          14 * Math.sin(Math.PI * u * 2);
      } else
        y =
          134 +
          Math.sin(Math.PI * u) ** 2 *
            (Math.sin(u * 25 + f * 3.8) * 70 + Math.sin(u * 53 - f * 2) * 33) +
          12 * (f - 0.5);
      d += (j ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1);
    }
    paths += '<path d="' + d + '"/>';
  }
  return `<svg viewBox="0 0 560 280" aria-hidden=true fill="none" stroke="currentColor" stroke-width="1.1">${paths}${vla ? '<circle cx="50" cy="214" r="8" fill="currentColor"/><rect x="484" y="78" width="22" height="22" fill="var(--bg)" stroke-width="3"/>' : ""}</svg>`;
}
function showTopic(i) {
  topic = i;
  document
    .querySelectorAll("[data-topic]")
    .forEach((btn) =>
      btn.setAttribute("aria-pressed", Number(btn.dataset.topic) === i),
    );
  let title = i
    ? t(
        "机器人听到「把杯子递给我」之后呢？",
        "What happens after “Pass me the cup”?",
      )
    : t(
        "同一句「没关系」，听起来有什么不同？",
        "How many ways can “I’m fine” sound?",
      );
  let desc = i
    ? t(
        "从相机里找到杯子，选择抓取点，再把它递到人手边。我关注视觉语言动作模型（VLA）怎样把一句话变成这一连串动作。",
        "Find the cup, choose a grasp, then bring it within reach. I study how vision–language–action models turn an instruction into a sequence of movements.",
      )
    : t(
        "把最后一个字拖长一点，或是在开口前停顿半秒，听者的判断就可能改变。我想知道，语音模型判断一个人的情绪时，能不能指出它听到了哪些线索？",
        "Stretch the last syllable or pause before speaking, and a listener might hear a different emotion. I’m interested in whether speech models can explain which cues informed their judgment.",
      );
  $("#focusPanel").innerHTML =
    `<div><h2>${title}</h2><p>${desc}</p></div><figure>${figure(i)}<figcaption>${i ? t("抓取路径示意", "Illustrative grasp paths") : t("语音韵律示意", "Illustrative speech contours")}</figcaption></figure>`;
  let list = posts
    .map((p, k) => [p, k])
    .filter(([p]) =>
      i
        ? ["VLA", "Agentic Robots"].includes(p.category)
        : /emotion|情感计算/i.test(p.title + p.category),
    );
  $("#readingList").innerHTML =
    `<div class=line><h2>${t("相关笔记", "Reading notes")}</h2><a href="/archives/">${t("全部文章", "All posts")}${arrow}</a></div>` +
    list.map(([, k]) => row(k)).join("");
}
function bindProfile() {
  if (page === "about") {
    let touch;
    $("#stack").ontouchstart = (e) => (touch = e.touches[0].clientX);
    $("#stack").ontouchend = (e) => {
      if (Math.abs(e.changedTouches[0].clientX - touch) > 45)
        showCity(1 - selectedCity, true);
    };

    document.querySelectorAll("[data-city]").forEach(
      (btn) =>
        (btn.onclick = () => {
          showCity(Number(btn.dataset.city), true);
          if (
            btn.classList.contains("school") &&
            $("#stack").getBoundingClientRect().top < 0
          )
            $("#stack").scrollIntoView({ block: "center" });
        }),
    );
    showCity(selectedCity);
  } else {
    document.querySelectorAll("[data-topic]").forEach(
      (btn) =>
        (btn.onclick = () => {
          showTopic(Number(btn.dataset.topic));
          history.replaceState(null, "", topic ? "#vla" : "#affect");
        }),
    );
    showTopic(topic);
  }
}
