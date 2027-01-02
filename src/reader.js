document.querySelector("header nav").innerHTML = navLinks(
  "archives",
  localStorage.lang === "en",
);
document
  .querySelector("header .brand")
  .insertAdjacentHTML("afterbegin", brandEgg);
const theme = document.querySelector("#theme");
function apply(n) {
  document.body.classList.toggle("dark", n);
  theme.textContent = n ? "浅色" : "深色";
}
apply(
  JSON.parse(localStorage.mode || "{}").A ??
    matchMedia("(prefers-color-scheme:dark)").matches,
);
theme.onclick = () => {
  let A = !document.body.classList.contains("dark");
  localStorage.mode = JSON.stringify({ A });
  apply(A);
};
let input = document.querySelector("#query");
if (input) {
  input.placeholder =
    "搜索标题、导读或正文" +
    (matchMedia("(pointer: coarse)").matches
      ? ""
      : /Mac/.test(navigator.platform)
        ? "　⌘ K"
        : "　Ctrl K");
  const buttons = [...document.querySelectorAll("[data-filter]")];
  const groups = [...document.querySelectorAll(".noteGroup")];
  const rows = [...document.querySelectorAll(".noteGroup .entry")];
  let state = "idle",
    full = [],
    cat = "";
  function filter() {
    const query = input.value.trim().toLowerCase();
    if (query && state === "idle") {
      state = "loading";
      fetch("/search.json")
        .then((r) => {
          if (!r.ok) throw Error();
          return r.json();
        })
        .then((d) => {
          full = d;
          state = "ready";
          filter();
        })
        .catch(() => {
          state = "failed";
          filter();
        });
    }
    let n = 0;
    for (const a of rows) {
      a.hidden =
        !!(cat && a.dataset.cat !== cat) ||
        !(a.textContent + " " + (full[a.dataset.index] || ""))
          .toLowerCase()
          .includes(query);
      if (!a.hidden) n++;
    }
    groups.forEach(
      (g) => (g.hidden = !g.querySelector(".entry:not([hidden])")),
    );
    document.querySelector("#count").textContent = n
      ? n + " 篇"
      : cat && !query
        ? "这个分类暂时没有笔记。"
        : "没有匹配的笔记，试试其他分类或关键词。";
    if (query && state === "loading")
      document.querySelector("#count").textContent = "正在搜索正文…";
    if (query && state === "failed")
      document.querySelector("#count").textContent =
        "正文索引加载失败，当前只搜索标题和分类。请刷新重试。";
    for (const btn of buttons) {
      const active = btn.dataset.filter === cat;
      btn.classList.toggle("chosen", active);
      btn.setAttribute("aria-pressed", active);
    }
  }
  const aliases = new Map(
    JSON.parse(
      document.querySelector("[data-aliases]")?.dataset.aliases || "[]",
    ),
  );
  function restore() {
    const params = new URLSearchParams(location.search);
    const requested = params.get("category");
    const target = aliases.get(requested) ?? requested;
    cat =
      buttons.find((b) => b.dataset.filter === target)?.dataset.filter || "";
    input.value = params.get("q") || "";
    filter();
  }
  function update(push) {
    const url = new URL(location.href);
    for (const [key, val] of [
      ["category", cat],
      ["q", input.value],
    ]) {
      if (val) url.searchParams.set(key, val);
      else url.searchParams.delete(key);
    }
    history[push ? "pushState" : "replaceState"](null, "", url);
    filter();
  }
  input.oninput = () => update(false);
  buttons.forEach(
    (b) =>
      (b.onclick = () => {
        if (cat === b.dataset.filter) return;
        cat = b.dataset.filter;
        update(true);
      }),
  );
  restore();
  window.addEventListener("popstate", restore);
}
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (input) input.focus();
    else location.href = "/archives/#query";
  }
});
document.querySelectorAll("article img").forEach((img) => {
  function size() {
    if (img.naturalHeight < 46) img.classList.add("inline");
  }
  img.onload = size;
  if (img.complete) size();
  img.onclick = (e) => {
    e.preventDefault();
    let box = document.querySelector("dialog");
    box.querySelector("img").src = img.src;
    box.showModal();
  };
});
if (document.querySelector(".mermaid")) {
  let script = document.createElement("script");
  script.src = "/mermaid.min.js";
  script.onload = () => {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "neutral",
      suppressErrorRendering: true,
    });
    mermaid.run().catch(console.warn);
  };
  document.head.append(script);
}
