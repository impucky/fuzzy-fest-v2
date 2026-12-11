import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const festivalsDir = join(root, "content", "festivals");

const errors: string[] = [];
let checked = 0;

for (const festival of readdirSync(festivalsDir)) {
  const festivalPath = join(festivalsDir, festival);
  if (!statSync(festivalPath).isDirectory()) continue;

  for (const file of readdirSync(festivalPath)) {
    if (!file.endsWith(".json")) continue;

    const rel = `${festival}/${file}`;
    const match = file.match(/^(\d{4})(?:-.*)?\.json$/);
    if (!match) {
      errors.push(`${rel}: filename doesn't start with a 4-digit year`);
      continue;
    }

    const fileYear = match[1];
    let data: { startDate?: string; endDate?: string };
    try {
      data = JSON.parse(readFileSync(join(festivalPath, file), "utf-8"));
    } catch (e) {
      errors.push(`${rel}: invalid JSON (${(e as Error).message})`);
      continue;
    }

    checked++;

    for (const key of ["startDate", "endDate"] as const) {
      const value = data[key];
      if (typeof value !== "string") {
        errors.push(`${rel}: ${key} is missing or not a string`);
      } else if (value.slice(0, 4) !== fileYear) {
        errors.push(`${rel}: ${key} is "${value}", expected year ${fileYear}`);
      }
    }
  }
}

console.log(`Checked ${checked} files.`);

if (errors.length) {
  console.error(`\n${errors.length} problem(s) found:\n`);
  for (const err of errors) console.error(`  ✗ ${err}`);
  process.exit(1);
}

console.log("All dates match their filename year ✓");
