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

// Some exhibits carry a baked-in byline footer (photo, name, title, domain) under the source line.
// The page already says who wrote it, so the footer is cropped off: keep the top 90.5% (ends above the divider).
// Checked by eye on each new export (6 Dec 2026: only this GIF still has it).
const BYLINE_FOOTER = new Set(["ai-speeds-up-the-work-not-the-results/img02.gif"]);
const hasByline = (slug, f) => BYLINE_FOOTER.has(`${slug}/${f}`);
const CROP = "crop=iw:trunc(ih*0.905/2)*2:0:0";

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
  for (const f of await readdir(from)) {
    if (f === "index.md") continue;
    const out = path.join(publicDir, slug, f);
    if (f.endsWith(".gif")) {
      const mp4 = f.replace(/\.gif$/, ".mp4");
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", path.join(from, f), "-movflags", "faststart",
        "-pix_fmt", "yuv420p", "-vf", `${hasByline(slug, f) ? `${CROP},` : ""}scale=trunc(iw/2)*2:trunc(ih/2)*2`, "-c:v", "libx264", "-crf", "26",
        path.join(publicDir, slug, mp4)]);
      md = md.replaceAll(`(${f})`, `(${mp4})`);
    } else if (hasByline(slug, f)) {
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", path.join(from, f), "-vf", CROP, "-q:v", "2", out]);
    } else {
      await copyFile(path.join(from, f), out);
    }
  }
  await writeFile(path.join(contentDir, slug, "index.md"), md);
  console.log(`sync-blog: ${slug}`);
}
