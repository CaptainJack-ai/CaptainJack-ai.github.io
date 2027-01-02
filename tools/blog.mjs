import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import YAML from "yaml";
import sharp from "sharp";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [cmd = "help", ...args] = process.argv.slice(2);
const cwd = process.env.BLOG_CWD || process.cwd();
process.chdir(root);
const vault = path.resolve(
  process.env.BLOG_VAULT ||
    path.join(
      os.homedir(),
      "Library/Mobile Documents/iCloud~md~obsidian/Documents/JacksonChen",
    ),
);
const notes = path.join(vault, "Note"),
  local = ".local";
fs.mkdirSync(local, { recursive: true });
const read = (f) => fs.readFileSync(f, "utf8"),
  json = (f) => (fs.existsSync(f) ? JSON.parse(read(f)) : {});
const write = (f, v) => {
  fs.writeFileSync(f + ".tmp", v);
  fs.renameSync(f + ".tmp", f);
};
const hash = (v) => crypto.createHash("sha256").update(v).digest("hex");
const fail = (msg) => {
  throw Error(msg);
};
const inside = (parent, p) =>
  fs.realpathSync(p).startsWith(fs.realpathSync(parent) + path.sep);
const date = () =>
  new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Shanghai" });
const ignored = (n) =>
  n.startsWith(".") || n === "Dailynotes" || n === "node_modules";
function* walk(dir) {
  for (let f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignored(f.name) || f.isSymbolicLink()) continue;
    let p = path.join(dir, f.name);
    if (f.isDirectory()) yield* walk(p);
    else if (f.isFile()) yield p;
  }
}
function parse(s) {
  let m = s
    .replaceAll("\r", "")
    .match(/^---\n([\s\S]*?)\n---(?:\n|$)([\s\S]*)$/);
  return m ? [YAML.parse(m[1]) || {}, m[2]] : [{}, s];
}
const supported = /\.(jpg|jpeg|png|gif|webp|avif|heic|tiff?)$/i;
async function addPhoto(file, photo = false) {
  if (!supported.test(file)) fail("不支持的图片格式 " + path.basename(file));
  let d = fs.readFileSync(file),
    id = hash(d).slice(0, 16),
    dest = "assets/media/" + id + ".webp";
  if (!fs.existsSync(dest)) {
    let data = await sharp(d, { animated: true })
      .rotate()
      .resize({ width: photo ? 2200 : 2400, withoutEnlargement: true })
      .webp({ quality: photo ? 84 : 94 })
      .toBuffer();
    write(dest, data);
  }
  return id;
}
let mediaIndex;
function resolveImage(s, dir) {
  let src = decodeURIComponent(s.trim().replace(/^<|>$/g, ""));
  if (!supported.test(src) || /^(?:[a-z]+:|\/)/i.test(src))
    fail("只允许笔记库里的本地图片 " + s);
  let list = [
    path.resolve(dir, src),
    path.resolve(vault, src),
    path.resolve(notes, src),
  ].filter((f) => fs.existsSync(f) && fs.statSync(f).isFile());
  if (!list.length && !src.includes("/")) {
    mediaIndex ??= [...walk(vault)].filter((f) => supported.test(f));
    list = mediaIndex.filter((f) => path.basename(f) === src);
    if (list.length > 1) fail("图片重名，请使用完整相对路径 " + src);
  }
  if (
    !list.length ||
    !inside(vault, list[0]) ||
    path.relative(vault, fs.realpathSync(list[0])).split(path.sep).some(ignored)
  )
    fail("图片不存在或超出笔记库 " + s);
  return list[0];
}
const categoryAliases = new Map(json("src/categories.json").aliases || []);
const db = json(".sources.json");
const withdrawn = json(local + "/withdrawn.json");
async function sync() {
  if (!fs.existsSync(notes))
    fail("找不到 Obsidian 的 Note 文件夹。可设置 BLOG_VAULT。");
  let batch = !args.length || args[0] === "--marked";
  let files = !batch
    ? args.map((f) => path.resolve(cwd, f))
    : [...walk(notes)].filter((f) => f.endsWith(".md"));
  let tasks = [];
  for (let file of files) {
    if (!inside(notes, file) || !file.endsWith(".md"))
      fail("仅支持 Note 下的 Markdown 文件");
    let rel = path.relative(notes, file);
    if (rel.split(path.sep).some(ignored)) fail("日记或隐藏文件已排除");
    let raw = read(file);
    if (batch && !/^publish:\s*true\s*(#.*)?$/m.test(raw)) continue;
    let [meta, body] = parse(raw);
    if (batch && (meta.publish !== true || withdrawn[rel])) continue;
    if (!batch) delete withdrawn[rel];
    if (args.length && meta.publish === false)
      fail("此笔记设有 publish: false，不允许手动导入");
    let id = db[rel] || "note-" + hash(rel).slice(0, 12);
    if (id.includes("/") || id.includes("..")) fail("非法笔记标识");
    db[rel] = id;
    let dest = "content/" + id + ".md",
      [old] = fs.existsSync(dest) ? parse(read(dest)) : [{}];
    let info = {
      title: String(meta.title || old.title || path.basename(file, ".md")),
      category: String(meta.category || old.category || "随笔"),
      date: String(meta.date || old.date || date()).slice(0, 10),
      path: old.path || "/notes/" + id + "/",
      featured: meta.featured === true,
      summary:
        typeof meta.summary === "string"
          ? meta.summary.trim() || undefined
          : old.summary,
    };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(info.date)) fail("日期应使用 YYYY-MM-DD");
    info.category = categoryAliases.get(info.category) || info.category;
    tasks.push({ file, rel, dest, info, body });
  }
  const targets = new Map();
  for (let [rel, id] of Object.entries(db)) {
    let f = "content/" + id + ".md",
      url =
        tasks.find((t) => t.dest === f)?.info.path ||
        (fs.existsSync(f) && parse(read(f))[0].path);
    if (!url) continue;
    for (let key of [rel, rel.replace(/\.md$/, ""), path.basename(rel, ".md")])
      targets.set(
        key,
        targets.has(key) && targets.get(key) !== url ? null : url,
      );
  }
  let updates = [];
  for (let { file, rel, dest, info, body } of tasks) {
    if ((body.match(/%%/g) || []).length % 2)
      fail("存在未闭合的 Obsidian 注释 " + rel);
    body = body.replace(/%%[\s\S]*?%%/g, "").replace(/<!--[\s\S]*?-->/g, "");
    if (/file:\/\/|\/Users\/|\/Volumes\/|obsidian:\/\//i.test(body))
      fail("存在本机路径，请先处理 " + rel);
    let parts = body.split(
      /(^```[^\n]*\n[\s\S]*?^```[^\n]*$|^~~~[^\n]*\n[\s\S]*?^~~~[^\n]*$|`[^`\n]+`)/gm,
    );
    for (let j = 0; j < parts.length; j += 2) {
      let part = parts[j];
      let matches = [
        ...part.matchAll(
          /!\[\[([^\]\n]+)\]\]|!\[([^\]\n]*)\]\((<[^>]+>|(?:[^()\n]|\([^()]*\))+)\)/g,
        ),
      ];
      for (let m of matches) {
        let fileRef = m[1]
          ? m[1].split("|")[0]
          : m[3].replace(/\s+"[^"]*"$/, "");
        let src = resolveImage(fileRef, path.dirname(file)),
          key = await addPhoto(src);
        part = part.replace(
          m[0],
          "![" + (m[2] || "") + "](/media/" + key + ".webp)",
        );
      }
      parts[j] = part
        .replace(/\[\[([^\]\n]+)\]\]/g, (_, ref) => {
          let [title, alias] = ref.split("|"),
            url = targets.get(title.split("#")[0]),
            text = alias || path.basename(title, ".md");
          return url ? "[" + text + "](" + url + ")" : text;
        })
        .replace(/^> \[!([^\]]+)\][+-]?/gm, "> **$1** ");
    }
    let text = "---\n" + JSON.stringify(info) + "\n---\n" + parts.join("");
    if (!fs.existsSync(dest) || read(dest) !== text)
      updates.push([dest, text, info.title]);
  }
  for (let [dest, text, title] of updates) {
    write(dest, text);
    console.log("已导入", title);
  }
  write(".sources.json", JSON.stringify(db, null, 2));
  write(local + "/withdrawn.json", JSON.stringify(withdrawn));
  console.log(
    "选中 " +
      tasks.length +
      " 篇，更新 " +
      updates.length +
      " 篇。未选择的笔记不会增删。",
  );
}
function build() {
  execFileSync(process.execPath, ["tools/build.mjs"], { stdio: "inherit" });
}
function digest() {
  let h = crypto.createHash("sha256");
  for (let p of [...walk("dist")].sort())
    h.update(p).update(hash(fs.readFileSync(p)));
  return h.digest("hex");
}
function stage() {
  build();
  write(local + "/verified", digest());
  console.log("预览地址 http://127.0.0.1:" + (process.env.PORT || 4173));
}
function run(...args) {
  return execFileSync("git", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  }).trim();
}
function deploy(dry) {
  if (!fs.existsSync(local + "/verified"))
    fail("先运行 blog-publish preview 并检查页面");
  build();
  if (digest() !== read(local + "/verified")) fail("内容发生变化，请重新预览");
  const origin = "git@github.com:CaptainJack-ai/CaptainJack-ai.github.io.git";
  if (
    run("remote", "get-url", "--push", "origin") !== origin ||
    run("branch", "--show-current") !== "site-source"
  )
    fail("仓库或分支不符，已停止");
  const base = run("rev-parse", "origin/main");
  if (
    !dry &&
    run("ls-remote", "origin", "refs/heads/main").split(/\s/)[0] !== base
  )
    fail("线上已更新，请比对远程 main 后再发布");
  const env = {
    ...process.env,
    GIT_INDEX_FILE: path.resolve(local, "deploy.index"),
    GIT_WORK_TREE: path.resolve("dist"),
    GIT_DIR: path.resolve(".git"),
  };
  const git = (...a) =>
    execFileSync("git", a, {
      cwd: env.GIT_WORK_TREE,
      env,
      encoding: "utf8",
    }).trim();
  git("read-tree", "--empty");
  git("add", "-f", "--", ".");
  let tree = git("write-tree");
  if (dry) {
    console.log("仅演练，没有推送。当前基线", base, "构建树", tree);
    return;
  }
  if (run("diff", "--cached", "--name-only"))
    fail("存在已暂存的其他改动，请先处理。");
  if (
    run(
      "status",
      "--porcelain",
      "--",
      "tools",
      "src",
      "package.json",
      "package-lock.json",
      "assets/avatar.webp",
    )
  )
    fail("网站程序本身已修改，请先提交程序改动。");
  if (run("rev-parse", base + "^{tree}") === tree) {
    console.log("线上内容未变化。");
    return;
  }
  let commit = run("commit-tree", tree, "-p", base, "-m", "Publish " + date());
  const published = fs
    .readdirSync("dist/media")
    .map((f) => "assets/media/" + f);
  run("add", "--", "albums.json", ":(glob)content/*.md", ...published);
  if (run("diff", "--cached", "--name-only"))
    run("commit", "-m", "Update public notes and photographs " + date());
  run(
    "push",
    "--atomic",
    "origin",
    "HEAD:refs/heads/site-source",
    commit + ":refs/heads/main",
  );
  run("update-ref", "refs/remotes/origin/main", commit);
  console.log("已推送站点", commit);
}
async function ensurePreview() {
  try {
    let res = await fetch(
      "http://127.0.0.1:" + (process.env.PORT || 4173) + "/index-data.js",
    );
    if (!res.ok || (await res.text()) !== read("dist/index-data.js"))
      throw Error();
  } catch {
    console.log(
      "预览期间请保留此终端。可另开终端发布，或按 Ctrl+C 停止预览后发布。",
    );
    await import("./serve.mjs");
  }
}
const albumNames = {
  南京: "Nanjing",
  上海: "Shanghai",
  杭州: "Hangzhou",
  苏州: "Suzhou",
  北京: "Beijing",
  大同: "Datong",
  扬州: "Yangzhou",
  随拍: "Gallery",
};
try {
  switch (cmd) {
    case "sync":
      await sync();
      build();
      break;
    case "note":
      if (!args.length) fail("请拖入 Note 下的笔记文件，或使用 --marked");
    // fall through
    case "preview":
      if (args.length) await sync();
      stage();
      await ensurePreview();
      break;
    case "albums": {
      const a = json("albums.json");
      for (const [zh, en] of Object.entries(albumNames)) {
        if (Array.isArray(a[en])) console.log(zh, en, a[en].length + " 张");
      }
      for (const [name, photos] of Object.entries(a))
        if (!Object.values(albumNames).includes(name))
          console.log(name, photos.length + " 张");
      break;
    }
    case "trips":
    case "trip":
    case "unphoto":
    case "photo": {
      const a = json("albums.json"),
        batch = cmd === "trips",
        recursive = batch || cmd === "trip";
      const jobs = batch
        ? args.map((f) => {
            const dir = path.resolve(cwd, f);
            if (!fs.lstatSync(dir).isDirectory())
              fail("trips 只接受目的地文件夹，请直接拖入一个或多个文件夹");
            return [path.basename(dir), [dir]];
          })
        : [[args[0], args.slice(1)]];
      if (!jobs.length)
        fail(
          "请拖入各个目的地文件夹，例如 blog-publish trips 西北大环线 东京 京都 大阪",
        );
      const selected = new Set();
      let changed = false;
      for (const [raw, files] of jobs) {
        const label = raw?.trim().normalize("NFC");
        let city = Object.keys(a).find(
          (k) =>
            k.toLowerCase() === label?.toLowerCase() || k === albumNames[label],
        );
        if (!city && recursive) {
          if (
            !label ||
            !/^([\p{L}\p{N}][\p{L}\p{M}\p{N} ·_-]{0,39})$/u.test(label) ||
            Object.hasOwn(Object.prototype, label)
          )
            fail("请使用 1 到 40 个字的目的地名称，不含路径或特殊符号");
          city = label;
          a[city] = [];
        }
        if (!city || !files.length)
          fail(
            "请指定相册和照片，例如 blog-publish photo 南京 照片.jpg。相册列表用 blog-publish albums 查看。",
          );
        if (selected.has(city)) fail("同一批中目的地重名，请分开导入：" + city);
        selected.add(city);
        const paths = files.flatMap((f) => {
          const abs = path.resolve(cwd, f);
          if (!fs.statSync(abs).isDirectory()) return [abs];
          if (recursive)
            return [...walk(abs)]
              .filter((file) => supported.test(file))
              .sort((a, b) => a.localeCompare(b, "zh-CN", { numeric: true }));
          if (cmd === "unphoto")
            fail("撤回时请指定原始照片文件，不能使用文件夹");
          return fs
            .readdirSync(abs)
            .filter(
              (n) =>
                !ignored(n) &&
                supported.test(n) &&
                fs.statSync(path.join(abs, n)).isFile(),
            )
            .map((n) => path.join(abs, n));
        });
        if (!paths.length) fail(city + " 文件夹中没有可导入的照片");
        const before = a[city].length;
        if (cmd !== "unphoto") {
          const added = new Set();
          for (const file of paths) {
            let id;
            try {
              id = await addPhoto(file, true);
            } catch (err) {
              fail(
                city + " 导入失败：" + path.basename(file) + " " + err.message,
              );
            }
            if (!a[city].includes(id)) added.add(id);
          }
          a[city] = [...added, ...a[city]];
          console.log(
            city,
            "新增",
            added.size,
            "张，跳过重复",
            paths.length - added.size,
            "张",
          );
        } else {
          const ids = new Set(
            paths.map((f) => hash(fs.readFileSync(f)).slice(0, 16)),
          );
          if ([...ids].some((id) => !a[city].includes(id)))
            fail("相册中找不到指定照片，请使用导入时的原始文件");
          a[city] = a[city].filter((id) => !ids.has(id));
          if (!a[city].length) fail("相册需要保留一张封面，请先加入其他照片");
          console.log(
            city,
            "撤回",
            before - a[city].length,
            "张。原片和其他相册不变。",
          );
        }
        if (a[city].length !== before) changed = true;
      }
      if (changed) write("albums.json", JSON.stringify(a, null, 2));
      stage();
      for (const city of selected)
        console.log(
          "相册预览 http://127.0.0.1:" +
            (process.env.PORT || 4173) +
            "/photography/#album-" +
            encodeURIComponent(city),
        );
      if (process.stdout.isTTY) await ensurePreview();
      break;
    }
    case "withdraw": {
      let rel = path.relative(notes, path.resolve(cwd, args[0] || "")),
        id = db[rel];
      if (!id || id.includes("/") || !fs.existsSync("content/" + id + ".md"))
        fail("未找到已发布笔记");
      withdrawn[rel] = true;
      write(local + "/withdrawn.json", JSON.stringify(withdrawn));
      fs.mkdirSync(local + "/withdrawn", { recursive: true });
      fs.renameSync(
        "content/" + id + ".md",
        local + "/withdrawn/" + Date.now() + "-" + id + ".md",
      );
      stage();
      if (process.stdout.isTTY) await ensurePreview();
      break;
    }
    case "status":
      console.log(root);
      console.log(
        "文章",
        fs.readdirSync("content").filter((s) => s.endsWith(".md")).length,
      );
      console.log("站点基线", run("rev-parse", "origin/main"));
      console.log(run("status", "--short"));
      break;
    case "publish":
      if (args.length && args[0] !== "--dry-run")
        fail("发布不接受文件名，先 preview 文件");
      deploy(args[0] === "--dry-run");
      break;
    case "auto":
      break;
    default:
      console.log(
        "blog-publish preview | note [笔记.md | --marked] | albums | trips 文件夹1 文件夹2 | trip 新地名 照片文件夹 | photo 南京 图片 | unphoto 南京 原片 | withdraw 笔记.md | status | publish [--dry-run]",
      );
  }
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
