import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));

export async function syncDaily(
  archiveDir = resolve(root, "daily"),
  destination = resolve(root, "public/daily/reports.json"),
) {
  const files = (await readdir(archiveDir))
    .filter((name) => /^\d{4}-\d{2}-\d{2}\.md$/.test(name))
    .sort().reverse();
  const reports = await Promise.all(files.map(async (name) => ({
    date: name.slice(0, -3),
    markdown: await readFile(resolve(archiveDir, name), "utf8"),
  })));
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, JSON.stringify(reports) + "\n");
  return reports;
}
