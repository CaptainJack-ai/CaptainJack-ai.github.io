import { runInNewContext } from "node:vm";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import sharp from "sharp";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);
const run = (...args) =>
  execFileSync(process.execPath, args, { encoding: "utf8" });
run("tools/build.mjs");
const { navLinks, legacyTarget } = runInNewContext(
  fs.readFileSync("dist/navigation.js", "utf8") +
    "\n({navLinks, legacyTarget})",
);
assert.match(
  fs.readFileSync("dist/research/index.html", "utf8"),
  /url=\/archives\//,
);
assert.match(navLinks("archives", false), />笔记<\/a>/);
assert.doesNotMatch(
  fs.readFileSync("dist/index.html", "utf8"),
  /script[^>]*three.min.js/,
);
assert.equal(
  fs.readdirSync("dist/thumbs").length,
  new Set(Object.values(JSON.parse(fs.readFileSync("albums.json"))).flat())
    .size,
);
const archive = fs.readFileSync("dist/archives/index.html", "utf8");
const notes = runInNewContext(
  fs.readFileSync("dist/index-data.js", "utf8") + "; posts",
  { window: {} },
);
assert.equal(
  (archive.match(/class="noteGroup"/g) || []).length,
  new Set(notes.map((n) => n.category)).size,
);
const indexed = [
  ...archive.matchAll(
    /class="entry" data-index="(\d+)" data-cat="[^"]*" href="([^"]+)"/g,
  ),
];
assert.equal(indexed.length, notes.length);
assert.doesNotMatch(archive, /katex.min.css/);
assert.ok(notes.every((n) => !("summary" in n)));
assert.equal(new Set(indexed.map((m) => m[1])).size, notes.length);
for (const [, i, url] of indexed) assert.equal(url, notes[i].path);
const routes = ["/", "/about/", "/projects/", "/archives/", "/photography/"];
for (const url of routes) {
  assert.match(
    fs.readFileSync("dist" + url + "index.html", "utf8"),
    /src="\/navigation\.js"/,
  );
  for (const english of [true, false]) {
    const nav = navLinks(url.split("/")[1], english);
    assert.deepEqual(
      Array.from(nav.matchAll(/href="([^"]+)"/g), (m) => m[1]),
      routes,
    );
    assert.deepEqual(
      Array.from(
        nav.matchAll(/href="([^"]+)" aria-current="page"/g),
        (m) => m[1],
      ),
      [url],
    );
  }
}
for (const [hash, target] of Object.entries({
  "#about": "/about/",
  "#research": "/archives/",
  "#projects": "/projects/",
  "#writing": "/archives/",
  "#photo": "/photography/",
  "#map": "/photography/#map",
  "#album-Nanjing": "/photography/#album-Nanjing",
  "#top": null,
}))
  assert.equal(legacyTarget(hash), target);
console.log("五个页面的双语导航和旧链接映射通过");
let pages = fs
  .readdirSync("dist", { recursive: true })
  .filter((f) => f.endsWith("/index.html"));
let images = 0;
for (let p of pages) {
  let html = fs.readFileSync("dist/" + p, "utf8");
  for (let [, url] of html.matchAll(/(?:src|href)="(\/[^"]*)"/g)) {
    let f = path.join("dist", decodeURIComponent(url.split("#")[0]));
    assert.ok(fs.existsSync(f), p + " → " + f);
    if (url.startsWith("/media/")) images++;
  }
  assert.doesNotMatch(
    html,
    /file:\/\/\/|\/Users\/|\/Volumes\/|\{%|class=['"]katex-error|color:#cc0000/,
  );
}
for (let f of fs.readdirSync("dist/media")) {
  let im = sharp("dist/media/" + f),
    m = await im.metadata();
  assert.ok(!m.exif && m.width && m.height);
  await im.resize(10).toBuffer();
}
console.log("页面内部链接、公式标记和媒体通过，正文图片", images);
let tmp = fs.mkdtempSync(".local/check-");
try {
  for (let dir of ["src", "tools"])
    fs.cpSync(dir, tmp + "/" + dir, { recursive: true });
  for (let dir of [
    "content",
    "assets/media",
    "vault/Note/Dailynotes",
    "vault/Note/pics",
    "vault/Note/b",
  ])
    fs.mkdirSync(tmp + "/" + dir, { recursive: true });
  fs.symlinkSync(root + "/node_modules", tmp + "/node_modules", "dir");
  fs.writeFileSync(tmp + "/albums.json", '{"Nanjing":[]}');
  fs.copyFileSync("assets/avatar.webp", tmp + "/assets/avatar.webp");
  const vault = path.resolve(tmp, "vault"),
    note = vault + "/Note/";
  const put = (f, s) => fs.writeFileSync(note + f, s);
  const cli = (...args) =>
    spawnSync(process.execPath, ["tools/blog.mjs", ...args], {
      cwd: tmp,
      encoding: "utf8",
      env: { ...process.env, BLOG_VAULT: vault },
    });
  put(
    "good.md",
    "---\npublish: true\nsummary: 这是手写的 <预览>\n---\n# 测试\n%%隐私%%\n![[local photo.webp|400]]\n[[two]]\n![alt](pics/local%20photo.webp)",
  );
  put(
    "two.md",
    "---\npublish: true\n---\n# 开头标题\n\n> 返回总览：上一篇和下一篇\n\n```js\nconst skip = true;\n```\n\n这里是**自动提取**的正文段落。",
  );
  put("private.md", "私人笔记");
  put("hidden.md", "---\npublish: false\n---\n不要发布");
  put("Dailynotes/day.md", "---\npublish: true\n---\n日记");
  fs.copyFileSync("assets/avatar.webp", note + "pics/local photo.webp");
  let result = cli("sync");
  assert.equal(result.status, 0, result.stderr);
  let search = () => fs.readFileSync(tmp + "/dist/search.json", "utf8");
  const list = fs.readFileSync(tmp + "/dist/archives/index.html", "utf8");
  assert.match(list, /class="excerpt">这里是自动提取的正文段落。/);
  assert.match(list, /class="excerpt">这是手写的 &lt;预览&gt;/);
  assert.doesNotMatch(search(), /日记|隐私|不要发布|私人笔记/);
  assert.equal(fs.readdirSync(tmp + "/dist/media").length, 1);
  assert.equal(fs.readdirSync(tmp + "/content").length, 2);
  assert.match(cli("sync").stdout, /更新 0 篇/);
  assert.notEqual(cli("sync", note + "hidden.md").status, 0);
  fs.copyFileSync("assets/avatar.webp", note + "b/local photo.webp");
  assert.match(cli("sync").stderr, /重名/);
  fs.unlinkSync(note + "b/local photo.webp");
  put("bad.md", "![[missing.png]]");
  assert.notEqual(cli("sync", note + "bad.md").status, 0);
  assert.equal(cli("withdraw", note + "good.md").status, 0);
  assert.equal(fs.readdirSync(tmp + "/dist/media").length, 0);
  assert.equal(
    cli("photo", "Nanjing", note + "pics/local photo.webp").status,
    0,
  );
  assert.equal(
    cli("photo", "Nanjing", note + "pics/local photo.webp").status,
    0,
  );
  assert.equal(
    JSON.parse(fs.readFileSync(tmp + "/albums.json")).Nanjing.length,
    1,
  );
  assert.equal(
    cli("photo", "unknown", note + "pics/local photo.webp").status,
    1,
  );
  assert.match(cli("albums").stdout, /南京 Nanjing 1/);
  await sharp({
    create: { width: 20, height: 30, channels: 3, background: "#ff9988" },
  })
    .png()
    .toFile(note + "pics/第二张.png");
  assert.match(cli("photo", "南京", note + "pics").stdout, /新增 1/);
  assert.equal(fs.readdirSync(tmp + "/dist/thumbs").length, 2);
  assert.equal(cli("unphoto", "南京", note + "pics/第二张.png").status, 0);
  assert.equal(fs.readdirSync(tmp + "/dist/thumbs").length, 1);
  assert.equal(
    cli("unphoto", "南京", note + "pics/local photo.webp").status,
    1,
  );
  fs.mkdirSync(note + "pics/子目录");
  fs.renameSync(note + "pics/第二张.png", note + "pics/子目录/第二张.png");
  fs.copyFileSync(
    note + "pics/local photo.webp",
    note + "pics/子目录/重复.webp",
  );
  assert.equal(cli("trip", "../非法", note + "pics").status, 1);
  assert.equal(cli("trip", "空目录", note + "b").status, 1);
  assert.match(
    cli("trip", "测试 城市", note + "pics").stdout,
    /新增 2 张，跳过重复 1/,
  );
  assert.match(cli("albums").stdout, /测试 城市 2 张/);
  assert.match(cli("trip", "测试 城市", note + "pics").stdout, /新增 0/);
  const places = ["西北大环线", "东京", "京都", "大阪"].map(
    (name) => note + name,
  );
  for (const dir of places) fs.cpSync(note + "pics", dir, { recursive: true });
  const snapshot = fs.readFileSync(tmp + "/albums.json", "utf8");
  assert.equal(cli("trips", places[0], note + "b").status, 1);
  assert.equal(fs.readFileSync(tmp + "/albums.json", "utf8"), snapshot);
  const batch = cli("trips", ...places);
  assert.equal(batch.status, 0, batch.stderr);
  for (const dir of places)
    assert.equal(
      JSON.parse(fs.readFileSync(tmp + "/albums.json"))[path.basename(dir)]
        .length,
      2,
    );
  assert.equal(cli("note").status, 1);
  assert.notEqual(cli("publish", "--dry-run").status, 0);
  console.log(
    "临时笔记库测试通过：手动排除、批量筛选、增量导入、图片去重、重名与缺图拦截、撤回。",
  );
} finally {
  fs.rmSync(tmp, { force: true, recursive: true });
}
