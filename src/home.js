const page = location.pathname.split("/")[1].replace("index.html", "");
function redirectLegacy() {
  if (page) return;
  const target = legacyTarget(location.hash);
  if (target) location.replace(target);
}
redirectLegacy();
window.addEventListener("hashchange", redirectLegacy);
const cities = ["南京", "上海", "杭州", "苏州", "北京", "大同", "扬州", "随拍"],
  names = [
    "Nanjing",
    "Shanghai",
    "Hangzhou",
    "Suzhou",
    "Beijing",
    "Datong",
    "Yangzhou",
    "Gallery",
  ],
  xy = [
    [118.8, 32.06, -65, 15],
    [121.47, 31.23, 48, 8],
    [120.15, 30.27, -24, 50],
    [120.58, 31.3, 12, 49],
    [116.4, 39.9, 20, 22],
    [113.3, 40.08, 5, -32],
    [119.4, 32.4, 10, -50],
  ];
const albums = window.albums;
for (const name of Object.keys(albums)) {
  if (!names.includes(name) && albums[name].length) {
    cities.push(name);
    names.push(name);
  }
}
let v = "A",
  en = localStorage.lang === "en",
  mode = JSON.parse(localStorage.mode || "{}"),
  city = 0,
  frame,
  signal = 0,
  reduce = matchMedia("(prefers-reduced-motion: reduce)"),
  slow =
    navigator.connection?.saveData ||
    /^(slow-2g|2g|3g)$/.test(navigator.connection?.effectiveType),
  paused = reduce.matches || !!slow;
const $ = (s) => document.querySelector(s),
  t = (a, b) => (en ? b : a),
  cn = (i) => t(cities[i], names[i]),
  arrow = "<span aria-hidden=true class=arrow>↗</span>",
  ico = (s) =>
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">' +
    s +
    "</svg>",
  egg = brandEgg;
function dark() {
  return mode[v] ?? matchMedia("(prefers-color-scheme:dark)").matches;
}
function row(i) {
  let d = posts[i];
  return (
    '<a class=entry href="' +
    d.path +
    '"><span><strong>' +
    esc(d.title) +
    "</strong><small>" +
    esc(d.category) +
    "</small></span><time>" +
    d.date +
    arrow +
    "</time></a>"
  );
}
function esc(s) {
  let el = document.createElement("span");
  el.textContent = s;
  return el.innerHTML;
}
function head(a, b, btn) {
  return (
    '<div class="heading line"><div class=line><h2>' +
    t(a, b) +
    "</h2><small>" +
    t(b, "") +
    "</small></div>" +
    btn +
    "</div>"
  );
}
function stopBtn() {
  return (
    '<button aria-label="' +
    t("暂停或播放", "Pause or play") +
    '" class=stop onclick="stopMotion()">' +
    (paused ? "▷" : "Ⅱ") +
    "</button>"
  );
}
let engine, starting;
function preparePortrait() {
  const canvas = $("#person");
  const enable = () => {
    if (paused && !$(".art.live")) stopMotion();
    else startPortrait();
  };
  canvas.addEventListener("pointerdown", enable, { once: true });
  canvas.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") enable();
  });
  if (paused || !("IntersectionObserver" in window)) return;
  const load = () => {
    if (canvas.isConnected && !paused) startPortrait();
  };
  const io = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    io.disconnect();
    if (window.requestIdleCallback)
      requestIdleCallback(load, { timeout: 1600 });
    else setTimeout(load, 120);
  });
  io.observe(canvas);
  release = () => io.disconnect();
}
async function startPortrait() {
  const canvas = $("#person");
  if (!canvas || starting === canvas || $(".art.live") || $(".art.flat"))
    return;
  starting = canvas;
  try {
    engine ??= new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "/three.min.js";
      script.async = true;
      script.fetchPriority = "low";
      script.onload = resolve;
      script.onerror = reject;
      document.head.append(script);
    });
    await engine;
    if (!canvas.isConnected || paused) return;
    draw();
    if (!$(".art.flat")) $(".art").classList.add("live");
  } catch {
    engine = null;
    if (canvas.isConnected) $(".art").classList.add("flat");
  } finally {
    if (starting === canvas) starting = null;
  }
}
function render() {
  if (!page) release();
  document.body.className =
    v + (dark() ? " dark" : "") + (scrollY > 75 ? " reading" : "");
  document.documentElement.lang = t("zh-CN", "en");
  let intro = t(
      "我是周宸宇，在东南大学读计算机技术硕士。<br>研究情感计算和机器人，平时弹吉他、打乒乓球。",
      "I’m Zhou Chenyu, a master’s student at Southeast University. I study affective computing and robotics, play guitar and enjoy table tennis.",
    ),
    links =
      '<div class=line><a class=action href="/about/">' +
      t("关于我", "About me") +
      arrow +
      '</a><a href="https://github.com/CaptainJack-ai" target=_blank rel=noopener>GitHub' +
      arrow +
      "</a></div>";
  let brand = egg;
  let h =
    '<a class="skip" href="#main">' +
    t("跳至正文", "Skip to content") +
    '</a><header><a class=brand href="/" aria-label="Home">' +
    brand +
    "悲伤虾滑蛋</a><nav>" +
    navLinks(page, en) +
    '</nav><div class=tools><button aria-label="Search" onclick="searchBox()">' +
    ico('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>') +
    '</button><button onclick="en=!en;localStorage.lang=en?&quot;en&quot;:&quot;zh&quot;;render()">' +
    t("EN", "中") +
    '</button><button aria-label="Theme" onclick="mode[v]=!dark();localStorage.mode=JSON.stringify(mode);render()">' +
    ico(
      dark()
        ? '<circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>'
        : '<path d="M21 13A9 9 0 0111 3a9 9 0 1010 10Z"/>',
    ) +
    "</button></div></header>";
  let foot =
    '<footer><button class=egg onclick="surprise()">' +
    egg +
    '悲伤虾滑蛋</button><a href="#">' +
    t("回到顶部", "Top") +
    " ↑</a></footer></main>";
  if (page) {
    const section = {
      about: aboutPage,
      projects: projectPage,
      photography: photoPage,
    }[page];
    document.getElementById("app").innerHTML =
      h +
      '<main id="main" tabindex="-1" class="wrap sub ' +
      page +
      '">' +
      crumbs() +
      section() +
      foot;
    if (page === "about") bindProfile();
    if (page === "photography") loadAlbum();
    if (page === "projects")
      document
        .getElementById(location.hash.slice(1))
        ?.scrollIntoView({ behavior: "instant" });
    return;
  }
  let hero =
    '<div class="hero wrap"><article><h1>悲伤虾滑蛋<span>.</span></h1><h3>zhouchenyu<svg aria-hidden="true" viewBox="0 0 210 18"><path pathLength="1" d="M4 14 Q88 -2 206 7 Q155 6 105 15"/></svg></h3><p>' +
    intro +
    "</p>" +
    links +
    "</article><div class=art>" +
    orbitArt() +
    '<img class="portrait" width="820" height="820" fetchpriority="high" src="/avatar.webp" alt="">' +
    '<canvas id=person tabindex=0 role=button aria-label="' +
    t("拖动转头，点一下打招呼", "Drag to turn, tap to say hello") +
    '"></canvas><div class=caption>' +
    '<span id="portraitHint">' +
    (paused ? t("启用互动", "Enable 3D") : t("拖动试试", "Drag to turn")) +
    "</span>" +
    stopBtn() +
    "</div></div></div>";
  $("#app").innerHTML =
    h +
    '<main id="main" tabindex="-1" class="wrap overview">' +
    hero.replace("hero wrap", "hero") +
    overview() +
    foot;
  preparePortrait();
  introMotion();
  bindOverview();
  if (location.hash === "#main") $("#main").focus();
}

function stopMotion() {
  paused = !paused;
  if (paused)
    $(".overview")
      .getAnimations?.({ subtree: true })
      .forEach((a) => a.cancel());
  $(".stop").textContent = paused ? "▷" : "Ⅱ";
  $("#portraitHint").textContent = paused
    ? t("启用互动", "Enable 3D")
    : t("拖动试试", "Drag to turn");
  if (!paused && !$(".art.live")) startPortrait();
  else repaint();
}
let dlg = $("#dlg"),
  slide = -1;
function pop(title, html) {
  slide = -1;
  dlg.innerHTML =
    "<div class=bar><span>" +
    title +
    '</span><button aria-label="Close" onclick="dlg.close()">×</button></div>' +
    html;
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
function surprise() {
  pop(
    "悲伤虾滑蛋",
    '<div style="text-align:center;padding:40px"><div style="width:130px;margin:auto">' +
      egg +
      "</div><h2>" +
      t("今天也要好好吃饭。", "Take a break and eat well.") +
      "</h2></div>",
  );
}
function searchBox() {
  pop(
    t("全站搜索", "Search"),
    '<input type=search name=q autocomplete=off aria-label="' +
      t("全站搜索", "Search") +
      '" placeholder="' +
      t("搜索笔记、城市、项目…", "Search notes, cities, projects…") +
      '"><div id=res aria-live=polite></div>',
  );
  let input = $("input");
  input.oninput = () => {
    const query = input.value.toLowerCase().trim();
    if (query && !window.full) loadSearch();
    let hit = (x) => x.toLowerCase().includes(query);
    $("#res").innerHTML =
      posts
        .map((d, i) =>
          hit(
            d.title +
              " " +
              d.category +
              " " +
              d.date +
              " " +
              (window.full?.[i] || ""),
          )
            ? row(i)
            : "",
        )
        .join("") +
        cities
          .map((x, i) =>
            hit(x + names[i] + "旅行照片 摄影 photography travel")
              ? '<button class=entry onclick="gallery(' +
                i +
                ')">' +
                (x === names[i] ? x : x + " / " + names[i]) +
                arrow +
                "</button>"
              : "",
          )
          .join("") +
        [
          [
            "about",
            t("关于我", "About me"),
            "周宸宇 Zhou Chenyu 上海大学 东南大学 吉他 乒乓球",
          ],
          ["projects", t("精选项目", "Selected projects"), "项目"],
          ...workList.map(([key, repo, zh, en, stack]) => [
            "projects/#" + key,
            t(zh, en),
            repo + " " + stack + " " + zh + " " + en,
          ]),
          ["photography", t("旅行照片", "Travel photos"), "相册 旅行地图"],
          ["archives", t("笔记", "Notes"), "笔记目录"],
        ]
          .map(([x, label, kw]) =>
            hit(x + label + kw)
              ? '<a href="' +
                (x.includes("#") ? "/" + x : route(x)) +
                '" class=entry onclick="dlg.close()">' +
                label +
                arrow +
                "</a>"
              : "",
          )
          .join("") ||
      "<p>" + t("没有找到，试试 VLA 或南京。", "Try VLA or Nanjing.") + "</p>";
  };
  input.onkeydown = (e) => {
    if (e.key === "Enter") $("#res>*")?.click();
  };
  input.oninput();
  input.focus();
  function loadSearch() {
    if (input.dataset.loading) return;
    input.dataset.loading = "true";
    fetch("/search.json")
      .then((r) => r.json())
      .then((data) => {
        window.full = data;
        if (input.isConnected) input.oninput();
      })
      .catch(() => {
        delete input.dataset.loading;
      });
  }
}
function showAlbum(i) {
  dlg.close();
  const target = "/photography/" + albumHash(names[i]);
  if (location.pathname + location.hash !== target) location.href = target;
}
function gallery(i, map = false, num = 0) {
  if (!xy[i]) map = false;
  let group = albums[names[i]];
  num = (num + group.length) % group.length;
  window.num = num;
  let next = (i + 1) % xy.length,
    prev = (i + xy.length - 1) % xy.length,
    photo = '<img alt="' + cn(i) + '" src="/media/' + group[num] + '.webp">';
  let geo =
    '<svg viewBox="0 0 480 540"><defs><pattern id=grid width=36 height=36 patternUnits=userSpaceOnUse><circle cx=1 cy=1 r=1 fill=currentColor opacity=".24"/></pattern></defs><rect width="100%" height="100%" fill="url(#grid)"/><path d="M471.0,309.7L469.6,309.9L469.4,311.4L470.7,313.0L473.1,313.3L472.6,311.6L471.0,309.7M472.8,340.1L470.9,340.2L460.1,343.4L456.0,346.7L455.0,348.8L455.4,349.8L456.9,351.9L457.2,352.3L458.5,352.7L459.8,351.9L467.5,351.4L471.3,350.2L476.2,347.7L477.2,346.2L477.9,344.0L477.0,341.5L472.8,340.1M460.3,304.4L457.4,303.7L456.8,304.8L453.7,308.0L453.3,309.6L454.0,310.0L455.1,311.2L457.0,310.7L460.1,308.6L461.4,306.1L460.3,304.4M465.6,189.5L464.8,187.8L462.3,186.4L461.1,188.2L462.2,192.6L462.7,193.5L463.8,194.0L465.5,194.2L465.6,189.5M317.3,409.1L316.3,407.7L314.8,407.0L313.9,404.8L310.2,403.3L306.3,403.0L306.8,404.7L310.1,408.8L315.6,412.2L323.4,415.3L325.9,414.3L325.3,413.1L324.2,412.1L317.3,409.1M338.5,465.6L333.3,463.0L329.1,462.8L329.3,465.7L330.7,467.5L334.7,468.0L338.4,470.0L338.9,469.3L339.7,466.9L338.5,465.6M333.6,475.8L331.9,476.2L331.3,477.5L332.5,477.9L335.1,480.2L335.2,479.6L335.0,478.8L333.6,475.8M342.0,469.8L340.5,469.6L340.0,470.3L341.0,473.3L341.8,473.5L342.1,471.9L342.0,469.8M461.6,231.4L459.6,229.9L460.1,235.1L462.1,236.6L462.5,234.3L461.6,231.4M416.7,122.3L415.4,123.9L415.5,125.7L417.2,124.7L418.0,122.1L416.7,122.3M306.2,532.6L304.0,535.1L303.9,537.7L304.9,537.8L307.5,536.9L307.5,534.8L307.0,533.5L306.2,532.6M455.1,294.1L452.4,291.1L450.2,292.8L451.6,293.8L452.1,295.8L453.5,298.3L454.8,298.5L455.2,297.7L455.1,294.1M292.4,539.6L294.4,539.5L296.8,539.9L298.8,538.7L301.1,534.3L303.0,529.5L304.4,528.2L306.5,527.5L308.2,532.0L310.6,531.7L315.3,528.3L318.3,529.5L318.1,526.8L316.1,521.2L314.3,516.9L315.6,514.3L317.7,513.5L318.9,512.4L319.9,509.3L316.2,506.5L319.2,507.0L320.4,505.7L319.9,503.6L315.6,499.7L313.4,499.3L314.6,497.0L316.0,495.5L319.7,495.5L321.5,494.8L323.7,495.9L325.6,499.4L327.5,499.1L329.1,486.3L328.2,482.2L326.6,481.4L324.7,482.2L320.7,485.6L315.2,486.6L317.2,484.7L320.3,483.0L327.2,475.9L332.5,472.7L330.5,472.0L328.3,471.8L324.4,469.7L320.3,468.8L313.0,459.8L310.2,457.8L307.7,457.1L304.8,457.1L297.1,462.2L289.0,463.2L284.8,457.1L280.6,459.1L277.8,458.5L276.9,459.0L275.8,459.3L277.4,457.8L283.5,454.0L288.9,453.9L294.6,455.2L296.9,453.9L298.1,451.1L299.9,447.9L309.3,442.8L312.6,439.6L315.8,437.7L320.3,436.9L323.1,436.7L326.3,435.0L325.0,429.8L323.6,426.1L319.8,420.5L310.5,414.5L306.1,409.4L301.7,406.1L298.1,405.0L293.6,402.5L292.6,398.8L291.5,396.6L284.9,395.3L280.4,397.7L275.7,399.4L271.1,398.3L272.2,397.4L273.0,396.9L275.5,397.2L285.6,392.2L289.8,393.1L293.8,394.9L299.2,400.7L304.4,401.7L308.0,400.9L310.6,401.1L320.4,406.4L322.9,406.8L326.0,406.7L325.7,402.6L325.0,399.6L322.5,396.3L320.2,394.2L314.7,391.6L313.5,390.5L312.1,388.6L312.0,382.6L310.3,380.7L308.8,379.5L299.7,375.6L295.6,372.2L295.6,368.5L296.9,365.6L296.1,359.4L292.0,351.5L288.5,342.3L285.1,337.0L285.0,334.2L282.8,328.8L279.7,317.9L278.0,314.1L276.0,312.3L268.9,307.9L263.1,306.1L257.5,303.0L252.8,298.3L250.5,297.0L246.0,297.1L245.0,293.4L246.5,287.6L250.6,283.9L252.9,277.1L255.8,275.1L258.3,271.1L261.6,266.8L264.3,265.8L266.0,264.8L267.4,263.0L269.4,261.4L270.8,259.2L271.6,257.0L276.6,254.3L278.5,252.6L277.9,251.7L275.4,251.4L272.8,247.7L273.5,246.6L275.5,244.7L278.1,243.9L279.8,243.8L280.3,245.2L279.9,248.0L280.4,249.1L281.8,250.1L285.6,248.1L289.1,247.3L290.4,245.9L290.5,239.7L291.3,237.1L293.3,235.6L295.4,236.7L296.9,236.0L297.1,234.5L296.5,232.6L293.9,230.1L294.3,229.2L296.4,229.1L299.7,230.5L301.6,230.0L304.3,228.2L312.4,225.4L320.1,221.9L328.0,217.5L331.5,217.1L334.9,217.5L336.1,218.6L336.6,220.3L337.3,221.4L338.2,222.0L340.2,222.0L343.7,219.1L345.6,217.9L345.7,215.9L344.6,215.2L343.4,213.5L345.5,211.0L347.6,209.5L347.2,204.6L350.0,201.5L348.1,200.6L344.8,201.3L340.1,201.4L335.1,199.6L333.3,197.2L331.7,197.0L330.3,198.2L328.9,200.0L324.5,199.6L319.2,199.4L315.2,197.5L311.6,195.2L306.6,194.4L301.5,189.9L292.5,186.0L281.1,190.8L278.5,191.1L277.7,191.6L278.6,192.4L279.3,193.6L274.7,198.2L266.5,203.4L266.4,205.4L266.6,206.9L262.8,210.4L253.5,211.5L248.6,211.0L243.4,208.8L239.9,206.0L238.6,204.1L238.6,198.2L239.7,192.9L241.0,192.2L242.7,190.8L242.1,189.1L241.2,188.0L241.1,186.9L240.8,183.5L238.2,178.5L234.0,175.4L230.0,175.5L226.3,176.6L210.4,173.4L203.0,168.8L199.7,164.7L196.7,157.5L196.6,155.1L198.5,149.3L203.5,139.2L206.0,137.1L211.2,135.8L214.4,137.0L218.9,141.6L224.2,139.8L228.8,137.6L232.6,138.2L234.8,137.8L237.4,138.0L239.3,137.4L241.2,136.0L246.7,129.3L247.8,123.8L249.7,120.2L251.7,116.9L257.7,111.5L265.5,108.5L281.1,100.7L284.4,99.7L293.1,86.8L295.2,84.6L297.7,83.4L300.1,81.0L302.6,77.7L305.2,75.6L316.1,76.4L318.0,77.6L321.9,77.5L323.0,76.5L324.3,73.1L325.0,72.9L325.8,77.7L334.2,83.2L335.4,86.3L338.3,88.5L337.9,90.0L336.1,93.7L335.7,95.1L329.5,103.1L326.1,106.3L324.0,109.8L315.5,113.6L314.2,116.8L315.4,119.3L315.5,121.0L314.1,121.0L312.2,121.6L308.0,124.4L308.6,125.3L309.0,127.7L308.3,130.1L310.7,130.4L315.4,130.5L323.6,129.6L324.6,130.1L322.7,131.5L319.9,134.3L318.8,136.1L320.4,140.1L307.9,145.4L305.6,145.9L303.2,146.9L303.7,150.7L304.9,153.7L306.2,153.2L307.1,152.4L309.6,150.9L315.5,150.1L319.5,148.9L320.1,147.9L319.0,145.6L320.3,143.9L322.3,143.7L324.2,144.3L325.9,144.1L327.7,142.7L329.5,142.1L331.4,140.6L333.6,138.5L336.7,134.4L340.0,130.8L355.2,122.4L358.8,121.7L361.0,119.8L366.8,119.3L368.1,117.8L370.4,116.5L374.7,116.4L377.4,115.7L378.3,113.7L379.5,112.3L382.8,114.4L393.2,113.7L398.0,110.7L400.5,107.6L400.9,107.9L401.3,108.1L400.5,111.4L402.1,112.8L406.7,115.5L408.2,118.2L409.1,121.9L411.0,121.2L412.0,120.5L412.2,117.3L413.3,116.7L416.0,118.7L423.0,122.7L425.4,123.0L430.8,125.0L431.2,128.6L432.4,132.3L432.3,133.6L424.7,148.6L425.1,151.0L429.0,153.3L432.7,153.1L434.7,153.8L436.6,155.3L434.8,155.7L432.5,155.5L429.3,156.0L422.0,160.0L419.2,162.7L416.4,167.7L416.5,169.4L416.2,171.6L410.7,175.3L413.4,176.3L417.2,175.9L419.9,177.2L424.9,176.6L426.2,177.1L427.4,178.0L425.8,178.6L419.7,182.5L420.8,182.8L423.1,184.2L429.3,185.6L430.9,189.1L430.7,189.9L432.2,190.1L433.5,189.7L437.4,186.7L440.3,183.0L440.9,181.3L443.1,180.5L448.3,184.5L451.5,184.7L453.5,189.3L454.8,188.5L456.1,186.2L461.1,184.4L467.2,187.3L468.7,187.6L469.0,187.9L468.6,188.8L467.3,189.2L466.9,190.2L467.4,192.5L468.2,193.8L469.7,196.2L469.5,199.9L470.9,201.2L473.7,205.4L472.4,209.0L473.3,210.3L473.6,212.3L476.1,216.9L478.8,217.5L479.3,218.2L478.7,219.4L476.4,221.0L476.2,222.3L475.2,221.5L473.5,217.9L470.6,217.4L467.3,215.3L464.6,215.7L462.9,217.1L460.5,217.5L456.5,220.6L454.8,224.2L455.4,227.1L456.9,227.2L461.7,228.6L463.0,227.6L464.6,227.0L465.2,230.9L466.4,234.8L466.6,236.5L466.3,239.7L466.7,243.5L466.2,246.0L467.9,248.2L470.5,250.6L470.8,251.5L469.9,252.9L469.4,254.8L471.6,255.7L472.6,256.6L471.5,260.3L468.0,262.3L466.3,263.9L464.7,264.7L464.6,266.2L466.9,266.8L468.4,267.4L467.5,268.8L464.8,270.0L463.8,271.6L461.9,276.7L460.8,280.2L458.7,282.5L459.8,286.4L461.9,290.4L462.6,294.4L464.4,294.8L466.4,293.9L467.8,294.3L466.2,296.0L464.2,296.8L465.1,297.4L465.7,298.9L462.8,299.0L459.0,298.1L457.9,299.8L460.0,302.8L464.5,306.2L465.2,308.6L465.2,311.4L465.9,312.7L467.5,312.6L468.3,309.5L472.6,305.6L473.9,306.2L474.8,307.8L476.9,308.2M412.2,181.9L412.6,181.6L412.7,181.1L412.3,180.7L411.5,180.4L409.8,181.0L409.1,180.7L408.8,182.0L409.7,182.7L410.9,182.9L411.5,182.4" fill=none stroke=currentColor opacity=".46"/>' +
    xy
      .map(
        ([x, y, dx, dy], j) =>
          '<g tabindex="0" role=button onkeydown="if(event.key===\'Enter\')gallery(' +
          j +
          ',true)" onclick="gallery(' +
          j +
          ',true)" class="' +
          (i === j ? "on" : "") +
          '" transform="translate(' +
          (x - 111) * 30 +
          " " +
          (43 - y) * 36 +
          ')"><path stroke="currentColor" opacity=".4" d="M0 0L' +
          dx +
          " " +
          dy +
          '"/><circle r="' +
          (i === j ? 8 : 4) +
          '"/><text text-anchor="' +
          (dx < 0 ? "end" : "start") +
          '" x="' +
          dx +
          '" y="' +
          dy +
          '">' +
          cn(j) +
          "</text></g>",
      )
      .join("") +
    "</svg>";
  let control = map
    ? [prev + ",true", next + ",true"]
    : [i + ",false," + (num - 1), i + ",false," + (num + 1)];
  pop(
    t("旅行照片", "Travel photos") +
      "　/　" +
      cn(i) +
      "　" +
      (num + 1) +
      " / " +
      group.length,
    (map
      ? "<div class=map>" +
        geo +
        '<button onclick="gallery(' +
        i +
        ')">' +
        photo +
        "</button></div><small>Natural Earth · " +
        t("城市位置示意", "City locations") +
        "</small>"
      : photo) +
      '<br><div class=line><button aria-label=Previous onclick="gallery(' +
      control[0] +
      ')">←</button><button style="font-size:16px" onclick="' +
      (xy[i] ? `gallery(${i},${!map},${num})` : `showAlbum(${i})`) +
      '">' +
      (!xy[i]
        ? t("返回相册", "Back to album")
        : map
          ? t("进入相册", "View album")
          : t("旅行地图", "Travel map")) +
      '</button><button aria-label=Next onclick="gallery(' +
      control[1] +
      ')">→</button></div><div class=rail>' +
      names
        .map(
          (n, j) =>
            '<button class="' +
            (i === j ? "chosen" : "") +
            '" onclick="gallery(' +
            j +
            "," +
            (map && !!xy[j]) +
            ')">' +
            cn(j) +
            "</button>",
        )
        .join("") +
      "</div>",
  );
  slide = i;
}
dlg.onclick = (e) => {
  if (e.target === dlg && !dlg.matches(":hover")) dlg.close();
};
document.onkeydown = (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    searchBox();
  }
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    let k = e.key === "ArrowLeft" ? -1 : 1;
    if (dlg.open && slide >= 0)
      $(".map")
        ? gallery((slide + k + xy.length) % xy.length, true)
        : gallery(slide, false, window.num + k);
  }
};
reduce.onchange = () => {
  ((slow =
    navigator.connection?.saveData ||
    /^(slow-2g|2g|3g)$/.test(navigator.connection?.effectiveType)),
    (paused = reduce.matches || !!slow));
  render();
};
render();

if (page === "photography") window.addEventListener("hashchange", loadAlbum);
let swipe;
dlg.addEventListener("touchstart", (e) => (swipe = e.touches[0].clientX));
dlg.addEventListener("touchend", (e) => {
  let delta = e.changedTouches[0].clientX - swipe;
  if (
    slide >= 0 &&
    Math.abs(delta) > 65 &&
    !$(".map") &&
    e.target.tagName === "IMG"
  )
    gallery(slide, false, window.num + (delta < 0 ? 1 : -1));
});

function orbitArt() {
  return `<svg class="orbit" viewBox="0 0 540 510" aria-hidden="true">
<path class="ring" pathLength="1" d="M 92 328 C -110 268 463 54 504 174 C 542 285 77 420 38 323 C 26 289 80 242 134 213"/>
<g fill="#ffbb24"><path d="M87 108Q91 140 121 142Q91 146 87 177Q83 146 52 142Q83 139 87 108"/><circle cx="477" cy="238" r="10"/></g>
<path fill="currentColor" d="M452 304Q455 328 478 330Q455 333 452 357Q448 333 426 330Q449 328 452 304"/>
<circle fill="#ff7655" cx="71" cy="346" r="8"/>
<path stroke="currentColor" stroke-width="5" stroke-linecap="round" d="M417 97l13-22M432 109l25-9"/>
</svg>`;
}
function introMotion() {
  if (paused || reduce.matches || !Element.prototype.animate) return;
  const run = (selector, frames, duration, delay = 0) =>
    $(selector)?.animate(frames, {
      duration,
      delay,
      fill: "backwards",
      easing: "cubic-bezier(.18,.78,.22,1)",
    });
  run(
    ".hero h1",
    [
      { transform: "translateY(18px)", opacity: 0.45 },
      { transform: "none", opacity: 1 },
    ],
    620,
  );
  for (const sel of [".ring", ".hero h3 path"])
    run(sel, [{ strokeDashoffset: "1" }, { strokeDashoffset: "0" }], 1050, 180);
  const art = $(".art");
  art.addEventListener("click", (e) => {
    if (paused || reduce.matches || e.target.id !== "person") return;
    run(
      ".orbit",
      [
        { transform: "rotate(0)" },
        { transform: "rotate(-9deg) scale(1.07)" },
        { transform: "rotate(0)" },
      ],
      720,
    );
  });
}
