import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import MarkdownIt from "markdown-it";
import math from "@traptitech/markdown-it-katex";
import hl from "highlight.js";

const base = "https://captainjack-ai.github.io",
  dir = ".local/next";
const read = (f) => fs.readFileSync(f, "utf8"),
  json = (f) => JSON.parse(read(f));
const md = new MarkdownIt({
  html: false,
  highlight: (code, l) =>
    hl.getLanguage(l) ? hl.highlight(code, { language: l }).value : "",
}).use(math, { throwOnError: false, trust: false, strict: false });
const esc = md.utils.escapeHtml;
const original = md.renderer.rules.fence;
md.renderer.rules.fence = (ts, i, ...rest) =>
  ts[i].info.trim() === "mermaid"
    ? '<div class="mermaid">' + esc(ts[i].content) + "</div>"
    : original(ts, i, ...rest);
let out = (file, text) => {
  if (file.includes("..") || file.includes("\\")) throw Error(file);
  let f = path.join(dir, file);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, text);
};
let albums = json("albums.json"),
  photos = new Set(Object.values(albums).flat()),
  media = new Set([...photos].map((k) => k + ".webp"));
for (const name of Object.keys(albums)) {
  if (!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ·_-]{0,39}$/u.test(name))
    throw Error("无效的相册名称");
}
let entries = fs
  .readdirSync("content")
  .filter((f) => f.endsWith(".md") && !f.startsWith("."))
  .map((f) => {
    let raw = read("content/" + f).replaceAll("\r", ""),
      m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!m) throw Error(f);
    let {
      date,
      title,
      category,
      featured,
      summary,
      path: url,
    } = YAML.parse(m[1]);
    if (
      !/^\/(?:20\d\d\/\d\d\/\d\d|notes)\/[^/?#]+\/$/.test(url) ||
      !title ||
      !category ||
      !/^\d{4}-\d\d-\d\d$/.test(date)
    )
      throw Error(f);
    return {
      date,
      title,
      category,
      featured,
      path: url,
      summary,
      body: m[2],
      slug: f.slice(0, -3),
    };
  })
  .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
let posts = entries.map(({ date, title, category, path }) => ({
    date,
    title,
    category,
    path,
  })),
  urls = new Set(posts.map((d) => d.path));
if (urls.size !== entries.length) throw Error("文章地址重复");
let featured = [
  "Agentic-Robots-2026-00",
  "VLA_技术发展报告-00",
  "BabyVision-笔记",
  "EmotionThinker",
]
  .map((s) => entries.findIndex((p) => p.slug.includes(s)))
  .filter((i) => i >= 0);
featured = [
  ...new Set([
    ...entries.flatMap((p, i) => (p.featured ? [i] : [])),
    ...featured,
  ]),
].slice(0, 5);
let links = entries.map(
  (p) =>
    new Set(
      entries
        .filter((q) => q !== p && p.body.includes("](" + q.path))
        .map((q) => q.path),
    ),
);
fs.rmSync(dir, { force: true, recursive: true });
fs.mkdirSync(dir, { recursive: true });
for (let [from, to] of [
  ["assets/avatar.webp", "avatar.webp"],
  ["node_modules/three/build/three.min.js", "three.min.js"],
  ["node_modules/mermaid/dist/mermaid.min.js", "mermaid.min.js"],
  ["node_modules/katex/dist/katex.min.css", "katex.min.css"],
  ["node_modules/katex/dist/fonts", "fonts"],
  ["src", "."],
])
  fs.cpSync(from, dir + "/" + to, { recursive: true });
const head = (title) =>
  '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
  esc(title) +
  ' · 悲伤虾滑蛋</title><link rel="stylesheet" href="/home.css"><link rel="stylesheet" href="/reader.css"><link rel="stylesheet" href="/structure.css"><link rel="alternate" type="application/rss+xml" href="/feed.xml">';
for (const [route, label] of Object.entries({
  "": "zhouchenyu",
  about: "关于我",
  projects: "项目",
  photography: "旅行照片",
})) {
  const scripts = route
    ? ["index-data", "navigation", "profile", "sections", "home"]
    : ["index-data", "navigation", "avatar", "sections", "home"];
  out(
    route ? route + "/index.html" : "index.html",
    head(label) +
      (route
        ? ""
        : '<link rel="preload" as="image" href="/avatar.webp" fetchpriority="high">') +
      '<link rel="stylesheet" href="/profile.css"><body><div id="app"></div><dialog id="dlg"></dialog>' +
      scripts
        .map((file) => '<script defer src="/' + file + '.js"></script>')
        .join("") +
      "</body></html>",
  );
}
out(
  "index-data.js",
  "window.albums=" +
    JSON.stringify(albums) +
    ";const posts=" +
    JSON.stringify(posts) +
    ",featured=" +
    JSON.stringify(featured),
);
out(
  "search.json",
  JSON.stringify(
    entries.map((p) =>
      (p.body + (p.summary ? " " + p.summary : ""))
        .replace(/\]\([^)]*\)/g, "]")
        .replace(/\s+/g, " "),
    ),
  ),
);
out(".nojekyll", "");
function page(title, html) {
  return (
    head(title) +
    (html.includes('class="katex"')
      ? '<link rel="stylesheet" href="/katex.min.css">'
      : "") +
    '<body class="reader"><a class="skip" href="#main">跳至正文</a><header><a class="brand" href="/">悲伤虾滑蛋</a><nav></nav><button id="theme">深色</button></header><main id="main" tabindex="-1">' +
    html +
    '</main><dialog onclick="this.close()"><img alt="放大查看"></dialog><script src="/navigation.js"></script><script src="/reader.js"></script></body></html>'
  );
}
function excerpt({ summary, body, title }) {
  let lead = typeof summary === "string" ? summary.trim() : "";
  if (!lead) {
    const tokens = md.parse(body.replace(/<!--[\s\S]*?-->/g, ""), {});
    for (const [i, token] of tokens.entries()) {
      if (token.type !== "inline" || tokens[i - 1]?.type !== "paragraph_open")
        continue;
      const line = token.children
        .map((t) =>
          t.type === "text" || t.type === "code_inline"
            ? t.content
            : t.nesting
              ? ""
              : " ",
        )
        .join("")
        .replace(/\s+/g, " ")
        .trim();
      if (
        line.length < 10 ||
        line === title ||
        /^(上一篇|下一篇|返回总览|目录|作者|机构|来源|阅读约定|https?:|\[TOC\])|arXiv 预印本/.test(
          line,
        )
      )
        continue;
      lead = line;
      break;
    }
  }
  lead = lead.replace(/\s+/g, " ");
  const chars = Array.from(lead);
  return chars.length > 96 ? chars.slice(0, 96).join("") + "…" : lead;
}
const link = (p, preview = "") =>
  '<a class="entry" data-index="' +
  posts.indexOf(p) +
  '" data-cat="' +
  esc(p.category) +
  '" href="' +
  esc(p.path) +
  '"><span><strong>' +
  esc(p.title) +
  "</strong>" +
  (preview ? '<span class="excerpt">' + esc(preview) + "</span>" : "") +
  "<small>" +
  esc(p.category) +
  "</small></span><time>" +
  p.date +
  "</time></a>";
const registry = fs.existsSync("src/categories.json")
  ? json("src/categories.json")
  : { names: [], aliases: [] };
const graph = (group, series) => {
  // A reading series survives renames, merges and moves between categories.
  const l = entries
    .map((p, i) => [p, i])
    .filter(([p]) => p.slug.startsWith(series));
  if (!l.length) return "";

  return (
    "<h3>" +
    esc(group) +
    '</h3><svg class="graph" viewBox="0 0 640 260">' +
    l
      .map(([p, i], j) => {
        let x = 48 + (j % 4) * 175,
          y = j < 4 ? 52 : 172;
        return (
          '<path stroke="currentColor" opacity=".35" fill="none" d="M310 110L' +
          x +
          " " +
          y +
          '"/>'
        );
      })
      .join("") +
    l
      .map(
        ([p, i], j) =>
          '<a href="' +
          esc(p.path) +
          '"><title>' +
          esc(p.title) +
          '</title><g transform="translate(' +
          (48 + (j % 4) * 175) +
          "," +
          (j < 4 ? 52 : 172) +
          ')"><circle r="10"/><text y="32" x="-40">' +
          esc(p.title.replace(/^.*?\d\d[ ·_-]+/, "").slice(0, 10)) +
          "</text></g></a>",
      )
      .join("") +
    '<circle cx="310" cy="110" r="16"/></svg>'
  );
};
const categories = [...new Set(posts.map((p) => p.category))];
const filters = [...new Set([...categories, ...registry.names])];
const groups = categories.map((c) => posts.filter((p) => p.category === c));
out(
  "archives/index.html",
  page(
    "全部笔记",
    '<h1>笔记</h1><input id="query" name="q" autocomplete="off" type="search" aria-label="搜索" placeholder="搜索标题或正文　⌘ K"><div class="rail" data-aliases="' +
      esc(JSON.stringify(registry.aliases)) +
      '">' +
      ["", ...filters]
        .map(
          (c, i) =>
            '<button data-filter="' +
            esc(c) +
            '" class="' +
            (!c ? "chosen" : "") +
            '">' +
            esc(c || "全部") +
            " <span>" +
            (i ? (groups[i - 1]?.length ?? 0) : posts.length) +
            "</span>" +
            "</button>",
        )
        .join("") +
      '<a href="/feed.xml">RSS ↗</a></div><details><summary>专题图谱</summary>' +
      graph("Agentic Robots", "obs-Papernotes-Agentic-Robots-2026-") +
      graph("VLA", "obs-Technotes-VLA_技术发展报告-") +
      '</details><small id="count" role="status">' +
      posts.length +
      " 篇</small>" +
      groups
        .map(
          (group, i) =>
            '<section class="noteGroup"><h2>' +
            esc(categories[i]) +
            "</h2>" +
            group
              .map((p) => link(p, excerpt(entries[posts.indexOf(p)])))
              .join("") +
            "</section>",
        )
        .join(""),
  ),
);
for (let [i, p] of entries.entries()) {
  let toc = [],
    html = md
      .render(p.body)
      .replace(/<h([123])>(.*?)<\/h\1>/g, (_, n, x) => {
        let id = "part-" + toc.length;
        toc.push('<a href="#' + id + '">' + x.replace(/<[^>]*>/g, "") + "</a>");
        return "<h" + n + ' id="' + id + '">' + x + "</h" + n + ">";
      })
      .replaceAll("<img ", '<img loading="lazy" decoding="async" ');
  for (let [, src] of html.matchAll(/<img [^>]*src="([^"]+)"/g)) {
    if (!/^\/media\/[a-f0-9]+\.webp$/.test(src))
      throw Error("图片未托管 " + src.slice(0, 120));
    media.add(src.slice(7));
  }
  let related = entries.filter(
    (q, j) => links[j].has(p.path) || links[i].has(q.path),
  );
  html = html.replace(
    /<a href="(\/(?:20\d\d|notes)\/[^"]+)"[^>]*>(.*?)<\/a>/g,
    (a, url, label) => (urls.has(decodeURI(url.split("#")[0])) ? a : label),
  );
  let recommendations = related.length
    ? related
    : entries.filter((q) => q !== p && q.category === p.category).slice(0, 3);
  out(
    p.path + "index.html",
    page(
      p.title,
      "<small>" +
        p.date +
        "　/　" +
        esc(p.category) +
        "</small><h1>" +
        esc(p.title) +
        "</h1>" +
        (toc.length > 2
          ? "<details><summary>本文目录</summary>" + toc.join("") + "</details>"
          : "") +
        "<article>" +
        html +
        '</article><aside><a class="back" href="/archives/">← 返回全部笔记</a><h2>' +
        (related.length ? "关联笔记" : "同类阅读") +
        "</h2>" +
        recommendations.map((p) => link(p)).join("") +
        "</aside>",
    ),
  );
}
out(
  "feed.xml",
  '<?xml version="1.0" encoding="utf-8"?><rss version="2.0"><channel><title>悲伤虾滑蛋</title><description>周宸宇的笔记</description><link>' +
    base +
    "</link>" +
    posts
      .slice(0, 20)
      .map(
        (p) =>
          "<item><title>" +
          esc(p.title) +
          "</title><link>" +
          base +
          encodeURI(p.path) +
          "</link><guid>" +
          base +
          encodeURI(p.path) +
          "</guid><pubDate>" +
          new Date(p.date).toUTCString() +
          "</pubDate></item>",
      )
      .join("") +
    "</channel></rss>",
);
for (let [route, hash] of Object.entries({
  research: "archives/",
  categories: "archives/",
  tags: "archives/",
  Gallery: "photography/",
  ...Object.fromEntries(
    Object.keys(albums).map((k) => [
      "Gallery/" + k,
      "photography/#album-" + encodeURIComponent(k),
    ]),
  ),
}))
  out(
    route + "/index.html",
    '<meta charset=utf-8><meta http-equiv="refresh" content="0; url=/' +
      hash +
      '">',
  );
out(
  "404.html",
  page(
    "页面未找到",
    '<h1>这页走丢了。</h1><a href="/archives/">从笔记目录找找 →</a>',
  ),
);
fs.mkdirSync(dir + "/media", { recursive: true });
for (let file of media) {
  if (!/^[a-f0-9]+\.webp$/.test(file)) throw Error(file);
  fs.copyFileSync("assets/media/" + file, dir + "/media/" + file);
}
// Keep thumbnails separate from originals tracked by the publishing command.
const cache = ".local/thumbs-v2";
fs.mkdirSync(cache, { recursive: true });
fs.mkdirSync(dir + "/thumbs", { recursive: true });
const queue = [...photos];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const id = queue.pop(),
        file = id + ".webp",
        cached = cache + "/" + file;
      if (!fs.existsSync(cached)) {
        const image = await sharp("assets/media/" + file)
          .resize({
            width: 600,
            height: 660,
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: 74 })
          .toBuffer();
        fs.writeFileSync(cached, image);
      }
      fs.copyFileSync(cached, dir + "/thumbs/" + file);
    }
  }),
);
console.log(
  posts.length +
    " 篇笔记 · " +
    photos.size +
    " 张旅行照片 · " +
    media.size +
    " 个媒体文件",
);

const previous = ".local/previous";
fs.rmSync(previous, { force: true, recursive: true });
if (fs.existsSync("dist")) fs.renameSync("dist", previous);
try {
  fs.renameSync(dir, "dist");
} catch (e) {
  if (fs.existsSync(previous)) fs.renameSync(previous, "dist");
  throw e;
}
