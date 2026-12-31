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
let selectedCity = location.hash === "#shanghai" ? 0 : 1;
function aboutPage() {
  return `<article class="story"><h1>${t("从上海到南京", "From Shanghai to Nanjing")}</h1>
<p>${t("你好，我是周宸宇。写笔记时，我叫「悲伤虾滑蛋」。在 GitHub 上，你可以找到另一个名字，CaptainJack。", "Hi, I’m Zhou Chenyu. I write here as 悲伤虾滑蛋 and use CaptainJack on GitHub.")}</p></article>
<div class="journey">
 <div class="postcards"><div id=stack aria-live=polite></div>
 <div class="toggleCity">${journey.map(({ city }, i) => `<button data-city="${i}">${cn(city)}</button>`).join("<span aria-hidden=true>⟶</span>")}</div></div>
 <div class="stops">${journey.map((j, i) => `<button class=school data-city="${i}"><span><b>${t(...j.school)}</b><span>${t(...j.program)}</span></span><span>${t(j.school[1], j.school[0])}</span></button>`).join("")}
<p>${t("现在，我在研究计算机如何听懂情绪，以及机器人如何跟着人的指令行动。", "I’m exploring how machines interpret emotion in speech and how robots act on spoken instructions.")}</p>
<div class="line"><a class="action" href="/archives/">${t("我的笔记", "My notes")}${arrow}</a><a href="https://github.com/CaptainJack-ai">GitHub${arrow}</a></div>
</div></div>
 <section class="strip"><div class=line><h2>${t("相机里的日常", "Through my lens")}</h2><a href="/photography/#map">${t("旅行地图", "Travel map")}${arrow}</a></div>
 <p>${t("我喜欢弹吉他、打乒乓球。去别的城市时，我会带上相机。", "I play guitar and table tennis. When I travel, I take my camera along.")}</p><div class=film>${[
   3, 2, 6, 4,
 ]
   .map((i, k) => {
     let n = [1, 4, 1, 0][k] % albums[names[i]].length;
     return `<button onclick="gallery(${i},false,${n})"><img loading=lazy alt="" src="/thumbs/${albums[names[i]][n]}.webp">${cn(i)}${arrow}</button>`;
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
        return `<figure class="print ${k === i ? "front" : "behind"}" ${k !== i ? "aria-hidden=true" : ""}><img src="/thumbs/${a[n]}.webp" alt="${t(...j.view)}"><figcaption><i>${names[j.city]}</i><span>${t(...j.view)}</span></figcaption></figure>`;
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
function bindProfile() {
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
}
