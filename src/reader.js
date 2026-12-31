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
  let cat = "",
    full = [],
    rows = [...document.querySelectorAll(".entry")];
  function filter() {
    let n = 0;
    rows.forEach((a, i) => {
      a.hidden =
        !!(cat && a.dataset.cat !== cat) ||
        !(a.innerText + " " + a.textContent + " " + (full[i] || ""))
          .toLowerCase()
          .includes(input.value.trim().toLowerCase());
      if (!a.hidden) n++;
    });
    document.querySelector("#count").textContent = n + " 篇";
  }
  input.oninput = filter;
  document.querySelectorAll("[data-filter]").forEach(
    (btn) =>
      (btn.onclick = () => {
        cat = btn.dataset.filter;
        document.querySelector(".chosen")?.classList.remove("chosen");
        btn.classList.add("chosen");
        filter();
      }),
  );
  fetch("/search.json")
    .then((r) => r.json())
    .then((d) => {
      full = d;
      filter();
    })
    .catch(filter);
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
