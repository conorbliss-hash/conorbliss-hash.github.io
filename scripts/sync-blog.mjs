// Copies the blog export bundle (index.json + one folder per post) into the repo: Markdown to src/content/blog/<slug>/index.md, images to public/blog/<slug>/.
// GIFs become a looping MP4 (much smaller) next to a JPG poster; the page swaps them in.
// Run by hand after a new export: BLOG_EXPORT_DIR=/path/to/export node scripts/sync-blog.mjs (or pass the path)
import { readdir, readFile, writeFile, mkdir, copyFile, rm } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = process.argv[2] ?? process.env.BLOG_EXPORT_DIR;
if (!src) throw new Error("sync-blog: pass the export folder as an argument or set BLOG_EXPORT_DIR");
const contentDir = path.join(root, "src/content/blog");
const publicDir = path.join(root, "public/blog");

// Medium's export splits an italic line around each link ("*Part 1: *[*Title*](url)* · …*"), which
// Markdown shows as stray asterisks; rebuild such a line as one italic span. Also fixes "***Label.*" lines
// and moves a leading "#### subtitle" into an empty standfirst (it is the post's subtitle on Medium).
export const tidyMedium = (md) => {
  const lines = md.split("\n").map((line) => {
    if (/^\*[^*]/.test(line) && line.includes("*[*")) {
      const flat = line.replace(/\*?\[\*(.*?)\*\]\(([^)]*)\)\*?/g, "[$1]($2)").replace(/(?<!\])\*/g, "").trim();
      return `*${flat}*`;
    }
    if (/^\*\*\*[^*].*[^*]\*$/.test(line)) return line.slice(2);
    return line;
  });
  let out = lines.join("\n");
  const fm = out.match(/^---\n[\s\S]*?\n---\n/);
  if (fm && /\nstandfirst: ""\n/.test(fm[0])) {
    const rest = out.slice(fm[0].length);
    const sub = rest.match(/^\s*#{2,6} +(.+)\n/);
    if (sub) {
      const text = sub[1].replace(/\*\*|__/g, "").replace(/\s+$/, "").replace(/"/g, '\\"');
      out = fm[0].replace('\nstandfirst: ""\n', `\nstandfirst: "${text}"\n`) + rest.slice(sub[0].length);
    }
  }
  return out;
};

const index = JSON.parse(await readFile(path.join(src, "index.json"), "utf8"));
await rm(contentDir, { recursive: true, force: true });
await rm(publicDir, { recursive: true, force: true });

for (const { slug } of index) {
  const from = path.join(src, slug);
  await mkdir(path.join(contentDir, slug), { recursive: true });
  await mkdir(path.join(publicDir, slug), { recursive: true });
  let md = await readFile(path.join(from, "index.md"), "utf8");
  // source_file is an internal path; it stays out of the public repo.
  md = md.replace(/^source_file:.*\n/m, "");
  // Editor's notes like "[CHECK: ...]" never ship; strip them and say so.
  const notes = md.match(/ ?\[CHECK:[^\]]*\]/g) ?? [];
  for (const n of notes) console.warn(`sync-blog: ${slug}: stripped editor's note ${n.trim()}`);
  md = md.replace(/ ?\[CHECK:[^\]]*\]/g, "");
  md = tidyMedium(md);
  for (const f of await readdir(from)) {
    if (f === "index.md") continue;
    const out = path.join(publicDir, slug, f);
    if (f.endsWith(".gif")) {
      const mp4 = f.replace(/\.gif$/, ".mp4");
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", path.join(from, f), "-movflags", "faststart",
        "-pix_fmt", "yuv420p", "-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2", "-c:v", "libx264", "-crf", "26",
        path.join(publicDir, slug, mp4)]);
      md = md.replaceAll(`(${f})`, `(${mp4})`);
    } else {
      await copyFile(path.join(from, f), out);
    }
  }
  await writeFile(path.join(contentDir, slug, "index.md"), md);
  // Social preview (og:image): the cover centred on a 1200x630 card filled with the cover's own corner colour.
  const cover = md.match(/^cover:\s*"?([^"\n]+?)"?\s*$/m)?.[1];
  if (cover && !/^(https?:)?\//.test(cover)) {
    const coverPath = path.join(publicDir, slug, cover);
    const rgb = execFileSync("ffmpeg", ["-loglevel", "error", "-i", coverPath, "-vf", "crop=8:8:4:4,scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]);
    const bg = `0x${rgb.subarray(0, 3).toString("hex")}`;
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", coverPath, "-vf",
      `scale=1200:630:force_original_aspect_ratio=decrease,pad=1200:630:(ow-iw)/2:(oh-ih)/2:color=${bg}`,
      "-q:v", "3", path.join(publicDir, slug, "og.jpg")]);
  }
  console.log(`sync-blog: ${slug}`);
}
