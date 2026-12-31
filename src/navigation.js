const brandEgg =
  '<svg aria-hidden="true" viewBox="0 0 55 45"><path fill="#fffefa" stroke="#252224" stroke-width="1.4" d="M5 22C3 11 17 6 26 11C38 1 51 15 48 23C58 38 37 41 29 38Q-2 43 5 22Z"/><circle cx="26" cy="24" r="12" fill="#ffbf25"/><path stroke="#282222" stroke-width="2.2" stroke-linecap="round" d="M21 23v2m10-2v2M21 28Q26 35 31 28" fill="none"/><path fill="none" stroke="#ff7551" stroke-width="6" stroke-linecap="round" d="M16 17Q19 3 35 10L40 6"/><path stroke="#ffedcc" stroke-width="2" d="M22 8l3 6m4-7v5"/></svg>';

const sections = [
  ["", "首页", "Home"],
  ["about", "关于", "About"],
  ["projects", "项目", "Projects"],
  ["archives", "笔记", "Notes"],
  ["photography", "旅行照片", "Travel photos"],
];
function route(id) {
  const slug = { writing: "archives", photo: "photography" }[id] ?? id;
  return slug ? "/" + slug + "/" : "/";
}
function navLinks(active, english) {
  return sections
    .map(
      ([id, zh, en]) =>
        '<a href="' +
        route(id) +
        '"' +
        (id === active ? ' aria-current="page"' : "") +
        ">" +
        (english ? en : zh) +
        "</a>",
    )
    .join("");
}

function legacyTarget(hash) {
  const key = hash.slice(1);
  if (key === "research") return route("writing");
  if (["about", "writing", "photo", "projects"].includes(key))
    return route(key);
  if (key === "map" || key.startsWith("album-"))
    return route("photo") + hash;
  return null;
}
